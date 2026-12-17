'use client';

import React, { useState } from 'react';
import { CreatorProfile, Pitch } from '@/types';
import { CheckCircle2, Clock, XCircle, ShieldCheck, Upload } from 'lucide-react';
import { localStore } from '@/lib/supabase';

interface CreatorStudioProps {
  creators: CreatorProfile[];
  pitches: Pitch[];
  onPitchUpdate: () => void;
}

export const CreatorStudio: React.FC<CreatorStudioProps> = ({
  creators,
  pitches,
  onPitchUpdate,
}) => {
  const [selectedCreatorId, setSelectedCreatorId] = useState<string>(creators[0]?.id || 'creator-1');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [submittingPitchId, setSubmittingPitchId] = useState<string | null>(null);

  const activeCreator = creators.find(c => c.id === selectedCreatorId) || creators[0];

  const creatorPitches = pitches.filter(
    p => p.creatorId === activeCreator?.id || pitches.length <= 3
  );

  const handleStatusChange = (pitchId: string, status: Pitch['status']) => {
    localStore.updatePitchStatus(pitchId, status);
    onPitchUpdate();
  };

  const handleSubmitProof = (pitchId: string) => {
    if (!submissionUrl.trim()) return;
    localStore.updatePitchStatus(pitchId, 'content_submitted', submissionUrl);
    setSubmittingPitchId(null);
    setSubmissionUrl('');
    onPitchUpdate();
  };

  if (!activeCreator) return null;

  return (
    <div className="space-y-6">
      
      {/* Creator Profile Header */}
      <div className="bg-neutral-900 rounded-xl p-5 sm:p-6 border border-neutral-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <img
              src={activeCreator.avatarUrl}
              alt={activeCreator.name}
              className="w-14 h-14 rounded-full object-cover border border-neutral-700"
            />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-white">{activeCreator.name}</h2>
                <span className="text-[11px] px-2 py-0.5 rounded bg-blue-950/70 text-blue-300 border border-blue-800/60 font-medium">
                  Creator
                </span>
              </div>
              <p className="text-xs text-neutral-400">@{activeCreator.username} &middot; {activeCreator.location}</p>
              <p className="text-xs text-neutral-300 mt-1 max-w-xl">{activeCreator.bio}</p>
            </div>
          </div>

          {/* Switch Active Creator Persona */}
          <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 self-start md:self-auto">
            <label className="block text-[11px] text-neutral-400 mb-1 font-medium">
              Preview as creator:
            </label>
            <select
              value={selectedCreatorId}
              onChange={e => setSelectedCreatorId(e.target.value)}
              className="w-full bg-neutral-900 text-xs text-neutral-200 border border-neutral-700 rounded-md px-2.5 py-1.5 focus:outline-none focus:border-blue-500"
            >
              {creators.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name} (@{c.username}) &mdash; ${c.ratePerPost}/post
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Creator Stats Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-neutral-800">
          <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800">
            <span className="text-[11px] text-neutral-500 block">Audience Reach</span>
            <span className="text-sm font-semibold text-white tabular-nums">{activeCreator.totalReach.toLocaleString()}</span>
          </div>
          <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800">
            <span className="text-[11px] text-neutral-500 block">Avg Engagement</span>
            <span className="text-sm font-semibold text-blue-400 tabular-nums">{activeCreator.avgEngagementRate}%</span>
          </div>
          <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800">
            <span className="text-[11px] text-neutral-500 block">Base Rate</span>
            <span className="text-sm font-semibold text-white tabular-nums">${activeCreator.ratePerPost} / post</span>
          </div>
          <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800">
            <span className="text-[11px] text-neutral-500 block">Deals Completed</span>
            <span className="text-sm font-semibold text-white tabular-nums">{activeCreator.completedDeals || 14}</span>
          </div>
        </div>
      </div>

      {/* Creator Pitches Inbox */}
      <div className="bg-neutral-900 rounded-xl p-5 sm:p-6 border border-neutral-800">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-800">
          <div>
            <h3 className="text-base font-semibold text-white flex items-center gap-2">
              <span>Brand Offers Inbox</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800/60 font-medium tabular-nums">
                {creatorPitches.length}
              </span>
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              Review campaign proposals and accept escrow-protected deals.
            </p>
          </div>
        </div>

        {creatorPitches.length === 0 ? (
          <div className="p-8 text-center rounded-lg bg-neutral-950 border border-neutral-800">
            <Clock className="w-7 h-7 text-neutral-500 mx-auto mb-2" />
            <p className="text-sm font-medium text-neutral-200">No offers yet for {activeCreator.name}</p>
            <p className="text-xs text-neutral-500 mt-1">
              Switch to &ldquo;For Businesses&rdquo; above to search and send a pitch to this creator.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {creatorPitches.map(pitch => {
              const isAccepted = pitch.status === 'accepted' || pitch.status === 'escrow_funded';
              const isSubmitted = pitch.status === 'content_submitted';
              const isCompleted = pitch.status === 'completed';

              return (
                <div
                  key={pitch.id}
                  className="p-4 sm:p-5 rounded-lg bg-neutral-950 border border-neutral-800 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-blue-400">{pitch.businessName}</span>
                      <h4 className="text-sm font-semibold text-white">{pitch.pitchSubject}</h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-blue-300 bg-blue-950/60 px-2.5 py-1 rounded-md border border-blue-800/60 tabular-nums">
                        ${pitch.offeredAmount} Escrow
                      </span>
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md capitalize border ${
                        isCompleted
                          ? 'bg-blue-950/70 text-blue-300 border-blue-800/60'
                          : isSubmitted
                          ? 'bg-neutral-900 text-amber-300 border-neutral-700'
                          : isAccepted
                          ? 'bg-blue-950/50 text-blue-300 border-blue-800/50'
                          : 'bg-neutral-900 text-neutral-300 border-neutral-700'
                      }`}>
                        {pitch.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  {/* Pitch Message Body */}
                  <div className="p-3.5 rounded-md bg-neutral-900 border border-neutral-800 text-xs text-neutral-300 whitespace-pre-line leading-relaxed">
                    {pitch.pitchBody}
                  </div>

                  {/* Deliverables summary */}
                  <div className="text-xs text-neutral-400">
                    <span className="font-medium text-neutral-300">Deliverables:</span> {pitch.deliverables}
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-3">
                    
                    {pitch.status === 'sent' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleStatusChange(pitch.id, 'accepted')}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Accept Deal (${pitch.offeredAmount})</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(pitch.id, 'declined')}
                          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-700 transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </button>
                      </div>
                    )}

                    {isAccepted && (
                      <div className="w-full space-y-2.5">
                        <div className="p-2.5 rounded-md bg-blue-950/50 border border-blue-800/60 text-xs text-blue-200 flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-blue-400 flex-shrink-0" />
                          <span>Deal accepted. ${pitch.offeredAmount} is held in escrow. Paste your published post link below once live.</span>
                        </div>

                        {submittingPitchId === pitch.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={submissionUrl}
                              onChange={e => setSubmissionUrl(e.target.value)}
                              placeholder="https://www.instagram.com/reel/..."
                              className="flex-1 px-3 py-1.5 bg-neutral-900 border border-neutral-700 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                            />
                            <button
                              onClick={() => handleSubmitProof(pitch.id)}
                              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                            >
                              Submit Link
                            </button>
                            <button
                              onClick={() => setSubmittingPitchId(null)}
                              className="px-2.5 py-1.5 text-xs text-neutral-400 hover:text-white"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setSubmittingPitchId(pitch.id)}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>Submit Published Link</span>
                          </button>
                        )}
                      </div>
                    )}

                    {isSubmitted && (
                      <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs p-2.5 rounded-md bg-neutral-900 border border-neutral-700 text-amber-300">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-amber-400" />
                          <span>Submitted: <span className="underline">{pitch.contentSubmissionUrl}</span></span>
                        </div>
                        <span className="text-[11px] text-neutral-400">Awaiting brand approval</span>
                      </div>
                    )}

                    {isCompleted && (
                      <div className="w-full flex items-center justify-between text-xs p-2.5 rounded-md bg-blue-950/50 border border-blue-800/60 text-blue-200">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-blue-400" />
                          <span>Completed. Payout of ${pitch.offeredAmount} USD released from escrow.</span>
                        </div>
                        <span className="font-semibold tabular-nums text-blue-300">+${pitch.offeredAmount}</span>
                      </div>
                    )}

                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
