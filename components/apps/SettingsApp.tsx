'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User as UserIcon, 
  Shield, 
  Users, 
  Settings as SettingsIcon, 
  Check, 
  AlertCircle,
  ShieldAlert,
  ShieldCheck,
  Eye,
  EyeOff,
  Edit3,
  ChevronRight,
  Search,
  MoreVertical,
  Key,
  Trash2,
  Plus
} from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, getDocs, setDoc } from 'firebase/firestore';
import { sendInvitation } from '@/app/actions/invite';

type Tab = 'profile' | 'team' | 'permissions' | 'organization' | 'background' | 'api-keys';

export default function SettingsApp({ user }: { user: any }) {
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [team, setTeam] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [backgroundUrl, setBackgroundUrl] = useState(user.backgroundUrl || 'https://picsum.photos/seed/synapse/1920/1080');
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteStatus, setInviteStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  // API Keys state
  const [apiKeys, setApiKeys] = useState<{ id: string, name: string, value: string }[]>(user.apiKeys || []);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyValue, setNewKeyValue] = useState('');
  const [showKey, setShowKey] = useState<string | null>(null);
  const [isAddingKey, setIsAddingKey] = useState(false);

  useEffect(() => {
    if (user.apiKeys) {
      setApiKeys(user.apiKeys);
    }
  }, [user.apiKeys]);

  const handleSaveApiKey = async () => {
    if (!newKeyName || !newKeyValue) return;
    const newKey = { id: Date.now().toString(), name: newKeyName, value: newKeyValue };
    const updatedKeys = [...apiKeys, newKey];
    setApiKeys(updatedKeys);
    try {
      await updateDoc(doc(db, 'users', user.uid), { apiKeys: updatedKeys });
      setNewKeyName('');
      setNewKeyValue('');
      setIsAddingKey(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const handleRemoveApiKey = async (id: string) => {
    const updatedKeys = apiKeys.filter(k => k.id !== id);
    setApiKeys(updatedKeys);
    try {
      await updateDoc(doc(db, 'users', user.uid), { apiKeys: updatedKeys });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  const handleInvite = async () => {
    if (!inviteEmail) return;
    setInviteStatus('sending');
    
    const token = window.crypto.randomUUID();
    const invitationRef = doc(db, 'invitations', token);

    try {
      await setDoc(invitationRef, {
        email: inviteEmail,
        orgName: 'Your Organization',
        token,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'invitations');
      setInviteStatus('idle');
      return;
    }

    const result = await sendInvitation(inviteEmail, 'Your Organization', token);
    
    if (result.success) {
      setInviteStatus('sent');
    } else {
      alert(`Error: ${result.error}`);
      setInviteStatus('idle');
      return;
    }

    setTimeout(() => {
      setInviteEmail('');
      setInviteStatus('idle');
      setShowInviteForm(false);
    }, 2000);
  };

  useEffect(() => {
    setBackgroundUrl(user.backgroundUrl || 'https://picsum.photos/seed/synapse/1920/1080');
  }, [user.backgroundUrl]);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (user?.orgId && activeTab === 'team') {
      const q = query(collection(db, 'users'), where('orgId', '==', user.orgId));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setTeam(users);
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'users');
      });
      return () => unsubscribe();
    }
  }, [user?.orgId, activeTab]);

  const handleUpdateRole = async (userId: string, newRole: string) => {
    if (!isAdmin) return;
    setIsUpdating(userId);
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    } finally {
      setIsUpdating(null);
    }
  };

  const roles = [
    { id: 'admin', name: 'Administrator', icon: ShieldAlert, color: 'text-rose-500', desc: 'Full access to all features, team management, and financial settings.' },
    { id: 'editor', name: 'Editor', icon: Edit3, color: 'text-amber-500', desc: 'Can create and edit transactions, invoices, and forecasts. No team management.' },
    { id: 'viewer', name: 'Viewer', icon: Eye, color: 'text-blue-500', desc: 'Read-only access to dashboards and reports. Cannot modify any data.' },
  ];

  return (
    <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-10 pb-12">
      {/* Sidebar Nav */}
      <aside className="w-full lg:w-72 space-y-3">
        <div className="bg-white/5 backdrop-blur-3xl rounded-[32px] border border-white/10 p-4 shadow-2xl">
          {[
            { id: 'profile', label: 'My Profile', icon: UserIcon },
            { id: 'team', label: 'Team Management', icon: Users },
            { id: 'permissions', label: 'Roles & Permissions', icon: Shield },
            { id: 'organization', label: 'Organization', icon: SettingsIcon },
            { id: 'background', label: 'Background', icon: Eye },
            { id: 'api-keys', label: 'API Keys', icon: Key },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as Tab)}
              className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-sm font-bold tracking-tight active:scale-95 ${
                activeTab === tab.id 
                  ? 'bg-white text-black shadow-xl' 
                  : 'text-white/40 hover:bg-white/5 hover:text-white'
              }`}
            >
              <tab.icon size={20} className={activeTab === tab.id ? 'text-black' : 'text-white/20'} />
              {tab.label}
            </button>
          ))}
        </div>
      </aside>

      {/* Content Area */}
      <main className="flex-1 min-h-[600px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            {activeTab === 'profile' && (
              <div className="space-y-10">
                <h2 className="text-4xl font-black tracking-tighter text-white">My Profile</h2>
                <div className="bg-white/5 backdrop-blur-3xl p-10 rounded-[48px] border border-white/10 shadow-2xl space-y-10">
                  <div className="flex items-center gap-8">
                    <div className="w-24 h-24 rounded-[32px] bg-white text-black flex items-center justify-center text-4xl font-black shadow-2xl rotate-3">
                      {user.displayName?.[0]}
                    </div>
                    <div>
                      <h3 className="text-2xl font-black tracking-tight text-white">{user.displayName}</h3>
                      <p className="text-white/40 font-medium">{user.email}</p>
                      <div className="flex items-center gap-2 mt-3">
                        <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-white/60 border border-white/10 backdrop-blur-xl">
                          {user.role}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10 border-t border-white/10">
                    <div className="space-y-2">
                      <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Display Name</label>
                      <input type="text" defaultValue={user.displayName} className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-medium shadow-inner" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Email Address</label>
                      <input type="email" defaultValue={user.email} disabled className="w-full bg-black/20 border border-white/5 rounded-2xl p-4 opacity-50 cursor-not-allowed text-white/40 font-medium" />
                    </div>
                  </div>
                  <button className="px-8 py-4 bg-white text-black font-black rounded-2xl hover:bg-zinc-200 transition-all active:scale-95 shadow-xl">
                    Save Changes
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'team' && (
              <div className="space-y-10">
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-4xl font-black tracking-tighter text-white">Team Management</h2>
                    <p className="text-white/40 font-medium mt-1">Manage users and roles within your organization.</p>
                  </div>
                  {isAdmin && (
                    <button 
                      onClick={() => setShowInviteForm(!showInviteForm)}
                      className="px-6 py-3 bg-white text-black rounded-2xl text-sm font-black hover:bg-zinc-200 transition-all active:scale-95 shadow-xl"
                    >
                      {showInviteForm ? 'Cancel' : 'Invite Member'}
                    </button>
                  )}
                </div>

                {showInviteForm && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white/5 backdrop-blur-3xl p-8 rounded-[32px] border border-white/10 flex gap-4 items-center shadow-2xl"
                  >
                    <input 
                      type="email" 
                      placeholder="Enter email address..." 
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="flex-1 bg-black/40 border border-white/10 rounded-2xl p-4 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-medium shadow-inner"
                    />
                    <button 
                      onClick={handleInvite}
                      disabled={inviteStatus !== 'idle'}
                      className="px-8 py-4 bg-white text-black font-black rounded-2xl hover:bg-zinc-200 transition-all disabled:opacity-20 active:scale-95 shadow-xl"
                    >
                      {inviteStatus === 'sending' ? 'Sending...' : inviteStatus === 'sent' ? 'Sent!' : 'Send Invite'}
                    </button>
                  </motion.div>
                )}

                <div className="bg-white/5 backdrop-blur-3xl rounded-[40px] border border-white/10 overflow-hidden shadow-2xl">
                  <div className="p-6 border-b border-white/10 flex items-center gap-4 bg-white/5">
                    <div className="flex-1 bg-black/40 px-5 py-3 rounded-2xl flex items-center gap-4 border border-white/10 shadow-inner">
                      <Search size={20} className="text-white/20" />
                      <input 
                        type="text" 
                        placeholder="Search team members..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-white/20 font-medium"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-white/10 text-[10px] text-white/20 uppercase tracking-[0.2em] font-black">
                          <th className="p-8">User</th>
                          <th className="p-8">Role</th>
                          <th className="p-8">Status</th>
                          <th className="p-8 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {team.filter(u => u.displayName.toLowerCase().includes(searchQuery.toLowerCase())).map((member) => (
                          <tr key={member.id} className="border-b border-white/5 hover:bg-white/5 transition-all group">
                            <td className="p-8">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center font-black text-white shadow-lg group-hover:scale-110 transition-transform">
                                  {member.displayName?.[0]}
                                </div>
                                <div>
                                  <p className="font-black text-white tracking-tight text-base">{member.displayName} {member.id === user.uid && <span className="text-[10px] text-white/30 ml-2 font-bold uppercase tracking-widest">(You)</span>}</p>
                                  <p className="text-xs text-white/40 font-medium">{member.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-8">
                              {isAdmin && member.id !== user.uid ? (
                                <select 
                                  value={member.role}
                                  disabled={isUpdating === member.id}
                                  onChange={(e) => handleUpdateRole(member.id, e.target.value)}
                                  className="bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs outline-none focus:border-white/30 transition-all cursor-pointer text-white font-bold shadow-inner"
                                >
                                  {roles.map(r => (
                                    <option key={r.id} value={r.id} className="bg-zinc-900">{r.name}</option>
                                  ))}
                                </select>
                              ) : (
                                <span className="px-3 py-1 bg-white/10 rounded-lg text-[10px] text-white/60 font-black uppercase tracking-widest border border-white/10 backdrop-blur-xl">
                                  {member.role}
                                </span>
                              )}
                            </td>
                            <td className="p-8">
                              <div className="flex items-center gap-2.5">
                                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
                                <span className="text-xs text-white/60 font-bold">Active</span>
                              </div>
                            </td>
                            <td className="p-8 text-right">
                              <button className="p-3 hover:bg-white/10 rounded-xl transition-all text-white/20 hover:text-white active:scale-90">
                                <MoreVertical size={20} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'permissions' && (
              <div className="space-y-10">
                <h2 className="text-4xl font-black tracking-tighter text-white">Roles & Permissions</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {roles.map((role) => (
                    <div key={role.id} className="bg-white/5 backdrop-blur-3xl p-8 rounded-[40px] border border-white/10 flex flex-col shadow-2xl hover:bg-white/10 transition-all duration-500 group">
                      <div className={`p-4 rounded-2xl bg-white/10 w-fit mb-6 shadow-xl group-hover:scale-110 transition-transform ${role.color}`}>
                        <role.icon size={32} />
                      </div>
                      <h3 className="text-xl font-black tracking-tight text-white mb-3">{role.name}</h3>
                      <p className="text-sm text-white/40 font-medium mb-8 flex-1 leading-relaxed">{role.desc}</p>
                      
                      <div className="space-y-4 pt-8 border-t border-white/10">
                        <div className="flex items-center gap-3 text-xs font-bold">
                          <Check size={16} className="text-emerald-500" />
                          <span className="text-white/80">View Dashboards</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs font-bold">
                          {role.id !== 'viewer' ? <Check size={16} className="text-emerald-500" /> : <Shield size={16} className="text-white/10" />}
                          <span className={role.id === 'viewer' ? 'text-white/20' : 'text-white/80'}>Edit Transactions</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs font-bold">
                          {role.id === 'admin' ? <Check size={16} className="text-emerald-500" /> : <Shield size={16} className="text-white/10" />}
                          <span className={role.id !== 'admin' ? 'text-white/20' : 'text-white/80'}>Manage Team</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 p-8 rounded-[32px] flex gap-5 backdrop-blur-xl shadow-2xl">
                  <div className="p-3 bg-amber-500/20 rounded-2xl h-fit">
                    <AlertCircle className="text-amber-500" size={24} />
                  </div>
                  <div>
                    <h4 className="text-base font-black text-amber-500 tracking-tight">Security Note</h4>
                    <p className="text-sm text-white/40 font-medium mt-1 leading-relaxed">
                      Role changes take effect immediately across all active sessions. Only administrators can modify roles or invite new members.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'background' && (
              <div className="space-y-10">
                <h2 className="text-4xl font-black tracking-tighter text-white">Background Settings</h2>
                <div className="bg-white/5 backdrop-blur-3xl p-10 rounded-[48px] border border-white/10 shadow-2xl space-y-8">
                  <div className="space-y-3">
                    <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Background Image URL</label>
                    <input 
                      type="text" 
                      value={backgroundUrl}
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-medium shadow-inner" 
                      onChange={(e) => setBackgroundUrl(e.target.value)}
                    />
                  </div>
                  <div className="aspect-video w-full max-w-md rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                    <img src={backgroundUrl} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <button 
                    className="px-8 py-4 bg-white text-black font-black rounded-2xl hover:bg-zinc-200 transition-all active:scale-95 shadow-xl"
                    onClick={async () => {
                      setIsUpdating('background');
                      try {
                        await updateDoc(doc(db, 'users', user.uid), { backgroundUrl });
                      } catch (error) {
                        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
                      } finally {
                        setIsUpdating(null);
                      }
                    }}
                  >
                    {isUpdating === 'background' ? 'Saving...' : 'Save Changes'}
                  </button>
                  <p className="text-xs text-white/30 font-medium">Enter a valid image URL to change your desktop and lock screen background.</p>
                </div>
              </div>
            )}

            {activeTab === 'organization' && (
              <div className="space-y-10">
                <h2 className="text-4xl font-black tracking-tighter text-white">Organization Settings</h2>
                <div className="bg-white/5 backdrop-blur-3xl p-10 rounded-[48px] border border-white/10 shadow-2xl space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-3">
                      <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Organization Name</label>
                      <input type="text" defaultValue="Synapse Global" className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-medium shadow-inner" />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Default Currency</label>
                      <select className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-bold shadow-inner cursor-pointer">
                        <option className="bg-zinc-900">USD ($)</option>
                        <option className="bg-zinc-900">INR (₹)</option>
                        <option className="bg-zinc-900">EUR (€)</option>
                      </select>
                    </div>
                    <div className="space-y-3">
                      <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Org ID</label>
                      <div className="flex items-center gap-4 bg-black/20 border border-white/5 rounded-2xl p-5 shadow-inner">
                        <ShieldCheck size={20} className="text-white/20" />
                        <span className="text-sm font-black text-white/40 tracking-widest font-mono">{user.orgId}</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-10 border-t border-white/10">
                    <button className="px-8 py-4 bg-white text-black font-black rounded-2xl hover:bg-zinc-200 transition-all active:scale-95 shadow-xl">
                      Update Organization
                    </button>
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'api-keys' && (
              <div className="space-y-10">
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-4xl font-black tracking-tighter text-white">API Keys</h2>
                    <p className="text-white/40 font-medium mt-1">Manage your third-party API keys securely.</p>
                  </div>
                  <button 
                    onClick={() => setIsAddingKey(!isAddingKey)}
                    className="px-6 py-3 bg-white text-black rounded-2xl text-sm font-black hover:bg-zinc-200 transition-all active:scale-95 shadow-xl flex items-center gap-3"
                  >
                    {isAddingKey ? 'Cancel' : <><Plus size={20} /> Add Key</>}
                  </button>
                </div>

                {isAddingKey && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/5 backdrop-blur-3xl p-10 rounded-[40px] border border-white/10 space-y-8 shadow-2xl"
                  >
                    <h3 className="text-xl font-black tracking-tight text-white">Add New API Key</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-3">
                        <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">Key Name (e.g., Gemini API)</label>
                        <input 
                          type="text" 
                          placeholder="My Gemini Key"
                          value={newKeyName}
                          onChange={(e) => setNewKeyName(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-medium shadow-inner"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-black ml-1">API Key Value</label>
                        <input 
                          type="password" 
                          placeholder="AIzaSy..."
                          value={newKeyValue}
                          onChange={(e) => setNewKeyValue(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-2xl p-5 outline-none focus:border-white/30 focus:bg-black/60 transition-all text-white font-mono shadow-inner"
                        />
                      </div>
                    </div>
                    <button 
                      onClick={handleSaveApiKey}
                      disabled={!newKeyName || !newKeyValue}
                      className="px-8 py-4 bg-white text-black font-black rounded-2xl hover:bg-zinc-200 transition-all disabled:opacity-20 active:scale-95 shadow-xl"
                    >
                      Save Key
                    </button>
                  </motion.div>
                )}

                <div className="bg-white/5 backdrop-blur-3xl rounded-[40px] border border-white/10 overflow-hidden shadow-2xl">
                  {apiKeys.length === 0 ? (
                    <div className="p-20 text-center">
                      <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-white/5">
                        <Key size={40} className="text-white/10" />
                      </div>
                      <p className="text-white/20 font-black uppercase tracking-[0.2em] text-sm">No API keys configured yet.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto custom-scrollbar">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-white/10 text-[10px] text-white/20 uppercase tracking-[0.2em] font-black">
                            <th className="p-8 w-1/3">Name</th>
                            <th className="p-8 w-1/2">Key</th>
                            <th className="p-8 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="text-sm">
                          {apiKeys.map((key) => (
                            <tr key={key.id} className="border-b border-white/5 hover:bg-white/5 transition-all group">
                              <td className="p-8 font-black text-white tracking-tight text-base">{key.name}</td>
                              <td className="p-8 font-mono">
                                <div className="flex items-center gap-4">
                                  <span className="text-white/40 tracking-widest">{showKey === key.id ? key.value : '••••••••••••••••••••••••••••••••'}</span>
                                  <button 
                                    onClick={() => setShowKey(showKey === key.id ? null : key.id)}
                                    className="p-2 bg-white/5 rounded-lg text-white/20 hover:text-white transition-all active:scale-90"
                                  >
                                    {showKey === key.id ? <EyeOff size={16} /> : <Eye size={16} />}
                                  </button>
                                </div>
                              </td>
                              <td className="p-8 text-right">
                                <button 
                                  onClick={() => handleRemoveApiKey(key.id)}
                                  className="p-3 hover:bg-rose-500/10 text-rose-500/40 hover:text-rose-500 rounded-xl transition-all active:scale-90"
                                  title="Remove Key"
                                >
                                  <Trash2 size={20} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
                
                <div className="bg-blue-500/10 border border-blue-500/20 p-8 rounded-[32px] flex gap-5 backdrop-blur-xl shadow-2xl">
                  <div className="p-3 bg-blue-500/20 rounded-2xl h-fit">
                    <ShieldCheck className="text-blue-500" size={24} />
                  </div>
                  <div>
                    <h4 className="text-base font-black text-blue-500 tracking-tight">Secure Storage</h4>
                    <p className="text-sm text-white/40 font-medium mt-1 leading-relaxed">
                      API keys are stored securely in your profile. They are used locally by applications within Synapse OS to authenticate with third-party services like Gemini and Google Search.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
