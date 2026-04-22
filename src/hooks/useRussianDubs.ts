import { useState, useCallback } from 'react';

interface RussianDubResult {
  id: string;
  provider: string;
  title: string;
  episodes: RussianDubEpisode[];
}

interface RussianDubEpisode {
  id: number;
  ordinal: number;
  hls_1080?: string;
  hls_720?: string;
  hls_480?: string;
}

export function useRussianDubs() {
  const [loading, setLoading] = useState(false);

  // Search AniLibria (uses Russian titles)
  const searchAniLibria = useCallback(async (query: string): Promise<RussianDubResult | null> => {
    try {
      const res = await fetch('https://anilibria.top/api/v1/anime/catalog/releases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ search: query, limit: 5 }),
      });
      const data = await res.json();
      const results = data?.data;
      if (Array.isArray(results) && results.length > 0) {
        const result = results[0];
        return {
          id: `anilibria-${result.id}`,
          provider: 'anilibria',
          title: result.name.main,
          episodes: result.episodes || []
        };
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  // Search SHIZA Project (uses English titles)
  const searchShizaProject = useCallback(async (query: string): Promise<RussianDubResult | null> => {
    try {
      // SHIZA Project doesn't have a public API, so we'll use a placeholder
      // In a real implementation, you'd need to scrape or find their API
      return null;
    } catch {
      return null;
    }
  }, []);

  // Search AniDUB (uses English titles)
  const searchAniDUB = useCallback(async (query: string): Promise<RussianDubResult | null> => {
    try {
      // AniDUB doesn't have a public API, so we'll use a placeholder
      // In a real implementation, you'd need to find their API or scraping method
      return null;
    } catch {
      return null;
    }
  }, []);

  // Search Dream Cast (uses English titles)
  const searchDreamCast = useCallback(async (query: string): Promise<RussianDubResult | null> => {
    try {
      // Dream Cast doesn't have a public API, so we'll use a placeholder
      return null;
    } catch {
      return null;
    }
  }, []);

  // Search AnimeVost (uses English titles)
  const searchAnimeVost = useCallback(async (query: string): Promise<RussianDubResult | null> => {
    try {
      // AnimeVost doesn't have a public API, so we'll use a placeholder
      return null;
    } catch {
      return null;
    }
  }, []);

  const searchAllProviders = useCallback(async (query: string): Promise<RussianDubResult[]> => {
    setLoading(true);
    try {
      const results: RussianDubResult[] = [];

      // Search providers that use English titles first (better matching)
      const shizaResult = await searchShizaProject(query);
      if (shizaResult) results.push(shizaResult);

      const anidubResult = await searchAniDUB(query);
      if (anidubResult) results.push(anidubResult);

      const dreamCastResult = await searchDreamCast(query);
      if (dreamCastResult) results.push(dreamCastResult);

      const animevostResult = await searchAnimeVost(query);
      if (animevostResult) results.push(animevostResult);

      // Search AniLibria last (uses Russian titles, may have mismatches)
      const anilibriaResult = await searchAniLibria(query);
      if (anilibriaResult) results.push(anilibriaResult);

      return results;
    } catch {
      return [];
    } finally {
      setLoading(false);
    }
  }, [searchShizaProject, searchAniDUB, searchDreamCast, searchAnimeVost, searchAniLibria]);

  const getEpisodes = useCallback(async (provider: string, releaseId: string): Promise<RussianDubEpisode[]> => {
    try {
      if (provider === 'anilibria') {
        const numericId = parseInt(releaseId.replace('anilibria-', ''));
        const res = await fetch(`https://anilibria.top/api/v1/anime/releases/${numericId}`);
        const data = await res.json();
        return data?.data?.episodes ?? [];
      }
      // For other providers, return empty array for now
      // Would need to implement their APIs
      return [];
    } catch {
      return [];
    }
  }, []);

  return { searchAllProviders, getEpisodes, loading };
}