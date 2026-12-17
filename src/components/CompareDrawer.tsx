'use client';

import React, { useState } from 'react';
import { CreatorProfile } from '@/types';
import { GitCompare, X, ExternalLink, ChevronUp, ChevronDown } from 'lucide-react';

interface CompareDrawerProps {
  creators: CreatorProfile[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

function formatNum(n?: number): string {
  if (n === undefined || n === null) return '—';
  return n.toLocaleString();
}

export const CompareDrawer: React.FC<CompareDrawerProps> = ({
  creators,
  onRemove,
  onClear,
}) => {
  const [isOpen, setIsOpen] = useState(true);

  if (creators.length === 0) return null;

  const maxSubs = Math.max(...creators.map(c => c.subscribersCount ?? 0), 0);
  const maxFollowers = Math.max(...creators.map(c => c.totalReach ?? 0), 0);
  const maxFollowing = Math.max(...creators.map(c => c.followingCount ?? 0), 0);
  const maxViews = Math.max(...creators.map(c => c.totalViews ?? 0), 0);
  const maxAvgViews = Math.max(...creators.map(c => c.avgViewsPerPost ?? 0), 0);
  const maxPosts = Math.max(...creators.map(c => c.postsCount ?? 0), 0);
  const maxEr = Math.max(...creators.map(c => c.avgEngagementRate ?? 0), 0);

  return (
    <div className="bg-neutral-900 rounded-xl border border-blue-800/70 overflow-hidden">
      {/* Header Bar */}
      <div className="px-5 py-3.5 bg-neutral-950 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <GitCompare className="w-4 h-4 text-blue-500" />
          <h3 className="text-sm font-semibold text-white">
            Side-by-Side Comparison ({creators.length} selected)
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-neutral-300 bg-neutral-900 border border-neutral-800 hover:border-neutral-700"
          >
            <span>{isOpen ? 'Hide table' : 'Show table'}</span>
            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClear}
            className="px-2.5 py-1 rounded-md text-xs text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800"
          >
            Clear all
          </button>
        </div>
      </div>

      {/* Comparison Table */}
      {isOpen && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-neutral-800 bg-neutral-950/50">
                <th className="py-3 px-4 font-medium text-neutral-400 w-44">Metric</th>
                {creators.map(c => (
                  <th key={c.id} className="py-3 px-4 font-semibold text-white min-w-[170px]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {c.avatarUrl ? (
                          <img src={c.avatarUrl} alt={c.name} className="w-6 h-6 rounded-full object-cover border border-neutral-700 flex-shrink-0" />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-blue-600/20 text-blue-400 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                            {c.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="truncate">{c.name}</div>
                          <div className="text-[11px] font-normal text-neutral-400 truncate">@{c.username}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(c.id)}
                        className="text-neutral-500 hover:text-white p-0.5"
                        title="Remove from comparison"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/80">
              <tr>
                <td className="py-2.5 px-4 text-neutral-400">Platform</td>
                {creators.map(c => (
                  <td key={c.id} className="py-2.5 px-4 text-neutral-200 capitalize">
                    <div className="flex items-center gap-1.5">
                      <span>{c.sourcePlatform || Object.keys(c.platforms).join(', ') || 'Social'}</span>
                      {c.profileUrl && (
                        <a href={c.profileUrl} target="_blank" rel="noreferrer" className="text-blue-400 hover:text-blue-300">
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="py-2.5 px-4 text-neutral-400">Followers / Reach</td>
                {creators.map(c => {
                  const isBest = maxFollowers > 0 && c.totalReach === maxFollowers && creators.length > 1;
                  return (
                    <td key={c.id} className={`py-2.5 px-4 tabular-nums ${isBest ? 'text-blue-400 font-semibold' : 'text-neutral-200'}`}>
                      {formatNum(c.totalReach)}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="py-2.5 px-4 text-neutral-400">Subscribers</td>
                {creators.map(c => {
                  const val = c.subscribersCount;
                  const isBest = maxSubs > 0 && val === maxSubs && creators.length > 1;
                  return (
                    <td key={c.id} className={`py-2.5 px-4 tabular-nums ${isBest ? 'text-blue-400 font-semibold' : 'text-neutral-200'}`}>
                      {formatNum(val)}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="py-2.5 px-4 text-neutral-400">Following</td>
                {creators.map(c => {
                  const val = c.followingCount;
                  const isBest = maxFollowing > 0 && val === maxFollowing && creators.length > 1;
                  return (
                    <td key={c.id} className={`py-2.5 px-4 tabular-nums ${isBest ? 'text-blue-400 font-semibold' : 'text-neutral-200'}`}>
                      {formatNum(val)}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="py-2.5 px-4 text-neutral-400">Total Views</td>
                {creators.map(c => {
                  const val = c.totalViews;
                  const isBest = maxViews > 0 && val === maxViews && creators.length > 1;
                  return (
                    <td key={c.id} className={`py-2.5 px-4 tabular-nums ${isBest ? 'text-blue-400 font-semibold' : 'text-neutral-200'}`}>
                      {formatNum(val)}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="py-2.5 px-4 text-neutral-400">Avg Views / Post</td>
                {creators.map(c => {
                  const val = c.avgViewsPerPost;
                  const isBest = maxAvgViews > 0 && val === maxAvgViews && creators.length > 1;
                  return (
                    <td key={c.id} className={`py-2.5 px-4 tabular-nums ${isBest ? 'text-blue-400 font-semibold' : 'text-neutral-200'}`}>
                      {formatNum(val)}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="py-2.5 px-4 text-neutral-400">Posts / Videos</td>
                {creators.map(c => {
                  const val = c.postsCount;
                  const isBest = maxPosts > 0 && val === maxPosts && creators.length > 1;
                  return (
                    <td key={c.id} className={`py-2.5 px-4 tabular-nums ${isBest ? 'text-blue-400 font-semibold' : 'text-neutral-200'}`}>
                      {formatNum(val)}
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="py-2.5 px-4 text-neutral-400">Engagement Rate</td>
                {creators.map(c => {
                  const isBest = maxEr > 0 && c.avgEngagementRate === maxEr && creators.length > 1;
                  return (
                    <td key={c.id} className={`py-2.5 px-4 tabular-nums ${isBest ? 'text-blue-400 font-semibold' : 'text-neutral-200'}`}>
                      {c.avgEngagementRate}%
                    </td>
                  );
                })}
              </tr>

              <tr>
                <td className="py-2.5 px-4 text-neutral-400">Follower / Following Ratio</td>
                {creators.map(c => {
                  const ratio = c.followingCount && c.followingCount > 0 ? `${(c.totalReach / c.followingCount).toFixed(1)}x` : '—';
                  return (
                    <td key={c.id} className="py-2.5 px-4 tabular-nums text-neutral-200">
                      {ratio}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
