'use client';

import React from 'react';
import { motion, useDragControls } from 'motion/react';
import { X, Maximize2, Minus } from 'lucide-react';
import { AppDefinition } from './AppRegistry';

interface AppWindowProps {
  app: AppDefinition;
  isActive: boolean;
  isMaximized: boolean;
  zIndex: number;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onFocus: () => void;
  children: React.ReactNode;
}

export default function AppWindow({ 
  app, 
  isActive, 
  isMaximized, 
  zIndex,
  onClose, 
  onMinimize, 
  onMaximize, 
  onFocus,
  children 
}: AppWindowProps) {
  const dragControls = useDragControls();

  return (
    <motion.div
      drag={!isMaximized}
      dragMomentum={false}
      dragControls={dragControls}
      dragListener={false}
      initial={{ opacity: 0, scale: 0.85, y: 40 }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        y: 0,
        zIndex: zIndex,
        width: isMaximized ? '100%' : '85%',
        height: isMaximized ? '100%' : '88vh',
        top: isMaximized ? 0 : '6vh',
        left: isMaximized ? 0 : '7.5%',
        borderRadius: isMaximized ? 0 : 40
      }}
      exit={{ opacity: 0, scale: 0.85, y: 40 }}
      transition={{ type: 'spring', damping: 35, stiffness: 300, mass: 0.8 }}
      className={`absolute bg-black/40 backdrop-blur-[40px] border border-white/10 shadow-[0_50px_100px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden pointer-events-auto transition-shadow duration-500 ${isActive ? 'ring-1 ring-white/20 shadow-[0_80px_150px_rgba(0,0,0,0.9)]' : 'shadow-[0_20px_50px_rgba(0,0,0,0.5)]'}`}
      onClick={onFocus}
    >
      {/* Window Title Bar */}
      <div 
        className={`h-12 sm:h-14 flex items-center px-3 sm:px-6 border-b select-none cursor-default transition-all duration-500 ${isActive ? 'bg-white/5 border-white/10' : 'bg-transparent border-white/5'}`}
        onPointerDown={(e) => {
          dragControls.start(e);
        }}
      >
        {/* macOS Traffic Lights */}
        <div className="flex items-center gap-2 sm:gap-2.5 w-24">
          <button 
            onClick={(e) => { e.stopPropagation(); onClose(); }}
            aria-label={`Close ${app.name}`}
            className="w-6 h-6 sm:w-3.5 sm:h-3.5 rounded-full bg-[#FF5F56] border border-black/10 flex items-center justify-center group hover:brightness-110 active:brightness-90 transition-all shadow-sm"
          >
            <X size={10} className="text-black/70 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity" />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onMinimize(); }}
            aria-label={`Minimize ${app.name}`}
            className="w-6 h-6 sm:w-3.5 sm:h-3.5 rounded-full bg-[#FFBD2E] border border-black/10 flex items-center justify-center group hover:brightness-110 active:brightness-90 transition-all shadow-sm"
          >
            <Minus size={10} className="text-black/70 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity" />
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onMaximize(); }}
            aria-label={`Maximize ${app.name}`}
            className="hidden sm:flex w-3.5 h-3.5 rounded-full bg-[#27C93F] border border-black/10 items-center justify-center group hover:brightness-110 active:brightness-90 transition-all shadow-sm"
          >
            <Maximize2 size={10} className="text-black/60 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>

        {/* App Title */}
        <div className="flex-1 flex items-center justify-center gap-2 sm:gap-3 h-full pointer-events-none truncate">
          <div className={`p-1.5 rounded-lg ${isActive ? 'bg-white/10' : 'bg-white/5'} transition-colors`}>
            <app.icon size={16} className={isActive ? 'text-white' : 'text-white/20'} />
          </div>
          <span className={`text-xs sm:text-sm font-black tracking-tight uppercase tracking-[0.1em] truncate transition-all duration-500 ${isActive ? 'text-white' : 'text-white/20'}`}>{app.name}</span>
        </div>

        {/* Spacer for centering */}
        <div className="w-12 sm:w-24" />
      </div>

      {/* Window Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar relative">
        <div className="p-4 sm:p-8 lg:p-10">
          {children}
        </div>
      </div>
    </motion.div>
  );
}
