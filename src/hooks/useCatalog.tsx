import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import type { CatalogItem } from '../lib/types';
import { fuzzyMatch } from '../lib/utils';
import { TMDB_BASE_URL, TMDB_API_KEY, TMDB_GENRE_MAP } from '../lib/constants';

interface CatalogContextType {
  items: CatalogItem[];
  loading: boolean;
  error: string | null;
  movies: CatalogItem[];
  tvShows: CatalogItem[];
  anime: CatalogItem[];
  getTrending: (count?: number) => CatalogItem[];
  getByGenre: (genre: string, category?: string) => CatalogItem[];
  search: (query: string) => CatalogItem[];
}

const CatalogContext = createContext<CatalogContextType | null>(null);

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasFetchedMore, setHasFetchedMore] = useState(false);

  useEffect(() => {
    fetch('/catalog.json')
      .then(res => { if (!res.ok) throw new Error('Failed to load catalog'); return res.json(); })
      .then((data: CatalogItem[]) => { setItems(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  // Fetch additional items from TMDB and AniList
  useEffect(() => {
    const fetchMore = async () => {
      if (!TMDB_API_KEY || items.length === 0) return;
      console.log('Fetching additional catalog items...');
      try {
        const pages = [1]; // Reduced for testing
        const animePages = [1];
        const movieEndpoints = ['popular', 'top_rated', 'now_playing', 'upcoming'];
        const tvEndpoints = ['popular', 'top_rated', 'on_the_air', 'airing_today'];

        const moviePromises = movieEndpoints.flatMap(endpoint =>
          pages.map(page => fetch(`${TMDB_BASE_URL}/movie/${endpoint}?api_key=${TMDB_API_KEY}&page=${page}`))
        );
        const tvPromises = tvEndpoints.flatMap(endpoint =>
          pages.map(page => fetch(`${TMDB_BASE_URL}/tv/${endpoint}?api_key=${TMDB_API_KEY}&page=${page}`))
        );

        const animeQuery = `
          query ($page: Int) {
            Page(page: $page, perPage: 50) {
              media(type: ANIME, sort: POPULARITY_DESC) {
                id
                title { romaji english }
                description
                coverImage { large }
                bannerImage
                averageScore
                episodes
                seasonYear
                genres
              }
            }
          }
        `;
        const animePromises = animePages.map(page =>
          fetch('https://graphql.anilist.co', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: animeQuery, variables: { page } }),
          })
        );

        const [movieResponses, tvResponses, animeResponses] = await Promise.all([
          Promise.all(moviePromises),
          Promise.all(tvPromises),
          Promise.all(animePromises),
        ]);

        const movieData = await Promise.all(movieResponses.map(r => r.json()));
        const tvData = await Promise.all(tvResponses.map(r => r.json()));
        const animeData = await Promise.all(animeResponses.map(r => r.json()));

        const newMovies: CatalogItem[] = movieData.flatMap((d, index) =>
          d.results?.map((m: any, i: number) => ({
            id: 100000 + index * 20 + i,
            tmdb_id: m.id.toString(),
            title: m.title,
            overview: m.overview,
            poster_url: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : null,
            backdrop_url: m.backdrop_path ? `https://image.tmdb.org/t/p/w1280${m.backdrop_path}` : null,
            year: m.release_date ? new Date(m.release_date).getFullYear() : null,
            rating: m.vote_average,
            category: 'movie' as const,
            runtime: null,
            tagline: null,
            genres: m.genre_ids?.map((id: number) => TMDB_GENRE_MAP[id] || 'Unknown') || [],
            cast: [],
            director: null,
            imdb_id: null,
            anime_slug: null,
            anime_id: null,
            seasons: null,
            episodes_per_season: null,
            total_episodes: null,
            seasons_data: null,
            created_at: new Date().toISOString(),
          })) || []
        );

        const newTV: CatalogItem[] = tvData.flatMap((d, index) =>
          d.results?.map((t: any, i: number) => ({
            id: 200000 + index * 20 + i,
            tmdb_id: t.id.toString(),
            title: t.name,
            overview: t.overview,
            poster_url: t.poster_path ? `https://image.tmdb.org/t/p/w500${t.poster_path}` : null,
            backdrop_url: t.backdrop_path ? `https://image.tmdb.org/t/p/w1280${t.backdrop_path}` : null,
            year: t.first_air_date ? new Date(t.first_air_date).getFullYear() : null,
            rating: t.vote_average,
            category: 'tv' as const,
            runtime: null,
            tagline: null,
            genres: t.genre_ids?.map((id: number) => TMDB_GENRE_MAP[id] || 'Unknown') || [],
            cast: [],
            director: null,
            imdb_id: null,
            anime_slug: null,
            anime_id: null,
            seasons: t.number_of_seasons,
            episodes_per_season: null,
            total_episodes: t.number_of_episodes,
            seasons_data: null,
            created_at: new Date().toISOString(),
          })) || []
        );

        const newAnime: CatalogItem[] = animeData.flatMap((d, index) =>
          d.data?.Page?.media?.map((a: any, i: number) => ({
            id: 300000 + index * 50 + i,
            tmdb_id: null,
            title: a.title?.english || a.title?.romaji,
            overview: a.description,
            poster_url: a.coverImage?.large,
            backdrop_url: a.bannerImage,
            year: a.seasonYear,
            rating: a.averageScore ? a.averageScore / 10 : null,
            category: 'anime' as const,
            runtime: null,
            tagline: null,
            genres: a.genres || [],
            cast: [],
            director: null,
            imdb_id: null,
            anime_slug: null,
            anime_id: a.id.toString(),
            seasons: null,
            episodes_per_season: null,
            total_episodes: a.episodes,
            seasons_data: null,
            created_at: new Date().toISOString(),
          })) || []
        );

        setItems(prev => {
          const existingTmdbIds = new Set(prev.map(i => i.tmdb_id).filter(Boolean));
          const existingAnimeIds = new Set(prev.map(i => i.anime_id).filter(Boolean));
          const filteredMovies = newMovies.filter(m => m.tmdb_id && !existingTmdbIds.has(m.tmdb_id));
          const filteredTV = newTV.filter(t => t.tmdb_id && !existingTmdbIds.has(t.tmdb_id));
          const filteredAnime = newAnime.filter(a => a.anime_id && !existingAnimeIds.has(a.anime_id));
          return [...prev, ...filteredMovies, ...filteredTV, ...filteredAnime];
        });
      } catch (err) {
        console.error('Failed to fetch additional catalog', err);
      }
    };
    fetchMore();
  }, [items.length]);

  const movies = items.filter(i => i.category === 'movie');
  const tvShows = items.filter(i => i.category === 'tv');
  const anime = items.filter(i => i.category === 'anime');

  const getTrending = useCallback((count: number = 20) => {
    return [...items].filter(i => i.backdrop_url && i.rating && i.rating > 0).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, count);
  }, [items]);

  const getByGenre = useCallback((genre: string, category?: string) => {
    let filtered = items.filter(i => i.genres.includes(genre));
    if (category) filtered = filtered.filter(i => i.category === category);
    return filtered;
  }, [items]);

  const search = useCallback((query: string) => {
    if (!query.trim()) return [];
    const q = query.toLowerCase().trim();
    return items.filter(i =>
      fuzzyMatch(q, i.title) ||
      fuzzyMatch(q, i.overview?.substring(0, 200) ?? '') ||
      i.genres.some(g => fuzzyMatch(q, g)) ||
      i.cast?.some(c => fuzzyMatch(q, c)) ||
      i.director?.toLowerCase().includes(q)
    );
  }, [items]);

  return (
    <CatalogContext.Provider value={{ items, loading, error, movies, tvShows, anime, getTrending, getByGenre, search }}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used within CatalogProvider');
  return ctx;
}
