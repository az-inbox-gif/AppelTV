import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../hooks/useCatalog';
import ContentRow from '../components/ContentRow';
import { getGenreList, shuffleArray } from '../lib/utils';

type SortOption = 'rating' | 'year' | 'title';

export default function MoviesPage() {
  const { movies, getByGenre } = useCatalog();
  const [genre, setGenre] = useState<string>('all');
  const [sort, setSort] = useState<SortOption>('rating');

  const genres = useMemo(() => getGenreList(movies), [movies]);

  const filtered = useMemo(() => {
    let items = genre === 'all' ? movies : getByGenre(genre, 'movie');
    const sorted = [...items];
    switch (sort) {
      case 'rating': return sorted.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
      case 'year': return sorted.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
      case 'title': return sorted.sort((a, b) => a.title.localeCompare(b.title));
      default: return sorted;
    }
  }, [movies, genre, sort, getByGenre]);

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8">
        <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2">Movies</h1>
        <p className="text-white/50 mb-8">{movies.length} movies available</p>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <select
            value={genre}
            onChange={e => setGenre(e.target.value)}
            className="bg-white/10 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
          >
            <option value="all">All Genres</option>
            {genres.map(g => <option key={g} value={g}>{g}</option>)}
          </select>

          <select
            value={sort}
            onChange={e => setSort(e.target.value as SortOption)}
            className="bg-white/10 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
          >
            <option value="rating">Top Rated</option>
            <option value="year">Newest</option>
            <option value="title">A-Z</option>
          </select>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
          {filtered.slice(0, 60).map(item => (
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
      </div>
    </div>
  );
}