import { useState, useEffect, useCallback } from 'react';
import { Play, Info, Bookmark, BookmarkCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CatalogItem } from '../lib/types';
import { useUserData } from '../hooks/useUserData';

interface HeroSectionProps {
  items: CatalogItem[];
}

export default function HeroSection({ items }: HeroSectionProps) {
  const [current, setCurrent] = useState(0);
  const { isInWatchlist, toggleWatchlist } = useUserData();

  const heroItems = items.filter(i => i.backdrop_url && i.rating && i.rating > 5).slice(0, 10);
  const item = heroItems[current];

  const next = useCallback(() => {
    setCurrent(prev => (prev + 1) % heroItems.length);
  }, [heroItems.length]);

  useEffect(() => {
    const timer = setInterval(next, 8000);
    return () => clearInterval(timer);
  }, [next]);

  if (!item) return null;

  return (
    <section className="relative min-h-[70vh] md:min-h-[80vh] overflow-hidden">
      {/* Backdrop Image */}
      <div className="absolute inset-0">
        <img
          src={item.backdrop_url!}
          alt={item.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Gradient Overlays */}
      <div className="hero-fade absolute inset-0" />
      <div className="hero-side-fade absolute inset-0" />

      {/* Content */}
      <div className="relative z-10 max-w-[1600px] mx-auto px-4 md:px-8 flex flex-col justify-end min-h-[70vh] md:min-h-[80vh] pb-16 md:pb-24 pt-32">
        <div className="max-w-2xl float-in">
          {/* Category Badge */}
          <div className="flex items-center gap-2 mb-4">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-[var(--color-brand)]/20 text-[var(--color-brand)] border border-[var(--color-brand)]/40">
              {item.category}
            </span>
            {item.year && (
              <span className="text-white/60 text-sm">{item.year}</span>
            )}
            {item.rating && item.rating > 0 && (
              <span className="text-yellow-400 text-sm font-semibold">★ {item.rating.toFixed(1)}</span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.02] mb-4">
            {item.title}
          </h1>

          {/* Overview */}
          {item.overview && (
            <p className="text-white/70 text-base md:text-lg line-clamp-3 mb-6 leading-relaxed">
              {item.overview}
            </p>
          )}

          {/* Genres */}
          {item.genres.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {item.genres.slice(0, 4).map(g => (
                <span key={g} className="px-2 py-0.5 rounded-full text-xs bg-white/10 text-white/70">
                  {g}
                </span>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link
              to={`/detail/${item.id}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-black font-semibold text-sm hover:bg-white/90 transition-colors shadow-[0_0_0_1px_var(--color-brand)_inset] hover:scale-105 active:scale-[0.98]"
            >
              <Play className="w-4 h-4 fill-black" />
              Watch Now
            </Link>
            <Link
              to={`/detail/${item.id}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 border border-white/15 text-white font-medium text-sm hover:bg-white/20 transition-colors"
            >
              <Info className="w-4 h-4" />
              More Info
            </Link>
            <button
              onClick={() => toggleWatchlist(item.id)}
              className="p-3 rounded-xl bg-white/10 border border-white/15 hover:bg-white/20 transition-colors"
              title={isInWatchlist(item.id) ? 'Remove from watchlist' : 'Add to watchlist'}
            >
              {isInWatchlist(item.id)
                ? <BookmarkCheck className="w-4 h-4 text-[var(--color-brand)]" />
                : <Bookmark className="w-4 h-4" />
              }
            </button>
          </div>
        </div>
      </div>

      {/* Indicators */}
      <div className="absolute bottom-6 right-6 md:right-8 z-10 flex items-center gap-2">
        {heroItems.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              i === current ? 'w-6 bg-[var(--color-brand)]' : 'bg-white/30 hover:bg-white/50'
            }`}
          />
        ))}
      </div>
    </section>
  );
}