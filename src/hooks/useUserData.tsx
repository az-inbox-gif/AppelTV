import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import type { WatchlistEntry, ContinueWatchingEntry, UserSettings, WatchStatus } from '../lib/types';
import { DEFAULT_SETTINGS } from '../lib/types';

const WL_KEY = 'appel-watchlist';
const CW_KEY = 'appel-continue';
const SETTINGS_KEY = 'appel-settings';

interface UserDataContextType {
  watchlist: WatchlistEntry[];
  isInWatchlist: (id: number) => boolean;
  getWatchStatus: (id: number) => WatchStatus | null;
  setWatchStatus: (id: number, status: WatchStatus) => void;
  toggleWatchlist: (id: number) => void;
  removeFromWatchlist: (id: number) => void;
  continueWatching: ContinueWatchingEntry[];
  updateProgress: (id: number, progress: number, season?: number, episode?: number, sourceId?: string) => void;
  removeFromContinue: (id: number) => void;
  settings: UserSettings;
  setSettings: (partial: Partial<UserSettings>) => void;
}

const UserDataContext = createContext<UserDataContextType | null>(null);

export function UserDataProvider({ children }: { children: React.ReactNode }) {
  const [watchlist, setWatchlist] = useState<WatchlistEntry[]>(() => {
    try { const s = localStorage.getItem(WL_KEY); return s ? JSON.parse(s) : []; } catch { return []; }
  });

  const [continueWatching, setContinueWatching] = useState<ContinueWatchingEntry[]>(() => {
    try { const s = localStorage.getItem(CW_KEY); return s ? JSON.parse(s) : []; } catch { return []; }
  });

  const [settings, setSettingsState] = useState<UserSettings>(() => {
    try { const s = localStorage.getItem(SETTINGS_KEY); return s ? { ...DEFAULT_SETTINGS, ...JSON.parse(s) } : DEFAULT_SETTINGS; } catch { return DEFAULT_SETTINGS; }
  });

  useEffect(() => { localStorage.setItem(WL_KEY, JSON.stringify(watchlist)); }, [watchlist]);
  useEffect(() => { localStorage.setItem(CW_KEY, JSON.stringify(continueWatching)); }, [continueWatching]);
  useEffect(() => { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }, [settings]);

  const isInWatchlist = useCallback((id: number) => watchlist.some(w => w.id === id), [watchlist]);
  const getWatchStatus = useCallback((id: number): WatchStatus | null => watchlist.find(w => w.id === id)?.status ?? null, [watchlist]);
  const setWatchStatus = useCallback((id: number, status: WatchStatus) => {
    setWatchlist(prev => { const e = prev.find(w => w.id === id); return e ? prev.map(w => w.id === id ? { ...w, status } : w) : [...prev, { id, status, addedAt: new Date().toISOString() }]; });
  }, []);
  const toggleWatchlist = useCallback((id: number) => {
    setWatchlist(prev => prev.some(w => w.id === id) ? prev.filter(w => w.id !== id) : [...prev, { id, status: 'planning' as WatchStatus, addedAt: new Date().toISOString() }]);
  }, []);
  const removeFromWatchlist = useCallback((id: number) => setWatchlist(prev => prev.filter(w => w.id !== id)), []);
  const updateProgress = useCallback((id: number, progress: number, season?: number, episode?: number, sourceId?: string) => {
    setContinueWatching(prev => [{ id, progress, season, episode, sourceId, timestamp: Date.now() }, ...prev.filter(c => c.id !== id)].slice(0, 50));
  }, []);
  const removeFromContinue = useCallback((id: number) => setContinueWatching(prev => prev.filter(c => c.id !== id)), []);
  const setSettings = useCallback((partial: Partial<UserSettings>) => setSettingsState(prev => ({ ...prev, ...partial })), []);

  return (
    <UserDataContext.Provider value={{ watchlist, isInWatchlist, getWatchStatus, setWatchStatus, toggleWatchlist, removeFromWatchlist, continueWatching, updateProgress, removeFromContinue, settings, setSettings }}>
      {children}
    </UserDataContext.Provider>
  );
}

export function useUserData() {
  const ctx = useContext(UserDataContext);
  if (!ctx) throw new Error('useUserData must be used within UserDataProvider');
  return ctx;
}
