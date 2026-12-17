'use client';

import React, { useState, useEffect } from 'react';
import { CreatorMatch, Campaign, Pitch } from '@/types';
import { X, Copy, Check, Send, ShieldCheck, RefreshCw } from 'lucide-react';
import { localStore } from '@/lib/supabase';

interface PitchGeneratorModalProps {
  match: CreatorMatch | null;
  campaign: Campaign;
  onClose: () => void;
  onPitchSent: (pitch: Pitch) => void;
}

export const PitchGeneratorModal: React.FC<PitchGeneratorModalProps> = ({
  match,
  campaign,
  onClose,
  onPitchSent,
}) => {
  const [tone, setTone] = useState<'friendly' | 'professional' | 'casual'>('friendly');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  useEffect(() => {
    if (match) {
      generatePitch(tone);
    }
  }, [match?.creator.id]);

  if (!match) return null;
  const { creator } = match;

  const handleToneChange = (newTone: 'friendly' | 'professional' | 'casual') => {
    setTone(newTone);
    generatePitch(newTone);
  };

  const generatePitch = async (selectedTone: 'friendly' | 'professional' | 'casual') => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          campaign,
          creator,
          tone: selectedTone,
        }),
      });
      const data = await res.json();
      if (data.pitch) {
        setSubject(data.pitch.subject);
        setBody(data.pitch.body);
      }
    } catch (err) {
      console.error('Error generating pitch:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendPitch = () => {
    setIsSending(true);

    const newPitch: Pitch = {
      id: `pitch-${Date.now()}`,
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      businessId: campaign.businessId,
      businessName: campaign.businessName,
      creatorId: creator.id,
      creatorName: creator.name,
      creatorEmail: creator.contactEmail,
      pitchSubject: subject,
      pitchBody: body,
      deliverables: campaign.deliverablesRequired,
      offeredAmount: campaign.budgetPerDeliverable,
      status: 'sent',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    localStore.addPitch(newPitch);

    setTimeout(() => {
      setIsSending(false);
      setSentSuccess(true);
      onPitchSent(newPitch);
      setTimeout(() => {
        onClose();
      }, 1200);
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
      <div className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950">
          <div>
            <h3 className="font-semibold text-white text-base">
              Draft Pitch to {creator.name}
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              References their recent post: &ldquo;{creator.recentTopPosts[0]?.title}&rdquo;
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          
          {/* Tone Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-neutral-950 p-3 rounded-lg border border-neutral-800">
            <div className="flex items-center gap-2">
              <span className="text-xs text-neutral-400 font-medium">Tone:</span>
              {(['friendly', 'professional', 'casual'] as const).map(t => (
                <button
                  key={t}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleToneChange(t)}
                  className={`text-xs px-2.5 py-1 rounded-md capitalize font-medium transition-colors ${
                    tone === t
                      ? 'bg-blue-600 text-white'
                      : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {isGenerating && (
                <span className="text-xs text-neutral-400">
                  Drafting...
                </span>
              )}
              <button
                onClick={() => generatePitch(tone)}
                disabled={isGenerating}
                className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 font-medium"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>Regenerate</span>
              </button>
            </div>
          </div>

          {/* Subject Line */}
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              Subject Line
            </label>
            <input
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="Loading subject..."
            />
          </div>

          {/* Pitch Message Body */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-neutral-300">
                Message
              </label>
              <span className="text-[11px] text-neutral-500">{body.length} characters</span>
            </div>
            <textarea
              rows={10}
              value={body}
              onChange={e => setBody(e.target.value)}
              className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-neutral-200 text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-blue-500 resize-y"
              placeholder="Drafting personalized pitch..."
            />
          </div>

          {/* Escrow Notice */}
          <div className="p-3 rounded-lg bg-blue-950/40 border border-blue-800/60 text-xs text-blue-200 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-blue-100">
                Escrow Protection: ${campaign.budgetPerDeliverable} USD
              </p>
              <p className="text-[11px] text-blue-300/90 mt-0.5">
                Funds are held securely and released to {creator.name} only after you verify their published link.
              </p>
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-neutral-800 bg-neutral-950 flex items-center justify-between gap-3">
          
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-neutral-700 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-blue-400" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy Message</span>
              </>
            )}
          </button>

          <button
            onClick={handleSendPitch}
            disabled={isSending || sentSuccess || !body}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50"
          >
            {sentSuccess ? (
              <>
                <Check className="w-4 h-4" />
                <span>Pitch Sent</span>
              </>
            ) : isSending ? (
              <span>Sending...</span>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Send Pitch &amp; Lock ${campaign.budgetPerDeliverable}</span>
              </>
            )}
          </button>

        </div>

      </div>
    </div>
  );
};
