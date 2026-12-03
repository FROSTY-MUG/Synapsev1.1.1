'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BrainCircuit, 
  Sparkles, 
  Send, 
  FileText, 
  TrendingUp, 
  AlertCircle,
  MessageSquare,
  Bot,
  User as UserIcon,
  ChevronRight
} from 'lucide-react';
import { orchestrateCFOClient, AgentType, generateStrategicInsights } from '@/lib/orchestrator-client';
import ReactMarkdown from 'react-markdown';

export default function AIBrain({ user }: { user: any }) {
  const [query, setQuery] = useState('');
  const [agentType, setAgentType] = useState<AgentType>('lead');
  const [messages, setMessages] = useState<any[]>([
    { role: 'assistant', content: "Hello! I'm your Synapse AI CFO. I can help you analyze spend, predict cash flow, or generate financial reports. What's on your mind today?" }
  ]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [insights, setInsights] = useState<any[]>([]);

  useEffect(() => {
    const fetchInsights = async () => {
      const dynamicInsights = await generateStrategicInsights(user?.orgId || 'default-org');
      setInsights(dynamicInsights);
    };
    fetchInsights();
  }, [user?.orgId]);

  const handleSend = async () => {
    if (!query.trim()) return;

    const userMsg = { role: 'user', content: query };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setLoading(true);
    setStatus('Initializing...');

    try {
      const threadId = user?.uid || 'default-thread';
      const response = await orchestrateCFOClient(
        query, 
        user?.orgId || 'default-org', 
        agentType, 
        threadId, 
        user?.uid || 'unknown', 
        user?.role || 'viewer',
        (newStatus) => setStatus(newStatus)
      );
      setMessages(prev => [...prev, { role: 'assistant', content: response.text, sources: response.sources }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm sorry, I encountered an error while processing your request." }]);
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="h-full flex flex-col gap-10 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-5xl font-black tracking-tighter text-white mb-2">AI Brain</h2>
          <p className="text-white/40 text-base font-medium tracking-tight">Autonomous FP&A, narrative reporting, and strategic insights.</p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-10 min-h-0">
        {/* Chat Interface */}
        <div className="lg:col-span-2 flex flex-col bg-white/5 backdrop-blur-3xl rounded-[40px] border border-white/10 overflow-hidden shadow-2xl">
          <div className="p-8 border-b border-white/10 flex items-center justify-between bg-white/5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white text-black flex items-center justify-center shadow-xl rotate-3">
                <Bot size={28} />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight text-white">CFO Assistant</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <p className="text-[10px] text-emerald-500 font-black uppercase tracking-widest">Online • AI-Powered</p>
                </div>
              </div>
            </div>
            
            <div className="flex bg-black/40 p-1 rounded-2xl border border-white/5 backdrop-blur-xl">
              {(['lead', 'data', 'fpa', 'auditor', 'treasurer'] as AgentType[]).map((type) => (
                <button
                  key={type}
                  onClick={() => setAgentType(type)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] transition-all active:scale-95 ${
                    agentType === type 
                      ? 'bg-white text-black shadow-lg' 
                      : 'text-white/30 hover:text-white/60'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-5 ${msg.role === 'user' ? 'flex-row-reverse' : ''} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
                <div className={`w-10 h-10 rounded-2xl flex-shrink-0 flex items-center justify-center shadow-lg transition-transform hover:scale-110 ${msg.role === 'user' ? 'bg-white/10 border border-white/10 text-white' : 'bg-white text-black rotate-3'}`}>
                  {msg.role === 'user' ? <UserIcon size={20} /> : <Bot size={20} />}
                </div>
                <div className={`max-w-[85%] flex flex-col gap-3 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`p-6 rounded-[28px] text-[15px] leading-relaxed shadow-xl ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-white/5 border border-white/10 text-white/90 rounded-tl-none backdrop-blur-xl'
                  }`}>
                    <div className="markdown-body">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                  
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {msg.sources.map((source: any, idx: number) => (
                        <a 
                          key={idx} 
                          href={source.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-2.5 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[11px] font-bold text-white/50 hover:text-white hover:border-white/20 hover:bg-white/10 transition-all active:scale-95"
                        >
                          <Sparkles size={12} className="text-amber-400" />
                          <span className="truncate max-w-[180px]">{source.title}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-5 animate-in fade-in duration-300">
                <div className="w-10 h-10 rounded-2xl bg-white text-black flex items-center justify-center shadow-lg rotate-3">
                  <Bot size={20} />
                </div>
                <div className="bg-white/5 border border-white/10 p-6 rounded-[28px] rounded-tl-none flex flex-col gap-3 backdrop-blur-xl shadow-xl">
                  <div className="flex items-center gap-3">
                    <motion.div 
                      animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.1, 0.9] }}
                      transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                      className="flex gap-1.5"
                    >
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.5)]" />
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.5)]" />
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.5)]" />
                    </motion.div>
                    <span className="text-[11px] text-white/30 font-black uppercase tracking-[0.2em]">{status}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-8 border-t border-white/10 bg-white/5">
            <div className="relative flex items-center group">
              <input 
                type="text" 
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="Ask about your finances, generate a report, or simulate a scenario..."
                className="w-full bg-black/40 border border-white/10 rounded-[24px] p-5 pr-20 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-base text-white placeholder:text-white/20 shadow-inner backdrop-blur-xl"
              />
              <button 
                onClick={handleSend}
                disabled={loading || !query.trim()}
                className="absolute right-3 p-4 bg-white text-black rounded-2xl hover:bg-zinc-200 disabled:opacity-20 disabled:cursor-not-allowed transition-all active:scale-90 shadow-xl"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Insights & Reports */}
        <div className="space-y-8">
          <div className="bg-gradient-to-br from-zinc-900 to-black p-10 rounded-[48px] border border-white/10 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            <h3 className="text-xl font-black tracking-tight text-white mb-8 flex items-center gap-3 relative z-10">
              <div className="p-2 bg-amber-500/10 rounded-xl">
                <Sparkles size={24} className="text-amber-400" />
              </div>
              Strategic Insights
            </h3>
            <div className="space-y-5 relative z-10">
              {insights.length > 0 ? insights.map((insight, idx) => (
                <div key={idx} className="p-5 bg-white/5 rounded-[24px] border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all duration-300 group/item">
                  <p className="text-[11px] font-black text-white/30 uppercase tracking-[0.2em] mb-3 group-hover/item:text-amber-400 transition-colors">{insight.title}</p>
                  <p className="text-sm leading-relaxed text-white/80 font-medium">{insight.content}</p>
                </div>
              )) : (
                <div className="p-5 bg-white/5 rounded-[24px] border border-white/5 animate-pulse">
                  <div className="h-3 w-24 bg-white/10 rounded mb-3" />
                  <div className="h-12 w-full bg-white/5 rounded-xl" />
                </div>
              )}
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-3xl p-10 rounded-[48px] border border-white/10 shadow-2xl">
            <h3 className="text-[11px] font-black text-white/20 uppercase tracking-[0.2em] mb-8">Generated Reports</h3>
            <div className="space-y-4">
              {[
                { name: 'Monthly Variance Report', date: 'Mar 2026', color: 'text-blue-400' },
                { name: 'AR Risk Assessment', date: 'Mar 28, 2026', color: 'text-emerald-400' },
                { name: 'Expense Policy Audit', date: 'Mar 25, 2026', color: 'text-rose-400' },
              ].map((r, i) => (
                <div key={i} onClick={() => alert(`Opening ${r.name}`)} className="flex items-center justify-between p-4 hover:bg-white/5 rounded-[20px] transition-all cursor-pointer group active:scale-95 border border-transparent hover:border-white/5">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl bg-white/5 ${r.color}`}>
                      <FileText size={20} />
                    </div>
                    <div>
                      <p className="text-[15px] font-black text-white tracking-tight">{r.name}</p>
                      <p className="text-[11px] font-bold text-white/20 mt-0.5">{r.date}</p>
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-white/10 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
