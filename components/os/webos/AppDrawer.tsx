'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, LogOut, Lock } from 'lucide-react';
import { AppDefinition, AppId } from './AppRegistry';

interface AppDrawerProps {
  isOpen: boolean;
  apps: AppDefinition[];
  onAppClick: (appId: AppId) => void;
  onSignOut: () => void;
  onLock: () => void;
  user: any;
}

export default function AppDrawer({
  isOpen,
  apps,
  onAppClick,
  onSignOut,
  onLock,
}: AppDrawerProps) {
  const [search, setSearch] = useState('');

  const filteredApps = apps.filter((app) =>
    app.name.toLowerCase().includes(search.toLowerCase())
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onAppClick('close-drawer' as any);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onAppClick]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Application Launcher"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 bg-[#020617]/80 backdrop-blur-3xl z-[150] flex flex-col pointer-events-auto"
          onClick={() => onAppClick('close-drawer' as any)}
        >
          {/* Search Bar */}
          <div
            className="w-full flex justify-center pt-16 sm:pt-24 pb-6 sm:pb-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative group w-full max-w-xl px-4 sm:px-6">
              <Search
                aria-hidden="true"
                className="absolute left-8 sm:left-11 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-400 transition-colors duration-200"
                size={22}
              />
              <label htmlFor="synapse-app-search" className="sr-only">
                Search applications and files
              </label>
              <input
                id="synapse-app-search"
                type="text"
                placeholder="Search apps & commands..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-14 sm:h-16 pl-12 sm:pl-14 pr-6 bg-slate-900/70 border border-slate-700/60 rounded-2xl text-lg sm:text-xl font-semibold tracking-tight text-slate-50 placeholder:text-slate-500 focus:bg-slate-900 focus:border-cyan-400/70 transition-colors shadow-2xl"
                autoFocus
              />
            </div>
          </div>

          {/* Apps Grid */}
          <div
            className="flex-1 overflow-y-auto px-4 sm:px-10 md:px-16 py-4 sm:py-6 pb-24 custom-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-w-6xl mx-auto grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-x-4 gap-y-6 sm:gap-x-8 sm:gap-y-10">
              {filteredApps.map((app) => (
                <button
                  key={app.id}
                  onClick={() => onAppClick(app.id)}
                  className="flex flex-col items-center gap-2.5 sm:gap-3 rounded-2xl p-2 transition-transform duration-150 group hover:-translate-y-1 active:scale-95 cursor-pointer"
                >
                  <div
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-[22%] ${app.color} flex items-center justify-center shadow-[0_16px_40px_rgba(2,6,23,0.55)] border border-white/20 relative overflow-hidden`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/25 pointer-events-none" />
                    <app.icon
                      aria-hidden="true"
                      size={32}
                      className="text-white drop-shadow-lg relative z-10 sm:size-9"
                    />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-200 group-hover:text-cyan-300 text-center tracking-tight leading-tight line-clamp-1">
                    {app.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Footer Controls */}
          <div
            className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 flex gap-3 pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onLock}
              aria-label="Lock session"
              className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 transition-colors text-slate-400 hover:text-white cursor-pointer"
            >
              <Lock aria-hidden="true" size={18} />
            </button>
            <button
              onClick={onSignOut}
              aria-label="Sign out"
              className="w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/60 transition-colors text-slate-400 hover:text-rose-400 cursor-pointer"
            >
              <LogOut aria-hidden="true" size={18} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
