'use client';

import React, { useState } from 'react';
import { Campaign, PlatformType } from '@/types';
import { Wand2, Search, DollarSign, MapPin } from 'lucide-react';

interface CampaignCreatorProps {
  onSearch: (campaign: Campaign) => void;
  isLoading: boolean;
}

const PRESETS = [
  {
    label: 'Vegan Pet Snacks (Austin)',
    title: 'Organic Vegan Dog Dental Treats',
    desc: 'Handmade, eco-friendly vegan dental chew treats made with pea protein and mint in Austin, TX. Biodegradable packaging, zero artificial ingredients.',
    niches: ['Pets', 'Sustainability', 'Vegan Living'],
    platforms: ['instagram', 'tiktok'] as PlatformType[],
    location: 'Austin, Texas',
    budget: 75,
    deliverables: '1 60s Reel/TikTok showing dog taste test + 1 Story slide with promo code BARK20',
  },
  {
    label: 'Specialty Coffee (Denver)',
    title: 'Single-Origin Ethiopian Cold Brew Roasters',
    desc: 'Artisanal micro-roastery specializing in single-origin light roasts for pour-over and cold brew. Transparent direct trade sourcing.',
    niches: ['Coffee & Beverage', 'Food & Dining', 'Kitchen Gadgets'],
    platforms: ['youtube', 'instagram'] as PlatformType[],
    location: 'Denver, Colorado',
    budget: 85,
    deliverables: '1 YouTube Short brewing recipe + 1 Instagram Reel tagging our roastery',
  },
  {
    label: 'Dev Productivity App',
    title: 'FocusFlow: Minimalist Pomodoro & Git Tracker',
    desc: 'Lightweight desktop app for software engineers and remote workers that syncs GitHub issues with 25-minute deep work intervals.',
    niches: ['Tech & Gadgets', 'Productivity', 'Remote Work', 'SaaS Tools'],
    platforms: ['youtube', 'instagram'] as PlatformType[],
    location: 'Worldwide',
    budget: 110,
    deliverables: '1 60s desk setup screen demo + 1 link in bio with coupon code FLOW30',
  },
  {
    label: 'Barrier Cream (Chicago)',
    title: 'Ceramide Barrier Recovery Balm',
    desc: 'Fragrance-free, dermatologist-formulated soothing balm for eczema-prone and sensitive skin. Zero parabens or essential oils.',
    niches: ['Skincare', 'Clean Beauty', 'Dermatology & Science'],
    platforms: ['instagram', 'tiktok'] as PlatformType[],
    location: 'Chicago, Illinois',
    budget: 100,
    deliverables: '1 TikTok ingredient breakdown + texture swatch video',
  },
];

export const CampaignCreator: React.FC<CampaignCreatorProps> = ({ onSearch, isLoading }) => {
  const [businessName, setBusinessName] = useState('GreenBite Botanicals');
  const [title, setTitle] = useState('Eco-friendly Vegan Dog Dental Chews Launch');
  const [description, setDescription] = useState(
    'Handmade, eco-friendly vegan dental chew treats made with pea protein and mint in Austin, TX. Biodegradable packaging, zero artificial preservatives.'
  );
  const [nichesInput, setNichesInput] = useState('Pets, Sustainability, Vegan Living, Austin');
  const [targetPlatforms, setTargetPlatforms] = useState<PlatformType[]>(['instagram', 'tiktok']);
  const [location, setLocation] = useState('Austin, Texas');
  const [budget, setBudget] = useState(80);
  const [deliverables, setDeliverables] = useState(
    '1 60s Reel/TikTok showing dog taste test + 1 Story slide with promo code BARK20'
  );

  const [isEnhancing, setIsEnhancing] = useState(false);
  const [aiTip, setAiTip] = useState<string | null>(null);

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setTitle(preset.title);
    setDescription(preset.desc);
    setNichesInput(preset.niches.join(', '));
    setTargetPlatforms(preset.platforms);
    setLocation(preset.location);
    setBudget(preset.budget);
    setDeliverables(preset.deliverables);
    setAiTip(`Loaded example brief: ${preset.label}`);
  };

  const handleAiEnhance = async () => {
    if (!description.trim()) return;
    setIsEnhancing(true);
    setAiTip(null);
    try {
      const res = await fetch('/api/enhance-brief', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });
      const data = await res.json();
      if (data.enhancements) {
        const enh = data.enhancements;
        setNichesInput(enh.suggestedNiches.join(', '));
        setDeliverables(enh.suggestedDeliverables);
        setBudget(enh.recommendedBudgetMin || 75);
        setAiTip(`Suggested budget: $${enh.recommendedBudgetMin}–$${enh.recommendedBudgetMax}. Target audience: ${enh.targetAudienceSummary}`);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsEnhancing(false);
    }
  };

  const togglePlatform = (p: PlatformType) => {
    if (targetPlatforms.includes(p)) {
      if (targetPlatforms.length > 1) {
        setTargetPlatforms(targetPlatforms.filter(item => item !== p));
      }
    } else {
      setTargetPlatforms([...targetPlatforms, p]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const campaign: Campaign = {
      id: `camp-${Date.now()}`,
      businessId: 'biz-current',
      businessName,
      title,
      productDescription: description,
      targetNiches: nichesInput.split(',').map(n => n.trim()).filter(Boolean),
      targetPlatforms,
      targetLocation: location,
      budgetPerDeliverable: budget,
      deliverablesRequired: deliverables,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    onSearch(campaign);
  };

  return (
    <div className="bg-neutral-900 rounded-xl p-5 sm:p-6 border border-neutral-800">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5 pb-4 border-b border-neutral-800">
        <div>
          <h2 className="text-base font-semibold text-white">
            Campaign Brief
          </h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Fill in your product details and budget to rank matching creators.
          </p>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-neutral-500 mr-1">Examples:</span>
          {PRESETS.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyPreset(p)}
              className="text-xs px-2.5 py-1 rounded-md bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              Business / Brand Name
            </label>
            <input
              type="text"
              value={businessName}
              onChange={e => setBusinessName(e.target.value)}
              required
              className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="e.g. GreenBite Botanicals"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              Campaign Title
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
              placeholder="e.g. Eco Dog Dental Treats Launch"
            />
          </div>
        </div>

        {/* Product Description */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-medium text-neutral-300">
              Product Description
            </label>
            <button
              type="button"
              onClick={handleAiEnhance}
              disabled={isEnhancing || !description}
              className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 px-2.5 py-1 rounded-md transition-colors disabled:opacity-50"
            >
              <Wand2 className={`w-3.5 h-3.5 ${isEnhancing ? 'animate-spin' : ''}`} />
              <span>{isEnhancing ? 'Suggesting...' : 'Suggest Niches & Budget'}</span>
            </button>
          </div>
          <textarea
            rows={3}
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
            className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500 resize-y"
            placeholder="Describe what your product is, who it is for, and what makes it stand out..."
          />
          {aiTip && (
            <p className="mt-1.5 text-xs text-blue-300 bg-blue-950/50 border border-blue-800/60 px-3 py-2 rounded-lg">
              {aiTip}
            </p>
          )}
        </div>

        {/* Row of Controls: Budget, Platforms, Location */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          
          {/* Budget Slider */}
          <div className="bg-neutral-950 p-3.5 rounded-lg border border-neutral-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-neutral-300 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-blue-500" />
                Budget per post
              </span>
              <span className="text-sm font-semibold text-blue-400 tabular-nums">${budget}</span>
            </div>
            <input
              type="range"
              min={20}
              max={250}
              step={5}
              value={budget}
              onChange={e => setBudget(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-neutral-500 mt-1">
              <span>$20</span>
              <span>$100</span>
              <span>$250</span>
            </div>
          </div>

          {/* Target Platforms */}
          <div className="bg-neutral-950 p-3.5 rounded-lg border border-neutral-800">
            <span className="block text-xs font-medium text-neutral-300 mb-2">
              Platforms
            </span>
            <div className="flex items-center gap-1.5">
              {(['instagram', 'tiktok', 'youtube', 'facebook'] as PlatformType[]).map(p => {
                const active = targetPlatforms.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePlatform(p)}
                    className={`flex-1 py-1.5 px-2 rounded-md text-xs font-medium border transition-colors text-center ${
                      active
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200 hover:border-neutral-700'
                    }`}
                  >
                    {p === 'youtube' ? 'YT' : p === 'instagram' ? 'IG' : p === 'tiktok' ? 'TikTok' : 'FB'}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-neutral-500 mt-2">Select one or more channels</p>
          </div>

          {/* Location Targeting */}
          <div className="bg-neutral-950 p-3.5 rounded-lg border border-neutral-800 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-neutral-300 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-blue-500" />
                  Target Location
                </span>
              </div>
              <input
                type="text"
                list="popular-locations"
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="e.g. Austin, Texas"
                className="w-full px-2.5 py-1.5 bg-neutral-900 border border-neutral-800 rounded-md text-white text-xs focus:outline-none focus:border-blue-500"
              />
              <datalist id="popular-locations">
                <option value="Austin, Texas" />
                <option value="Denver, Colorado" />
                <option value="Seattle, Washington" />
                <option value="Chicago, Illinois" />
                <option value="Brooklyn, New York" />
                <option value="San Francisco, California" />
                <option value="Portland, Oregon" />
                <option value="Atlanta, Georgia" />
                <option value="Columbus, Ohio" />
                <option value="Salt Lake City, Utah" />
                <option value="San Jose, California" />
                <option value="Worldwide" />
              </datalist>

              <div className="flex flex-wrap items-center gap-1 mt-2">
                {['Austin, TX', 'Denver, CO', 'Seattle, WA', 'Chicago, IL', 'New York, NY', 'Any'].map(city => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setLocation(city === 'Any' ? 'Any' : city.replace(', TX', ', Texas').replace(', CO', ', Colorado').replace(', WA', ', Washington').replace(', IL', ', Illinois').replace(', NY', ', New York'))}
                    className="text-[11px] px-2 py-0.5 rounded bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-400 hover:text-neutral-200 transition-colors"
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Deliverables & Niches */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              Niches & Keywords (comma-separated)
            </label>
            <input
              type="text"
              value={nichesInput}
              onChange={e => setNichesInput(e.target.value)}
              className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white text-xs focus:outline-none focus:border-blue-500"
              placeholder="e.g. Pets, Sustainability, Dog Health, Austin"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-300 mb-1">
              Deliverables Required
            </label>
            <input
              type="text"
              value={deliverables}
              onChange={e => setDeliverables(e.target.value)}
              className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white text-xs focus:outline-none focus:border-blue-500"
              placeholder="e.g. 1 60s Reel/TikTok + 1 Story link"
            />
          </div>
        </div>

        {/* Submit Search Button */}
        <div className="pt-1 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto py-2.5 px-5 rounded-lg font-medium text-sm bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            <span>{isLoading ? 'Matching Creators...' : 'Find Matching Creators'}</span>
          </button>
        </div>

      </form>

    </div>
  );
};
