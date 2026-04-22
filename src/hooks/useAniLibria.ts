import { useState, useCallback } from 'react';
import type { AniLibriaEpisode } from '../lib/types';
import { ANILIBRIA_API } from '../lib/constants';

interface AniLibriaResult {
  id: number;
  name: { main: string; english: string; alternative: string | null };
  alias: string;
  episodes: AniLibriaEpisode[];
}

export function useAniLibria() {
  const [loading, setLoading] = useState(false);

  const searchAnime = useCallback(async (query: string): Promise<AniLibriaResult | null> => {
    if (!query.trim()) return null;
    setLoading(true);
    try {
      const res = await fetch(`${ANILIBRIA_API}/anime/catalog/releases`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ search: query, limit: 5 }),
      });
      const data = await res.json();
      const results = data?.data;
      if (Array.isArray(results) && results.length > 0) {
        return results[0] as AniLibriaResult;
      }
      return null;
    } catch {
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getEpisodes = useCallback(async (releaseId: number): Promise<AniLibriaEpisode[]> => {
    try {
      const res = await fetch(`${ANILIBRIA_API}/anime/releases/${releaseId}`);
      const data = await res.json();
      return data?.data?.episodes ?? [];
    } catch {
      return [];
    }
  }, []);

  return { searchAnime, getEpisodes, loading };
}