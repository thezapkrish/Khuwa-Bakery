import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Product } from '../types';
import { useStorefront } from '../contexts/StorefrontContext';
import { formatAvailabilityLabel, getProductStartingPrice } from '../utils/format';
import { SafeImage } from './SafeImage';

export function ProductCard({ product }: { product: Product }) {
  const navigate = useNavigate();
  const { setOrderDraft } = useStorefront();

  const startingPrice = getProductStartingPrice(product);
  const availabilityLabel = formatAvailabilityLabel(product.availability);
  const sizesText =
    product.variants && product.variants.length > 0
      ? product.variants.map((v) => v.size).join(' · ')
      : 'Standard size';

  const handleOrderClick = () => {
    const firstVariant = product.variants?.[0];
    setOrderDraft({
      productId: product.id,
      productName: product.name,
      selectedSize: firstVariant?.size || 'Standard',
      quantity: 1,
      customization: '',
      unitPrice: firstVariant?.price ?? product.basePrice,
    });
    navigate('/contact');
  };

  return (
    <article className="group glass-card overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <Link
        to={`/menu/${product.slug}`}
        className="block relative aspect-[4/3] overflow-hidden bg-[#EFE3D0]/60"
      >
        <SafeImage
          src={product.imageUrl}
          alt={product.name}
          fallbackLabel={product.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="p-5 sm:p-6 flex flex-col flex-1">
        {/* Zero-pill static metadata line */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[#70452F]/85">
          <span>{product.category?.name || 'Khuwa Bakery'}</span>
          <span aria-hidden="true">·</span>
          <span>{availabilityLabel}</span>
        </div>

        <div className="mt-2 flex items-start justify-between gap-3">
          <h3 className="font-display text-xl font-semibold text-[#30221D] leading-snug min-w-0">
            <Link
              to={`/menu/${product.slug}`}
              className="hover:text-[#70452F] transition-colors focus-visible:outline-none focus-visible:underline"
            >
              {product.name}
            </Link>
          </h3>
          <span className="shrink-0 font-semibold text-sm sm:text-base text-[#70452F] tabular-nums text-right pt-0.5">
            {startingPrice}
          </span>
        </div>

        <p className="mt-2 text-sm text-[#30221D]/75 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        <div className="mt-4 pt-4 border-t border-[#70452F]/10 space-y-1.5 text-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <span className="text-xs text-[#30221D]/60 shrink-0">Price (NPR)</span>
            <span className="font-semibold text-[#30221D] tabular-nums text-right">
              {startingPrice}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-xs text-[#30221D]/60 shrink-0">Sizes</span>
            <span className="text-xs text-[#70452F] truncate min-w-0 text-right">{sizesText}</span>
          </div>
          {product.customizationAvailable && (
            <p className="text-xs text-[#70452F]/85 pt-0.5">
              Custom options available
              {product.egglessAvailable ? ' · Eggless' : ''}
              {product.sugarFreeAvailable ? ' · Sugar-free' : ''}
            </p>
          )}
        </div>

        <div className="mt-5 flex items-center gap-2.5 sm:gap-3">
          <Link
            to={`/menu/${product.slug}`}
            className="flex-1 inline-flex items-center justify-center px-3 sm:px-4 py-2.5 rounded-xl border border-[#70452F]/25 text-[#30221D] text-sm font-semibold hover:bg-[#F7F0E6] transition-colors whitespace-nowrap"
          >
            View Details
          </Link>
          <button
            type="button"
            onClick={handleOrderClick}
            disabled={product.availability === 'unavailable'}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            Order
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
