import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Trash2, Eye, CheckCircle, Clock, Pause, XCircle } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import { useUserData } from '../hooks/useUserData';
import type { WatchStatus } from '../lib/types';

const STATUS_TABS: { value: WatchStatus | 'all'; label: string; icon: React.ElementType; color: string }[] = [
  { value: 'all', label: 'All', icon: Bookmark, color: '' },
  { value: 'watching', label: 'Watching', icon: Eye, color: 'text-blue-400' },
  { value: 'completed', label: 'Completed', icon: CheckCircle, color: 'text-green-400' },
  { value: 'planning', label: 'Planning', icon: Clock, color: 'text-yellow-400' },
  { value: 'on_hold', label: 'On Hold', icon: Pause, color: 'text-gray-400' },
  { value: 'dropped', label: 'Dropped', icon: XCircle, color: 'text-red-400' },
];

export default function WatchlistPage() {
  const { items } = useCatalog();
  const { watchlist, getWatchStatus, setWatchStatus, removeFromWatchlist } = useUserData();
  const [filter, setFilter] = useState<WatchStatus | 'all'>('all');

  const watchlistItems = useMemo(() => {
    let filtered = items.filter(i => watchlist.some(w => w.id === i.id));
    if (filter !== 'all') filtered = filtered.filter(i => getWatchStatus(i.id) === filter);
    return filtered;
  }, [items, watchlist, filter, getWatchStatus]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: watchlist.length };
    for (const w of watchlist) { c[w.status] = (c[w.status] || 0) + 1; }
    return c;
  }, [watchlist]);

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8">
        <div className="flex items-center gap-3 mb-2">
          <Bookmark className="w-7 h-7 text-[var(--color-brand)]" />
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">Watchlist</h1>
          <span className="text-white/30 text-sm">({watchlist.length})</span>
        </div>

        {/* Status filter tabs */}
        <div className="flex items-center gap-2 mb-8 mt-4 overflow-x-auto no-scrollbar">
          {STATUS_TABS.map(tab => (
            <button key={tab.value} onClick={() => setFilter(tab.value)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${filter === tab.value ? 'tab-active text-white' : 'bg-white/5 text-white/50 hover:bg-white/10'}`}>
              <tab.icon className={`w-3.5 h-3.5 ${filter === tab.value ? '' : tab.color}`} />
              {tab.label}
              {counts[tab.value] ? <span className="text-[10px] opacity-60">{counts[tab.value]}</span> : null}
            </button>
          ))}
        </div>

        {watchlistItems.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
            {watchlistItems.map(item => {
              const status = getWatchStatus(item.id);
              return (
                <Link key={item.id} to={`/detail/${item.id}`} className="group relative">
                  <div className="aspect-[2/3] rounded-xl overflow-hidden border border-white/5 group-hover:border-white/20 transition-all shadow-lg">
                    {item.poster_url ? <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" loading="lazy" /> : <div className="w-full h-full bg-white/10" />}
                    {/* Status badge */}
                    {status && (
                      <div className={`absolute top-2 left-2 px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${status === 'watching' ? 'bg-blue-500/80 text-white' : status === 'completed' ? 'bg-green-500/80 text-white' : status === 'planning' ? 'bg-yellow-500/80 text-black' : status === 'dropped' ? 'bg-red-500/80 text-white' : 'bg-gray-500/80 text-white'}`}>
                        {status === 'on_hold' ? 'HOLD' : status.replace('_', '').toUpperCase()}
                      </div>
                    )}
                  </div>
                  <h3 className="mt-2 text-xs font-medium text-white/70 line-clamp-2 group-hover:text-white">{item.title}</h3>
                  <p className="text-[10px] text-white/40">{item.year} · ★ {item.rating?.toFixed(1) ?? '—'}</p>
                  <button onClick={e => { e.preventDefault(); e.stopPropagation(); removeFromWatchlist(item.id); }} className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[var(--color-brand)]/60" title="Remove">
                    <Trash2 className="w-3.5 h-3.5 text-white" />
                  </button>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20">
            <Bookmark className="w-16 h-16 text-white/10 mx-auto mb-4" />
            <p className="text-white/40 text-lg mb-2">{filter === 'all' ? 'Your watchlist is empty' : `No ${filter.replace('_', ' ')} items`}</p>
            <p className="text-white/20 text-sm">Add movies, TV shows, or anime to your watchlist</p>
            <Link to="/" className="inline-block mt-6 px-6 py-3 rounded-xl bg-[var(--color-brand)] text-white font-semibold text-sm hover:bg-[var(--color-brand)]/90 transition-colors">Browse Content</Link>
          </div>
        )}
      </div>
    </div>
  );
}