'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { CampaignCreator } from '@/components/CampaignCreator';
import { MatchCard } from '@/components/MatchCard';
import { PitchGeneratorModal } from '@/components/PitchGeneratorModal';
import { CreatorStudio } from '@/components/CreatorStudio';
import { CreatorOnboardingModal } from '@/components/CreatorOnboardingModal';
import { EscrowTracker } from '@/components/EscrowTracker';
import { LiveSocialSearch } from '@/components/LiveSocialSearch';
import { CompareDrawer } from '@/components/CompareDrawer';
import { Campaign, CreatorMatch, CreatorProfile, Pitch, UserRole } from '@/types';
import { localStore } from '@/lib/supabase';
import { matchCreatorsWithCampaign } from '@/lib/rag';
import { ArrowUpDown, Search, ShieldCheck, Users, CheckCircle2, MapPin, Filter, Globe, Briefcase } from 'lucide-react';

export default function Home() {
  const [role, setRole] = useState<UserRole>('business');
  const [businessTab, setBusinessTab] = useState<'live_search' | 'campaign'>('live_search');
  const [creators, setCreators] = useState<CreatorProfile[]>([]);
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [matches, setMatches] = useState<CreatorMatch[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [comparedCreators, setComparedCreators] = useState<CreatorProfile[]>([]);

  const [activeCampaign, setActiveCampaign] = useState<Campaign>({
    id: 'camp-default',
    businessId: 'biz-default',
    businessName: 'GreenBite Botanicals',
    title: 'Eco-friendly Vegan Dog Dental Chews Launch',
    productDescription: 'Handmade, eco-friendly vegan dental chew treats made with pea protein and mint in Austin, TX. Biodegradable packaging, zero artificial preservatives.',
    targetNiches: ['Pets', 'Sustainability', 'Vegan Living'],
    targetPlatforms: ['instagram', 'tiktok'],
    targetLocation: 'Austin, Texas',
    budgetPerDeliverable: 80,
    deliverablesRequired: '1 60s Reel/TikTok showing dog taste test + 1 Story slide with promo code BARK20',
    status: 'active',
    createdAt: new Date().toISOString(),
  });

  const [selectedNiche, setSelectedNiche] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [onlyTargetLocation, setOnlyTargetLocation] = useState<boolean>(false);
  const [maxBudgetFilter, setMaxBudgetFilter] = useState<number>(500);
  const [onlyBarter, setOnlyBarter] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'match' | 'engagement' | 'rate' | 'reach'>('match');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [selectedPitchMatch, setSelectedPitchMatch] = useState<CreatorMatch | null>(null);
  const [isCreatorModalOpen, setIsCreatorModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const loadedCreators = localStore.getCreators();
    const loadedPitches = localStore.getPitches();
    setCreators(loadedCreators);
    setPitches(loadedPitches);

    runMatch(activeCampaign, loadedCreators);
  }, []);

  const runMatch = async (campaign: Campaign, creatorPool: CreatorProfile[]) => {
    setIsSearching(true);
    setActiveCampaign(campaign);
    try {
      // Fetch live real-world creators matching the campaign's topic/niches
      const liveQuery = campaign.targetNiches.slice(0, 2).join(' ') || campaign.title;
      const livePlatforms = campaign.targetPlatforms.includes('youtube') ? ['youtube', 'bluesky'] : ['youtube', 'bluesky'];
      let poolToRank = creatorPool;

      try {
        const liveRes = await fetch('/api/social-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: liveQuery, platforms: livePlatforms, limit: 6 }),
        });
        const liveData = await liveRes.json();
        if (Array.isArray(liveData.creators) && liveData.creators.length > 0) {
          poolToRank = liveData.creators;
        }
      } catch (liveErr) {
        console.warn('Live social search unavailable, using fallback pool:', liveErr);
      }

      const res = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ campaign, creators: poolToRank }),
      });
      const data = await res.json();
      if (data.matches) {
        setMatches(data.matches);
      } else {
        const computed = await matchCreatorsWithCampaign(campaign, poolToRank);
        setMatches(computed);
      }
    } catch (err) {
      console.warn('API route fallback to local RAG:', err);
      const computed = await matchCreatorsWithCampaign(campaign, creatorPool);
      setMatches(computed);
    } finally {
      setIsSearching(false);
    }
  };

  const handleRefreshStore = () => {
    setPitches(localStore.getPitches());
    setCreators(localStore.getCreators());
  };

  const handlePitchSent = () => {
    handleRefreshStore();
  };

  const handleCreatorAdded = () => {
    const updated = localStore.getCreators();
    setCreators(updated);
    runMatch(activeCampaign, updated);
  };

  const handleToggleCompare = (creator: CreatorProfile) => {
    setComparedCreators(prev => {
      const exists = prev.some(c => c.id === creator.id);
      if (exists) return prev.filter(c => c.id !== creator.id);
      if (prev.length >= 5) return [...prev.slice(1), creator];
      return [...prev, creator];
    });
  };

  const handleDraftPitchForLiveCreator = (creator: CreatorProfile) => {
    setSelectedPitchMatch({
      creator,
      score: {
        semanticScore: 85,
        nicheAlignment: 80,
        locationScore: 80,
        budgetCompatibility: 85,
        engagementBoost: 80,
        totalScore: 82,
        matchReason: `Live ${creator.sourcePlatform || 'social'} profile`,
        highlightedKeywords: creator.niches,
      },
    });
  };

  const allNiches = ['All', 'Pets', 'Sustainability', 'Coffee & Beverage', 'Tech & Gadgets', 'Skincare', 'Fitness', 'Sustainable Fashion', 'Food & Dining'];
  const allLocations = ['All', 'Austin, Texas', 'Denver, Colorado', 'Seattle, Washington', 'Chicago, Illinois', 'Brooklyn, New York', 'San Francisco, California', 'Portland, Oregon', 'Atlanta, Georgia', 'Columbus, Ohio', 'Salt Lake City, Utah', 'San Jose, California'];

  const filteredMatches = matches
    .filter(({ creator }) => {
      if (onlyTargetLocation && activeCampaign.targetLocation && !['any', 'worldwide', 'global'].includes(activeCampaign.targetLocation.toLowerCase())) {
        const targetTokens = activeCampaign.targetLocation.toLowerCase().replace(/[^a-z0-9]/g, ' ').split(/\s+/).filter(t => t.length > 2);
        const creatorLoc = creator.location.toLowerCase();
        const matchesTarget = targetTokens.some(t => creatorLoc.includes(t));
        if (!matchesTarget) return false;
      }

      if (selectedLocation !== 'All') {
        const targetCity = selectedLocation.toLowerCase().split(',')[0].trim();
        const creatorLoc = creator.location.toLowerCase();
        if (!creatorLoc.includes(targetCity)) {
          return false;
        }
      }

      if (selectedNiche !== 'All' && !creator.niches.some(n => n.toLowerCase().includes(selectedNiche.toLowerCase()))) {
        return false;
      }
      if (creator.ratePerPost > maxBudgetFilter) {
        return false;
      }
      if (onlyBarter && !creator.barterAccepted) {
        return false;
      }
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = creator.name.toLowerCase().includes(query);
        const matchesBio = creator.bio.toLowerCase().includes(query);
        const matchesLoc = creator.location.toLowerCase().includes(query);
        const matchesNiche = creator.niches.some(n => n.toLowerCase().includes(query));
        if (!matchesName && !matchesBio && !matchesLoc && !matchesNiche) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'match') return b.score.totalScore - a.score.totalScore;
      if (sortBy === 'engagement') return b.creator.avgEngagementRate - a.creator.avgEngagementRate;
      if (sortBy === 'rate') return a.creator.ratePerPost - b.creator.ratePerPost;
      if (sortBy === 'reach') return b.creator.totalReach - a.creator.totalReach;
      return 0;
    });

  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100">
      
      <Navbar
        currentRole={role}
        onRoleChange={setRole}
        onOpenCreatorOnboarding={() => setIsCreatorModalOpen(true)}
        activePitchesCount={pitches.filter(p => p.status === 'sent').length}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        
        {role === 'business' && (
          <div className="space-y-6">
            
            {/* Page Intro */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-1">
              <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">
                  Search &amp; compare real-world creators
                </h1>
                <p className="text-sm text-neutral-400 mt-1">
                  Look up live profiles across social platforms and compare followers, following, subscribers, and views.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400">
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-blue-500" />
                  Live social metrics
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  Side-by-side comparison
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-500" />
                  Escrow payout protection
                </span>
              </div>
            </div>

            {/* Sub-navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-neutral-800 pb-3">
              <button
                type="button"
                onClick={() => setBusinessTab('live_search')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  businessTab === 'live_search'
                    ? 'bg-blue-600 text-white'
                    : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:text-white'
                }`}
              >
                <Globe className="w-4 h-4" />
                <span>Live Social Search</span>
              </button>
              <button
                type="button"
                onClick={() => setBusinessTab('campaign')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                  businessTab === 'campaign'
                    ? 'bg-blue-600 text-white'
                    : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:text-white'
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>Campaign Matchmaker &amp; Escrow</span>
              </button>
            </div>

            {/* Side-by-Side Comparison Drawer */}
            <CompareDrawer
              creators={comparedCreators}
              onRemove={id => setComparedCreators(prev => prev.filter(c => c.id !== id))}
              onClear={() => setComparedCreators([])}
            />

            {businessTab === 'live_search' && (
              <LiveSocialSearch
                comparedIds={comparedCreators.map(c => c.id)}
                onToggleCompare={handleToggleCompare}
                onDraftPitch={handleDraftPitchForLiveCreator}
              />
            )}

            {businessTab === 'campaign' && (
              <div className="space-y-6">
                {/* Campaign Creator Form */}
                <CampaignCreator
                  onSearch={campaign => runMatch(campaign, creators)}
                  isLoading={isSearching}
                />

            {/* Filter & Sorting Controls */}
            <div className="bg-neutral-900 p-4 rounded-xl border border-neutral-800 space-y-3">
              
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                
                {/* Search Bar */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search creators by city, topic, or handle..."
                    className="w-full pl-9 pr-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Sort & Rate Limit */}
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  
                  <div className="flex items-center gap-2 bg-neutral-950 px-3 py-1.5 rounded-lg border border-neutral-800">
                    <span className="text-neutral-400">Max rate:</span>
                    <span className="font-semibold text-blue-400 tabular-nums">${maxBudgetFilter}</span>
                    <input
                      type="range"
                      min={30}
                      max={500}
                      step={10}
                      value={maxBudgetFilter}
                      onChange={e => setMaxBudgetFilter(Number(e.target.value))}
                      className="w-20 accent-blue-500 cursor-pointer"
                    />
                  </div>

                  <label className="flex items-center gap-1.5 bg-neutral-950 px-3 py-1.5 rounded-lg border border-neutral-800 cursor-pointer text-neutral-300 hover:border-neutral-700 transition-colors">
                    <input
                      type="checkbox"
                      checked={onlyBarter}
                      onChange={e => setOnlyBarter(e.target.checked)}
                      className="accent-blue-500 rounded"
                    />
                    <span>Barter / gifting only</span>
                  </label>

                  <div className="flex items-center gap-1.5 bg-neutral-950 px-3 py-1.5 rounded-lg border border-neutral-800">
                    <ArrowUpDown className="w-3.5 h-3.5 text-neutral-400" />
                    <select
                      value={sortBy}
                      onChange={e => setSortBy(e.target.value as any)}
                      className="bg-transparent text-neutral-200 font-medium focus:outline-none cursor-pointer"
                    >
                      <option value="match" className="bg-neutral-900">Best Match</option>
                      <option value="engagement" className="bg-neutral-900">Highest Engagement</option>
                      <option value="rate" className="bg-neutral-900">Lowest Rate First</option>
                      <option value="reach" className="bg-neutral-900">Largest Audience</option>
                    </select>
                  </div>

                </div>

              </div>

              {/* Niche Tag Buttons */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-none">
                <span className="text-xs text-neutral-500 mr-1 flex items-center gap-1 flex-shrink-0">
                  <Filter className="w-3 h-3" /> Niche:
                </span>
                {allNiches.map(niche => (
                  <button
                    key={niche}
                    onClick={() => setSelectedNiche(niche)}
                    className={`text-xs px-2.5 py-1 rounded-md whitespace-nowrap transition-colors ${
                      selectedNiche === niche
                        ? 'bg-blue-600 text-white font-medium'
                        : 'bg-neutral-950 text-neutral-400 border border-neutral-800 hover:text-neutral-200 hover:border-neutral-700'
                    }`}
                  >
                    {niche}
                  </button>
                ))}
              </div>

              {/* City Filter Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-neutral-800">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  <span className="text-xs text-neutral-500 mr-1 flex items-center gap-1 flex-shrink-0">
                    <MapPin className="w-3 h-3 text-blue-500" /> City:
                  </span>
                  {allLocations.map(loc => {
                    const isTargetMatch = activeCampaign.targetLocation && loc.toLowerCase().includes(activeCampaign.targetLocation.toLowerCase().split(',')[0]);
                    return (
                      <button
                        key={loc}
                        onClick={() => setSelectedLocation(loc)}
                        className={`text-xs px-2.5 py-1 rounded-md whitespace-nowrap transition-colors flex items-center gap-1 ${
                          selectedLocation === loc
                            ? 'bg-blue-600 text-white font-medium'
                            : isTargetMatch
                            ? 'bg-blue-950/60 text-blue-300 border border-blue-700/60 hover:bg-blue-950'
                            : 'bg-neutral-950 text-neutral-400 border border-neutral-800 hover:text-neutral-200 hover:border-neutral-700'
                        }`}
                      >
                        <span>{loc === 'All' ? 'All Cities' : loc.split(',')[0]}</span>
                      </button>
                    );
                  })}
                </div>

                {activeCampaign.targetLocation && !['any', 'worldwide', 'global'].includes(activeCampaign.targetLocation.toLowerCase()) && (
                  <label className="flex items-center gap-1.5 text-xs text-neutral-300 bg-neutral-950 border border-neutral-800 px-2.5 py-1 rounded-md cursor-pointer whitespace-nowrap self-start sm:self-auto">
                    <input
                      type="checkbox"
                      checked={onlyTargetLocation}
                      onChange={e => setOnlyTargetLocation(e.target.checked)}
                      className="accent-blue-500 rounded"
                    />
                    <span>Only {activeCampaign.targetLocation.split(',')[0]}</span>
                  </label>
                )}
              </div>

            </div>

            {/* Results Grid Header */}
            <div className="flex items-center justify-between pt-2">
              <div>
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <span>Matched Creators</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-950 text-blue-300 border border-blue-800/60 font-medium tabular-nums">
                    {filteredMatches.length}
                  </span>
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Ranked by relevance, engagement rate, and budget fit for &ldquo;{activeCampaign.title}&rdquo;.
                </p>
              </div>
            </div>

            {/* Creator Cards Grid */}
            {filteredMatches.length === 0 ? (
              <div className="p-10 text-center rounded-xl bg-neutral-900 border border-neutral-800 space-y-1.5">
                <p className="text-sm font-medium text-neutral-200">No creators matched your current filters.</p>
                <p className="text-xs text-neutral-500">Try raising your max rate or selecting &ldquo;All&rdquo; niches.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredMatches.map(match => (
                  <MatchCard
                    key={match.creator.id}
                    match={match}
                    campaign={activeCampaign}
                    onOpenPitch={m => setSelectedPitchMatch(m)}
                    isCompared={comparedCreators.some(c => c.id === match.creator.id)}
                    onToggleCompare={handleToggleCompare}
                  />
                ))}
              </div>
            )}

                {/* Escrow & Campaign Management Section */}
                <EscrowTracker
                  pitches={pitches}
                  onUpdate={handleRefreshStore}
                />
              </div>
            )}

          </div>
        )}

        {/* CREATOR STUDIO VIEW */}
        {role === 'creator' && (
          <CreatorStudio
            creators={creators}
            pitches={pitches}
            onPitchUpdate={handleRefreshStore}
          />
        )}

      </main>

      {/* Pitch Generator Modal */}
      {selectedPitchMatch && (
        <PitchGeneratorModal
          match={selectedPitchMatch}
          campaign={activeCampaign}
          onClose={() => setSelectedPitchMatch(null)}
          onPitchSent={handlePitchSent}
        />
      )}

      {/* Creator Onboarding Modal */}
      <CreatorOnboardingModal
        isOpen={isCreatorModalOpen}
        onClose={() => setIsCreatorModalOpen(false)}
        onCreatorAdded={handleCreatorAdded}
      />

      {/* Footer */}
      <footer className="border-t border-neutral-800 bg-neutral-950 py-5 mt-12 text-center text-xs text-neutral-500">
        <p>InfluencerConnect &mdash; Micro-influencer discovery and escrow payouts for small businesses</p>
      </footer>

    </div>
  );
}
