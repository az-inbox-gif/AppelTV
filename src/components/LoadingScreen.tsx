import { useState, useEffect } from 'react';

export default function LoadingScreen() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHidden(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (hidden) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 p-6 bg-[var(--color-bg)] transition-opacity duration-500 ${
        hidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-[1100px] aspect-video rounded-2xl overflow-hidden shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)] bg-white/5 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <svg viewBox="0 0 64 64" className="w-16 h-16 animate-pulse">
            <defs>
              <linearGradient id="loaderGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ff2d6f" />
                <stop offset="100%" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="14" fill="url(#loaderGrad)" />
            <path d="M20 16 L20 48 L48 32 Z" fill="white" />
          </svg>
          <div className="w-32 h-1 rounded-full bg-white/10 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-[var(--color-brand)] to-[var(--color-brand-2)] rounded-full animate-[loading_1.5s_ease-in-out_infinite]" style={{ width: '40%' }} />
          </div>
        </div>
      </div>
      <p className="text-lg md:text-xl font-semibold text-white/80">
        Loading<span className="animate-[dots_1.6s_steps(4,end)_infinite]">...</span>
      </p>
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(350%); }
        }
        @keyframes dots {
          0% { content: ''; }
          25% { content: '.'; }
          50% { content: '..'; }
          75% { content: '...'; }
        }
      `}</style>
    </div>
  );
}