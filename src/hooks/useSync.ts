import { useState } from 'react';
import type { WatchStatus } from '../lib/types';

interface SyncedEntry {
  id: number;
  status: WatchStatus;
  title: string;
}

interface AniListEntry {
  status: string;
  media: {
    id: number;
    title: {
      romaji: string;
      english: string | null;
    };
  };
}

interface MALEntry {
  node: {
    id: number;
    title: string;
  };
  list_status: {
    status: string;
  };
}

const ANILIST_STATUS_MAP: Record<string, WatchStatus> = {
  CURRENT: 'watching',
  COMPLETED: 'completed',
  PAUSED: 'on_hold',
  DROPPED: 'dropped',
  PLANNING: 'planning',
  REPEATING: 'watching', // treat as watching
};

const MAL_STATUS_MAP: Record<string, WatchStatus> = {
  watching: 'watching',
  completed: 'completed',
  on_hold: 'on_hold',
  dropped: 'dropped',
  plan_to_watch: 'planning',
};

export function useSync() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const syncFromAniList = async (username: string): Promise<SyncedEntry[]> => {
    setIsLoading(true);
    setError(null);
    try {
      const query = `
        query ($userName: String) {
          MediaListCollection(userName: $userName, type: ANIME) {
            lists {
              entries {
                status
                media {
                  id
                  title {
                    romaji
                    english
                  }
                }
              }
            }
          }
        }
      `;
      const response = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          variables: { userName: username },
        }),
      });
      const data = await response.json();
      if (data.errors) {
        throw new Error(data.errors[0].message);
      }
      const lists = data.data.MediaListCollection?.lists || [];
      const entries = lists.flatMap((list: any) => list.entries || []);
      return entries.map((entry: AniListEntry) => ({
        id: entry.media.id,
        status: ANILIST_STATUS_MAP[entry.status] || 'planning',
        title: entry.media.title.english || entry.media.title.romaji,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync from AniList');
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const syncFromMAL = async (username: string): Promise<SyncedEntry[]> => {
    setIsLoading(true);
    setError(null);
    try {
      // Use Jikan API for MAL, which allows public access
      const response = await fetch(`https://api.jikan.moe/v4/users/${username}/animelist?limit=1000`);
      if (!response.ok) {
        throw new Error('Failed to fetch from MAL');
      }
      const data = await response.json();
      return data.data.map((entry: any) => ({
        id: entry.mal_id, // MAL ID
        status: MAL_STATUS_MAP[entry.list_status.status] || 'planning',
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync from MAL');
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  return {
    syncFromAniList,
    syncFromMAL,
    isLoading,
    error,
  };
}