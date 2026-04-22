import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CatalogItem } from '../lib/types';
import ContentCard from './ContentCard';

interface ContentRowProps {
  title: string;
  items: CatalogItem[];
  variant?: 'poster' | 'wide';
}

export default function ContentRow({ title, items, variant = 'poster' }: ContentRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const amount = scrollRef.current.clientWidth * 0.75;
    scrollRef.current.scrollBy({
      left: dir === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="mb-8 md:mb-12">
      <div className="flex items-center justify-between mb-4 px-4 md:px-8 max-w-[1600px] mx-auto">
        <h2 className="text-lg md:text-xl font-bold tracking-tight">{title}</h2>
        <div className="flex items-center gap-1">
          <button
            onClick={() => scroll('left')}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/5"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {variant === 'poster' ? (
        <div
          ref={scrollRef}
          className="flex gap-3 md:gap-4 overflow-x-auto no-scrollbar px-4 md:px-8 scroll-smooth-x"
          style={{ scrollBehavior: 'smooth' }}
        >
          {/* Left spacer for max-width alignment */}
          <div className="shrink-0" style={{ width: 'calc((100vw - 1600px) / 2)', minWidth: 0 }} />
          {items.map(item => (
            <ContentCard key={item.id} item={item} variant="poster" />
          ))}
          <div className="shrink-0" style={{ width: 'calc((100vw - 1600px) / 2)', minWidth: 0 }} />
        </div>
      ) : (
        <div className="px-4 md:px-8 max-w-[1600px] mx-auto grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 12).map(item => (
            <ContentCard key={item.id} item={item} variant="wide" />
          ))}
        </div>
      )}
    </section>
  );
}