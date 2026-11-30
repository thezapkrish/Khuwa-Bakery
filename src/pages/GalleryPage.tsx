import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';
import { SafeImage } from '../components/SafeImage';
import { PageMeta } from '../components/PageMeta';
import type { GalleryItem } from '../types';

export function GalleryPage() {
  const { gallery, loading } = useStorefront();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(gallery.map((g) => g.category)));
    return ['All', ...unique];
  }, [gallery]);

  const filtered = useMemo(
    () =>
      selectedCategory === 'All'
        ? gallery
        : gallery.filter((g) => g.category === selectedCategory),
    [gallery, selectedCategory]
  );

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <PageMeta
        title="Photo Gallery – Khuwa Bakery Kathmandu"
        description="Browse Khuwa Bakery's interior, signature khuwa cakes, pastries, packaging, and behind-the-scenes photography."
      />

      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-[#70452F] tracking-wide">Visual Journal</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#30221D]">
          Photo Gallery
        </h1>
        <p className="mt-3 text-base text-[#30221D]/75">
          Inside our Kathmandu bakery, display counter, and signature khuwa creations.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-[#70452F] text-[#FFFDF8]'
                : 'bg-[#FFFDF8] border border-[#70452F]/15 text-[#30221D] hover:bg-[#F7F0E6]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="aspect-[4/3] rounded-[22px] bg-[#FFFDF8]/60 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightbox(item)}
              className="group relative aspect-[4/3] rounded-[22px] overflow-hidden border border-[#DCC6A4]/50 bg-[#EFE3D0] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C]"
            >
              <SafeImage
                src={item.imageUrl}
                alt={item.caption || item.category}
                fallbackLabel={item.category}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#30221D]/80 via-[#30221D]/35 to-transparent text-[#FFFDF8]">
                <p className="text-xs text-[#DCC6A4] font-medium">{item.category}</p>
                {item.caption && (
                  <p className="text-sm font-medium mt-0.5 line-clamp-2">{item.caption}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged gallery photograph"
          className="fixed inset-0 z-50 bg-[#30221D]/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#FFFDF8] rounded-[24px] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close lightbox"
              onClick={() => setLightbox(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#30221D]/75 text-[#FFFDF8] flex items-center justify-center hover:bg-[#30221D]"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-[16/10] bg-[#F7F0E6]">
              <SafeImage
                src={lightbox.imageUrl}
                alt={lightbox.caption || lightbox.category}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold text-[#70452F]">{lightbox.category}</p>
              <p className="text-sm text-[#30221D] mt-1">{lightbox.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
