'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wifi, 
  Volume2, 
  Search as SearchIcon, 
  Command,
  Bell,
  User,
  LogOut,
  Lock,
  LayoutDashboard,
  Folder,
  FileText,
  File
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '@/lib/firebase';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy, limit, doc, getDoc, setDoc, where } from 'firebase/firestore';
import { seedInitialData } from '@/lib/seed';
import { useFileSystem } from '@/hooks/useFileSystem';

import { AppRegistry, AppId, AppDefinition } from './AppRegistry';
import AppWindow from './AppWindow';
import Taskbar from './Taskbar';
import AppDrawer from './AppDrawer';

export default function WebOSShell() {
  const fileSystem = useFileSystem();
  const [user, setUser] = useState<any>(null);
  const [firebaseUser, setFirebaseUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [isStartOpen, setIsStartOpen] = useState(false);
  const [openApps, setOpenApps] = useState<AppId[]>([]);
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [minimizedApps, setMinimizedApps] = useState<AppId[]>([]);
  const [maximizedApps, setMaximizedApps] = useState<AppId[]>([]);
  const [zOrder, setZOrder] = useState<AppId[]>([]);
  const [liveFeed, setLiveFeed] = useState<any[]>([]);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [time, setTime] = useState(new Date());

  const handleGesture = (gesture: string) => {
    if (gesture === 'pinch') {
      // Toggle start menu on pinch
      setIsStartOpen(prev => !prev);
    }
  };

  const handleOpenApp = useCallback((appId: AppId) => {
    setOpenApps(prev => {
      if (!prev.includes(appId)) {
        return [...prev, appId];
      }
      return prev;
    });
    setZOrder(prev => [...prev.filter(id => id !== appId), appId]);
    setActiveApp(appId);
    setMinimizedApps(prev => prev.filter(id => id !== appId));
    setIsStartOpen(false);
    setIsCommandPaletteOpen(false);
  }, []);

  const handleCloseApp = useCallback((appId: AppId) => {
    setOpenApps(prev => prev.filter(id => id !== appId));
    setZOrder(prev => prev.filter(id => id !== appId));
    setMinimizedApps(prev => prev.filter(id => id !== appId));
    setMaximizedApps(prev => prev.filter(id => id !== appId));
    if (activeApp === appId) {
      setActiveApp(null);
    }
  }, [activeApp]);

  const handleMinimizeApp = useCallback((appId: AppId) => {
    setMinimizedApps(prev => prev.includes(appId) ? prev : [...prev, appId]);
    setActiveApp(null);
  }, []);

  const handleToggleMaximizeApp = useCallback((appId: AppId) => {
    setMaximizedApps(prev => 
      prev.includes(appId) ? prev.filter(id => id !== appId) : [...prev, appId]
    );
    setActiveApp(appId);
    setZOrder(prev => [...prev.filter(id => id !== appId), appId]);
  }, []);

  const handleFocusApp = useCallback((appId: AppId) => {
    setActiveApp(appId);
    setZOrder(prev => [...prev.filter(id => id !== appId), appId]);
    setMinimizedApps(prev => prev.filter(id => id !== appId));
  }, []);

  // Auth Listener
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        // Fetch or create user profile in Firestore
        const userDocRef = doc(db, 'users', fbUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (!userDoc.exists()) {
          // Create new user profile
          const newUserProfile = {
            uid: fbUser.uid,
            email: fbUser.email || 'no-email@example.com',
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
            role: 'admin',
            orgId: 'org_' + Math.random().toString(36).substring(2, 9),
            createdAt: new Date().toISOString()
          };
          await setDoc(userDocRef, newUserProfile);
          
          // Seed initial data for new organization
          await seedInitialData(newUserProfile.orgId);
        }
        setFirebaseUser(fbUser);
      } else {
        setFirebaseUser(null);
        setUser(null);
        setLoading(false);
      }
    });
    return () => unsubscribeAuth();
  }, []);

  // Global App Event Listener
  useEffect(() => {
    const handleGlobalOpenApp = (e: any) => {
      if (e.detail && e.detail.appId) {
        handleOpenApp(e.detail.appId);
      }
    };
    window.addEventListener('open-app', handleGlobalOpenApp);
    return () => window.removeEventListener('open-app', handleGlobalOpenApp);
  }, [handleOpenApp]);

  // User Profile Listener
  useEffect(() => {
    if (!firebaseUser) return;
    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const unsubscribeUser = onSnapshot(userDocRef, (doc) => {
      if (doc.exists()) {
        setUser({ ...firebaseUser, ...doc.data() });
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
      setLoading(false);
    });
    return () => unsubscribeUser();
  }, [firebaseUser]);

  // Live Feed Listener
  useEffect(() => {
    if (!user?.orgId) return;
    const q = query(
      collection(db, 'transactions'), 
      where('orgId', '==', user.orgId),
      orderBy('timestamp', 'desc'), 
      limit(10)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const feed = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLiveFeed(feed);
    });
    return () => unsubscribe();
  }, [user]);

  // Clock
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Sign in error:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setOpenApps([]);
      setActiveApp(null);
      setMinimizedApps([]);
      setMaximizedApps([]);
      setIsStartOpen(false);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-screen bg-black flex flex-col items-center justify-center">
        <div className="w-24 h-24 relative">
          <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full" />
          <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin" />
        </div>
        <h1 className="mt-8 text-2xl font-black tracking-tighter text-white animate-pulse">SYNAPSE OS</h1>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-black to-purple-600/20" />
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop')] bg-cover bg-center opacity-20 blur-xl scale-110" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 w-full max-w-md p-12 bg-white/5 backdrop-blur-3xl border border-white/10 shadow-[0_30px_100px_-20px_rgba(0,0,0,0.8)] rounded-[48px] text-center"
        >
          <div className="w-24 h-24 bg-white rounded-[28%] mx-auto mb-10 flex items-center justify-center shadow-2xl rotate-12 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 via-emerald-500 to-rose-500 opacity-10 group-hover:opacity-20 transition-opacity" />
            <div className="grid grid-cols-2 gap-1.5 p-3 relative z-10">
              <div className="w-5 h-5 bg-blue-500 rounded-md shadow-lg" />
              <div className="w-5 h-5 bg-emerald-500 rounded-md shadow-lg" />
              <div className="w-5 h-5 bg-amber-500 rounded-md shadow-lg" />
              <div className="w-5 h-5 bg-rose-500 rounded-md shadow-lg" />
            </div>
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-white mb-3">Synapse OS</h1>
          <p className="text-white/40 text-base font-medium mb-16 tracking-tight">The AI-Native CFO Operating System</p>
          
          <button 
            onClick={handleSignIn}
            className="w-full py-5 bg-white text-black rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-zinc-200 transition-all active:scale-95 shadow-xl"
          >
            <User size={20} />
            Continue with Google
          </button>
          
          <p className="mt-10 text-[10px] text-white/20 uppercase tracking-[0.2em] font-black">Secure Enterprise Access Only</p>
        </motion.div>
      </div>
    );
  }

  if (isLocked) {
    return (
      <div 
        className="h-screen w-screen bg-cover bg-center flex flex-col items-center justify-between relative cursor-pointer py-16"
        style={{ backgroundImage: `url('${user.backgroundUrl || 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2564&auto=format&fit=crop'}')` }}
        onClick={() => setIsLocked(false)}
      >
        <div className="absolute inset-0 bg-black/40 backdrop-blur-2xl" />
        
        {/* Top Clock */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 text-center"
        >
          <p className="text-2xl font-semibold text-white/80 tracking-tight mb-2">
            {time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="text-[120px] leading-none font-black text-white tracking-tighter drop-shadow-2xl">
            {time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: false })}
          </h1>
        </motion.div>

        {/* User Login Area */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 flex flex-col items-center gap-8 mb-24"
        >
          <div className="w-36 h-36 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-5xl font-black text-white border-4 border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            {user.displayName?.[0] || 'U'}
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-white mb-4 tracking-tight">{user.displayName}</p>
            <div className="flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl text-white/90 text-sm font-bold hover:bg-white/20 transition-all active:scale-95">
              <Lock size={16} />
              <span>Click to unlock</span>
            </div>
          </div>
        </motion.div>
        
        {/* Bottom Controls */}
        <div className="relative z-10 flex items-center gap-8">
          <button 
            onClick={(e) => { e.stopPropagation(); handleSignOut(); }}
            className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10 flex items-center justify-center hover:bg-white/20 transition-all text-white active:scale-90"
            title="Sign Out"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-[#050505] text-white overflow-hidden relative font-sans select-none">
      {/* Desktop Background */}
      <div 
        className="absolute inset-0 bg-cover bg-center pointer-events-none" 
        style={{ backgroundImage: `url('${user.backgroundUrl || 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2564&auto=format&fit=crop'}')` }}
      />
      
      {/* Top Bar (macOS style) */}
      <div className="h-8 flex items-center justify-between px-4 bg-black/20 backdrop-blur-2xl border-b border-white/5 relative z-[200] text-[13px] font-medium text-white/90">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 cursor-pointer hover:bg-white/10 px-2 py-1 rounded-md transition-all active:scale-95">
            <div className="grid grid-cols-2 gap-0.5">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-[1px]" />
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-[1px]" />
              <div className="w-1.5 h-1.5 bg-amber-500 rounded-[1px]" />
              <div className="w-1.5 h-1.5 bg-rose-500 rounded-[1px]" />
            </div>
            <span className="font-bold tracking-tight">Synapse</span>
          </div>
          
          <div className="flex items-center gap-1">
            <button className="px-2 py-1 hover:bg-white/10 rounded-md transition-colors">File</button>
            <button className="px-2 py-1 hover:bg-white/10 rounded-md transition-colors">Edit</button>
            <button className="px-2 py-1 hover:bg-white/10 rounded-md transition-colors">View</button>
            <button className="px-2 py-1 hover:bg-white/10 rounded-md transition-colors">Go</button>
            <button className="px-2 py-1 hover:bg-white/10 rounded-md transition-colors">Window</button>
            <button className="px-2 py-1 hover:bg-white/10 rounded-md transition-colors">Help</button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsCommandPaletteOpen(true)}
            className="flex items-center hover:bg-white/10 px-2 py-1 rounded-md transition-colors"
          >
            <SearchIcon size={14} />
          </button>
          
          <div className="flex items-center gap-3 opacity-80">
            <Wifi size={14} />
            <Volume2 size={14} />
            <Bell size={14} />
          </div>
          
          <div className="flex items-center gap-2 hover:bg-white/10 px-2 py-1 rounded-md transition-colors cursor-pointer tabular-nums">
            <span>{time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            <span>{time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span>
          </div>
        </div>
      </div>

      {/* Workspace / Desktop */}
      <main className="absolute inset-0 top-8 bottom-12 pointer-events-none">
        {/* Desktop Icons */}
        <div className="absolute top-8 right-8 grid grid-flow-col grid-rows-6 gap-x-4 gap-y-2 w-fit pointer-events-auto">
          {AppRegistry.map((app) => (
            <button
              key={app.id}
              onDoubleClick={() => handleOpenApp(app.id)}
              className="w-24 h-24 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-white/5 transition-all group active:scale-95"
            >
              <div className={`w-16 h-16 rounded-[22%] ${app.color} flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform border border-white/20 relative overflow-hidden`}>
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent pointer-events-none" />
                <app.icon size={32} className="text-white drop-shadow-lg relative z-10" />
              </div>
              <span className="text-[11px] font-semibold text-white text-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] px-2 py-0.5 rounded-md bg-black/10 backdrop-blur-[2px]">
                {app.name}
              </span>
            </button>
          ))}
        </div>

        {/* Windows Container */}
        <AnimatePresence>
          {openApps.map((appId) => {
            const app = AppRegistry.find(a => a.id === appId);
            if (!app || minimizedApps.includes(appId)) return null;

            return (
              <AppWindow
                key={appId}
                app={app}
                isActive={activeApp === appId}
                isMaximized={maximizedApps.includes(appId)}
                zIndex={zOrder.indexOf(appId) + 10}
                onClose={() => handleCloseApp(appId)}
                onMinimize={() => handleMinimizeApp(appId)}
                onMaximize={() => handleToggleMaximizeApp(appId)}
                onFocus={() => handleFocusApp(appId)}
              >
                <app.component 
                  user={user} 
                  liveFeed={liveFeed} 
                  openApps={openApps}
                  onCloseApp={handleCloseApp}
                  apps={AppRegistry}
                  fileSystem={fileSystem}
                />
              </AppWindow>
            );
          })}
        </AnimatePresence>
      </main>

      {/* Taskbar */}
      <Taskbar 
        openApps={openApps}
        activeApp={activeApp}
        minimizedApps={minimizedApps}
        onAppClick={(appId) => {
          if (activeApp === appId) {
            handleMinimizeApp(appId);
          } else {
            handleFocusApp(appId);
          }
        }}
        onStartClick={() => setIsStartOpen(prev => !prev)}
        isStartOpen={isStartOpen}
        apps={AppRegistry}
      />

      {/* App Drawer / Start Menu */}
      <AppDrawer 
        isOpen={isStartOpen}
        apps={AppRegistry}
        onAppClick={handleOpenApp}
        onSignOut={handleSignOut}
        onLock={() => setIsLocked(true)}
        user={user}
      />

      {/* Command Palette */}
      <AnimatePresence>
        {isCommandPaletteOpen && (
          <div className="fixed inset-0 z-[300] flex items-start justify-center pt-[15vh] px-4 pointer-events-none">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="w-full max-w-3xl bg-white/10 dark:bg-black/40 backdrop-blur-3xl border border-white/20 dark:border-white/10 rounded-2xl shadow-[0_30px_100px_-20px_rgba(0,0,0,0.6)] overflow-hidden pointer-events-auto"
            >
              <div className="p-4 flex items-center gap-4">
                <SearchIcon className="text-white/50" size={24} />
                <input 
                  type="text" 
                  placeholder="Spotlight Search" 
                  className="flex-1 bg-transparent border-none outline-none text-2xl font-light placeholder:text-white/30 text-white"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <div className="flex items-center gap-1 px-2 py-1 bg-white/5 rounded text-[10px] font-bold text-zinc-500">
                  ESC
                </div>
              </div>
              <div className="max-h-[400px] overflow-y-auto p-4 custom-scrollbar">
                {AppRegistry.filter(app => app.name.toLowerCase().includes(searchQuery.toLowerCase())).map(app => (
                  <button
                    key={app.id}
                    onClick={() => handleOpenApp(app.id)}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 transition-colors group"
                  >
                    <div className={`w-10 h-10 rounded-xl ${app.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                      <app.icon size={20} className="text-white" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-white">{app.name}</p>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Application</p>
                    </div>
                  </button>
                ))}
                {searchQuery && fileSystem.files.filter((f: any) => f.name.toLowerCase().includes(searchQuery.toLowerCase())).map((file: any) => (
                  <button
                    key={file.id}
                    onClick={() => {
                      if (file.type === 'note') {
                        handleOpenApp('notes');
                        setTimeout(() => {
                          window.dispatchEvent(new CustomEvent('open-app', { detail: { appId: 'notes', fileId: file.id } }));
                        }, 50);
                      } else {
                        handleOpenApp('explorer');
                      }
                      setIsCommandPaletteOpen(false);
                    }}
                    className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-white/5 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center shadow-lg group-hover:bg-white/10 transition-all">
                      {file.type === 'folder' ? (
                        <Folder size={20} className="text-blue-400" />
                      ) : file.type === 'note' ? (
                        <FileText size={20} className="text-amber-400" />
                      ) : (
                        <File size={20} className="text-zinc-400" />
                      )}
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-bold text-white">{file.name}</p>
                      <p className="text-[10px] text-zinc-500 uppercase tracking-widest">
                        {file.type === 'folder' ? 'Folder' : file.type === 'note' ? 'Note' : 'File'} • {file.size}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
            <div 
              className="fixed inset-0 bg-black/60 backdrop-blur-sm -z-10 pointer-events-auto"
              onClick={() => setIsCommandPaletteOpen(false)}
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
