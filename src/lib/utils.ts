export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function formatRating(rating: number | null): string {
  if (!rating) return '—';
  return rating.toFixed(1);
}

export function formatRuntime(minutes: number | null): string {
  if (!minutes) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function normalizeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getGenreList(items: { genres: string[] }[]): string[] {
  const genreSet = new Set<string>();
  items.forEach(item => item.genres.forEach(g => genreSet.add(g)));
  return Array.from(genreSet).sort();
}

// Fuzzy search - matches similar words, handles typos
export function fuzzyMatch(query: string, target: string): boolean {
  const q = query.toLowerCase().trim();
  const t = target.toLowerCase();
  
  // Direct substring match
  if (t.includes(q)) return true;
  
  // Split into words and check each word
  const qWords = q.split(/\s+/);
  const tWords = t.split(/\s+/);
  
  // Check if all query words match any target word (prefix or fuzzy)
  return qWords.every(qw => {
    if (qw.length < 2) return tWords.some(tw => tw.startsWith(qw));
    // Prefix match on any word
    if (tWords.some(tw => tw.startsWith(qw))) return true;
    // Levenshtein distance for short queries (typo tolerance)
    if (qw.length <= 5) {
      return tWords.some(tw => levenshtein(qw, tw) <= 1);
    }
    return tWords.some(tw => levenshtein(qw, tw) <= 2);
  });
}

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 3) return 999;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.min(
        dp[i-1][j] + 1,
        dp[i][j-1] + 1,
        dp[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1)
      );
    }
  }
  return dp[m][n];
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
