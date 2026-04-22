import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'appel-theme';

const LIGHT_THEMES = [
  'applewhite', 'kids', 'y2k', 'jetsons', 'ghibli',
  'stardew', 'minecraft', 'undertale',
];

export function useTheme() {
  const [theme, setThemeState] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'default';
    } catch {
      return 'default';
    }
  });

  const setTheme = useCallback((newTheme: string) => {
    setThemeState(newTheme);
    localStorage.setItem(STORAGE_KEY, newTheme);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.removeAttribute('data-theme');
    html.removeAttribute('data-mode');
    if (theme !== 'default') {
      html.setAttribute('data-theme', theme);
    }
    if (LIGHT_THEMES.includes(theme)) {
      html.setAttribute('data-mode', 'light');
    }
  }, [theme]);

  return { theme, setTheme };
}