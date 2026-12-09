'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
  const pinnedApps: AppId[] = ['dashboard', 'skills', 'aibrain', 'calculator', 'calendar', 'notes'];
  const taskbarApps = Array.from(new Set([...pinnedApps, ...openApps]));

  return (
    <div className="fixed bottom-3 sm:bottom-6 left-0 right-0 flex items-center justify-center px-2 sm:px-4 z-[100] pointer-events-none pb-safe">
      <div className="bg-black/40 backdrop-blur-[40px] border border-white/10 px-3 sm:px-4 py-2 sm:py-3 rounded-2xl sm:rounded-[32px] flex items-end gap-2 sm:gap-3 shadow-[0_30px_100px_rgba(0,0,0,0.8)] pointer-events-auto relative max-w-[96vw] overflow-x-auto no-scrollbar group/taskbar">
        <div className="absolute inset-0 bg-gradient-to-t from-white/5 to-transparent pointer-events-none" />
        
        {/* Start Button / Launchpad */}
        <button 
          onClick={onStartClick}
          className={`relative group flex items-center justify-center rounded-2xl transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] origin-bottom ${isStartOpen ? 'w-16 h-16 bg-white/20 shadow-2xl' : 'w-14 h-14 hover:w-20 hover:h-20 hover:bg-white/10 active:scale-90'}`}
        >
          <div className="grid grid-cols-2 gap-1 p-2">
            <div className="w-2.5 h-2.5 bg-blue-500 rounded-[2px] shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-[2px] shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
            <div className="w-2.5 h-2.5 bg-amber-500 rounded-[2px] shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
            <div className="w-2.5 h-2.5 bg-rose-500 rounded-[2px] shadow-[0_0_10px_rgba(244,63,94,0.5)]" />
          </div>
          {/* Tooltip */}
          <div className="absolute -top-14 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/90 backdrop-blur-2xl border border-white/10 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none shadow-2xl translate-y-4 group-hover:translate-y-0 text-white">
            Launchpad
          </div>
        </button>

        <div className="w-[1px] h-10 bg-white/10 mx-2 self-center" />

        {/* Open Apps */}
        <div className="flex items-end gap-3">
          {taskbarApps.map((appId) => {
            const app = apps.find(a => a.id === appId);
            if (!app) return null;
            const isOpen = openApps.includes(appId);
            const isActive = activeApp === appId;
            const isMinimized = minimizedApps.includes(appId);

            return (
              <button
                key={appId}
                onClick={() => onAppClick(appId)}
                className={`relative group flex items-center justify-center rounded-2xl transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] origin-bottom ${isActive ? 'w-16 h-16 bg-white/10 shadow-2xl' : 'w-14 h-14 hover:w-20 hover:h-20 hover:bg-white/5 active:scale-90'}`}
              >
                <div className={`w-full h-full flex items-center justify-center rounded-[24%] ${app.color} shadow-inner relative overflow-hidden transition-all duration-500 group-hover:rotate-6 group-hover:scale-110`}>
                  <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-black/20 pointer-events-none" />
                  <app.icon 
                    size={28} 
                    className={`text-white transition-all duration-500 drop-shadow-2xl ${isMinimized ? 'opacity-40 scale-75 grayscale blur-[1px]' : 'opacity-100 scale-100'}`} 
                  />
                </div>
                
                {/* Active Indicator (macOS style dot) */}
                {isOpen && (
                  <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-white transition-all duration-500 shadow-[0_0_12px_rgba(255,255,255,0.8)] ${isActive ? 'scale-125 opacity-100' : 'scale-100 opacity-40'}`} />
                )}
                
                {/* Tooltip */}
                <div className="absolute -top-14 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/90 backdrop-blur-2xl border border-white/10 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none shadow-2xl translate-y-4 group-hover:translate-y-0 text-white">
                  {app.name}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
