'use client';

import React, { useState, useEffect } from 'react';
import { getStockPrice } from '@/app/actions/stocks';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Bell,
  TrendingUp,
  DollarSign,
  Users,
  Briefcase,
  Database,
  Bot,
  Code2,
  ShieldCheck,
  LayoutDashboard,
  Activity
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Brush
} from 'recharts';
import RAGView from '@/components/RAGView';
import AgentView from '@/components/AgentView';
import InferenceView from '@/components/InferenceView';
import TrustView from '@/components/TrustView';

// Mock Data
const SPEND_DATA_BY_CATEGORY: Record<string, { month: string, spend: number }[]> = {
  All: [
    { month: 'Jan', spend: 4000 },
    { month: 'Feb', spend: 3000 },
    { month: 'Mar', spend: 5000 },
    { month: 'Apr', spend: 2780 },
    { month: 'May', spend: 1890 },
    { month: 'Jun', spend: 2390 },
  ],
  Cloud: [
    { month: 'Jan', spend: 1200 },
    { month: 'Feb', spend: 1100 },
    { month: 'Mar', spend: 1500 },
    { month: 'Apr', spend: 1300 },
    { month: 'May', spend: 1400 },
    { month: 'Jun', spend: 1600 },
  ],
  Marketing: [
    { month: 'Jan', spend: 800 },
    { month: 'Feb', spend: 600 },
    { month: 'Mar', spend: 1200 },
    { month: 'Apr', spend: 400 },
    { month: 'May', spend: 200 },
    { month: 'Jun', spend: 300 },
  ],
  Payroll: [
    { month: 'Jan', spend: 2000 },
    { month: 'Feb', spend: 1300 },
    { month: 'Mar', spend: 2300 },
    { month: 'Apr', spend: 1080 },
    { month: 'May', spend: 290 },
    { month: 'Jun', spend: 490 },
  ],
};

const stockData = {
  'AAPL': [{ time: '10:00', price: 150 }, { time: '11:00', price: 152 }, { time: '12:00', price: 151 }, { time: '13:00', price: 155 }],
  'GOOGL': [{ time: '10:00', price: 2800 }, { time: '11:00', price: 2810 }, { time: '12:00', price: 2805 }, { time: '13:00', price: 2820 }],
};

const STOCKS = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'NVDA'];

export default function Dashboard({ user, liveFeed }: { user: any, liveFeed: any[] }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedStock, setSelectedStock] = useState('AAPL');
  const [currency, setCurrency] = useState('USD');
  const [timeframe, setTimeframe] = useState('6M');
  const [category, setCategory] = useState('All');
  const [stockPrices, setStockPrices] = useState<Record<string, any>>({});

  useEffect(() => {
    async function fetchPrices() {
      const prices: Record<string, any> = {};
      for (const symbol of STOCKS) {
        const data = await getStockPrice(symbol);
        if (data) prices[symbol] = data;
      }
      setStockPrices(prices);
    }
    fetchPrices();
  }, []);

  const filteredSpendData = React.useMemo(() => {
    return SPEND_DATA_BY_CATEGORY[category] || SPEND_DATA_BY_CATEGORY.All;
  }, [category]);

  const exchangeRates: Record<string, number> = {
    'USD': 1,
    'EUR': 0.92,
    'GBP': 0.79,
    'JPY': 151.2,
    'INR': 83.4,
    'CAD': 1.35,
    'AUD': 1.52,
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'rag', label: 'RAG Layer', icon: Database },
    { id: 'agents', label: 'Agentic Layer', icon: Bot },
    { id: 'inference', label: 'Inference Layer', icon: Code2 },
    { id: 'trust', label: 'Trust & Control', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-10 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-5xl font-black tracking-tighter text-white mb-2">FinRAG Pro</h2>
          <p className="text-white/40 text-base font-medium tracking-tight">Real-time financial intelligence for your organization.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => window.print()} className="px-5 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-bold border border-white/10 transition-all active:scale-95 text-white/80">Export Report</button>
          {user?.role !== 'viewer' && (
            <button onClick={() => alert('New Transaction modal would open here')} className="px-5 py-2.5 bg-white text-black rounded-xl text-sm font-black hover:bg-zinc-200 transition-all active:scale-95 shadow-xl">New Transaction</button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-white/5 p-1 rounded-2xl border border-white/5 w-fit overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center px-5 py-2.5 text-sm font-bold rounded-xl transition-all whitespace-nowrap ${
                isActive 
                  ? 'bg-white/10 text-white shadow-lg ring-1 ring-white/10' 
                  : 'text-white/40 hover:text-white/70 hover:bg-white/5'
              }`}
            >
              <Icon className={`w-4 h-4 mr-2.5 ${isActive ? 'text-blue-400' : 'text-white/30'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
          {/* Financial Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'EBITDA', value: '$2.4M', icon: TrendingUp, color: 'text-emerald-400' },
          { label: 'Last Year Revenue', value: '$12.8M', icon: DollarSign, color: 'text-blue-400' },
          { label: 'Current Employees', value: '142', icon: Users, color: 'text-purple-400' },
          { label: 'Active Projects', value: '12', icon: Briefcase, color: 'text-amber-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-white/5 backdrop-blur-xl p-7 rounded-[32px] border border-white/10 hover:border-white/20 transition-all duration-500 group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-center gap-3 mb-4 relative z-10">
              <div className={`p-2 rounded-xl bg-white/5 ${stat.color}`}>
                <stat.icon size={18} />
              </div>
              <p className="text-white/40 text-[13px] font-bold uppercase tracking-widest">{stat.label}</p>
            </div>
            <h3 className="text-4xl font-black tracking-tighter text-white relative z-10">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Charts & Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Spend Analysis Chart */}
        <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl p-8 rounded-[40px] border border-white/10 h-[450px] shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex justify-between items-center mb-10 relative z-10">
            <div>
              <h3 className="text-xl font-black tracking-tight text-white">Spend Analysis</h3>
              <p className="text-white/30 text-xs font-bold uppercase tracking-widest mt-1">Cash Outflow Trends</p>
            </div>
            <div className="flex gap-3">
              <select 
                className="bg-white/5 text-[11px] font-bold px-3 py-2 rounded-xl border border-white/10 text-white/70 outline-none focus:border-white/30 transition-all"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
              >
                <option value="1M">1 Month</option>
                <option value="3M">3 Months</option>
                <option value="6M">6 Months</option>
              </select>
              <select 
                className="bg-white/5 text-[11px] font-bold px-3 py-2 rounded-xl border border-white/10 text-white/70 outline-none focus:border-white/30 transition-all"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="All">All Categories</option>
                <option value="Software">Software</option>
                <option value="Travel">Travel</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>
          </div>
          <div className="h-[300px] relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredSpendData}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={11} tickLine={false} axisLine={false} dy={10} fontWeight="bold" />
                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} fontWeight="bold" />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)', radius: 8 }}
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)' }}
                  itemStyle={{ fontSize: '13px', fontWeight: '900', color: '#3b82f6' }}
                  labelStyle={{ color: 'rgba(255,255,255,0.4)', marginBottom: '8px', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                  formatter={(value: unknown) => [`$${Number(value ?? 0).toLocaleString()}`, 'Spend']}
                />
                <Bar dataKey="spend" fill="url(#colorSpend)" radius={[10, 10, 4, 4]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stock Analysis & Currency */}
        <div className="space-y-8">
          <div className="bg-white/5 backdrop-blur-xl p-7 rounded-[40px] border border-white/10 shadow-2xl group">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-black tracking-tight text-white">Market Pulse</h3>
              <select 
                className="bg-white/5 text-[10px] font-bold px-2 py-1.5 rounded-lg border border-white/10 text-white/60 outline-none"
                value={selectedStock}
                onChange={(e) => setSelectedStock(e.target.value)}
              >
                {STOCKS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            
            {stockPrices[selectedStock] ? (
              <div className="mb-6">
                <div className="text-4xl font-black tracking-tighter text-white tabular-nums">${stockPrices[selectedStock].price.toFixed(2)}</div>
                <div className={`text-sm font-black mt-1 flex items-center gap-1 ${stockPrices[selectedStock].change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {stockPrices[selectedStock].change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {stockPrices[selectedStock].change >= 0 ? '+' : ''}{stockPrices[selectedStock].change.toFixed(2)}%
                </div>
              </div>
            ) : (
              <div className="mb-6 h-14 flex items-center text-sm text-white/20 font-bold animate-pulse uppercase tracking-widest">Syncing Market Data...</div>
            )}

            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stockData[selectedStock as keyof typeof stockData] || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="time" hide />
                  <YAxis domain={['auto', 'auto']} hide />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '16px' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#818cf8' }}
                    labelStyle={{ display: 'none' }}
                    formatter={(value: unknown) => [`$${Number(value ?? 0).toLocaleString()}`, 'Price']}
                  />
                  <Line type="monotone" dataKey="price" stroke="#818cf8" strokeWidth={4} dot={false} activeDot={{ r: 6, fill: '#fff', stroke: '#818cf8', strokeWidth: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-xl p-7 rounded-[40px] border border-white/10 shadow-2xl">
            <h3 className="text-lg font-black tracking-tight text-white mb-6">Global FX</h3>
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(exchangeRates).map(([curr, rate]) => (
                <div key={curr} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl border border-white/5 group hover:bg-white/10 transition-colors">
                  <span className="text-[11px] font-black text-white/40 uppercase tracking-widest">{curr}</span>
                  <span className="text-sm font-black text-white tabular-nums">{rate.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Transaction Stream */}
      <div className="bg-white/5 backdrop-blur-xl p-10 rounded-[48px] border border-white/10 h-[500px] flex flex-col shadow-2xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-8 relative z-10">
          <div>
            <h3 className="text-2xl font-black tracking-tighter text-white">Transaction Ledger</h3>
            <p className="text-white/30 text-xs font-bold uppercase tracking-[0.2em] mt-1">Real-time Activity Stream</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 rounded-full border border-emerald-500/20">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Live Feed</span>
          </div>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto pr-4 custom-scrollbar relative z-10">
          {liveFeed && liveFeed.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-white/10">
              <Activity size={48} className="mb-4 opacity-20 animate-pulse" />
              <p className="text-sm font-black uppercase tracking-widest">Listening for transactions...</p>
            </div>
          ) : (
            liveFeed?.map((tx: any, idx: number) => (
              <div 
                key={tx.id} 
                className="flex items-center justify-between p-5 bg-white/5 rounded-[24px] border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-300 group animate-in fade-in slide-in-from-right-4"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="flex items-center gap-5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${tx.type === 'inflow' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                    {tx.type === 'inflow' ? <ArrowUpRight size={24} /> : <ArrowDownRight size={24} />}
                  </div>
                  <div>
                    <p className="text-base font-black text-white tracking-tight">{tx.vendor || tx.category}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-white/30 font-black uppercase tracking-widest">{tx.status}</span>
                      <span className="w-1 h-1 bg-white/10 rounded-full" />
                      <span className="text-[10px] text-white/30 font-black uppercase tracking-widest">{tx.orgId}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-black tabular-nums tracking-tighter ${tx.type === 'inflow' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {tx.type === 'inflow' ? '+' : '-'}${tx.amount.toLocaleString()}
                  </p>
                  <p className="text-[11px] font-bold text-white/20 mt-0.5">{new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
        </div>
      )}

      {activeTab === 'rag' && <RAGView />}
      {activeTab === 'agents' && <AgentView />}
      {activeTab === 'inference' && <InferenceView />}
      {activeTab === 'trust' && <TrustView />}
    </div>
  );
}
