export interface CatalogItem {
  id: number;
  tmdb_id: string | null;
  title: string;
  overview: string;
  poster_url: string | null;
  backdrop_url: string | null;
  year: number | null;
  rating: number | null;
  category: 'movie' | 'tv' | 'anime';
  runtime: number | null;
  tagline: string | null;
  genres: string[];
  cast: string[];
  director: string | null;
  imdb_id: string | null;
  anime_slug: string | null;
  anime_id: string | null;
  seasons: number | null;
  episodes_per_season: number | null;
  total_episodes: number | null;
  seasons_data?: SeasonData[];
  created_at: string;
}

export interface SeasonData {
  label: string;
  title: string;
  anime_id: string | null;
  tmdb_id: string | null;
  imdb_id: string | null;
  year: number | null;
  rating: number | null;
  total_episodes: number | null;
  overview: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
}

export interface StreamSource {
  id: string;
  name: string;
  lang?: string;
  buildUrl: (item: CatalogItem, season?: number, episode?: number) => string | null;
}

export interface ThemeOption {
  id: string;
  name: string;
  description: string;
}

export type CategoryFilter = 'all' | 'movie' | 'tv' | 'anime';

export type WatchStatus = 'watching' | 'completed' | 'planning' | 'dropped' | 'on_hold';

export interface WatchlistEntry {
  id: number;
  status: WatchStatus;
  addedAt: string;
  progress?: number;
  lastWatched?: string;
}

export interface ContinueWatchingEntry {
  id: number;
  progress: number;
  season?: number;
  episode?: number;
  sourceId?: string;
  timestamp: number;
}

export interface UserProfile {
  name: string;
  email?: string;
  avatar?: string;
  provider: 'google' | 'mal' | 'anilist';
  providerId: string;
}

export interface UserSettings {
  preferredProvider: string;
  videoQuality: 'auto' | '480' | '720' | '1080';
  autoPlay: boolean;
  autoNext: boolean;
  defaultSubtitle: 'none' | 'en' | 'ru' | 'ja';
  defaultAudio: 'original' | 'ru' | 'ja';
  showRussianSources: boolean;
  theme: string;
  reducedMotion: boolean;
  compactCards: boolean;
  showContinueWatching: boolean;
  posterSize: 'compact' | 'comfortable' | 'cinema';
  syncToAnilist: boolean;
  syncToMAL: boolean;
}

export const DEFAULT_SETTINGS: UserSettings = {
  preferredProvider: 'auto',
  videoQuality: 'auto',
  autoPlay: true,
  autoNext: true,
  defaultSubtitle: 'none',
  defaultAudio: 'original',
  showRussianSources: false,
  theme: 'default',
  reducedMotion: false,
  compactCards: false,
  showContinueWatching: true,
  posterSize: 'comfortable',
  syncToAnilist: false,
  syncToMAL: false,
};

export interface AniLibriaEpisode {
  id: number;
  name: string;
  ordinal: number;
  hls_480: string;
  hls_720: string;
  hls_1080: string;
  duration: number;
}
