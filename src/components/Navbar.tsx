'use client';

import React from 'react';
import { UserRole } from '@/types';
import { Building2, UserCheck, ShieldCheck, Plus } from 'lucide-react';

interface NavbarProps {
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  onOpenCreatorOnboarding: () => void;
  activePitchesCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onRoleChange,
  onOpenCreatorOnboarding,
  activePitchesCount,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-neutral-950 border-b border-neutral-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
            IC
          </div>
          <div>
            <span className="font-semibold text-base tracking-tight text-white">
              Influencer<span className="text-blue-500">Connect</span>
            </span>
            <p className="text-[11px] text-neutral-400 hidden sm:block leading-none mt-0.5">
              Micro-influencer marketplace for small businesses
            </p>
          </div>
        </div>

        {/* Center: Role Switcher */}
        <div className="flex items-center bg-neutral-900 p-1 rounded-lg border border-neutral-800">
          <button
            onClick={() => onRoleChange('business')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors ${
              currentRole === 'business'
                ? 'bg-blue-600 text-white'
                : 'text-neutral-400 hover:text-neutral-100'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>For Businesses</span>
          </button>
          <button
            onClick={() => onRoleChange('creator')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors ${
              currentRole === 'creator'
                ? 'bg-blue-600 text-white'
                : 'text-neutral-400 hover:text-neutral-100'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Creator Studio</span>
            {activePitchesCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-semibold rounded-full bg-blue-500 text-white leading-none">
                {activePitchesCount}
              </span>
            )}
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-neutral-400">
            <ShieldCheck className="w-4 h-4 text-blue-500" />
            <span>Escrow protected</span>
          </div>

          <button
            onClick={onOpenCreatorOnboarding}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-neutral-700 text-neutral-200 bg-neutral-900 hover:bg-neutral-800 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Join as</span> Creator
          </button>
        </div>

      </div>
    </header>
  );
};
