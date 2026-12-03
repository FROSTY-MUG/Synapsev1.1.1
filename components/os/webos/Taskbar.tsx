'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LayoutGrid, Mic } from 'lucide-react';
import { AppDefinition, AppId } from './AppRegistry';

interface TaskbarProps {
  openApps: AppId[];
  activeApp: AppId | null;
  minimizedApps: AppId[];
  onAppClick: (appId: AppId) => void;
  onStartClick: () => void;
  isStartOpen: boolean;
  apps: AppDefinition[];
}

export default function Taskbar({
  openApps,
  activeApp,
  minimizedApps,
  onAppClick,
  onStartClick,
  isStartOpen,
  apps
}: TaskbarProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const pinnedApps: AppId[] = [
    'dashboard',
    'spendsense',
    'predictivear',
    'fpnastudio',
    'taxpilot',
    'vendoriq',
    'investiq',
    'explorer',
    'terminal',
    'calculator',
    'calendar',
    'notes',
    'music',
    'skills',
    'aibrain',
    'settings'
  ];

  const dockApps = Array.from(new Set([...pinnedApps, ...openApps]));

  return (
    <div className="fixed bottom-1.5 sm:bottom-3 left-0 right-0 h-16 sm:h-20 flex items-end justify-center px-2 sm:px-4 z-[160] pointer-events-none max-w-full pb-safe">
      <motion.div 
        className="macos-glass px-2 sm:px-3.5 py-1.5 sm:py-2.5 rounded-2xl sm:rounded-3xl flex items-center gap-1.5 sm:gap-3 shadow-[0_24px_60px_rgba(0,0,0,0.8)] pointer-events-auto border border-white/20 relative max-w-[96vw] overflow-x-auto no-scrollbar snap-x"
        initial={{ y: 60, opacity: 0, scale: 0.9 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', damping: 20, stiffness: 220 }}
      >
        {/* Launchpad Button */}
        <div
          className="relative group flex flex-col items-center cursor-pointer shrink-0"
          onClick={onStartClick}
        >
          <div className="relative flex flex-col items-center">
            <button
              className={`w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-[14px] transition-all duration-300 border ${
                isStartOpen
                  ? 'bg-white/20 border-white/25 scale-105 shadow-lg'
                  : 'bg-white/10 border-white/10 hover:bg-white/20 hover:scale-105 hover:border-white/20'
              }`}
            >
              <LayoutGrid size={22} className="text-white drop-shadow-md" />
            </button>
          </div>

          <div className="hidden md:block absolute -top-14 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/95 backdrop-blur-xl border border-white/20 rounded-xl text-xs font-black text-white uppercase tracking-wider whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none shadow-2xl z-50">
            LAUNCHPAD
          </div>
        </div>

        <div className="w-0.5 h-7 sm:h-8 bg-white/20 mx-0.5 sm:mx-1 shrink-0" />

        {/* Dock Icons Container */}
        <div className="flex items-center gap-2 sm:gap-3.5">
          {dockApps.map((appId, idx) => {
            const app = apps.find(a => a.id === appId);
            if (!app) return null;

            const isOpen = openApps.includes(appId);
            const isActive = activeApp === appId;
            const isMinimized = minimizedApps.includes(appId);

            let scale = 1;
            if (hoveredIndex !== null) {
              const distance = Math.abs(hoveredIndex - idx);
              if (distance === 0) scale = 1.22;
              else if (distance === 1) scale = 1.1;
            }

            return (
              <div
                key={appId}
                className="relative group flex flex-col items-center cursor-pointer pb-2 shrink-0"
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() => onAppClick(appId)}
              >
                <motion.div
                  animate={{ scale }}
                  transition={{ type: 'spring', damping: 18, stiffness: 320 }}
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-[14px] ${app.color} flex items-center justify-center border-white/15 shadow-lg transition-colors will-change-transform ${
                    isActive ? 'shadow-white/20' : 'hover:border-white/35'
                  } ${isMinimized ? 'opacity-50' : 'opacity-100'}`}
                >
                  <app.icon size={22} className="text-white drop-shadow-md sm:size-[26px]" />
                </motion.div>

                {isOpen && (
                  <div
                    className={`absolute bottom-0 w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full transition-all duration-300 ${
                      isActive ? 'bg-cyan-300 shadow-[0_0_12px_#67e8f9]' : 'bg-white/70'
                    }`}
                  />
                )}

                <div className="hidden md:block absolute -top-14 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/95 backdrop-blur-xl border border-white/20 rounded-xl text-xs font-black text-white uppercase tracking-wider whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none shadow-2xl z-50">
                  {app.name.toUpperCase()}
                </div>
              </div>
            );
          })}
        </div>

        <div className="w-0.5 h-7 sm:h-8 bg-white/20 mx-0.5 sm:mx-1 shrink-0" />

        {/* Voice AI Dock Button */}
        <div
          className="relative group flex flex-col items-center cursor-pointer shrink-0"
          onClick={() => onAppClick('voice')}
        >
          <div className="relative flex flex-col items-center">
            <button
              className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-[14px] bg-gradient-to-tr from-cyan-500 via-blue-600 to-indigo-600 border-white/20 shadow-lg hover:scale-105 active:scale-95 transition-transform duration-200"
            >
              <Mic size={22} className="text-white/90 sm:size-[26px]" />
            </button>
          </div>

          <div className="hidden md:block absolute -top-14 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/95 backdrop-blur-xl border border-white/20 rounded-xl text-xs font-black text-white uppercase tracking-wider whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none shadow-2xl z-50">
            SYNAPSE VOICE
          </div>
        </div>
      </motion.div>
    </div>
  );
}
