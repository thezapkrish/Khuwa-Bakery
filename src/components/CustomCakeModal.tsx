import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, SlidersHorizontal, X } from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';
import {
  CUSTOM_POUND_OPTIONS,
  calculateCustomPoundPrice,
  formatNprPrice,
  formatPoundLabel,
  isFruitCakeProduct,
} from '../utils/format';
import { SafeImage } from './SafeImage';

interface CustomCakeModalProps {
  open: boolean;
  onClose: () => void;
  initialPounds?: number;
  initialProductId?: number;
}

export function CustomCakeModal({
  open,
  onClose,
  initialPounds = 2,
  initialProductId,
}: CustomCakeModalProps) {
  const navigate = useNavigate();
  const { products, setOrderDraft } = useStorefront();

  const cakeProducts = products.filter(
    (p) => !/pastry|ball/i.test(p.slug) && !/pastry|ball/i.test(p.name)
  );

  const [pounds, setPounds] = useState<number>(initialPounds);
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedStyle, setSelectedStyle] = useState<
    'Classic Round' | 'Fresh Fruit Topped' | 'Two-Tier Celebration'
  >(initialPounds >= 3 ? 'Two-Tier Celebration' : 'Classic Round');
  const [inscription, setInscription] = useState<string>('');
  const [dietaryNote, setDietaryNote] = useState<string>('No Added Sugar (Signature)');

  useEffect(() => {
    if (open) {
      const clamped = Math.max(0.5, Math.min(5, Math.round(initialPounds * 2) / 2));
      setPounds(clamped);
      setQuantity(1);
      if (initialProductId) {
        const initProd = cakeProducts.find((p) => p.id === initialProductId);
        if (isFruitCakeProduct(initProd)) {
          setSelectedStyle('Fresh Fruit Topped');
          return;
        }
      }
      setSelectedStyle(clamped >= 3 ? 'Two-Tier Celebration' : 'Classic Round');
    }
  }, [open, initialPounds, initialProductId]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const isFruit = selectedStyle === 'Fresh Fruit Topped';
  const perPoundRate = isFruit ? 950 : 800;
  const unitPrice = calculateCustomPoundPrice(pounds, perPoundRate);
  const totalPrice = unitPrice * quantity;

  const previewImage = isFruit
    ? '/assets/khuwa/khuwa-fruit-cake.jpg'
    : pounds <= 0.5
    ? '/assets/khuwa/khuwa-cake-mini.jpg'
    : pounds <= 1.5
    ? '/assets/khuwa/khuwa-cake-1lb.jpg'
    : pounds <= 2.5 && selectedStyle === 'Classic Round'
    ? '/assets/khuwa/khuwa-cake-2lb.jpg'
    : '/assets/khuwa/khuwa-cake-3lb.jpg';

  const pickBestProduct = () => {
    if (isFruit) {
      return cakeProducts.find((p) => /fruit/i.test(p.slug)) || cakeProducts[0];
    }
    if (initialProductId) {
      const explicit = cakeProducts.find((p) => p.id === initialProductId);
      if (explicit && !isFruitCakeProduct(explicit)) return explicit;
    }
    if (pounds <= 0.5) {
      return cakeProducts.find((p) => /mini/i.test(p.slug)) || cakeProducts[0];
    }
    if (pounds <= 1) {
      return cakeProducts.find((p) => /1-pound/i.test(p.slug)) || cakeProducts[0];
    }
    if (pounds <= 2 && selectedStyle === 'Classic Round') {
      return cakeProducts.find((p) => /2-pound/i.test(p.slug)) || cakeProducts[0];
    }
    return (
      cakeProducts.find((p) => /3-pound|two-tier/i.test(p.slug)) ||
      cakeProducts[cakeProducts.length - 1] ||
      products[0]
    );
  };

  const handleConfirm = () => {
    const targetProduct = pickBestProduct() || products[0];
    if (!targetProduct) return;

    const customNotesParts = [
      `Custom Weight: ${formatPoundLabel(pounds)}`,
      `Style: ${selectedStyle}`,
      dietaryNote,
      inscription.trim() ? `Message: "${inscription.trim()}"` : '',
    ].filter(Boolean);

    setOrderDraft({
      productId: targetProduct.id,
      productName: targetProduct.name,
      selectedSize: formatPoundLabel(pounds),
      quantity,
      customization: customNotesParts.join(' · '),
      unitPrice: unitPrice.toFixed(2),
    });
    onClose();
    navigate('/contact');
  };

  const presetWeights = [0.5, 1, 2, 3, 4, 5];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-cake-title"
      className="fixed inset-0 z-50 bg-[#30221D]/70 backdrop-blur-sm flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl rounded-[28px] bg-[#FFFDF8] border border-[#DCC6A4]/70 shadow-[0_24px_70px_rgba(48,34,29,0.22)] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#70452F]/12 flex items-center justify-between gap-4 bg-[#F7F0E6]/75">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#70452F] text-[#FFFDF8] flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h2 id="custom-cake-title" className="font-display text-xl sm:text-2xl font-semibold text-[#30221D]">
                Customize Your Khuwa Cake
              </h2>
              <p className="text-xs text-[#70452F]">
                Choose any weight from 0.5 lb Mini up to 5 lb with instant pricing
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close customization dialog"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/80 border border-[#70452F]/15 text-[#30221D] flex items-center justify-center hover:bg-[#EFE3D0] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Preview */}
          <div className="md:col-span-5 space-y-4">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#DCC6A4]/60 bg-[#EFE3D0]">
              <SafeImage
                src={previewImage}
                alt={`${formatPoundLabel(pounds)} Khuwa Cake preview`}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="rounded-2xl bg-[#F7F0E6]/90 border border-[#DCC6A4]/60 p-4 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-[#30221D]/70">Selected Weight</span>
                <span className="text-sm font-semibold text-[#30221D] tabular-nums">
                  {formatPoundLabel(pounds)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-[#30221D]/70">Rate</span>
                <span className="text-xs font-medium text-[#70452F] tabular-nums">
                  {pounds === 0.5
                    ? isFruit
                      ? 'Fruit Mini Rate (NPR 500)'
                      : 'Mini Cake Flat Rate'
                    : `NPR ${perPoundRate} / pound`}
                </span>
              </div>
              <div className="pt-2 border-t border-[#70452F]/12 flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-[#30221D]">Estimated Total</span>
                <span className="font-display text-2xl font-semibold text-[#70452F] tabular-nums">
                  {formatNprPrice(totalPrice)}
                </span>
              </div>
            </div>
          </div>

          {/* Right Controls */}
          <div className="md:col-span-7 space-y-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label htmlFor="custom-pound-slider" className="text-sm font-semibold text-[#30221D]">
                  Select Weight (0.5 lb to 5 lb)
                </label>
                <span className="text-sm font-semibold text-[#70452F] tabular-nums">
                  {formatPoundLabel(pounds)} · {formatNprPrice(unitPrice)}
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
                {presetWeights.map((w) => {
                  const active = pounds === w;
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => {
                        setPounds(w);
                        if (!isFruit) {
                          if (w >= 3) setSelectedStyle('Two-Tier Celebration');
                          else if (w <= 1) setSelectedStyle('Classic Round');
                        }
                      }}
                      className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-colors tabular-nums ${
                        active
                          ? 'bg-[#70452F] text-[#FFFDF8] border-[#70452F]'
                          : 'bg-[#FFFDF8] text-[#30221D] border-[#70452F]/20 hover:bg-[#F7F0E6]'
                      }`}
                    >
                      {w} lb
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease cake weight"
                  onClick={() => setPounds((prev) => Math.max(0.5, Number((prev - 0.5).toFixed(1))))}
                  disabled={pounds <= 0.5}
                  className="w-9 h-9 rounded-xl border border-[#70452F]/20 flex items-center justify-center text-[#30221D] hover:bg-[#F7F0E6] disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  id="custom-pound-slider"
                  type="range"
                  min={0.5}
                  max={5}
                  step={0.5}
                  value={pounds}
                  onChange={(e) => setPounds(Number(e.target.value))}
                  className="flex-1 accent-[#70452F] cursor-pointer"
                />
                <button
                  type="button"
                  aria-label="Increase cake weight"
                  onClick={() => setPounds((prev) => Math.min(5, Number((prev + 0.5).toFixed(1))))}
                  disabled={pounds >= 5}
                  className="w-9 h-9 rounded-xl border border-[#70452F]/20 flex items-center justify-center text-[#30221D] hover:bg-[#F7F0E6] disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-[#30221D]/65 tabular-nums">
                {CUSTOM_POUND_OPTIONS.filter((w) => w % 1 === 0 || w === 0.5).map((w) => (
                  <span key={w} className="mr-2">
                    {w} lb = {formatNprPrice(calculateCustomPoundPrice(w, perPoundRate))}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <p className="text-xs font-semibold text-[#30221D]/75 mb-1.5">Cake Style</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['Classic Round', 'Fresh Fruit Topped', 'Two-Tier Celebration'] as const).map(
                    (style) => (
                      <button
                        key={style}
                        type="button"
                        onClick={() => setSelectedStyle(style)}
                        className={`px-2 py-2 rounded-xl text-[11px] font-semibold border transition-colors ${
                          selectedStyle === style
                            ? 'bg-[#70452F] text-[#FFFDF8] border-[#70452F]'
                            : 'bg-[#FFFDF8] text-[#30221D] border-[#70452F]/20 hover:bg-[#F7F0E6]'
                        }`}
                      >
                        {style === 'Classic Round'
                          ? 'Classic'
                          : style === 'Fresh Fruit Topped'
                          ? 'Fruit'
                          : 'Two-Tier'}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#30221D]/75 mb-1.5">Quantity</p>
                <div className="inline-flex items-center rounded-xl border border-[#70452F]/20 bg-[#FFFDF8]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center text-[#30221D] hover:bg-[#F7F0E6] rounded-l-xl"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="w-9 h-9 flex items-center justify-center text-[#30221D] hover:bg-[#F7F0E6] rounded-r-xl"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="custom-dietary-select" className="block text-xs font-semibold text-[#30221D]/75 mb-1.5">
                Recipe Preference
              </label>
              <select
                id="custom-dietary-select"
                value={dietaryNote}
                onChange={(e) => setDietaryNote(e.target.value)}
                className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
              >
                <option value="No Added Sugar (Signature)">No Added Sugar (Signature Khuwa)</option>
                <option value="No Added Sugar · Eggless Inquiry">No Added Sugar · Eggless Inquiry</option>
                <option value="Standard Bakery Sweetness">Standard Sweetness Request</option>
              </select>
            </div>

            <div>
              <label htmlFor="custom-inscription" className="block text-xs font-semibold text-[#30221D]/75 mb-1.5">
                Cake Inscription / Celebration Note (Optional)
              </label>
              <input
                id="custom-inscription"
                type="text"
                value={inscription}
                onChange={(e) => setInscription(e.target.value)}
                placeholder="e.g., Happy Birthday Aama, Happy Anniversary, Sunday Family Treat..."
                className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
              />
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-xl border border-[#70452F]/20 text-sm font-semibold text-[#30221D] hover:bg-[#F7F0E6] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors"
              >
                Continue to Order ({formatNprPrice(totalPrice)})
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
