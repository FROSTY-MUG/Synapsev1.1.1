'use client';

import React, { useState } from 'react';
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
  user 
}: AppDrawerProps) {
  const [search, setSearch] = useState('');

  const filteredApps = apps.filter(app => 
    app.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 bg-black/40 backdrop-blur-3xl z-[150] flex flex-col pointer-events-auto"
          onClick={() => onAppClick('close-drawer' as any)} // Clicking background closes it
        >
          {/* Search Bar */}
          <div className="w-full flex justify-center pt-32 pb-16" onClick={e => e.stopPropagation()}>
            <div className="relative group w-full max-w-2xl px-6">
              <Search className="absolute left-12 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-white/60 transition-all duration-500" size={28} />
              <input 
                type="text" 
                placeholder="Search Apps & Files" 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-20 pl-20 pr-10 bg-white/5 border border-white/10 rounded-[32px] text-3xl font-black tracking-tighter text-white placeholder:text-white/10 focus:outline-none focus:bg-white/10 focus:border-white/20 transition-all text-center backdrop-blur-2xl shadow-2xl"
                autoFocus
              />
            </div>
          </div>

          {/* Apps Grid */}
          <div className="flex-1 overflow-y-auto px-16 py-8 custom-scrollbar" onClick={e => e.stopPropagation()}>
            <div className="max-w-7xl mx-auto grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-x-12 gap-y-20">
              {filteredApps.map((app) => (
                <button
                  key={app.id}
                  onClick={() => onAppClick(app.id)}
                  className="flex flex-col items-center gap-5 rounded-3xl transition-all group active:scale-90"
                >
                  <div className={`w-28 h-28 rounded-[24%] ${app.color} flex items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.3)] group-hover:scale-110 group-hover:-translate-y-2 transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] border border-white/20 relative overflow-hidden`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-black/20 pointer-events-none" />
                    <app.icon size={56} className="text-white drop-shadow-2xl relative z-10" />
                  </div>
                  <span className="text-sm font-black text-white/80 text-center drop-shadow-xl tracking-tight uppercase tracking-[0.1em]">
                    {app.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Footer / User Profile */}
          <div className="absolute bottom-16 right-16 flex gap-6" onClick={e => e.stopPropagation()}>
            <button 
              onClick={onLock}
              className="w-16 h-16 flex items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-white/40 hover:text-white backdrop-blur-3xl active:scale-90 shadow-2xl"
              title="Lock"
            >
              <Lock size={24} />
            </button>
            <button 
              onClick={onSignOut}
              className="w-16 h-16 flex items-center justify-center rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all text-white/40 hover:text-white backdrop-blur-3xl active:scale-90 shadow-2xl"
              title="Sign out"
            >
              <LogOut size={24} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
