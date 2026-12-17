'use client';

import React, { useState, useEffect } from 'react';
import { CreatorProfile } from '@/types';
import { Search, ExternalLink, GitCompare, Check, MessageSquarePlus, Users, Eye, UserPlus } from 'lucide-react';

interface LiveSocialSearchProps {
  comparedIds: string[];
  onToggleCompare: (creator: CreatorProfile) => void;
  onDraftPitch: (creator: CreatorProfile) => void;
}

type LivePlatform = 'youtube' | 'bluesky' | 'github';

function formatCount(n?: number): string {
  if (n === undefined || n === null) return '—';
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export const LiveSocialSearch: React.FC<LiveSocialSearchProps> = ({
  comparedIds,
  onToggleCompare,
  onDraftPitch,
}) => {
  const [query, setQuery] = useState('tech reviews');
  const [platforms, setPlatforms] = useState<LivePlatform[]>(['youtube', 'bluesky']);
  const [results, setResults] = useState<CreatorProfile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'reach' | 'views' | 'following' | 'posts'>('reach');

  useEffect(() => {
    runSearch('tech reviews');
  }, []);

  const togglePlatform = (p: LivePlatform) => {
    if (platforms.includes(p)) {
      if (platforms.length > 1) {
        setPlatforms(platforms.filter(item => item !== p));
      }
    } else {
      setPlatforms([...platforms, p]);
    }
  };

  const runSearch = async (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      const res = await fetch('/api/social-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, platforms, limit: 6 }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Search failed');
      }
      setResults(data.creators || []);
    } catch (err: any) {
      setError(err?.message || 'Could not fetch live social profiles');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  const sortedResults = [...results].sort((a, b) => {
    if (sortBy === 'reach') return (b.subscribersCount ?? b.totalReach) - (a.subscribersCount ?? a.totalReach);
    if (sortBy === 'views') return (b.totalViews ?? 0) - (a.totalViews ?? 0);
    if (sortBy === 'following') return (b.followingCount ?? 0) - (a.followingCount ?? 0);
    if (sortBy === 'posts') return (b.postsCount ?? 0) - (a.postsCount ?? 0);
    return 0;
  });

  return (
    <div className="space-y-5">
      
      {/* Search Box */}
      <div className="bg-neutral-900 rounded-xl p-5 sm:p-6 border border-neutral-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">
              Live Social Media Search
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Search real-world creators and compare their live followers, following, subscribers, and views.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-neutral-500 mr-1">Try:</span>
            {['mkbhd', 'specialty coffee', 'vegan recipes', 'fitness'].map(term => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term);
                  runSearch(term);
                }}
                className="text-xs px-2.5 py-1 rounded-md bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search by name, @handle, or topic (e.g. MrBeast, coffee, skincare)..."
              className="w-full pl-9 pr-3 py-2.5 bg-neutral-950 border border-neutral-800 rounded-lg text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="px-5 py-2.5 rounded-lg text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>{isLoading ? 'Searching...' : 'Search Live Profiles'}</span>
          </button>
        </form>

        {/* Platform Selection & Sort */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-neutral-400">Platforms:</span>
            {(
              [
                { id: 'youtube', label: 'YouTube (Subs & Views)' },
                { id: 'bluesky', label: 'Bluesky (Followers & Following)' },
                { id: 'github', label: 'GitHub (Dev Followers)' },
              ] as const
            ).map(p => {
              const active = platforms.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => togglePlatform(p.id)}
                  className={`text-xs px-2.5 py-1 rounded-md border transition-colors ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white font-medium'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {results.length > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-neutral-400">Sort by:</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="bg-neutral-950 border border-neutral-800 rounded-md px-2.5 py-1 text-neutral-200 focus:outline-none focus:border-blue-500"
              >
                <option value="reach">Followers / Subscribers</option>
                <option value="views">Total Views</option>
                <option value="following">Following</option>
                <option value="posts">Posts / Videos</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 rounded-xl bg-neutral-900 border border-red-900/60 text-xs text-red-400">
          {error}
        </div>
      )}

      {/* Results */}
      {hasSearched && !isLoading && sortedResults.length === 0 && !error && (
        <div className="p-10 text-center rounded-xl bg-neutral-900 border border-neutral-800">
          <p className="text-sm font-medium text-neutral-200">No live profiles found for &ldquo;{query}&rdquo;.</p>
          <p className="text-xs text-neutral-500 mt-1">Try a broader keyword or enable additional platforms above.</p>
        </div>
      )}

      {sortedResults.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              Live Results <span className="text-neutral-400 font-normal">({sortedResults.length} profiles)</span>
            </h3>
            <span className="text-xs text-neutral-400">
              Select 2+ profiles to compare side-by-side
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sortedResults.map(creator => {
              const isCompared = comparedIds.includes(creator.id);
              const isYouTube = creator.sourcePlatform === 'youtube';
              const ratio =
                creator.followingCount && creator.followingCount > 0
                  ? (creator.totalReach / creator.followingCount).toFixed(1)
                  : null;

              return (
                <div
                  key={creator.id}
                  className={`bg-neutral-900 rounded-xl p-5 border transition-colors flex flex-col justify-between ${
                    isCompared ? 'border-blue-500' : 'border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {creator.avatarUrl ? (
                          <img
                            src={creator.avatarUrl}
                            alt={creator.name}
                            className="w-11 h-11 rounded-full object-cover border border-neutral-700 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-blue-600/20 border border-blue-800 flex items-center justify-center text-blue-400 font-semibold text-sm flex-shrink-0">
                            {creator.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="font-semibold text-white text-sm truncate">{creator.name}</h4>
                          <p className="text-xs text-neutral-400 truncate">@{creator.username}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-blue-950/70 text-blue-300 border border-blue-800/60 capitalize">
                          {creator.sourcePlatform || 'social'}
                        </span>
                        {creator.profileUrl && (
                          <a
                            href={creator.profileUrl}
                            target="_blank"
                            rel="noreferrer"
                            title="Open real profile"
                            className="p-1 rounded bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-white transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Bio */}
                    <p className="text-xs text-neutral-300 line-clamp-2 mb-3 leading-relaxed min-h-[2.25rem]">
                      {creator.bio}
                    </p>

                    {/* Live Metrics Grid */}
                    <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 mb-4">
                      <div>
                        <span className="text-[11px] text-neutral-500 flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {isYouTube ? 'Subscribers' : 'Followers'}
                        </span>
                        <span className="text-xs font-semibold text-white tabular-nums">
                          {formatCount(creator.subscribersCount ?? creator.totalReach)}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-neutral-500 flex items-center gap-1">
                          <UserPlus className="w-3 h-3" />
                          Following
                        </span>
                        <span className="text-xs font-semibold text-neutral-200 tabular-nums">
                          {formatCount(creator.followingCount)}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-neutral-500 flex items-center gap-1">
                          <Eye className="w-3 h-3" />
                          {isYouTube ? 'Total Views' : 'Posts'}
                        </span>
                        <span className="text-xs font-semibold text-blue-400 tabular-nums">
                          {isYouTube ? formatCount(creator.totalViews) : formatCount(creator.postsCount)}
                        </span>
                      </div>

                      <div>
                        <span className="text-[11px] text-neutral-500 block">
                          {isYouTube ? 'Avg Views / Vid' : 'Follower Ratio'}
                        </span>
                        <span className="text-xs font-semibold text-neutral-200 tabular-nums">
                          {isYouTube
                            ? formatCount(creator.avgViewsPerPost)
                            : ratio
                            ? `${ratio}x`
                            : '—'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-neutral-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCompare(creator)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        isCompared
                          ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                          : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-700'
                      }`}
                    >
                      {isCompared ? <Check className="w-3.5 h-3.5" /> : <GitCompare className="w-3.5 h-3.5" />}
                      <span>{isCompared ? 'Selected' : 'Compare'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDraftPitch(creator)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>Draft Pitch</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
