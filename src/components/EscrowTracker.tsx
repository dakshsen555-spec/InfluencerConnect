'use client';

import React from 'react';
import { Pitch } from '@/types';
import { ShieldCheck, CheckCircle2, Clock, ExternalLink } from 'lucide-react';
import { localStore } from '@/lib/supabase';

interface EscrowTrackerProps {
  pitches: Pitch[];
  onUpdate: () => void;
}

export const EscrowTracker: React.FC<EscrowTrackerProps> = ({ pitches, onUpdate }) => {
  const activePitches = pitches.filter(p => p.status !== 'draft');

  const totalInEscrow = activePitches
    .filter(p => p.status === 'sent' || p.status === 'accepted' || p.status === 'escrow_funded' || p.status === 'content_submitted')
    .reduce((sum, p) => sum + p.offeredAmount, 0);

  const totalReleased = activePitches
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + p.offeredAmount, 0);

  const handleRelease = (pitchId: string) => {
    localStore.releaseEscrow(pitchId);
    onUpdate();
  };

  return (
    <div className="bg-neutral-900 rounded-xl p-5 sm:p-6 border border-neutral-800 space-y-5">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-800">
        <div>
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-500" />
            <span>Escrow &amp; Deliverables</span>
          </h3>
          <p className="text-xs text-neutral-400 mt-0.5">
            Funds are held in escrow and released to creators after you verify their published link.
          </p>
        </div>

        {/* Financial Summary */}
        <div className="flex items-center gap-3">
          <div className="bg-neutral-950 px-3.5 py-2 rounded-lg border border-neutral-800">
            <span className="text-[11px] text-neutral-500 block">In Escrow</span>
            <span className="text-sm font-semibold text-white tabular-nums">${totalInEscrow} USD</span>
          </div>
          <div className="bg-neutral-950 px-3.5 py-2 rounded-lg border border-neutral-800">
            <span className="text-[11px] text-neutral-500 block">Released</span>
            <span className="text-sm font-semibold text-blue-400 tabular-nums">${totalReleased} USD</span>
          </div>
        </div>
      </div>

      {/* Deliverable List */}
      {activePitches.length === 0 ? (
        <div className="p-6 text-center rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-neutral-500">
          No pitches sent yet. Select a creator above and click &ldquo;Draft Pitch&rdquo; to start a campaign deal.
        </div>
      ) : (
        <div className="space-y-3">
          {activePitches.map(pitch => {
            const hasSubmission = pitch.status === 'content_submitted';
            const isCompleted = pitch.status === 'completed';

            return (
              <div
                key={pitch.id}
                className="p-4 rounded-lg bg-neutral-950 border border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white text-sm">{pitch.creatorName}</span>
                    <span className="text-neutral-500">({pitch.creatorEmail})</span>
                  </div>
                  <p className="text-neutral-400 mt-0.5">
                    <span className="font-medium text-neutral-300">Campaign:</span> {pitch.campaignTitle} &middot; <span className="font-medium text-neutral-300">Deliverables:</span> {pitch.deliverables}
                  </p>
                  {pitch.contentSubmissionUrl && (
                    <div className="mt-1 flex items-center gap-1.5 text-blue-400">
                      <span>Submitted link:</span>
                      <a
                        href={pitch.contentSubmissionUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline flex items-center gap-0.5 hover:text-blue-300"
                      >
                        {pitch.contentSubmissionUrl}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3 self-end md:self-auto">
                  <span className="font-semibold text-white text-sm tabular-nums">
                    ${pitch.offeredAmount}
                  </span>

                  {hasSubmission && (
                    <button
                      onClick={() => handleRelease(pitch.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve &amp; Release</span>
                    </button>
                  )}

                  {isCompleted && (
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-medium text-blue-300 bg-blue-950/60 border border-blue-800/60 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Completed</span>
                    </span>
                  )}

                  {!hasSubmission && !isCompleted && (
                    <span className="px-2.5 py-1 rounded-md text-[11px] font-medium text-neutral-300 bg-neutral-900 border border-neutral-700 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span className="capitalize">{pitch.status.replace('_', ' ')}</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
