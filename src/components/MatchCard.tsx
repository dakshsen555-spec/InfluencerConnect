'use client';

import React, { useState } from 'react';
import { CreatorMatch, Campaign } from '@/types';
import { Star, MapPin, ChevronDown, ChevronUp, Play, MessageSquarePlus, GitCompare, Check, ExternalLink } from 'lucide-react';

interface MatchCardProps {
  match: CreatorMatch;
  campaign: Campaign;
  onOpenPitch: (match: CreatorMatch) => void;
  isCompared?: boolean;
  onToggleCompare?: (creator: CreatorMatch['creator']) => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  onOpenPitch,
  isCompared = false,
  onToggleCompare,
}) => {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const { creator, score } = match;

  const getScoreBadgeStyle = (total: number) => {
    if (total >= 85) return 'text-blue-300 bg-blue-950/70 border-blue-700/60';
    if (total >= 70) return 'text-blue-400 bg-neutral-950 border-neutral-700';
    return 'text-neutral-300 bg-neutral-950 border-neutral-800';
  };

  const topPost = creator.recentTopPosts[0];

  return (
    <div className="bg-neutral-900 rounded-xl p-5 border border-neutral-800 hover:border-neutral-700 transition-colors flex flex-col justify-between">
      
      <div>
        {/* Header: Avatar, Name, Score */}
        <div className="flex items-start justify-between gap-3 mb-3.5">
          
          <div className="flex items-center gap-3 min-w-0">
            {creator.avatarUrl ? (
              <img
                src={creator.avatarUrl}
                alt={creator.name}
                className="w-12 h-12 rounded-full object-cover border border-neutral-700 flex-shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-blue-600/20 border border-blue-800 flex items-center justify-center text-blue-400 font-semibold text-sm flex-shrink-0">
                {creator.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-semibold text-white text-sm truncate">{creator.name}</h3>
                {creator.profileUrl && (
                  <a
                    href={creator.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    title="Open real profile"
                    className="text-neutral-400 hover:text-blue-400 flex-shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {creator.rating && (
                  <span className="flex items-center text-[11px] font-medium text-amber-400 bg-neutral-950 border border-neutral-800 px-1.5 py-0.5 rounded flex-shrink-0">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400 mr-0.5" />
                    {creator.rating}
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-400 truncate">@{creator.username}</p>
              <div className="flex items-center gap-1 text-[11px] text-neutral-400 mt-0.5">
                <MapPin className="w-3 h-3 text-neutral-500 flex-shrink-0" />
                <span className="truncate">{creator.location}</span>
                {score.locationScore >= 75 && (
                  <span className="ml-1 text-[10px] font-medium px-1.5 py-0.2 rounded bg-blue-950/70 text-blue-300 border border-blue-800/60 flex-shrink-0">
                    Local
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="text-right flex-shrink-0">
            <div className={`px-2.5 py-1 rounded-md border font-semibold text-xs tabular-nums ${getScoreBadgeStyle(score.totalScore)}`}>
              {score.totalScore}% match
            </div>
            <button
              onClick={() => setShowBreakdown(!showBreakdown)}
              className="text-[11px] text-neutral-400 hover:text-neutral-200 mt-1 inline-flex items-center gap-0.5 transition-colors"
            >
              <span>Details</span>
              {showBreakdown ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>

        </div>

        {/* Score Breakdown Drawer */}
        {showBreakdown && (
          <div className="mb-3.5 p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs space-y-2">
            <div className="font-medium text-neutral-300 text-[11px]">
              Match Breakdown
            </div>
            
            <div className="space-y-1.5">
              <div>
                <div className="flex justify-between text-[11px] text-neutral-400 mb-0.5">
                  <span>Content relevance</span>
                  <span className="font-medium text-neutral-200 tabular-nums">{score.semanticScore}%</span>
                </div>
                <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-500 h-full rounded-full" style={{ width: `${score.semanticScore}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-neutral-400 mb-0.5">
                  <span>Niche alignment</span>
                  <span className="font-medium text-neutral-200 tabular-nums">{score.nicheAlignment}%</span>
                </div>
                <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-400 h-full rounded-full" style={{ width: `${score.nicheAlignment}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-neutral-400 mb-0.5">
                  <span>Budget fit</span>
                  <span className="font-medium text-neutral-200 tabular-nums">{score.budgetCompatibility}%</span>
                </div>
                <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-full rounded-full" style={{ width: `${score.budgetCompatibility}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-neutral-400 mb-0.5">
                  <span>Location fit</span>
                  <span className="font-medium text-neutral-200 tabular-nums">{score.locationScore ?? 100}%</span>
                </div>
                <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`${(score.locationScore ?? 100) >= 75 ? 'bg-blue-500' : 'bg-neutral-600'} h-full rounded-full`}
                    style={{ width: `${score.locationScore ?? 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-neutral-400 mb-0.5">
                  <span>Engagement ({creator.avgEngagementRate}%)</span>
                  <span className="font-medium text-neutral-200 tabular-nums">{score.engagementBoost}%</span>
                </div>
                <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-blue-400 h-full rounded-full" style={{ width: `${score.engagementBoost}%` }} />
                </div>
              </div>
            </div>

            <p className="text-[11px] text-neutral-400 pt-1.5 border-t border-neutral-800">
              {score.matchReason}
            </p>
          </div>
        )}

        {/* Bio */}
        <p className="text-xs text-neutral-300 line-clamp-2 mb-3 leading-relaxed">
          {creator.bio}
        </p>

        {/* Niche Pills */}
        <div className="flex flex-wrap gap-1.5 mb-3.5">
          {creator.niches.map((niche, idx) => (
            <span
              key={idx}
              className="text-[11px] px-2 py-0.5 rounded bg-neutral-950 border border-neutral-800 text-neutral-300"
            >
              {niche}
            </span>
          ))}
          {creator.barterAccepted && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-blue-950/60 text-blue-300 border border-blue-800/60">
              Barter welcome
            </span>
          )}
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 mb-3.5">
          <div>
            <span className="text-[11px] text-neutral-500 block">
              {creator.subscribersCount !== undefined ? 'Subscribers' : 'Followers'}
            </span>
            <span className="text-xs font-semibold text-white tabular-nums">
              {(creator.subscribersCount ?? creator.totalReach).toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-neutral-500 block">
              {creator.totalViews !== undefined ? 'Total Views' : 'Following'}
            </span>
            <span className="text-xs font-semibold text-blue-400 tabular-nums">
              {creator.totalViews !== undefined
                ? creator.totalViews.toLocaleString()
                : creator.followingCount !== undefined
                ? creator.followingCount.toLocaleString()
                : '—'}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-neutral-500 block">Rate / post</span>
            <span className="text-xs font-semibold text-white tabular-nums">
              ${creator.ratePerPost}
            </span>
          </div>
        </div>

        {/* Recent Top Post */}
        {topPost && (
          <div className="p-2.5 rounded-lg bg-neutral-950 border border-neutral-800 mb-4 flex items-start gap-2">
            <Play className="w-3.5 h-3.5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div className="text-xs min-w-0">
              <span className="text-[11px] font-medium text-neutral-500 block">
                Recent post
              </span>
              <p className="text-neutral-200 font-medium text-xs leading-snug truncate">
                &ldquo;{topPost.title}&rdquo;
              </p>
              <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-neutral-500">
                <span>{topPost.viewsOrLikes}</span>
                <span>&middot;</span>
                <span className="truncate">{topPost.topic}</span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-neutral-800 flex items-center justify-between gap-2">
        <div className="text-xs text-neutral-400">
          {creator.completedDeals || 12} deals
        </div>

        <div className="flex items-center gap-2">
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(creator)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                isCompared
                  ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-neutral-700'
              }`}
            >
              {isCompared ? <Check className="w-3.5 h-3.5" /> : <GitCompare className="w-3.5 h-3.5" />}
              <span>{isCompared ? 'Selected' : 'Compare'}</span>
            </button>
          )}

          <button
            onClick={() => onOpenPitch(match)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Draft Pitch</span>
          </button>
        </div>
      </div>

    </div>
  );
};
