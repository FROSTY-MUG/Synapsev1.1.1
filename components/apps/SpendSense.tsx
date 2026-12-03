'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  Filter, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowUpRight, 
  ArrowDownRight,
  Search,
  MoreHorizontal,
  Sparkles,
  Download
} from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, Timestamp } from 'firebase/firestore';
import { analyzeExpenseAnomaly } from '@/lib/gemini';
import { format } from 'date-fns';
import { exportToCSV } from '@/lib/utils';

export default function SpendSense({ user }: { user: any }) {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTx, setNewTx] = useState({
    amount: '',
    vendor: '',
    category: 'Software',
    currency: 'USD',
    type: 'outflow',
    description: ''
  });

  useEffect(() => {
    if (!user?.orgId) return;

    const q = query(
      collection(db, 'transactions'),
      where('orgId', '==', user.orgId),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTransactions(txs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'transactions');
    });

    return () => unsubscribe();
  }, [user.orgId]);

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    const txData = {
      orgId: user.orgId,
      amount: parseFloat(newTx.amount),
      vendor: newTx.vendor,
      category: newTx.category,
      currency: newTx.currency,
      type: newTx.type,
      timestamp: new Date().toISOString(),
      status: 'pending',
      description: newTx.description
    };

    try {
      const docRef = await addDoc(collection(db, 'transactions'), txData);
      setShowAddModal(false);
      
      // Run AI Analysis in background
      const analysis = await analyzeExpenseAnomaly(txData);
      if (analysis) {
        // Update with analysis
        if (analysis.isAnomaly) {
          await addDoc(collection(db, 'alerts'), {
            orgId: user.orgId,
            type: 'anomaly',
            title: 'Spend Anomaly Detected',
            message: `Unusual spend of ${txData.amount} ${txData.currency} at ${txData.vendor}. ${analysis.reason}`,
            timestamp: new Date().toISOString(),
            isRead: false
          });
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'transactions');
    }
  };

  const handleExport = () => {
    const headers = [
      { key: 'timestamp', label: 'Date' },
      { key: 'vendor', label: 'Vendor' },
      { key: 'category', label: 'Category' },
      { key: 'amount', label: 'Amount' },
      { key: 'currency', label: 'Currency' },
      { key: 'status', label: 'Status' }
    ];
    exportToCSV(transactions, 'transactions.csv', headers);
  };

  return (
    <div className="space-y-10 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-5xl font-black tracking-tighter text-white mb-2">SpendSense</h2>
          <p className="text-white/40 text-base font-medium tracking-tight">Outflow intelligence and autonomous expense monitoring.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleExport}
            className="px-8 py-4 bg-white/5 text-white rounded-2xl font-black text-sm hover:bg-white/10 flex items-center gap-3 border border-white/10 backdrop-blur-xl transition-all active:scale-95 shadow-xl"
          >
            <Download size={20} className="text-white/40" />
            Export CSV
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-8 py-4 bg-white text-black rounded-2xl font-black text-sm hover:bg-zinc-200 flex items-center gap-3 transition-all active:scale-95 shadow-xl"
          >
            <Plus size={20} />
            Log Transaction
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        <div className="lg:col-span-3 space-y-8">
          {/* Filters */}
          <div className="flex items-center gap-4 bg-white/5 backdrop-blur-3xl p-3 rounded-[24px] border border-white/10 shadow-2xl">
            <div className="flex-1 flex items-center gap-4 px-5 bg-black/40 rounded-2xl border border-white/5 shadow-inner">
              <Search size={20} className="text-white/20" />
              <input type="text" placeholder="Filter by vendor or category..." className="bg-transparent border-none outline-none text-base w-full py-4 text-white placeholder:text-white/20 font-medium" />
            </div>
            <button onClick={() => alert('Filter applied')} className="p-4 hover:bg-white/5 rounded-2xl text-white/20 hover:text-white transition-all active:scale-90">
              <Filter size={24} />
            </button>
          </div>

          {/* Transaction List */}
          <div className="bg-white/5 backdrop-blur-3xl rounded-[40px] border border-white/10 overflow-hidden shadow-2xl">
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5">
                    <th className="p-8 text-[10px] uppercase tracking-[0.2em] text-white/20 font-black">Date</th>
                    <th className="p-8 text-[10px] uppercase tracking-[0.2em] text-white/20 font-black">Vendor</th>
                    <th className="p-8 text-[10px] uppercase tracking-[0.2em] text-white/20 font-black">Category</th>
                    <th className="p-8 text-[10px] uppercase tracking-[0.2em] text-white/20 font-black">Amount</th>
                    <th className="p-8 text-[10px] uppercase tracking-[0.2em] text-white/20 font-black">Status</th>
                    <th className="p-8"></th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {loading ? (
                    <tr><td colSpan={6} className="p-32 text-center text-white/20 font-black uppercase tracking-widest">Loading transactions...</td></tr>
                  ) : transactions.length === 0 ? (
                    <tr><td colSpan={6} className="p-32 text-center text-white/20 font-black uppercase tracking-widest">No transactions found.</td></tr>
                  ) : (
                    transactions.map((tx) => (
                      <tr key={tx.id} className="border-b border-white/5 hover:bg-white/5 transition-all group">
                        <td className="p-8 text-sm text-white/40 font-medium">{tx.timestamp ? format(new Date(tx.timestamp), 'MMM dd, yyyy') : 'N/A'}</td>
                        <td className="p-8">
                          <div className="font-black text-white tracking-tight text-base">{tx.vendor}</div>
                          {tx.isAnomaly && (
                            <div className="flex items-center gap-1.5 text-[10px] text-rose-500 font-black mt-1.5 uppercase tracking-widest">
                              <AlertTriangle size={12} className="animate-pulse" />
                              ANOMALY DETECTED
                            </div>
                          )}
                        </td>
                        <td className="p-8">
                          <span className="px-4 py-1.5 bg-white/5 rounded-full text-[11px] font-black uppercase tracking-widest border border-white/5 text-white/60 backdrop-blur-xl">{tx.category}</span>
                        </td>
                        <td className="p-8 font-mono font-black text-white text-base">
                          {tx.amount.toLocaleString('en-US', { style: 'currency', currency: tx.currency })}
                        </td>
                        <td className="p-8">
                          <div className={`flex items-center gap-2.5 text-[11px] font-black uppercase tracking-widest ${
                            tx.status === 'completed' ? 'text-emerald-400' : 
                            tx.status === 'failed' ? 'text-rose-500' : 'text-amber-400'
                          }`}>
                            {tx.status === 'completed' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                            {tx.status}
                          </div>
                        </td>
                        <td className="p-8 text-right">
                          <button onClick={() => alert('More options')} className="p-3 hover:bg-white/10 rounded-xl text-white/20 hover:text-white opacity-0 group-hover:opacity-100 transition-all active:scale-90">
                            <MoreHorizontal size={20} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-8">
          <div className="bg-white p-10 rounded-[48px] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform duration-700">
              <Sparkles size={120} />
            </div>
            <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="p-2 bg-black/5 rounded-xl">
                <Sparkles size={24} className="text-black" />
              </div>
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-black/40">AI Insights</span>
            </div>
            <p className="text-lg font-black tracking-tight text-black leading-tight mb-8 relative z-10">
              Your software spend is up 14% this month. We detected 3 duplicate subscriptions for &quot;SaaS Tool X&quot;.
            </p>
            <button onClick={() => alert('Optimization process started')} className="w-full py-4 bg-black text-white rounded-2xl text-sm font-black hover:bg-zinc-800 transition-all active:scale-95 shadow-xl relative z-10">
              Optimize Spend
            </button>
          </div>

          <div className="bg-white/5 backdrop-blur-3xl p-10 rounded-[48px] border border-white/10 shadow-2xl">
            <h3 className="text-[11px] font-black text-white/20 uppercase tracking-[0.2em] mb-8">Top Vendors</h3>
            <div className="space-y-6">
              {[
                { name: 'Amazon Web Services', amount: '$4,200', trend: 'up', color: 'text-rose-400' },
                { name: 'Google Cloud', amount: '$2,800', trend: 'down', color: 'text-emerald-400' },
                { name: 'Slack Technologies', amount: '$1,200', trend: 'flat', color: 'text-white/20' },
              ].map((v, i) => (
                <div key={i} className="flex justify-between items-center group/item">
                  <div>
                    <p className="text-base font-black text-white tracking-tight group-hover/item:text-blue-400 transition-colors">{v.name}</p>
                    <p className="text-xs text-white/40 font-bold mt-0.5">{v.amount}</p>
                  </div>
                  <div className={`p-2 rounded-xl bg-white/5 ${v.color}`}>
                    {v.trend === 'up' ? <ArrowUpRight size={20} /> : v.trend === 'down' ? <ArrowDownRight size={20} /> : <MoreHorizontal size={20} />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl flex items-center justify-center z-[100] p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-zinc-900 border border-white/10 rounded-[48px] p-12 max-w-xl w-full shadow-[0_0_100px_rgba(0,0,0,0.5)] relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 pointer-events-none" />
            <div className="flex justify-between items-center mb-10 relative z-10">
              <h3 className="text-3xl font-black tracking-tighter text-white">New Transaction</h3>
              <button onClick={() => setShowAddModal(false)} className="p-3 hover:bg-white/5 rounded-full text-white/20 hover:text-white transition-all active:scale-90"><X size={24} /></button>
            </div>
            <form onSubmit={handleAddTransaction} className="space-y-8 relative z-10">
              <div className="space-y-3">
                <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Vendor Name</label>
                <input 
                  required
                  type="text" 
                  value={newTx.vendor}
                  onChange={e => setNewTx({...newTx, vendor: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-medium shadow-inner" 
                  placeholder="e.g. AWS"
                />
              </div>
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Amount</label>
                  <input 
                    required
                    type="number" 
                    value={newTx.amount}
                    onChange={e => setNewTx({...newTx, amount: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-mono shadow-inner" 
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Currency</label>
                  <select 
                    value={newTx.currency}
                    onChange={e => setNewTx({...newTx, currency: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-bold shadow-inner cursor-pointer"
                  >
                    <option className="bg-zinc-900">USD</option>
                    <option className="bg-zinc-900">EUR</option>
                    <option className="bg-zinc-900">GBP</option>
                    <option className="bg-zinc-900">INR</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Category</label>
                  <select 
                    value={newTx.category}
                    onChange={e => setNewTx({...newTx, category: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-bold shadow-inner cursor-pointer"
                  >
                    <option className="bg-zinc-900">Software</option>
                    <option className="bg-zinc-900">Marketing</option>
                    <option className="bg-zinc-900">Travel</option>
                    <option className="bg-zinc-900">Office</option>
                    <option className="bg-zinc-900">Payroll</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Type</label>
                  <select 
                    value={newTx.type}
                    onChange={e => setNewTx({...newTx, type: e.target.value})}
                    className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-bold shadow-inner cursor-pointer"
                  >
                    <option value="inflow" className="bg-zinc-900">Inflow</option>
                    <option value="outflow" className="bg-zinc-900">Outflow</option>
                  </select>
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Description</label>
                <input 
                  type="text" 
                  value={newTx.description}
                  onChange={e => setNewTx({...newTx, description: e.target.value})}
                  className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-medium shadow-inner" 
                  placeholder="e.g. Monthly server costs"
                />
              </div>
              <button type="submit" className="w-full py-5 bg-white text-black font-black rounded-2xl hover:bg-zinc-200 transition-all active:scale-95 shadow-xl">
                Save Transaction
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}

function X({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
