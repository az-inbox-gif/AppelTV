import type { StreamSource, ThemeOption } from './types';

export const MOVIE_SOURCES: StreamSource[] = [
  { id: 'vidnest', name: 'VidNest', buildUrl: (item) => { const s = item.tmdb_id ?? item.imdb_id; return s ? `https://vidnest.fun/movie/${s}` : null; } },
  { id: '111movies', name: '111Movies', buildUrl: (item) => { const s = item.tmdb_id ?? item.imdb_id; return s ? `https://111movies.com/movie/${s}` : null; } },
  { id: 'vidlink', name: 'VidLink', buildUrl: (item) => { const s = item.tmdb_id ?? item.imdb_id; return s ? `https://vidlink.pro/movie/${s}` : null; } },
  { id: 'vidfast', name: 'VidFast', buildUrl: (item) => { const s = item.tmdb_id ?? item.imdb_id; return s ? `https://vidfast.pro/movie/${s}` : null; } },
  { id: '2embed', name: '2Embed', buildUrl: (item) => { const s = item.tmdb_id ?? item.imdb_id; return s ? `https://www.2embedstream.xyz/embed/movie/${s}` : null; } },
  { id: 'embedapi', name: 'EmbedAPI', buildUrl: (item) => { const s = item.tmdb_id ?? item.imdb_id; return s ? `https://player.embed-api.stream/?id=${s}` : null; } },
  { id: 'moviesapi', name: 'MoviesAPI', buildUrl: (item) => { const s = item.tmdb_id ?? item.imdb_id; return s ? `https://moviesapi.to/movie/${s}` : null; } },
  { id: 'nontongo', name: 'NontonGo', buildUrl: (item) => { const s = item.tmdb_id ?? item.imdb_id; return s ? `https://nontongo.win/embed/movie/${s}` : null; } },
  { id: 'vsembed', name: 'VSEmbed', buildUrl: (item) => { const s = item.tmdb_id ?? item.imdb_id; return s ? `https://vsembed.ru/embed/movie/${s}` : null; } },
];

export const TV_SOURCES: StreamSource[] = [
  { id: 'vidnest', name: 'VidNest', buildUrl: (item, season, episode) => { const r = item.tmdb_id ?? item.imdb_id; return r ? `https://vidnest.fun/tv/${r}/${season ?? 1}/${episode ?? 1}` : null; } },
  { id: '111movies', name: '111Movies', buildUrl: (item, season, episode) => { const r = item.tmdb_id ?? item.imdb_id; return r ? `https://111movies.com/tv/${r}/${season ?? 1}/${episode ?? 1}` : null; } },
  { id: 'vidlink', name: 'VidLink', buildUrl: (item, season, episode) => { const r = item.tmdb_id ?? item.imdb_id; return r ? `https://vidlink.pro/tv/${r}/${season ?? 1}/${episode ?? 1}` : null; } },
  { id: 'vidfast', name: 'VidFast', buildUrl: (item, season, episode) => { const r = item.tmdb_id ?? item.imdb_id; return r ? `https://vidfast.pro/tv/${r}/${season ?? 1}/${episode ?? 1}` : null; } },
  { id: '2embed', name: '2Embed', buildUrl: (item, season, episode) => { const r = item.tmdb_id ?? item.imdb_id; return r ? `https://www.2embedstream.xyz/embed/tv/${r}/${season ?? 1}/${episode ?? 1}` : null; } },
  { id: 'embedapi', name: 'EmbedAPI', buildUrl: (item, season, episode) => { const r = item.tmdb_id ?? item.imdb_id; return r ? `https://player.embed-api.stream/?id=${r}&season=${season ?? 1}&episode=${episode ?? 1}` : null; } },
  { id: 'moviesapi', name: 'MoviesAPI', buildUrl: (item, season, episode) => { const r = item.tmdb_id ?? item.imdb_id; return r ? `https://moviesapi.to/tv/${r}-${season ?? 1}-${episode ?? 1}` : null; } },
  { id: 'nontongo', name: 'NontonGo', buildUrl: (item, season, episode) => { const r = item.tmdb_id ?? item.imdb_id; return r ? `https://nontongo.win/embed/tv/${r}/${season ?? 1}/${episode ?? 1}` : null; } },
  { id: 'vsembed', name: 'VSEmbed', buildUrl: (item, season, episode) => { const r = item.tmdb_id ?? item.imdb_id; return r ? `https://vsembed.ru/embed/tv/${r}/${season ?? 1}/${episode ?? 1}` : null; } },
];

export const ANIME_SOURCES: StreamSource[] = [
  { id: 'vidlink-anime', name: 'VidLink', buildUrl: (item, _s, episode) => { if (!item.anime_id) return null; return `https://vidlink.pro/anime/${item.anime_id}/1/${episode ?? 1}`; } },
  { id: 'vidnest-anime', name: 'VidNest', buildUrl: (item, _s, episode) => { if (!item.anime_id) return null; return `https://vidnest.fun/anime/${item.anime_id}/1/${episode ?? 1}`; } },
  { id: 'vidnest-animepahe', name: 'VidNest (Pahe)', buildUrl: (item, _s, episode) => { if (!item.anime_id) return null; return `https://vidnest.fun/animepahe/${item.anime_id}/1/${episode ?? 1}`; } },
];

// Russian dub sources - multiple providers for better coverage
export const RUSSIAN_ANIME_SOURCES: StreamSource[] = [
  { id: 'anilibria', name: 'AniLibria 🇷🇺', lang: 'ru', buildUrl: () => null }, // handled specially with HLS player
  { id: 'shiza-project', name: 'SHIZA Project 🇷🇺', lang: 'ru', buildUrl: () => null }, // handled specially
  { id: 'anidub', name: 'AniDUB 🇷🇺', lang: 'ru', buildUrl: () => null }, // handled specially
  { id: 'dream-cast', name: 'Dream Cast 🇷🇺', lang: 'ru', buildUrl: () => null }, // handled specially
  { id: 'animevost', name: 'AnimeVost 🇷🇺', lang: 'ru', buildUrl: () => null }, // handled specially
];

export const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_API_KEY = 'd7b840a9ab64365b87b2a1376ddd958d';
export const TMDB_GENRE_MAP: Record<number, string> = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Science Fiction',
  10770: 'TV Movie',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

export const THEMES: ThemeOption[] = [
  { id: 'default', name: 'Default', description: 'Dark glassmorphism' },
  { id: 'cruelty', name: 'Cruelty Squad', description: 'Glitchy corporate horror' },
  { id: 'win98', name: 'Windows 98', description: 'Classic Windows desktop' },
  { id: 'ussr', name: 'Soviet', description: 'Propaganda poster style' },
  { id: 'vaporwave', name: 'Vaporwave', description: 'A E S T H E T I C' },
  { id: 'brutalist', name: 'Brutalist', description: 'Raw concrete minimalism' },
  { id: 'cyberpunk', name: 'Cyberpunk', description: 'Neon-lit dystopia' },
  { id: 'ghibli', name: 'Ghibli', description: 'Soft watercolor dreams' },
  { id: 'noir', name: 'Noir', description: 'Black & white shadows' },
  { id: 'cosmic', name: 'Cosmic', description: 'Deep space nebulae' },
  { id: 'toybox', name: 'Toybox', description: 'Playful & rounded' },
  { id: 'manuscript', name: 'Manuscript', description: 'Ancient parchment' },
  { id: 'arcade', name: 'Arcade', description: 'Retro pixel CRT' },
  { id: 'deco', name: 'Art Deco', description: 'Golden geometric luxury' },
  { id: 'y2k', name: 'Y2K', description: 'Futuristic millennium' },
  { id: 'organic', name: 'Organic', description: 'Flowing natural forms' },
  { id: 'analog', name: 'Analog', description: 'Film grain & tracking' },
  { id: 'applewhite', name: 'Apple White', description: 'Clean Apple minimalism' },
  { id: 'oled', name: 'OLED Black', description: 'Pure black, no effects' },
  { id: 'kids', name: 'Kids', description: 'Bright & bubbly' },
  { id: 'a11y', name: 'Accessibility', description: 'High contrast, legible' },
  { id: 'jetsons', name: 'Jetsons', description: 'Retro-futuristic pastel' },
  { id: 'fallout', name: 'Fallout', description: 'Pip-Boy terminal green' },
  { id: 'bioshock', name: 'BioShock', description: 'Rapture Art Deco depths' },
  { id: 'portal', name: 'Portal', description: 'Aperture Science labs' },
  { id: 'doom', name: 'DOOM', description: 'Rip and tear, hellfire' },
  { id: 'skyrim', name: 'Skyrim', description: 'Nordic parchment & frost' },
  { id: 'persona', name: 'Persona', description: 'Stylish red & black UI' },
  { id: 'hollowknight', name: 'Hollow Knight', description: 'Fading kingdom blues' },
  { id: 'stardew', name: 'Stardew Valley', description: 'Cozy pixel farm life' },
  { id: 'mgs', name: 'Metal Gear', description: 'Tactical espionage HUD' },
  { id: 'minecraft', name: 'Minecraft', description: 'Blocky pixel earth' },
  { id: 'darksouls', name: 'Dark Souls', description: 'Ember in the abyss' },
  { id: 'silenthill', name: 'Silent Hill', description: 'Fog, rust & static' },
  { id: 'deusex', name: 'Deus Ex', description: 'Augmented gold HUD' },
  { id: 'massEffect', name: 'Mass Effect', description: 'Holographic blue-orange' },
  { id: 'undertale', name: 'Undertale', description: 'Retro RPG, heart & soul' },
  { id: 'bloodborne', name: 'Bloodborne', description: 'Victorian blood moon' },
  { id: 'discoelysium', name: 'Disco Elysium', description: 'Worn revolutionary pages' },
  { id: 'halflife', name: 'Half-Life', description: 'Lambda orange hazard' },
  { id: 'zelda', name: 'Zelda', description: 'Hyrule gold & forest' },
  { id: 'residentevil', name: 'Resident Evil', description: 'Biohazard red emergency' },
];

// OAuth Config
export const OAUTH_CONFIG = {
  google: {
    clientId: '985889333446-mkqflv2gl9hq71cq5jqrakpgk9hger4o.apps.googleusercontent.com',
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    scope: 'openid email profile',
    redirectPath: '/auth/callback',
  },
  mal: {
    clientId: 'fec0bdc05dd19c703cb2579768e1c332',
    authUrl: 'https://api.myanimelist.net/v2/oauth2/authorize',
    scope: 'read',
    redirectPath: '/auth/callback',
  },
  anilist: {
    clientId: '39664',
    authUrl: 'https://anilist.co/api/v2/oauth/authorize',
    scope: '',
    redirectPath: '/auth/callback',
  },
};

export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/';
export const ANILIBRIA_API = 'https://anilibria.top/api/v1';
