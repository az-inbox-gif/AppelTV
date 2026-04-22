import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CatalogProvider } from './hooks/useCatalog';
import { AuthProvider } from './hooks/useAuth';
import { UserDataProvider } from './hooks/useUserData';
import Header from './components/Header';
import LoadingScreen from './components/LoadingScreen';
import HomePage from './pages/HomePage';
import MoviesPage from './pages/MoviesPage';
import TVPage from './pages/TVPage';
import AnimePage from './pages/AnimePage';
import BrowsePage from './pages/BrowsePage';
import WatchlistPage from './pages/WatchlistPage';
import SettingsPage from './pages/SettingsPage';
import DetailPage from './pages/DetailPage';
import { useCatalog } from './hooks/useCatalog';
import { useTheme } from './hooks/useTheme';
import { useUserData } from './hooks/useUserData';
import { useEffect } from 'react';

function AppContent() {
  const { loading } = useCatalog();
  const { settings } = useUserData();
  const { setTheme } = useTheme();

  // Sync theme from settings
  useEffect(() => {
    setTheme(settings.theme);
  }, [settings.theme, setTheme]);

  // Reduced motion
  useEffect(() => {
    document.documentElement.setAttribute('data-motion', settings.reducedMotion ? 'reduced' : 'normal');
  }, [settings.reducedMotion]);

  if (loading) return <LoadingScreen />;

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/movies" element={<MoviesPage />} />
          <Route path="/tv" element={<TVPage />} />
          <Route path="/anime" element={<AnimePage />} />
          <Route path="/browse" element={<BrowsePage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/detail/:id" element={<DetailPage />} />
          {/* Auth callback - redirects to home after OAuth */}
          <Route path="/auth/callback" element={<AuthCallback />} />
          {/* Catch-all redirect to home instead of 404 */}
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
    </div>
  );
}

function AuthCallback() {
  // This component handles OAuth redirects
  // The actual token processing happens in useAuth.tsx useEffect
  // This just shows a loading state and redirects
  useEffect(() => {
    // If no tokens in URL after 2s, redirect home
    const timer = setTimeout(() => {
      window.location.href = '/';
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)]">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-[var(--color-brand)] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-white/60 text-sm">Signing you in...</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <UserDataProvider>
          <CatalogProvider>
            <AppContent />
          </CatalogProvider>
        </UserDataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
