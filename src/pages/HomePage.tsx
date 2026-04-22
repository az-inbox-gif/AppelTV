import { useCatalog } from '../hooks/useCatalog';
import HeroSection from '../components/HeroSection';
import ContentRow from '../components/ContentRow';
import ContinueWatching from '../components/ContinueWatching';
import { useUserData } from '../hooks/useUserData';
import { shuffleArray, getGenreList } from '../lib/utils';
import { useMemo } from 'react';

export default function HomePage() {
  const { items, movies, tvShows, anime, getTrending, getByGenre } = useCatalog();
  const { settings } = useUserData();

  const trending = useMemo(() => getTrending(20), [getTrending]);
  const topMovies = useMemo(() => [...movies].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 20), [movies]);
  const topTV = useMemo(() => [...tvShows].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 20), [tvShows]);
  const topAnime = useMemo(() => [...anime].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 20), [anime]);
  const newReleases = useMemo(() => [...items].filter(i => i.year && i.year >= 2025).sort((a, b) => (b.year ?? 0) - (a.year ?? 0)).slice(0, 20), [items]);

  const genres = useMemo(() => getGenreList(items), [items]);
  const genreRows = useMemo(() => genres.slice(0, 4).map(genre => ({ genre, items: shuffleArray(getByGenre(genre)).slice(0, 20) })), [genres, getByGenre]);

  return (
    <div className="pb-16">
      <HeroSection items={trending} />
      <div className="mt-[-2rem] relative z-10 space-y-2">
        {settings.showContinueWatching && <ContinueWatching />}
        <ContentRow title="🔥 Trending Now" items={trending} />
        <ContentRow title="✨ New Releases" items={newReleases} />
        <ContentRow title="🎬 Top Movies" items={topMovies} />
        <ContentRow title="📺 Top TV Shows" items={topTV} />
        <ContentRow title="⚔️ Top Anime" items={topAnime} />
        {genreRows.map(({ genre, items: genreItems }) => <ContentRow key={genre} title={genre} items={genreItems} />)}
      </div>
    </div>
  );
}