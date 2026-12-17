'use client';

import React, { useState } from 'react';
import { CreatorProfile } from '@/types';
import { X, Plus } from 'lucide-react';
import { localStore } from '@/lib/supabase';

interface CreatorOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatorAdded: (creator: CreatorProfile) => void;
}

export const CreatorOnboardingModal: React.FC<CreatorOnboardingModalProps> = ({
  isOpen,
  onClose,
  onCreatorAdded,
}) => {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [niches, setNiches] = useState('');
  const [followers, setFollowers] = useState(5000);
  const [engagementRate, setEngagementRate] = useState(6.5);
  const [ratePerPost, setRatePerPost] = useState(50);
  const [barterAccepted, setBarterAccepted] = useState(true);
  const [contactEmail, setContactEmail] = useState('');
  const [topPostTitle, setTopPostTitle] = useState('');
  const [topPostTopic, setTopPostTopic] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const newCreator: CreatorProfile = {
      id: `creator-${Date.now()}`,
      name,
      username: username.replace('@', ''),
      avatarUrl: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 1000)}?w=150&auto=format&fit=crop&q=80`,
      bio,
      location,
      niches: niches.split(',').map(n => n.trim()).filter(Boolean),
      platforms: {
        instagram: {
          handle: `@${username.replace('@', '')}`,
          url: 'https://instagram.com',
          followers: Number(followers),
          avgLikes: Math.round(Number(followers) * (Number(engagementRate) / 100)),
          engagementRate: Number(engagementRate),
        },
      },
      totalReach: Number(followers),
      avgEngagementRate: Number(engagementRate),
      ratePerPost: Number(ratePerPost),
      barterAccepted,
      contactEmail,
      sampleDeliverables: ['1 60s Reel / TikTok', '2 Story slides with link'],
      recentTopPosts: [
        {
          title: topPostTitle || 'My favorite local recommendations',
          viewsOrLikes: `${Math.round(Number(followers) * 1.5).toLocaleString()} views`,
          topic: topPostTopic || 'Community lifestyle',
        },
      ],
      contentDescription: bio,
      rating: 5.0,
      completedDeals: 0,
    };

    localStore.addCreator(newCreator);

    setTimeout(() => {
      setIsSubmitting(false);
      onCreatorAdded(newCreator);
      onClose();
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75">
      <div className="relative w-full max-w-xl bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between bg-neutral-950">
          <div>
            <h3 className="font-semibold text-white text-base">Join as a Creator</h3>
            <p className="text-xs text-neutral-400 mt-0.5">Add your profile to get matched with small business campaigns</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Samira Davis"
                className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Social Handle</label>
              <input
                type="text"
                required
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="@samira_lifestyle"
                className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">City / Location</label>
              <input
                type="text"
                required
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g. Austin, Texas"
                className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">Contact Email</label>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={e => setContactEmail(e.target.value)}
                placeholder="collabs@samira.com"
                className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">Bio</label>
            <textarea
              rows={2}
              required
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Tell brands what you focus on and what your community loves..."
              className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">Niches (comma-separated)</label>
            <input
              type="text"
              required
              value={niches}
              onChange={e => setNiches(e.target.value)}
              placeholder="e.g. Eco Home, Plant Care, Pets, Vegan"
              className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Metrics & Pricing Grid */}
          <div className="grid grid-cols-3 gap-3 p-3 bg-neutral-950 rounded-lg border border-neutral-800">
            <div>
              <label className="block text-[11px] font-medium text-neutral-400 mb-1">Followers</label>
              <input
                type="number"
                min={500}
                max={100000}
                value={followers}
                onChange={e => setFollowers(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-neutral-900 border border-neutral-700 rounded-md text-xs text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-neutral-400 mb-1">Engagement (%)</label>
              <input
                type="number"
                step="0.1"
                min={1}
                max={30}
                value={engagementRate}
                onChange={e => setEngagementRate(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-neutral-900 border border-neutral-700 rounded-md text-xs text-blue-400 tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-neutral-400 mb-1">Rate / post ($)</label>
              <input
                type="number"
                min={15}
                max={500}
                value={ratePerPost}
                onChange={e => setRatePerPost(Number(e.target.value))}
                className="w-full px-2.5 py-1.5 bg-neutral-900 border border-neutral-700 rounded-md text-xs text-white tabular-nums"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer text-xs text-neutral-300">
            <input
              type="checkbox"
              checked={barterAccepted}
              onChange={e => setBarterAccepted(e.target.checked)}
              className="rounded accent-blue-500 w-4 h-4"
            />
            <span>I accept free product gifting / barter for small brands</span>
          </label>

          {/* Recent Top Post */}
          <div className="p-3 bg-neutral-950 rounded-lg border border-neutral-800 space-y-2">
            <span className="text-xs font-medium text-neutral-300 block">
              Recent Popular Post (optional)
            </span>
            <input
              type="text"
              value={topPostTitle}
              onChange={e => setTopPostTitle(e.target.value)}
              placeholder="Post title, e.g. Ranking 4 plant milks under $4"
              className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-md text-xs text-white focus:outline-none focus:border-blue-500"
            />
            <input
              type="text"
              value={topPostTopic}
              onChange={e => setTopPostTopic(e.target.value)}
              placeholder="Topic, e.g. Eco nutrition & coffee pairings"
              className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-800 rounded-md text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-lg font-medium text-sm bg-blue-600 hover:bg-blue-500 text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving Profile...' : 'Create Creator Profile'}</span>
          </button>

        </form>

      </div>
    </div>
  );
};
