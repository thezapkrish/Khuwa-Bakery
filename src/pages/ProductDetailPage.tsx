import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Minus, Plus, SlidersHorizontal } from 'lucide-react';
import type { Product } from '../types';
import { useStorefront } from '../contexts/StorefrontContext';
import {
  calculateCustomPoundPrice,
  formatAvailabilityLabel,
  formatNprPrice,
  formatPoundLabel,
  isFruitCakeProduct,
  parsePoundSize,
} from '../utils/format';
import { SafeImage } from '../components/SafeImage';
import { ProductCard } from '../components/ProductCard';
import { PageMeta } from '../components/PageMeta';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { setOrderDraft } = useStorefront();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImage, setActiveImage] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [useCustomWeight, setUseCustomWeight] = useState<boolean>(false);
  const [customPounds, setCustomPounds] = useState<number>(3);
  const [quantity, setQuantity] = useState<number>(1);
  const [customization, setCustomization] = useState<string>('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(slug || '')}`);
        if (!res.ok) throw new Error('Product not found.');
        const data = await res.json();
        if (!active) return;
        const p: Product = data.product;
        setProduct(p);
        setRelated(data.related || []);
        setActiveImage(p.imageUrl);
        const defaultSize = p.variants?.[0]?.size || 'Standard';
        setSelectedSize(defaultSize);
        const parsed = parsePoundSize(defaultSize);
        if (parsed) setCustomPounds(parsed);
        setUseCustomWeight(false);
        setQuantity(1);
        setCustomization('');
      } catch (err: any) {
        if (active) setError(err?.message || 'Unable to load product.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14">
        <div className="glass-card h-[520px] animate-pulse bg-[#FFFDF8]/50" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-20 text-center">
        <div className="glass-card p-10">
          <h1 className="font-display text-3xl font-semibold text-[#30221D]">
            Creation Not Found
          </h1>
          <p className="mt-3 text-sm text-[#30221D]/75">{error}</p>
          <Link
            to="/menu"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  const galleryList = [
    product.imageUrl,
    ...(product.images || []).map((i) => i.imageUrl).filter((url) => url && url !== product.imageUrl),
  ].filter(Boolean);

  const isCakeProduct = !/pastry|ball/i.test(product.slug) && !/pastry|ball/i.test(product.name);
  const perPoundRate = isFruitCakeProduct(product) ? 950 : 800;
  const activeVariant = product.variants?.find((v) => v.size === selectedSize);
  const rawPrice = useCustomWeight
    ? calculateCustomPoundPrice(customPounds, perPoundRate).toFixed(2)
    : activeVariant?.price ?? product.basePrice;
  const effectiveSelectedSize = useCustomWeight
    ? formatPoundLabel(customPounds)
    : selectedSize || 'Standard';
  const unitPriceFormatted = formatNprPrice(rawPrice);
  const totalPriceFormatted =
    rawPrice && Number(rawPrice) > 0 ? formatNprPrice(Number(rawPrice) * quantity) : null;

  const handleProceedToOrder = () => {
    setOrderDraft({
      productId: product.id,
      productName: product.name,
      selectedSize: effectiveSelectedSize,
      quantity,
      customization,
      unitPrice: rawPrice,
    });
    navigate('/contact');
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
      <PageMeta
        title={`${product.name} - Khuwa Bakery Kathmandu`}
        description={product.description.slice(0, 155)}
      />

      <Link
        to="/menu"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#70452F] hover:text-[#30221D] mb-7"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Menu
      </Link>

      {/* Product Schema.org JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.name,
            description: product.description,
            brand: { '@type': 'Brand', name: 'Khuwa Bakery' },
            ...(rawPrice && Number(rawPrice) > 0
              ? {
                  offers: {
                    '@type': 'Offer',
                    priceCurrency: 'NPR',
                    price: String(rawPrice),
                  },
                }
              : {}),
          }),
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Sticky Gallery Left */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="aspect-[4/3] rounded-[24px] overflow-hidden border border-white/70 shadow-[0_14px_40px_rgba(48,34,29,0.09)] bg-[#EFE3D0]">
            <SafeImage
              src={activeImage || product.imageUrl}
              alt={product.name}
              loading="eager"
              fallbackLabel={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {galleryList.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {galleryList.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className={`aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${
                    activeImage === imgUrl
                      ? 'border-[#70452F] shadow-sm'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Contiguous Purchase Module Right */}
        <div className="lg:col-span-6 glass-card p-7 sm:p-10 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#70452F]">
              <span>{product.category?.name || 'Khuwa Bakery'}</span>
              <span aria-hidden="true">·</span>
              <span>{formatAvailabilityLabel(activeVariant?.availability || product.availability)}</span>
            </div>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#30221D]">
              {product.name}
            </h1>
            <p className="mt-2 font-display text-2xl font-semibold text-[#70452F] tabular-nums lg:hidden">
              {totalPriceFormatted || unitPriceFormatted || 'Price confirmed upon inquiry'}
            </p>
            <p className="mt-4 text-base text-[#30221D]/80 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Dynamic Variant Price */}
          <div className="py-4 border-y border-[#70452F]/12 flex items-baseline justify-between gap-4">
            <span className="text-sm text-[#30221D]/70">Price</span>
            <div className="text-right">
              <p className="font-display text-2xl font-semibold text-[#30221D] tabular-nums">
                {totalPriceFormatted || unitPriceFormatted || 'Price confirmed upon inquiry'}
              </p>
              {!unitPriceFormatted && (
                <p className="text-xs text-[#70452F] mt-0.5">
                  Confirmed with bakery prior to preparation
                </p>
              )}
            </div>
          </div>

          {/* Size Variants */}
          {(product.variants && product.variants.length > 0) || isCakeProduct ? (
            <div>
              <p className="text-sm font-semibold text-[#30221D] mb-2.5">Select Size</p>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => {
                  const vPrice = formatNprPrice(v.price);
                  const active = !useCustomWeight && selectedSize === v.size;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setUseCustomWeight(false);
                        setSelectedSize(v.size);
                      }}
                      className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                        active
                          ? 'bg-[#70452F] text-[#FFFDF8] border-[#70452F]'
                          : 'bg-[#FFFDF8]/80 text-[#30221D] border-[#70452F]/20 hover:bg-[#F7F0E6]'
                      }`}
                    >
                      <span>{v.size}</span>
                      {vPrice && <span className="ml-2 opacity-85 tabular-nums">({vPrice})</span>}
                    </button>
                  );
                })}

                {isCakeProduct && (
                  <button
                    type="button"
                    onClick={() => setUseCustomWeight(true)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                      useCustomWeight
                        ? 'bg-[#70452F] text-[#FFFDF8] border-[#70452F]'
                        : 'bg-[#FFFDF8]/80 text-[#30221D] border-[#70452F]/20 hover:bg-[#F7F0E6]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Custom Weight (Up to 5 lb)</span>
                  </button>
                )}
              </div>

              {isCakeProduct && useCustomWeight && (
                <div className="mt-4 rounded-2xl bg-[#F7F0E6]/85 border border-[#DCC6A4]/70 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#70452F]">
                      Choose Custom Pound (0.5 lb to 5 lb)
                    </span>
                    <span className="font-semibold text-[#30221D] tabular-nums">
                      {formatPoundLabel(customPounds)} ·{' '}
                      {formatNprPrice(calculateCustomPoundPrice(customPounds, perPoundRate))}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[0.5, 1, 2, 3, 4, 5].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setCustomPounds(w)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors tabular-nums ${
                          customPounds === w
                            ? 'bg-[#70452F] text-[#FFFDF8] border-[#70452F]'
                            : 'bg-[#FFFDF8] text-[#30221D] border-[#70452F]/20 hover:bg-[#EFE3D0]'
                        }`}
                      >
                        {w} lb
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    aria-label="Custom cake weight in pounds"
                    min={0.5}
                    max={5}
                    step={0.5}
                    value={customPounds}
                    onChange={(e) => setCustomPounds(Number(e.target.value))}
                    className="w-full accent-[#70452F] cursor-pointer"
                  />
                </div>
              )}
            </div>
          ) : null}

          {/* Quantity */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm font-semibold text-[#30221D]">Quantity</span>
            <div className="inline-flex items-center rounded-xl border border-[#70452F]/20 bg-[#FFFDF8]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 flex items-center justify-center text-[#30221D] hover:bg-[#F7F0E6] rounded-l-xl"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-12 text-center text-sm font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                className="w-10 h-10 flex items-center justify-center text-[#30221D] hover:bg-[#F7F0E6] rounded-r-xl"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Customization */}
          {product.customizationAvailable && (
            <div>
              <label
                htmlFor="product-customization"
                className="block text-sm font-semibold text-[#30221D] mb-2"
              >
                Customization Notes
              </label>
              <textarea
                id="product-customization"
                rows={2}
                value={customization}
                onChange={(e) => setCustomization(e.target.value)}
                placeholder="Cake inscription, eggless/sugar-free inquiry, or celebration details..."
                className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-2.5 text-sm text-[#30221D] placeholder:text-[#30221D]/45 focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
              />
              {product.customizationNotes && (
                <p className="mt-1.5 text-xs text-[#70452F] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  {product.customizationNotes}
                </p>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={product.availability === 'unavailable'}
            onClick={handleProceedToOrder}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <span>
              Continue to Order{totalPriceFormatted ? ` (${totalPriceFormatted})` : ''}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#30221D] mb-7">
            More from Khuwa Bakery
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
