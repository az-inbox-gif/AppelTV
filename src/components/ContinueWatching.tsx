import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Play, Trash2 } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import { useUserData } from '../hooks/useUserData';

export default function ContinueWatching() {
  const { items } = useCatalog();
  const { continueWatching, removeFromContinue } = useUserData();

  const continueItems = useMemo(() => {
    return continueWatching
      .map(cw => {
        const item = items.find(i => i.id === cw.id);
        if (!item) return null;
        return { ...item, progress: cw.progress, season: cw.season, episode: cw.episode, sourceId: cw.sourceId };
      })
      .filter(Boolean) as (NonNullable<ReturnType<typeof items.find> & { progress: number; season?: number; episode?: number; sourceId?: string }>)[];
  }, [items, continueWatching]);

  if (continueItems.length === 0) return null;

  return (
    <section className="mb-8 md:mb-12">
      <div className="flex items-center justify-between mb-4 px-4 md:px-8 max-w-[1600px] mx-auto">
        <h2 className="text-lg md:text-xl font-bold tracking-tight">▶️ Continue Watching</h2>
      </div>
      <div className="flex gap-3 md:gap-4 overflow-x-auto no-scrollbar px-4 md:px-8 scroll-smooth-x" style={{ scrollBehavior: 'smooth' }}>
        <div className="shrink-0" style={{ width: 'calc((100vw - 1600px) / 2)', minWidth: 0 }} />
        {continueItems.slice(0, 15).map(item => (
          <Link key={item.id} to={`/detail/${item.id}`} className="group relative shrink-0 w-[280px] sm:w-[320px] md:w-[360px]">
            <div className="aspect-video rounded-xl overflow-hidden border border-white/5 group-hover:border-white/20 transition-all shadow-lg relative">
              {item.backdrop_url ? (
                <img src={item.backdrop_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
              ) : item.poster_url ? (
                <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
              ) : (
                <div className="w-full h-full bg-white/10" />
              )}
              {/* Progress bar */}
              <div className="absolute bottom-0 inset-x-0 h-1 bg-white/10">
                <div className="h-full bg-[var(--color-brand)]" style={{ width: `${Math.min(item.progress * 100, 100)}%` }} />
              </div>
              {/* Play overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center">
                    <Play className="w-5 h-5 text-black ml-0.5 fill-black" />
                  </div>
                </div>
              </div>
              {/* Remove button */}
              <button onClick={e => { e.preventDefault(); e.stopPropagation(); removeFromContinue(item.id); }} className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[var(--color-brand)]/60">
                <Trash2 className="w-3 h-3 text-white" />
              </button>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <h3 className="text-sm font-medium text-white/80 line-clamp-1 group-hover:text-white flex-1">{item.title}</h3>
              {item.episode && <span className="text-[10px] text-white/40 shrink-0">E{item.episode}</span>}
            </div>
          </Link>
        ))}
        <div className="shrink-0" style={{ width: 'calc((100vw - 1600px) / 2)', minWidth: 0 }} />
      </div>
    </section>
  );
}