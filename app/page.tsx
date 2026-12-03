"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { LayoutDashboard, LineChart, BarChart3, Shield, Sparkles, X, Power } from "lucide-react";
import { format } from "date-fns";

import { MetricsCards } from "@/components/dashboard/metrics-cards";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { ProfitLossChart } from "@/components/dashboard/profit-loss-chart";
import { LowVolatilityStocks } from "@/components/dashboard/low-volatility-stocks";
import { AIInsights } from "@/components/dashboard/ai-insights";

const APPS = [
  { id: 'overview', title: 'Overview', icon: LayoutDashboard, component: MetricsCards, width: 800, height: 500, x: 40, y: 40 },
  { id: 'revenue', title: 'Revenue Analysis', icon: LineChart, component: RevenueChart, width: 700, height: 450, x: 80, y: 80 },
  { id: 'pnl', title: 'Profit & Loss', icon: BarChart3, component: ProfitLossChart, width: 700, height: 450, x: 120, y: 120 },
  { id: 'markets', title: 'Markets', icon: Shield, component: LowVolatilityStocks, width: 650, height: 400, x: 160, y: 160 },
  { id: 'ai', title: 'AI Assistant', icon: Sparkles, component: AIInsights, width: 500, height: 600, x: 200, y: 50 },
];

export default function OSEnvironment() {
  const [openApps, setOpenApps] = useState<string[]>(['overview', 'ai']);
  const [activeApp, setActiveApp] = useState<string>('ai');
  const [time, setTime] = useState(new Date());
  const constraintsRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleApp = (id: string) => {
    if (openApps.includes(id)) {
      if (activeApp === id) {
        setOpenApps(openApps.filter(appId => appId !== id));
      } else {
        setActiveApp(id);
      }
    } else {
      setOpenApps([...openApps, id]);
      setActiveApp(id);
    }
  };

  const closeApp = (id: string) => {
    setOpenApps(openApps.filter(appId => appId !== id));
    if (activeApp === id) {
      setActiveApp(openApps[openApps.length - 1] || '');
    }
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#050505] text-zinc-100 font-sans selection:bg-indigo-500/30 relative">
      {/* Wallpaper */}
      <div className="absolute inset-0 z-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')] bg-cover bg-center" />
      
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 h-7 bg-[#0a0a0a]/50 backdrop-blur-md border-b border-white/10 z-50 flex items-center justify-between px-4 text-xs font-medium text-zinc-300">
        <div className="flex items-center gap-4">
          <span className="font-bold text-white flex items-center gap-1"><Sparkles className="w-3 h-3 text-indigo-400"/> Synapse OS</span>
          <span className="hover:text-white cursor-pointer">File</span>
          <span className="hover:text-white cursor-pointer">Edit</span>
          <span className="hover:text-white cursor-pointer">View</span>
          <span className="hover:text-white cursor-pointer">Go</span>
        </div>
        <div className="flex items-center gap-4">
          <span>{format(time, "EEE MMM d")}</span>
          <span>{format(time, "h:mm a")}</span>
        </div>
      </div>

      {/* Desktop Area */}
      <div ref={constraintsRef} className="absolute top-7 bottom-0 left-0 right-0 z-10 overflow-hidden">
        <AnimatePresence>
          {openApps.map(id => {
            const app = APPS.find(a => a.id === id)!;
            const isActive = activeApp === id;
            return (
              <motion.div
                key={id}
                drag
                dragConstraints={constraintsRef}
                dragMomentum={false}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0, zIndex: isActive ? 50 : 10 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                onMouseDown={() => setActiveApp(id)}
                className={`absolute flex flex-col bg-[#0a0a0a]/95 backdrop-blur-2xl border shadow-2xl overflow-hidden rounded-xl ${isActive ? 'border-indigo-500/50 shadow-indigo-500/20' : 'border-white/10'}`}
                style={{ width: app.width, height: app.height, left: app.x, top: app.y }}
              >
                {/* Window Title Bar */}
                <div className="flex items-center justify-between px-4 py-2.5 bg-white/5 border-b border-white/10 cursor-grab active:cursor-grabbing">
                  <div className="flex items-center gap-2">
                    <app.icon className="w-4 h-4 text-indigo-400" />
                    <span className="text-sm font-medium text-zinc-200">{app.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={(e) => { e.stopPropagation(); closeApp(id); }} className="w-3 h-3 rounded-full bg-rose-500/80 hover:bg-rose-500 flex items-center justify-center group transition-colors">
                      <X className="w-2 h-2 text-rose-900 opacity-0 group-hover:opacity-100" />
                    </button>
                  </div>
                </div>
                {/* Window Content */}
                <div className="flex-1 overflow-auto p-4 custom-scrollbar relative">
                  <app.component />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Dock */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50">
        <div className="flex items-center gap-2 px-4 py-2 bg-[#0a0a0a]/60 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
          {APPS.map(app => {
            const isOpen = openApps.includes(app.id);
            const isActive = activeApp === app.id;
            return (
              <button
                key={app.id}
                onClick={() => toggleApp(app.id)}
                className={`relative p-3 rounded-xl transition-all duration-200 group ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}`}
              >
                <app.icon className={`w-6 h-6 ${isOpen ? 'text-indigo-400' : 'text-zinc-400 group-hover:text-zinc-200'}`} />
                {isOpen && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-400" />
                )}
                {/* Tooltip */}
                <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-zinc-800 text-zinc-200 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                  {app.title}
                </span>
              </button>
            );
          })}
          <div className="w-px h-8 bg-white/10 mx-2" />
          <button className="p-3 rounded-xl hover:bg-white/5 transition-all duration-200 group relative">
            <Power className="w-6 h-6 text-rose-400" />
            <span className="absolute -top-10 left-1/2 -translate-x-1/2 px-2 py-1 bg-zinc-800 text-zinc-200 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
              Log Out
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
