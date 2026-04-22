import { Link } from 'react-router-dom';
import type { CatalogItem } from '../lib/types';
import { formatRating } from '../lib/utils';
import { useUserData } from '../hooks/useUserData';
import { Bookmark, BookmarkCheck, Star } from 'lucide-react';

interface ContentCardProps {
  item: CatalogItem & { _progress?: number; _season?: number; _episode?: number };
  variant?: 'poster' | 'wide';
}

export default function ContentCard({ item, variant = 'poster' }: ContentCardProps) {
  const { isInWatchlist, toggleWatchlist } = useUserData();
  const progress = (item as any)._progress as number | undefined;
  const season = (item as any)._season as number | undefined;
  const episode = (item as any)._episode as number | undefined;

  if (variant === 'wide') {
    return (
      <Link
        to={`/detail/${item.id}`}
        className="group flex gap-4 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/20 hover:bg-white/[0.04] transition-all"
      >
        <div className="relative w-20 shrink-0 aspect-[2/3] rounded-lg overflow-hidden">
          {item.poster_url ? (
            <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
          ) : (
            <div className="w-full h-full bg-white/10 flex items-center justify-center text-xs text-white/40">No Image</div>
          )}
          {progress != null && progress > 0 && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/50">
              <div className="h-full bg-[var(--color-brand)]" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0 py-1">
          <h3 className="font-semibold text-sm text-white/90 truncate mb-1">{item.title}</h3>
          <div className="flex items-center gap-2 text-xs text-white/50 mb-1">
            {item.year && <span>{item.year}</span>}
            {item.rating && item.rating > 0 && (
              <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />{item.rating.toFixed(1)}</span>
            )}
            {season != null && episode != null && (
              <span className="text-[var(--color-accent)]">S{season}E{episode}</span>
            )}
          </div>
          <p className="text-xs text-white/40 line-clamp-2">{item.overview}</p>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/detail/${item.id}`}
      className="group relative shrink-0 w-[140px] sm:w-[160px] md:w-[180px]"
    >
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden border border-white/5 group-hover:border-white/20 transition-all shadow-lg group-hover:shadow-xl">
        {item.poster_url ? (
          <img
            src={item.poster_url}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-white/10 flex items-center justify-center">
            <span className="text-xs text-white/40">No Image</span>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center">
              <svg className="w-5 h-5 text-black ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Rating badge */}
        {item.rating && item.rating > 0 && (
          <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-black/70 text-yellow-400 text-[10px] font-bold flex items-center gap-0.5">
            <Star className="w-2.5 h-2.5 fill-yellow-400" />
            {formatRating(item.rating)}
          </div>
        )}

        {/* Continue watching progress bar */}
        {progress != null && progress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/60">
            <div className="h-full bg-[var(--color-brand)] rounded-r-full transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}

        {/* Season/Episode badge */}
        {season != null && episode != null && (
          <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-black/70 text-[10px] font-semibold text-[var(--color-accent)]">
            S{season}E{episode}
          </div>
        )}

        {/* Watchlist button */}
        <button
          onClick={e => { e.preventDefault(); e.stopPropagation(); toggleWatchlist(item.id); }}
          className="absolute top-2 left-2 p-1 rounded-md bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
          style={season != null ? { left: 'auto', right: '2px', top: '2px' } : {}}
        >
          {isInWatchlist(item.id)
            ? <BookmarkCheck className="w-3.5 h-3.5 text-[var(--color-brand)]" />
            : <Bookmark className="w-3.5 h-3.5 text-white" />
          }
        </button>

        {/* Card shine */}
        <div className="card-shine absolute inset-0 pointer-events-none" />
      </div>

      {/* Title */}
      <h3 className="mt-2 text-xs font-medium text-white/80 line-clamp-2 group-hover:text-white transition-colors">
        {item.title}
      </h3>
      <div className="flex items-center gap-2 mt-0.5">
        {item.year && <p className="text-[10px] text-white/40">{item.year}</p>}
        {progress != null && progress > 0 && (
          <p className="text-[10px] text-[var(--color-brand)] font-medium">{Math.round(progress)}%</p>
        )}
      </div>
    </Link>
  );
}
