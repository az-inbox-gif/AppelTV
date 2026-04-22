import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useUserData } from '../hooks/useUserData';
import { useTheme } from '../hooks/useTheme';
import { useCatalog } from '../hooks/useCatalog';
import { useSync } from '../hooks/useSync';
import { THEMES } from '../lib/constants';
import type { WatchStatus } from '../lib/types';

type SyncedEntry = {
  id: number;
  status: WatchStatus;
  title: string;
};
import { Palette, Check, Gamepad2, Settings as Gear, User, Monitor, Wifi, Sliders, Bell, Shield, Eye, Navigation, Code, LogOut, Chrome, Tv, Play, Volume2, Download } from 'lucide-react';

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
    <div className="mb-10">
      <div className="flex items-center gap-2 mb-4"><Icon className="w-5 h-5 text-[var(--color-brand)]" /><h2 className="text-lg font-bold">{title}</h2></div>
      <div className="bg-white/[0.02] border border-white/5 rounded-xl divide-y divide-white/5">{children}</div>
    </div>
  );
}

function Row({ label, desc, children }: { label: string; desc?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4">
      <div className="min-w-0"><p className="text-sm font-medium text-white/80">{label}</p>{desc && <p className="text-xs text-white/35 mt-0.5">{desc}</p>}</div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return <button onClick={() => onChange(!value)} className={`w-11 h-6 rounded-full transition-colors relative ${value ? 'bg-[var(--color-brand)]' : 'bg-white/10'}`}><div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${value ? 'translate-x-5.5 left-0.5' : 'left-0.5'}`} style={{ transform: value ? 'translateX(22px)' : 'translateX(2px)' }} /></button>;
}

function Select<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return <select value={value} onChange={e => onChange(e.target.value as T)} className="bg-white/10 border border-white/15 rounded-lg px-3 py-1.5 text-sm text-white min-w-[140px]">{options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, login, logout } = useAuth();
  const { settings, setSettings, setWatchStatus } = useUserData();
  const { items: catalogItems } = useCatalog();
  const { syncFromAniList, syncFromMAL, isLoading, error } = useSync();
  const [anilistUsername, setAnilistUsername] = useState('');
  const [malUsername, setMalUsername] = useState('');

  const handleSyncAniList = async () => {
    if (!anilistUsername.trim()) return;
    const synced = await syncFromAniList(anilistUsername.trim());
    synced.forEach(entry => {
      const item = catalogItems.find(i => i.anime_id === entry.id.toString());
      if (item) {
        setWatchStatus(item.id, entry.status);
      }
    });
  };

  const handleSyncMAL = async () => {
    if (!malUsername.trim()) return;
    const synced: SyncedEntry[] = await syncFromMAL(malUsername.trim());
    synced.forEach(entry => {
      // Match by title for MAL
      const item = catalogItems.find(i => i.category === 'anime' && i.title.toLowerCase().includes(entry.title.toLowerCase()) || entry.title.toLowerCase().includes(i.title.toLowerCase()));
      if (item) {
        setWatchStatus(item.id, entry.status);
      }
    });
  };

  const originalThemes = THEMES.filter(t => !['fallout','bioshock','portal','doom','skyrim','persona','hollowknight','stardew','mgs','minecraft','darksouls','silenthill','deusex','massEffect','undertale','bloodborne','discoelysium','halflife','zelda','residentevil'].includes(t.id));
  const gameThemes = THEMES.filter(t => ['fallout','bioshock','portal','doom','skyrim','persona','hollowknight','stardew','mgs','minecraft','darksouls','silenthill','deusex','massEffect','undertale','bloodborne','discoelysium','halflife','zelda','residentevil'].includes(t.id));

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 md:px-8">
        <div className="flex items-center gap-3 mb-8">
          <Gear className="w-7 h-7 text-[var(--color-brand)]" />
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">Settings</h1>
        </div>

        {/* ─── Account & Sync ─── */}
        <Section icon={User} title="Account & Sync">
          {user ? (
            <>
              <Row label={user.name} desc={`Signed in via ${user.provider}`}>
                <button onClick={logout} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white/60 hover:bg-white/10 hover:text-white transition-colors"><LogOut className="w-3.5 h-3.5" />Sign Out</button>
              </Row>
              <Row label="Sync to AniList" desc="Update watch status on AniList"><Toggle value={settings.syncToAnilist} onChange={v => setSettings({ syncToAnilist: v })} /></Row>
              <Row label="Sync to MAL" desc="Update watch status on MyAnimeList"><Toggle value={settings.syncToMAL} onChange={v => setSettings({ syncToMAL: v })} /></Row>
            </>
          ) : (
            <div className="px-5 py-6 space-y-3">
              <p className="text-sm text-white/50 mb-4">Sign in to sync your watchlist and progress across devices.</p>
              <button onClick={() => login('google')} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm font-medium hover:bg-white/10 transition-colors"><Chrome className="w-4 h-4" />Continue with Google</button>
              <button onClick={() => login('anilist')} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#02A9FF]/15 border border-[#02A9FF]/30 text-sm font-medium hover:bg-[#02A9FF]/25 transition-colors"><Tv className="w-4 h-4" />Continue with AniList</button>
              <button onClick={() => login('mal')} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2E51A2]/15 border border-[#2E51A2]/30 text-sm font-medium hover:bg-[#2E51A2]/25 transition-colors"><Play className="w-4 h-4" />Continue with MyAnimeList</button>
            </div>
          )}
        </Section>

        {/* ─── Import Sync ─── */}
        <Section icon={Download} title="Import Watchlist">
          <div className="px-5 py-4 space-y-4">
            <p className="text-sm text-white/50">Import your watchlist from AniList or MyAnimeList by entering a username. This will add items to your local watchlist with matching statuses.</p>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="AniList username"
                value={anilistUsername}
                onChange={e => setAnilistUsername(e.target.value)}
                className="flex-1 bg-white/10 border border-white/15 rounded-lg px-3 py-2 text-sm text-white placeholder-white/50"
              />
              <button
                onClick={handleSyncAniList}
                disabled={isLoading || !anilistUsername.trim()}
                className="px-4 py-2 rounded-lg bg-[#02A9FF]/15 border border-[#02A9FF]/30 text-sm font-medium hover:bg-[#02A9FF]/25 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Syncing...' : 'Sync AniList'}
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="MyAnimeList username"
                value={malUsername}
                onChange={e => setMalUsername(e.target.value)}
                className="flex-1 bg-white/10 border border-white/15 rounded-lg px-3 py-2 text-sm text-white placeholder-white/50"
              />
              <button
                onClick={handleSyncMAL}
                disabled={isLoading || !malUsername.trim()}
                className="px-4 py-2 rounded-lg bg-[#2E51A2]/15 border border-[#2E51A2]/30 text-sm font-medium hover:bg-[#2E51A2]/25 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Syncing...' : 'Sync MAL'}
              </button>
            </div>
          </div>
        </Section>

        {/* ─── Preferred Provider ─── */}
        <Section icon={Play} title="Preferred Provider">
          <Row label="Default source" desc="Auto-select this source when playing"><Select value={settings.preferredProvider} onChange={v => setSettings({ preferredProvider: v })} options={[{ value: 'auto', label: 'Auto' }, { value: 'vidnest', label: 'VidNest' }, { value: 'vidlink', label: 'VidLink' }, { value: '111movies', label: '111Movies' }, { value: 'vidfast', label: 'VidFast' }, { value: '2embed', label: '2Embed' }]} /></Row>
          <Row label="Show Russian sources" desc="Display AniLibria dub options for anime"><Toggle value={settings.showRussianSources} onChange={v => setSettings({ showRussianSources: v })} /></Row>
        </Section>

        {/* ─── Video Quality ─── */}
        <Section icon={Monitor} title="Video Quality">
          <Row label="Preferred quality" desc="Choose maximum resolution"><Select value={settings.videoQuality} onChange={v => setSettings({ videoQuality: v })} options={[{ value: 'auto', label: 'Auto' }, { value: '480', label: '480p' }, { value: '720', label: '720p' }, { value: '1080', label: '1080p' }]} /></Row>
        </Section>

        {/* ─── Playback Behavior ─── */}
        <Section icon={Sliders} title="Playback Behavior">
          <Row label="Auto-play" desc="Start playing immediately on page load"><Toggle value={settings.autoPlay} onChange={v => setSettings({ autoPlay: v })} /></Row>
          <Row label="Auto-next episode" desc="Play next episode when current ends"><Toggle value={settings.autoNext} onChange={v => setSettings({ autoNext: v })} /></Row>
        </Section>

        {/* ─── Audio & Subtitles ─── */}
        <Section icon={Volume2} title="Audio & Subtitles">
          <Row label="Default audio" desc="Preferred audio language"><Select value={settings.defaultAudio} onChange={v => setSettings({ defaultAudio: v })} options={[{ value: 'original', label: 'Original' }, { value: 'ru', label: 'Русский' }, { value: 'ja', label: '日本語' }]} /></Row>
          <Row label="Default subtitles" desc="Preferred subtitle language"><Select value={settings.defaultSubtitle} onChange={v => setSettings({ defaultSubtitle: v })} options={[{ value: 'none', label: 'None' }, { value: 'en', label: 'English' }, { value: 'ru', label: 'Русский' }, { value: 'ja', label: '日本語' }]} /></Row>
        </Section>

        {/* ─── Themes ─── */}
        <Section icon={Palette} title="Themes & Appearance">
          <Row label="Continue Watching row" desc="Show continue watching on home page"><Toggle value={settings.showContinueWatching} onChange={v => setSettings({ showContinueWatching: v })} /></Row>
          <Row label="Compact cards" desc="Smaller poster cards in rows"><Toggle value={settings.compactCards} onChange={v => setSettings({ compactCards: v })} /></Row>
          <Row label="Reduced motion" desc="Minimize animations"><Toggle value={settings.reducedMotion} onChange={v => setSettings({ reducedMotion: v })} /></Row>
          <div className="px-5 py-4">
            <p className="text-xs text-white/35 mb-3">Standard</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
              {originalThemes.map(t => (
                <button key={t.id} onClick={() => { setTheme(t.id); setSettings({ theme: t.id }); }} className={`relative p-3 rounded-lg text-left transition-all ${theme === t.id ? 'bg-[var(--color-brand)]/20 border-2 border-[var(--color-brand)]' : 'bg-white/5 border border-white/10 hover:bg-white/10'}`}>
                  {theme === t.id && <Check className="w-3 h-3 text-[var(--color-brand)] absolute top-1.5 right-1.5" />}
                  <p className="font-semibold text-xs">{t.name}</p>
                  <p className="text-[10px] text-white/35">{t.description}</p>
                </button>
              ))}
            </div>
            <p className="text-xs text-white/35 mb-3">🎮 Game-Inspired</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {gameThemes.map(t => (
                <button key={t.id} onClick={() => { setTheme(t.id); setSettings({ theme: t.id }); }} className={`relative p-3 rounded-lg text-left transition-all ${theme === t.id ? 'bg-[var(--color-brand)]/20 border-2 border-[var(--color-brand)]' : 'bg-white/5 border border-white/10 hover:bg-white/10'}`}>
                  {theme === t.id && <Check className="w-3 h-3 text-[var(--color-brand)] absolute top-1.5 right-1.5" />}
                  <div className="flex items-center gap-1"><Gamepad2 className="w-2.5 h-2.5 text-[var(--color-brand)] opacity-50" /><p className="font-semibold text-xs">{t.name}</p></div>
                  <p className="text-[10px] text-white/35">{t.description}</p>
                </button>
              ))}
            </div>
          </div>
        </Section>

        {/* ─── Performance ─── */}
        <Section icon={Monitor} title="Performance">
          <Row label="Poster size" desc="Affects loading speed"><Select value={settings.posterSize} onChange={v => setSettings({ posterSize: v })} options={[{ value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }, { value: 'cinema', label: 'Cinema' }]} /></Row>
        </Section>

        {/* ─── Network ─── */}
        <Section icon={Wifi} title="Network">
          <Row label="Data saver" desc="Lower quality on metered connections"><Toggle value={false} onChange={() => {}} /></Row>
        </Section>

        {/* ─── Player Customization ─── */}
        <Section icon={Sliders} title="Player Customization">
          <Row label="Show episode sidebar" desc="Display episodes next to player"><Toggle value={true} onChange={() => {}} /></Row>
          <Row label="Skip intro button" desc="Show skip button during intros"><Toggle value={true} onChange={() => {}} /></Row>
        </Section>

        {/* ─── Notifications ─── */}
        <Section icon={Bell} title="Notifications">
          <Row label="New episode alerts" desc="Notify when tracked shows air"><Toggle value={false} onChange={() => {}} /></Row>
          <Row label="Recommendation alerts" desc="Personalized suggestions"><Toggle value={false} onChange={() => {}} /></Row>
        </Section>

        {/* ─── Privacy & Security ─── */}
        <Section icon={Shield} title="Privacy & Security">
          <Row label="Watch history" desc="Track what you've watched"><Toggle value={true} onChange={() => {}} /></Row>
          <Row label="Clear all data" desc="Remove all saved data from this device">
            <button onClick={() => { localStorage.clear(); window.location.reload(); }} className="px-3 py-1.5 rounded-lg bg-red-500/15 border border-red-500/30 text-red-400 text-xs font-medium hover:bg-red-500/25 transition-colors">Clear Data</button>
          </Row>
        </Section>

        {/* ─── Accessibility ─── */}
        <Section icon={Eye} title="Accessibility">
          <Row label="High contrast mode" desc="Increase text and border contrast"><Toggle value={theme === 'a11y'} onChange={v => { if (v) { setTheme('a11y'); } else { setTheme('default'); } }} /></Row>
          <Row label="Reduced motion" desc="Minimize animations"><Toggle value={settings.reducedMotion} onChange={v => setSettings({ reducedMotion: v })} /></Row>
        </Section>

        {/* ─── Navigation & Layout ─── */}
        <Section icon={Navigation} title="Navigation & Layout">
          <Row label="Default home tab" desc="Which section loads first"><Select value={'all'} onChange={() => {}} options={[{ value: 'all', label: 'Home' }, { value: 'movie', label: 'Movies' }, { value: 'tv', label: 'TV' }, { value: 'anime', label: 'Anime' }]} /></Row>
        </Section>

        {/* ─── Developer ─── */}
        <Section icon={Code} title="Developer / Experimental">
          <Row label="Debug mode" desc="Show performance overlays"><Toggle value={false} onChange={() => {}} /></Row>
          <Row label="Custom CSS" desc="Inject custom styles"><Toggle value={false} onChange={() => {}} /></Row>
        </Section>
      </div>
    </div>
  );
}
