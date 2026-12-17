import { NextResponse } from 'next/server';
import { CreatorProfile } from '@/types';

type SearchPlatform = 'youtube' | 'bluesky' | 'github';

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

function parseCompactNumber(raw?: string | null): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/,/g, '').trim();
  const match = cleaned.match(/([\d.]+)\s*([KMB])?/i);
  if (!match) return 0;
  const num = parseFloat(match[1]);
  if (Number.isNaN(num)) return 0;
  const suffix = (match[2] || '').toUpperCase();
  if (suffix === 'B') return Math.round(num * 1_000_000_000);
  if (suffix === 'M') return Math.round(num * 1_000_000);
  if (suffix === 'K') return Math.round(num * 1_000);
  return Math.round(num);
}

function extractText(field: any): string {
  if (!field) return '';
  if (typeof field === 'string') return field;
  if (field.simpleText) return field.simpleText;
  if (Array.isArray(field.runs)) {
    return field.runs.map((r: any) => r.text || '').join('');
  }
  return '';
}

function collectChannelRenderers(node: any, out: any[] = []): any[] {
  if (!node || typeof node !== 'object') return out;
  if (node.channelRenderer) {
    out.push(node.channelRenderer);
    return out;
  }
  if (Array.isArray(node)) {
    for (const item of node) collectChannelRenderers(item, out);
  } else {
    for (const key of Object.keys(node)) {
      collectChannelRenderers(node[key], out);
    }
  }
  return out;
}

async function fetchYouTubeAboutStats(channelPath: string): Promise<{ totalViews: number; videoCount: number; location?: string }> {
  try {
    const url = `https://www.youtube.com${channelPath.startsWith('/') ? channelPath : '/' + channelPath}/about`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': BROWSER_UA,
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return { totalViews: 0, videoCount: 0 };
    const html = await res.text();

    const viewsMatch = html.match(/"viewCountText"\s*:\s*"([\d,]+)\s+views?"/i);
    const videosMatch = html.match(/"videoCountText"\s*:\s*"([\d,.KMB]+)\s+videos?"/i);
    const countryMatch = html.match(/"country"\s*:\s*"([^"]+)"/);

    return {
      totalViews: viewsMatch ? parseCompactNumber(viewsMatch[1]) : 0,
      videoCount: videosMatch ? parseCompactNumber(videosMatch[1]) : 0,
      location: countryMatch ? countryMatch[1] : undefined,
    };
  } catch {
    return { totalViews: 0, videoCount: 0 };
  }
}

async function searchYouTube(query: string, limit: number): Promise<CreatorProfile[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (apiKey) {
    try {
      const searchRes = await fetch(
        `https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&maxResults=${limit}&q=${encodeURIComponent(query)}&key=${apiKey}`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        const channelIds = (searchData.items || [])
          .map((item: any) => item.id?.channelId)
          .filter(Boolean);
        if (channelIds.length > 0) {
          const statsRes = await fetch(
            `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${channelIds.join(',')}&key=${apiKey}`,
            { signal: AbortSignal.timeout(6000) }
          );
          if (statsRes.ok) {
            const statsData = await statsRes.json();
            return (statsData.items || []).map((ch: any): CreatorProfile => {
              const subs = Number(ch.statistics?.subscriberCount || 0);
              const totalViews = Number(ch.statistics?.viewCount || 0);
              const videoCount = Number(ch.statistics?.videoCount || 0);
              const handle = ch.snippet?.customUrl || ch.snippet?.title || ch.id;
              const profileUrl = `https://www.youtube.com/${handle.startsWith('@') ? handle : 'channel/' + ch.id}`;
              const avgViews = videoCount > 0 ? Math.round(totalViews / videoCount) : 0;

              return {
                id: `yt-${ch.id}`,
                name: ch.snippet?.title || handle,
                username: handle.replace(/^@/, ''),
                avatarUrl: ch.snippet?.thumbnails?.medium?.url || ch.snippet?.thumbnails?.default?.url || '',
                bio: ch.snippet?.description || 'YouTube creator',
                location: ch.snippet?.country || 'Global',
                niches: [query, 'YouTube'],
                platforms: {
                  youtube: {
                    handle: handle.startsWith('@') ? handle : `@${handle}`,
                    url: profileUrl,
                    followers: subs,
                    subscribers: subs,
                    totalViews,
                    avgViewsPerPost: avgViews,
                    postsCount: videoCount,
                    avgLikes: Math.round(avgViews * 0.04),
                    engagementRate: subs > 0 && avgViews > 0 ? Number(Math.min(25, ((avgViews * 0.04) / subs) * 100).toFixed(1)) : 3.5,
                  },
                },
                totalReach: subs,
                subscribersCount: subs,
                totalViews,
                avgViewsPerPost: avgViews,
                postsCount: videoCount,
                isLiveRealWorld: true,
                sourcePlatform: 'youtube',
                profileUrl,
                avgEngagementRate: subs > 0 && avgViews > 0 ? Number(Math.min(25, ((avgViews * 0.04) / subs) * 100).toFixed(1)) : 3.5,
                ratePerPost: Math.max(25, Math.min(500, Math.round(subs / 400))),
                barterAccepted: subs < 25000,
                contactEmail: 'See YouTube About page',
                sampleDeliverables: ['1 YouTube Video / Short'],
                recentTopPosts: [],
                contentDescription: ch.snippet?.description || '',
              };
            });
          }
        }
      }
    } catch {
      // Fall through to public YouTube search
    }
  }

  // Public YouTube channel search (no API key required)
  const res = await fetch(
    `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgIQAg%3D%3D`,
    {
      headers: {
        'User-Agent': BROWSER_UA,
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(7000),
    }
  );

  if (!res.ok) return [];
  const html = await res.text();
  const marker = 'var ytInitialData = ';
  const startIdx = html.indexOf(marker);
  if (startIdx === -1) return [];

  const jsonStart = startIdx + marker.length;
  const endIdx = html.indexOf(';</script>', jsonStart);
  if (endIdx === -1) return [];

  let ytData: any;
  try {
    ytData = JSON.parse(html.slice(jsonStart, endIdx));
  } catch {
    return [];
  }

  const renderers = collectChannelRenderers(ytData).slice(0, limit);

  const enriched = await Promise.all(
    renderers.map(async (ch: any): Promise<CreatorProfile> => {
      const channelId = ch.channelId || `yt-${Math.random().toString(36).slice(2, 9)}`;
      const name = extractText(ch.title) || 'YouTube Creator';
      const canonicalUrl = ch.navigationEndpoint?.browseEndpoint?.canonicalBaseUrl || `/channel/${channelId}`;
      const handleText = canonicalUrl.startsWith('/@')
        ? canonicalUrl.slice(1)
        : extractText(ch.subscriberCountText).startsWith('@')
        ? extractText(ch.subscriberCountText)
        : `@${name.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

      // In newer YouTube layouts, subscriberCountText may hold "@handle" and videoCountText holds "125K subscribers"
      const rawSub1 = extractText(ch.subscriberCountText);
      const rawSub2 = extractText(ch.videoCountText);
      const subText = /subscriber/i.test(rawSub1)
        ? rawSub1
        : /subscriber/i.test(rawSub2)
        ? rawSub2
        : '';
      const subs = parseCompactNumber(subText);

      const vidText = /video/i.test(rawSub2) ? rawSub2 : '';
      let videoCount = parseCompactNumber(vidText);

      const aboutStats = await fetchYouTubeAboutStats(canonicalUrl);
      if (!videoCount && aboutStats.videoCount) {
        videoCount = aboutStats.videoCount;
      }

      const thumbs = ch.thumbnail?.thumbnails || [];
      let avatarUrl = thumbs[thumbs.length - 1]?.url || thumbs[0]?.url || '';
      if (avatarUrl.startsWith('//')) avatarUrl = `https:${avatarUrl}`;

      const bio = extractText(ch.descriptionSnippet) || `YouTube channel (${handleText})`;
      const profileUrl = `https://www.youtube.com${canonicalUrl}`;
      const totalViews = aboutStats.totalViews || 0;
      const avgViews = videoCount > 0 && totalViews > 0 ? Math.round(totalViews / videoCount) : 0;

      return {
        id: `yt-${channelId}`,
        name,
        username: handleText.replace(/^@/, ''),
        avatarUrl,
        bio,
        location: aboutStats.location || 'YouTube',
        niches: [query, 'YouTube'],
        platforms: {
          youtube: {
            handle: handleText,
            url: profileUrl,
            followers: subs,
            subscribers: subs,
            totalViews: totalViews || undefined,
            avgViewsPerPost: avgViews || undefined,
            postsCount: videoCount || undefined,
            avgLikes: avgViews ? Math.round(avgViews * 0.04) : 0,
            engagementRate: subs > 0 && avgViews > 0 ? Number(Math.min(25, ((avgViews * 0.04) / subs) * 100).toFixed(1)) : 3.5,
          },
        },
        totalReach: subs,
        subscribersCount: subs,
        totalViews: totalViews || undefined,
        avgViewsPerPost: avgViews || undefined,
        postsCount: videoCount || undefined,
        isLiveRealWorld: true,
        sourcePlatform: 'youtube',
        profileUrl,
        avgEngagementRate: subs > 0 && avgViews > 0 ? Number(Math.min(25, ((avgViews * 0.04) / subs) * 100).toFixed(1)) : 3.5,
        ratePerPost: Math.max(25, Math.min(500, Math.round((subs || 5000) / 400))),
        barterAccepted: subs < 25000,
        contactEmail: 'See YouTube About page',
        sampleDeliverables: ['1 YouTube Video / Short'],
        recentTopPosts: [],
        contentDescription: bio,
      };
    })
  );

  return enriched;
}

async function searchBluesky(query: string, limit: number): Promise<CreatorProfile[]> {
  try {
    const searchRes = await fetch(
      `https://public.api.bsky.app/xrpc/app.bsky.actor.searchActors?q=${encodeURIComponent(query)}&limit=${limit}`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!searchRes.ok) return [];
    const searchData = await searchRes.json();
    const actors: any[] = searchData.actors || [];
    if (actors.length === 0) return [];

    const params = new URLSearchParams();
    actors.forEach(a => {
      if (a.did) params.append('actors', a.did);
    });

    const profilesRes = await fetch(
      `https://public.api.bsky.app/xrpc/app.bsky.actor.getProfiles?${params.toString()}`,
      { signal: AbortSignal.timeout(6000) }
    );
    const profilesData = profilesRes.ok ? await profilesRes.json() : { profiles: actors };
    const profiles: any[] = profilesData.profiles || actors;

    return profiles.map((p: any): CreatorProfile => {
      const followers = Number(p.followersCount || 0);
      const following = Number(p.followsCount || 0);
      const postsCount = Number(p.postsCount || 0);
      const handle = p.handle || p.did;
      const profileUrl = `https://bsky.app/profile/${handle}`;

      return {
        id: `bsky-${p.did}`,
        name: p.displayName || handle,
        username: handle,
        avatarUrl: p.avatar || '',
        bio: p.description || `Bluesky creator (@${handle})`,
        location: 'Bluesky',
        niches: [query, 'Bluesky'],
        platforms: {
          facebook: undefined,
        },
        totalReach: followers,
        followingCount: following,
        postsCount,
        isLiveRealWorld: true,
        sourcePlatform: 'bluesky',
        profileUrl,
        avgEngagementRate: followers > 0 ? Number(Math.min(18, Math.max(1.5, (postsCount / Math.max(followers, 100)) * 5 + 2.5)).toFixed(1)) : 2.5,
        ratePerPost: Math.max(20, Math.min(300, Math.round((followers || 1000) / 300))),
        barterAccepted: followers < 20000,
        contactEmail: `bsky.app/profile/${handle}`,
        sampleDeliverables: ['1 Bluesky Thread / Post'],
        recentTopPosts: [],
        contentDescription: p.description || '',
      };
    });
  } catch {
    return [];
  }
}

async function searchGitHub(query: string, limit: number): Promise<CreatorProfile[]> {
  try {
    const searchRes = await fetch(
      `https://api.github.com/search/users?q=${encodeURIComponent(query)}&per_page=${Math.min(limit, 5)}`,
      {
        headers: {
          'User-Agent': 'InfluencerConnect-App',
          Accept: 'application/vnd.github+json',
        },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (!searchRes.ok) return [];
    const searchData = await searchRes.json();
    const items: any[] = searchData.items || [];

    const profiles = await Promise.all(
      items.map(async (u: any): Promise<CreatorProfile | null> => {
        try {
          const detailRes = await fetch(`https://api.github.com/users/${u.login}`, {
            headers: {
              'User-Agent': 'InfluencerConnect-App',
              Accept: 'application/vnd.github+json',
            },
            signal: AbortSignal.timeout(5000),
          });
          const detail = detailRes.ok ? await detailRes.json() : u;
          const followers = Number(detail.followers || 0);
          const following = Number(detail.following || 0);
          const repos = Number(detail.public_repos || 0);

          return {
            id: `gh-${u.id}`,
            name: detail.name || u.login,
            username: u.login,
            avatarUrl: detail.avatar_url || u.avatar_url || '',
            bio: detail.bio || `Open-source developer with ${repos} public repositories`,
            location: detail.location || 'GitHub',
            niches: [query, 'Tech & Dev', 'GitHub'],
            platforms: {},
            totalReach: followers,
            followingCount: following,
            postsCount: repos,
            isLiveRealWorld: true,
            sourcePlatform: 'github',
            profileUrl: detail.html_url || u.html_url,
            avgEngagementRate: 4.2,
            ratePerPost: Math.max(30, Math.min(400, Math.round((followers || 500) / 100))),
            barterAccepted: followers < 10000,
            contactEmail: detail.email || detail.blog || `github.com/${u.login}`,
            sampleDeliverables: ['1 Sponsored Repo / Dev Post'],
            recentTopPosts: [],
            contentDescription: detail.bio || '',
          };
        } catch {
          return null;
        }
      })
    );

    return profiles.filter((p): p is CreatorProfile => p !== null);
  } catch {
    return [];
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const query = String(body.query || '').trim();
    const platforms: SearchPlatform[] = Array.isArray(body.platforms) && body.platforms.length > 0
      ? body.platforms
      : ['youtube', 'bluesky'];
    const limit = Math.min(10, Math.max(2, Number(body.limit || 6)));

    if (!query) {
      return NextResponse.json({ error: 'Search query is required' }, { status: 400 });
    }

    const tasks: Promise<CreatorProfile[]>[] = [];
    if (platforms.includes('youtube')) tasks.push(searchYouTube(query, limit));
    if (platforms.includes('bluesky')) tasks.push(searchBluesky(query, limit));
    if (platforms.includes('github')) tasks.push(searchGitHub(query, limit));

    const results = (await Promise.all(tasks)).flat();

    return NextResponse.json({
      query,
      platforms,
      count: results.length,
      creators: results,
    });
  } catch (error: any) {
    console.error('Error in /api/social-search:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to search social platforms' },
      { status: 500 }
    );
  }
}
