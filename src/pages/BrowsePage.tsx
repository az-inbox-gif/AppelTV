import { useMemo, useState, useRef, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import type { CategoryFilter } from '../lib/types';
import Fuse from 'fuse.js';
import type { CatalogItem } from '../lib/types';

export default function BrowsePage() {
  const [searchParams] = useSearchParams();
  const { items } = useCatalog();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<CategoryFilter>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  const fuse = useMemo(() => new Fuse(items, {
    keys: [
      { name: 'title', weight: 2 },
      { name: 'genres', weight: 1.5 },
      { name: 'cast', weight: 1 },
      { name: 'overview', weight: 0.5 },
      { name: 'director', weight: 0.5 },
    ],
    threshold: 0.4,
    includeScore: true,
  }), [items]);

  const results = useMemo(() => {
    let res = query.trim() ? fuse.search(query).map(r => r.item) : items;
    if (category !== 'all') res = res.filter(i => i.category === category);
    return res;
  }, [query, category, fuse, items]);

  useEffect(() => {
    if (initialQuery) inputRef.current?.focus();
  }, [initialQuery]);

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-6">Browse</h1>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search movies, TV shows, anime... (fuzzy matching enabled)"
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-white placeholder:text-[var(--color-muted)] focus:outline-none focus:border-[var(--color-brand)]/60 transition-colors"
            autoFocus
          />
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-2 mb-8">
          {(['all', 'movie', 'tv', 'anime'] as CategoryFilter[]).map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                category === cat
                  ? 'tab-active text-white'
                  : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat === 'all' ? 'All' : cat === 'movie' ? 'Movies' : cat === 'tv' ? 'TV Shows' : 'Anime'}
            </button>
          ))}
        </div>

        <p className="text-white/40 text-sm mb-6">{results.length} result{results.length !== 1 ? 's' : ''}</p>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
          {results.slice(0, 60).map(item => (
            <Link key={item.id} to={`/detail/${item.id}`} className="group">
              <div className="aspect-[2/3] rounded-xl overflow-hidden border border-white/5 group-hover:border-white/20 transition-all shadow-lg">
                {item.poster_url ? (
                  <img src={item.poster_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" loading="lazy" />
                ) : (
                  <div className="w-full h-full bg-white/10 flex items-center justify-center text-xs text-white/40">No Image</div>
                )}
              </div>
              <h3 className="mt-2 text-xs font-medium text-white/70 line-clamp-2 group-hover:text-white">{item.title}</h3>
              <p className="text-[10px] text-white/40">{item.year} · ★ {item.rating?.toFixed(1) ?? '—'}</p>
            </Link>
          ))}
        </div>

        {results.length === 0 && query && (
          <div className="text-center py-20">
            <p className="text-white/40 text-lg">No results for "{query}"</p>
            <p className="text-white/20 text-sm mt-2">Try different keywords — fuzzy search will find similar matches</p>
          </div>
        )}
      </div>
    </div>
  );
}
