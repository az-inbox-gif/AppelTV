import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Film, Tv, Sparkles, Bookmark, Settings, Menu, X, LogOut, User } from 'lucide-react';
import { useCatalog } from '../hooks/useCatalog';
import { useAuth } from '../hooks/useAuth';

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { search } = useCatalog();
  const { user, logout } = useAuth();
  const [query, setQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showMobile, setShowMobile] = useState(false);

  const navItems = [
    { path: '/', label: 'Home', icon: Film },
    { path: '/movies', label: 'Movies', icon: Film },
    { path: '/tv', label: 'TV Shows', icon: Tv },
    { path: '/anime', label: 'Anime', icon: Sparkles },
    { path: '/watchlist', label: 'Watchlist', icon: Bookmark },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/browse?q=${encodeURIComponent(query.trim())}`);
      setShowSearch(false);
    }
  };

  return (
    <header className="glass fixed top-0 left-0 right-0 z-50 border-b border-white/10">
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img src="/favicon.svg" alt="Appel.TV" className="w-8 h-8" />
          <span className="text-xl font-bold tracking-tight hidden sm:block">
            Appel<span className="text-[var(--color-brand)]">.TV</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map(item => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link key={item.path} to={item.path} className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive ? 'text-white bg-white/10' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side: Search + Settings Gear + User */}
        <div className="flex items-center gap-1">
          {showSearch ? (
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <input type="text" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search movies, TV, anime..." className="bg-white/10 border border-white/15 rounded-lg px-3 py-1.5 text-sm text-white placeholder:text-[var(--color-muted)] focus:outline-none focus:border-[var(--color-brand)]/60 w-48 md:w-64" autoFocus />
              <button type="button" onClick={() => { setShowSearch(false); setQuery(''); }}><X className="w-5 h-5 text-white/60" /></button>
            </form>
          ) : (
            <button onClick={() => setShowSearch(true)} className="p-2 rounded-lg hover:bg-white/5 transition-colors"><Search className="w-5 h-5 text-white/60" /></button>
          )}

          {/* Settings Gear - always far right */}
          <Link to="/settings" className={`p-2 rounded-lg transition-colors ${location.pathname === '/settings' ? 'bg-white/10 text-white' : 'hover:bg-white/5 text-white/60'}`}>
            <Settings className="w-5 h-5" />
          </Link>

          {/* User avatar or login */}
          {user ? (
            <div className="relative group">
              <button className="w-8 h-8 rounded-full overflow-hidden border border-white/20">
                {user.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-[var(--color-brand)] flex items-center justify-center text-xs font-bold text-white">{user.name[0]}</div>}
              </button>
              <div className="absolute right-0 top-full mt-2 w-48 bg-[var(--color-surface)] border border-white/10 rounded-xl shadow-2xl py-2 hidden group-hover:block z-50">
                <p className="px-4 py-2 text-sm text-white/80 truncate">{user.name}</p>
                <p className="px-4 pb-2 text-[10px] text-white/40 uppercase tracking-wider">via {user.provider}</p>
                <hr className="border-white/5" />
                <button onClick={logout} className="w-full text-left px-4 py-2 text-sm text-white/60 hover:bg-white/5 hover:text-white flex items-center gap-2"><LogOut className="w-3.5 h-3.5" />Sign Out</button>
              </div>
            </div>
          ) : (
            <Link to="/settings" className="p-2 rounded-lg hover:bg-white/5 transition-colors text-white/40"><User className="w-5 h-5" /></Link>
          )}

          <button className="md:hidden p-2 rounded-lg hover:bg-white/5" onClick={() => setShowMobile(!showMobile)}>
            {showMobile ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {showMobile && (
        <nav className="md:hidden glass border-t border-white/10 py-2 px-4">
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} onClick={() => setShowMobile(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? 'text-white bg-white/10' : 'text-white/60 hover:text-white hover:bg-white/5'}`}>
                <item.icon className="w-4 h-4" />{item.label}
              </Link>
            );
          })}
          <Link to="/settings" onClick={() => setShowMobile(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5">
            <Settings className="w-4 h-4" />Settings
          </Link>
        </nav>
      )}
    </header>
  );
}