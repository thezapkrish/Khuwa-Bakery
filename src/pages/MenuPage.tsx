import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';
import { ProductCard } from '../components/ProductCard';
import { PageMeta } from '../components/PageMeta';
import { CustomCakeModal } from '../components/CustomCakeModal';

export function MenuPage() {
  const { categories, products, loading } = useStorefront();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<string>('all');
  const [egglessOnly, setEgglessOnly] = useState(false);
  const [sugarFreeOnly, setSugarFreeOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const hasEggless = useMemo(() => products.some((p) => p.egglessAvailable), [products]);
  const hasSugarFree = useMemo(() => products.some((p) => p.sugarFreeAvailable), [products]);
  const hasAnyPriced = useMemo(
    () =>
      products.some(
        (p) =>
          (p.basePrice && Number(p.basePrice) > 0) ||
          p.variants.some((v) => v.price && Number(v.price) > 0)
      ),
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.category?.slug !== selectedCategory) return false;
      if (availabilityFilter !== 'all' && p.availability !== availabilityFilter) return false;
      if (egglessOnly && !p.egglessAvailable) return false;
      if (sugarFreeOnly && !p.sugarFreeAvailable) return false;
      if (maxPrice && Number(maxPrice) > 0) {
        const prices = [
          p.basePrice ? Number(p.basePrice) : NaN,
          ...p.variants.map((v) => (v.price ? Number(v.price) : NaN)),
        ].filter((n) => Number.isFinite(n) && n > 0);
        if (prices.length > 0 && Math.min(...prices) > Number(maxPrice)) return false;
      }
      return true;
    });
  }, [products, selectedCategory, availabilityFilter, egglessOnly, sugarFreeOnly, maxPrice]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <PageMeta
        title="Menu - Khuwa Bakery Kathmandu | Signature Khuwa Cakes & Pastries"
        description="Explore Khuwa Bakery's 0.5 lb Mini (NPR 450), 1 lb (NPR 800), Fresh Fruit Cake 1 lb (NPR 950), 2 lb (NPR 1,600), 3 lb (NPR 2,400), and custom cakes up to 5 lb (NPR 4,000), plus pastries and ball cakes."
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#70452F] tracking-wide">Product Catalogue</p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#30221D]">
            Our Bakery Menu
          </h1>
          <p className="mt-3 text-base text-[#30221D]/75 leading-relaxed">
            Explore 0.5 lb Mini (NPR 450), 1 lb (NPR 800), Fresh Fruit Cake 1 lb (NPR 950), 2 lb
            (NPR 1,600), and 3 lb (NPR 2,400) Khuwa Cakes, pastries, and ball cakes, or customize any
            cake up to 5 pounds (NPR 4,000).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCustomModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors whitespace-nowrap shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Customize Cake (Up to 5 lb)
        </button>
      </div>

      {/* Interactive Filter Controls */}
      <div className="mt-8 glass-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-[#70452F] text-[#FFFDF8]'
                : 'bg-[#F7F0E6] text-[#30221D] hover:bg-[#DCC6A4]/50'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                selectedCategory === cat.slug
                  ? 'bg-[#70452F] text-[#FFFDF8]'
                  : 'bg-[#F7F0E6] text-[#30221D] hover:bg-[#DCC6A4]/50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="pt-3 border-t border-[#70452F]/10 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label htmlFor="availability-filter" className="text-xs font-medium text-[#30221D]/70">
              Availability
            </label>
            <select
              id="availability-filter"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3 py-1.5 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
            >
              <option value="all">All items</option>
              <option value="available">Available</option>
              <option value="inquiry">Made to Order</option>
            </select>
          </div>

          {hasAnyPriced && (
            <div className="flex items-center gap-2">
              <label htmlFor="max-price" className="text-xs font-medium text-[#30221D]/70">
                Max Price (NPR)
              </label>
              <input
                id="max-price"
                type="number"
                min={0}
                placeholder="Any"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-28 rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3 py-1.5 text-sm text-[#30221D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
              />
            </div>
          )}

          {hasEggless && (
            <label className="inline-flex items-center gap-2 text-sm text-[#30221D] cursor-pointer">
              <input
                type="checkbox"
                checked={egglessOnly}
                onChange={(e) => setEgglessOnly(e.target.checked)}
                className="rounded border-[#70452F]/30 text-[#70452F] focus:ring-[#B9824C]"
              />
              Eggless only
            </label>
          )}

          {hasSugarFree && (
            <label className="inline-flex items-center gap-2 text-sm text-[#30221D] cursor-pointer">
              <input
                type="checkbox"
                checked={sugarFreeOnly}
                onChange={(e) => setSugarFreeOnly(e.target.checked)}
                className="rounded border-[#70452F]/30 text-[#70452F] focus:ring-[#B9824C]"
              />
              Sugar-free only
            </label>
          )}
        </div>
      </div>

      {/* Product Grid */}
      <div className="mt-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glass-card h-[400px] animate-pulse bg-[#FFFDF8]/50" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#30221D]">
              No matching products found
            </h2>
            <p className="mt-2 text-sm text-[#30221D]/75">
              Try clearing one of your active filters to view our full khuwa collection.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setAvailabilityFilter('all');
                setEgglessOnly(false);
                setSugarFreeOnly(false);
                setMaxPrice('');
              }}
              className="mt-5 px-5 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      <CustomCakeModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        initialPounds={2}
      />
    </div>
  );
}
