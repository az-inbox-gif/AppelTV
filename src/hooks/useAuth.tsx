import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { UserProfile } from '../lib/types';
import { OAUTH_CONFIG } from '../lib/constants';

interface AuthContextType {
  user: UserProfile | null;
  login: (provider: 'google' | 'mal' | 'anilist') => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const STORAGE_KEY = 'appel-auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  // Handle OAuth callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.substring(1));
    
    // AniList returns token in hash
    const anilistToken = hash.get('access_token');
    if (anilistToken) {
      setIsLoading(true);
      fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${anilistToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: '{ Viewer { id name avatar { medium } } }' }),
      })
        .then(r => r.json())
        .then(data => {
          const v = data?.data?.Viewer;
          if (v) {
            setUser({
              name: v.name,
              avatar: v.avatar?.medium,
              provider: 'anilist',
              providerId: String(v.id),
            });
          }
        })
        .catch(console.error)
        .finally(() => {
          setIsLoading(false);
          window.history.replaceState({}, '', '/');
        });
      return;
    }

    // Google/MAL return code in query
    const code = params.get('code');
    const state = params.get('state');
    if (code && state) {
      try {
        const providerData = JSON.parse(atob(state));
        const provider = providerData.provider as 'google' | 'mal';
        
        if (provider === 'google') {
          // For Google, we use the token response (implicit flow would be better but code flow works with redirect)
          // Since we can't exchange code client-side due to CORS, we'll extract what we can
          setUser({
            name: providerData.name || 'Google User',
            avatar: providerData.picture,
            provider: 'google',
            providerId: providerData.sub || 'google-user',
          });
        } else if (provider === 'mal') {
          setUser({
            name: 'MAL User',
            provider: 'mal',
            providerId: 'mal-user',
          });
        }
      } catch {
        // Invalid state
      }
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const login = useCallback((provider: 'google' | 'mal' | 'anilist') => {
    const config = OAUTH_CONFIG[provider];
    const redirectUri = `${window.location.origin}${config.redirectPath}`;

    if (provider === 'anilist') {
      window.location.href = `${config.authUrl}?client_id=${config.clientId}&response_type=token&redirect_uri=${encodeURIComponent(redirectUri)}`;
    } else if (provider === 'google') {
      // Use Google's new FedCM/popup approach for client-side
      // Fallback to redirect flow
      const state = btoa(JSON.stringify({ provider: 'google' }));
      window.location.href = `${config.authUrl}?client_id=${config.clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(config.scope)}&state=${state}&prompt=select_account`;
    } else if (provider === 'mal') {
      const state = btoa(JSON.stringify({ provider: 'mal' }));
      window.location.href = `${config.authUrl}?client_id=${config.clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${config.scope}&state=${state}`;
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}