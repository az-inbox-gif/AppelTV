import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Play, Star, Clock, Calendar, BookmarkCheck, Bookmark, ExternalLink, ChevronDown, ChevronUp, Volume2 } from 'lucide-react';
import type { CatalogItem, WatchStatus } from '../lib/types';
import { useCatalog } from '../hooks/useCatalog';
import { useUserData } from '../hooks/useUserData';
import { useRussianDubs } from '../hooks/useRussianDubs';
import { MOVIE_SOURCES, TV_SOURCES, ANIME_SOURCES } from '../lib/constants';
import { formatRuntime } from '../lib/utils';
import HlsPlayer from '../components/HlsPlayer';

const STATUS_OPTIONS: { value: WatchStatus; label: string; color: string }[] = [
  { value: 'watching', label: 'Watching', color: 'bg-blue-500' },
  { value: 'completed', label: 'Completed', color: 'bg-green-500' },
  { value: 'planning', label: 'Plan to Watch', color: 'bg-yellow-500' },
  { value: 'dropped', label: 'Dropped', color: 'bg-red-500' },
  { value: 'on_hold', label: 'On Hold', color: 'bg-gray-500' },
];

export default function DetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { items } = useCatalog();
  const { isInWatchlist, getWatchStatus, setWatchStatus, toggleWatchlist, updateProgress } = useUserData();
  const { searchAllProviders, getEpisodes: getRussianEpisodes, loading: russianLoading } = useRussianDubs();

  const item = useMemo(() => items.find(i => i.id === Number(id)), [items, id]);

  const [activeSource, setActiveSource] = useState<string | null>(null);
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);
  const [showStatusPicker, setShowStatusPicker] = useState(false);

  // Russian dub state
  const [russianDubResults, setRussianDubResults] = useState<any[]>([]);
  const [selectedRussianDub, setSelectedRussianDub] = useState<any | null>(null);
  const [russianEpisodes, setRussianEpisodes] = useState<any[]>([]);
  const [activeHls, setActiveHls] = useState<string | null>(null);
  const [showRussian, setShowRussian] = useState(false);

  // Search Russian dub providers for anime items
  useEffect(() => {
    if (item?.category !== 'anime' || !item.title) return;
    searchAllProviders(item.title).then(results => {
      setRussianDubResults(results);
      if (results.length > 0) {
        // Auto-select the first result (prioritizes providers with English titles)
        setSelectedRussianDub(results[0]);
        getRussianEpisodes(results[0].provider, results[0].id).then(episodes => {
          setRussianEpisodes(episodes);
        });
      }
    });
  }, [item?.id, item?.category, item?.title]);

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Content not found</h1>
          <Link to="/" className="text-[var(--color-brand)] hover:underline">Go Home</Link>
        </div>
      </div>
    );
  }

  const sources = item.category === 'anime' ? ANIME_SOURCES : item.category === 'tv' ? TV_SOURCES : MOVIE_SOURCES;
  const streamUrl = activeSource ? sources.find(s => s.id === activeSource)?.buildUrl(item, season, episode) : null;
  const totalEpisodes = item.total_episodes ?? item.episodes_per_season ?? 0;
  const similarItems = items.filter(i => i.id !== item.id && i.category === item.category && i.genres.some(g => item.genres.includes(g))).slice(0, 12);
  const currentStatus = getWatchStatus(item.id);

  const handleProgress = (progress: number) => {
    if (progress > 0.01) {
      updateProgress(item.id, progress, item.category !== 'movie' ? season : undefined, item.category !== 'movie' ? episode : undefined, activeSource ?? undefined);
    }
  };

  const playRussianEpisode = (ep: any) => {
    setActiveSource(null);
    setActiveHls(ep.hls_1080 || ep.hls_720 || ep.hls_480);
    setEpisode(ep.ordinal);
  };

  return (
    <div className="min-h-screen pt-16">
      {/* Hero */}
      <section className="relative min-h-[50vh] overflow-hidden">
        {item.backdrop_url && <div className="absolute inset-0"><img src={item.backdrop_url} alt={item.title} className="w-full h-full object-cover" /></div>}
        <div className="hero-fade absolute inset-0" />
        <div className="hero-side-fade absolute inset-0" />
        <div className="relative z-10 max-w-[1600px] mx-auto px-4 md:px-8 flex items-end min-h-[50vh] pb-8 pt-20">
          <div className="flex gap-6 md:gap-8 items-end">
            <div className="hidden md:block w-44 shrink-0 aspect-[2/3] rounded-xl overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] border border-white/10">
              {item.poster_url ? <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-white/10" />}
            </div>
            <div className="flex-1 min-w-0 float-in">
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-[var(--color-brand)]/20 text-[var(--color-brand)] border border-[var(--color-brand)]/40">{item.category}</span>
                {item.year && <span className="flex items-center gap-1 text-white/60 text-sm"><Calendar className="w-3.5 h-3.5" />{item.year}</span>}
                {item.runtime && item.category === 'movie' && <span className="flex items-center gap-1 text-white/60 text-sm"><Clock className="w-3.5 h-3.5" />{formatRuntime(item.runtime)}</span>}
              </div>
              <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight mb-3">{item.title}</h1>
              {item.tagline && <p className="text-[var(--color-accent)] text-sm italic mb-3">"{item.tagline}"</p>}
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                {item.rating && item.rating > 0 && <span className="flex items-center gap-1 text-yellow-400 font-bold"><Star className="w-5 h-5 fill-yellow-400" />{item.rating.toFixed(1)}</span>}
                {item.genres.slice(0, 5).map(g => <span key={g} className="px-2 py-0.5 rounded-full text-xs bg-white/10 text-white/60">{g}</span>)}
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <button onClick={() => { setActiveSource(sources[0]?.id ?? null); setActiveHls(null); }} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-white/90 transition-colors pulse-glow">
                  <Play className="w-4 h-4 fill-black" />Play Now
                </button>
                {/* Watchlist with status */}
                <div className="relative">
                  <button onClick={() => { if (!isInWatchlist(item.id)) { toggleWatchlist(item.id); } setShowStatusPicker(!showStatusPicker); }} className={`p-3 rounded-xl border transition-colors ${isInWatchlist(item.id) ? 'bg-[var(--color-brand)]/15 border-[var(--color-brand)]/40' : 'bg-white/10 border-white/15 hover:bg-white/20'}`}>
                    {isInWatchlist(item.id) ? <BookmarkCheck className="w-5 h-5 text-[var(--color-brand)]" /> : <Bookmark className="w-5 h-5" />}
                  </button>
                  {showStatusPicker && (
                    <div className="absolute top-full left-0 mt-2 w-44 bg-[var(--color-surface)] border border-white/10 rounded-xl shadow-2xl py-1 z-50">
                      {STATUS_OPTIONS.map(opt => (
                        <button key={opt.value} onClick={() => { setWatchStatus(item.id, opt.value); setShowStatusPicker(false); }} className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-white/5 ${currentStatus === opt.value ? 'text-white' : 'text-white/60'}`}>
                          <span className={`w-2 h-2 rounded-full ${opt.color}`} />{opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button onClick={() => navigate(-1)} className="p-3 rounded-xl bg-white/10 border border-white/15 hover:bg-white/20 transition-colors"><ArrowLeft className="w-5 h-5" /></button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8">
        {/* Video Player + Episode Sidebar */}
        {(streamUrl || activeHls) && (
          <div className="mb-8 flex gap-4">
            {/* Player */}
            <div className="flex-1 min-w-0">
              <div className="rounded-xl overflow-hidden border border-white/10 shadow-2xl">
                {activeHls ? (
                  <HlsPlayer src={activeHls} poster={item.backdrop_url ?? undefined} onProgress={handleProgress} />
                ) : streamUrl ? (
                  <div className="aspect-video bg-black">
                    <iframe src={streamUrl} className="w-full h-full" allowFullScreen allow="autoplay; fullscreen; picture-in-picture" referrerPolicy="origin" />
                  </div>
                ) : null}
              </div>
            </div>
            {/* Episode Sidebar */}
            {((item.category === 'tv' || item.category === 'anime') && totalEpisodes > 0) && (
              <div className="hidden lg:block w-[280px] shrink-0 max-h-[500px] overflow-y-auto no-scrollbar bg-white/[0.02] border border-white/5 rounded-xl p-3">
                <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Episodes</h3>
                <div className="space-y-1">
                  {Array.from({ length: Math.min(totalEpisodes, 100) }, (_, i) => (
                    <button key={i + 1} onClick={() => setEpisode(i + 1)} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${episode === i + 1 ? 'bg-[var(--color-brand)]/20 text-white font-medium' : 'text-white/50 hover:bg-white/5 hover:text-white/70'}`}>
                      Episode {i + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Source Selection */}
        <div className="mb-8">
n          <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Stream Sources</h3>
          <div className="flex flex-wrap gap-2">
            {sources.map(source => {
              const url = source.buildUrl(item, season, episode);
              if (!url) return null;
              return (
                <button key={source.id} onClick={() => { setActiveSource(source.id); setActiveHls(null); }} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeSource === source.id ? 'tab-active text-white' : 'bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white'}`}>
                  {source.name}
                </button>
              );
            })}
            {/* Russian dub providers for anime */}
            {item.category === 'anime' && (
              <button onClick={() => setShowRussian(!showRussian)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${showRussian ? 'tab-active text-white' : 'bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white'}`}>
                <Volume2 className="w-3.5 h-3.5" />🇷🇺 Russian Dub
              </button>
            )}
          </div>
          {/* Russian episode list with provider selection */}
          {showRussian && item.category === 'anime' && (
            <div className="mt-4 bg-white/[0.02] border border-white/5 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-white/60 mb-3 flex items-center gap-2">
                🇷🇺 Russian Dub {russianLoading && <span className="animate-spin text-xs">⏳</span>}
              </h4>
              {russianDubResults.length > 0 ? (
                <>
                  <div className="mb-3 flex flex-wrap gap-2">
                    {russianDubResults.map((result) => (
                      <button
                        key={result.id}
                        onClick={() => {
                          setSelectedRussianDub(result);
                          getRussianEpisodes(result.provider, result.id).then(episodes => {
                            setRussianEpisodes(episodes);
                          });
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                          selectedRussianDub?.id === result.id
                            ? 'tab-active text-white'
                            : 'bg-white/5 border border-white/10 text-white/60 hover:bg-white/10'
                        }`}
                      >
                        {result.provider}
                      </button>
                    ))}
                  </div>
                  {russianEpisodes.length > 0 ? (
                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                      {russianEpisodes.map(ep => (
                        <button key={ep.id} onClick={() => playRussianEpisode(ep)} className={`py-2 rounded-lg text-sm font-medium transition-all ${activeHls && episode === ep.ordinal ? 'tab-active text-white' : 'bg-white/5 border border-white/10 text-white/60 hover:bg-white/10'}`}>
                          {ep.ordinal}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-white/30 text-sm">Loading episodes from {selectedRussianDub?.provider}...</p>
                  )}
                </>
              ) : (
                <p className="text-white/30 text-sm">{russianLoading ? 'Searching Russian dub providers...' : 'No Russian dub found for this title.'}</p>
              )}
            </div>
          )}
        </div>

        {/* Season selector for TV */}
        {item.category === 'tv' && item.seasons && item.seasons > 1 && (
          <div className="mb-8 flex items-center gap-2">
            <label className="text-sm text-white/50">Season:</label>
            <select value={season} onChange={e => { setSeason(Number(e.target.value)); setEpisode(1); }} className="bg-white/10 border border-white/15 rounded-lg px-3 py-1.5 text-sm text-white">
              {Array.from({ length: item.seasons }, (_, i) => <option key={i + 1} value={i + 1}>Season {i + 1}</option>)}
            </select>
          </div>
        )}

        {/* Overview */}
        {item.overview && <div className="mb-8"><h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Overview</h3><p className="text-white/70 leading-relaxed">{item.overview}</p></div>}

        {/* Cast & Crew */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          {item.cast && item.cast.length > 0 && (
            <div><h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Cast</h3><div className="flex flex-wrap gap-2">{item.cast.map(c => <span key={c} className="px-3 py-1.5 rounded-lg bg-white/5 text-white/70 text-sm">{c}</span>)}</div></div>
          )}
          <div>
            {item.director && <div className="mb-4"><h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2">Director</h3><p className="text-white/70">{item.director}</p></div>}
            {item.imdb_id && <div><h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-2">External Links</h3><a href={`https://www.imdb.com/title/${item.imdb_id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[var(--color-accent)] text-sm hover:underline"><ExternalLink className="w-3.5 h-3.5" />IMDB: {item.imdb_id}</a></div>}
          </div>
        </div>

        {/* Similar */}
        {similarItems.length > 0 && (
          <div><h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-4">You Might Also Like</h3><div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {similarItems.map(si => (<Link key={si.id} to={`/detail/${si.id}`} className="group relative shrink-0 w-[120px]"><div className="aspect-[2/3] rounded-lg overflow-hidden border border-white/5 group-hover:border-white/20 transition-all">{si.poster_url ? <img src={si.poster_url} alt={si.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" loading="lazy" /> : <div className="w-full h-full bg-white/10" />}</div><p className="mt-1.5 text-[11px] text-white/60 line-clamp-2 group-hover:text-white/80">{si.title}</p></Link>))}
          </div></div>
        )}
      </div>
    </div>
  );
}
