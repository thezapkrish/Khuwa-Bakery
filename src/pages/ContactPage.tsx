import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  SlidersHorizontal,
} from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';
import {
  ALLOWED_DELIVERY_DISTRICTS,
  buildWhatsAppOrderUrl,
  calculateCustomPoundPrice,
  formatDisplayWhatsApp,
  formatNprPrice,
  formatPoundLabel,
  isFruitCakeProduct,
  isOutsideKathmanduValley,
  parsePoundSize,
} from '../utils/format';
import { PageMeta } from '../components/PageMeta';
import { SafeImage } from '../components/SafeImage';

const CUSTOM_WEIGHT_SENTINEL = '__custom_weight__';

export function ContactPage() {
  const { products, settings, orderDraft, setOrderDraft } = useStorefront();
  const [searchParams] = useSearchParams();
  const occasionParam = searchParams.get('occasion') || '';

  const [selectedProductId, setSelectedProductId] = useState<number>(
    orderDraft?.productId || products[0]?.id || 0
  );
  const [selectedSize, setSelectedSize] = useState<string>(orderDraft?.selectedSize || '');
  const [customPounds, setCustomPounds] = useState<number>(() => {
    const parsed = orderDraft?.selectedSize ? parsePoundSize(orderDraft.selectedSize) : null;
    return parsed || 2;
  });
  const [useCustomWeight, setUseCustomWeight] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(orderDraft?.quantity || 1);
  const [customization, setCustomization] = useState<string>(
    orderDraft?.customization || (occasionParam ? `Occasion: ${occasionParam}` : '')
  );

  const [fulfillmentMethod, setFulfillmentMethod] = useState<'Pickup' | 'Delivery'>('Pickup');
  const [deliveryDistrict, setDeliveryDistrict] = useState<string>('Kathmandu');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');

  const [preferredDate, setPreferredDate] = useState<string>(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    orderId: number;
    orderSummary: string;
    whatsappUrl: string;
    whatsappDisplay: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const contactPhone = settings?.phone || '9767671700';
  const contactEmail = settings?.email || 'thezapkrish@gmail.com';
  const ownerWhatsAppRaw = settings?.whatsapp || contactPhone;
  const mapsUrl =
    settings?.googleMapsUrl ||
    'https://www.google.com/maps/place/Khuwa+Bakery/@27.7172381,85.2930595,13z/data=!4m10!1m2!2m1!1skhuwa+bakery!3m6!1s0x39eb1900222b792b:0xa313adbbfc408141!8m2!3d27.687795!4d85.3416098';

  useEffect(() => {
    if (orderDraft) {
      setSelectedProductId(orderDraft.productId);
      setSelectedSize(orderDraft.selectedSize);
      setQuantity(orderDraft.quantity);
      setCustomization(orderDraft.customization);
      const targetProd = products.find((p) => p.id === orderDraft.productId);
      const matchesVariant = targetProd?.variants?.some((v) => v.size === orderDraft.selectedSize);
      const parsedPounds = parsePoundSize(orderDraft.selectedSize);
      if (!matchesVariant && parsedPounds) {
        setUseCustomWeight(true);
        setCustomPounds(parsedPounds);
      } else {
        setUseCustomWeight(false);
      }
    } else if (!selectedProductId && products.length > 0) {
      setSelectedProductId(products[0].id);
      setSelectedSize(products[0].variants?.[0]?.size || 'Standard');
    }
  }, [orderDraft, products, selectedProductId]);

  const activeProduct = products.find((p) => p.id === selectedProductId) || products[0];
  const variants = activeProduct?.variants || [];
  const isCakeProduct = activeProduct
    ? !/pastry|ball/i.test(activeProduct.slug) && !/pastry|ball/i.test(activeProduct.name)
    : false;
  const perPoundRate = isFruitCakeProduct(activeProduct) ? 950 : 800;

  const effectiveSize =
    useCustomWeight && isCakeProduct
      ? formatPoundLabel(customPounds)
      : variants.find((v) => v.size === selectedSize)?.size || variants[0]?.size || 'Standard';

  const activeVariant = variants.find((v) => v.size === effectiveSize);
  const rawUnitPrice =
    useCustomWeight && isCakeProduct
      ? calculateCustomPoundPrice(customPounds, perPoundRate).toFixed(2)
      : activeVariant?.price ?? activeProduct?.basePrice ?? null;
  const formattedTotal =
    rawUnitPrice && Number(rawUnitPrice) > 0
      ? formatNprPrice(Number(rawUnitPrice) * quantity)
      : null;

  const outsideValleyRejected =
    fulfillmentMethod === 'Delivery' &&
    isOutsideKathmanduValley(deliveryDistrict, deliveryAddress);

  const handleProductChange = (newId: number) => {
    setSelectedProductId(newId);
    const prod = products.find((p) => p.id === newId);
    setUseCustomWeight(false);
    setSelectedSize(prod?.variants?.[0]?.size || 'Standard');
  };

  const triggerDirectWhatsAppRedirect = (url: string) => {
    try {
      if (window.self === window.top) {
        window.location.assign(url);
        return;
      }
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // Fallback confirmation button remains immediately accessible on screen
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct) return;

    if (fulfillmentMethod === 'Delivery') {
      if (outsideValleyRejected) {
        setSubmitError(
          "Sorry, we can't take this order. Delivery is available only within Kathmandu, Bhaktapur, and Lalitpur."
        );
        return;
      }
      if (!deliveryAddress.trim() || deliveryAddress.trim().length < 4) {
        setSubmitError(
          'Please enter your full delivery address within Kathmandu, Bhaktapur, or Lalitpur.'
        );
        return;
      }
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerPhone,
          customerEmail,
          fulfillmentMethod,
          deliveryDistrict: fulfillmentMethod === 'Delivery' ? deliveryDistrict : '',
          deliveryAddress: fulfillmentMethod === 'Delivery' ? deliveryAddress : '',
          preferredDate,
          notes,
          items: [
            {
              productId: activeProduct.id,
              productName: activeProduct.name,
              quantity,
              selectedSize: effectiveSize,
              customization,
            },
          ],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit your order.');
      }

      const fallbackUrl = buildWhatsAppOrderUrl(ownerWhatsAppRaw, data.orderSummary);
      const finalWhatsAppUrl = data.whatsappUrl || fallbackUrl;

      setSubmittedResult({
        orderId: data.order.id,
        orderSummary: data.orderSummary,
        whatsappUrl: finalWhatsAppUrl,
        whatsappDisplay: formatDisplayWhatsApp(data.whatsappNumber || ownerWhatsAppRaw),
      });
      setOrderDraft(null);
      triggerDirectWhatsAppRedirect(finalWhatsAppUrl);
    } catch (err: any) {
      setSubmitError(err?.message || 'Order submission failed. Please review your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyMessage = async () => {
    if (!submittedResult) return;
    await navigator.clipboard.writeText(submittedResult.orderSummary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <PageMeta
        title="Contact & Order - Khuwa Bakery Kathmandu"
        description="Order your Khuwa Cake online or contact Khuwa Bakery in Kathmandu. Choose bakery pickup or valley delivery within Kathmandu, Bhaktapur, and Lalitpur."
      />

      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold text-[#70452F] tracking-wide">
          Direct Order &amp; Contact
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#30221D]">
          Order &amp; Contact Khuwa Bakery
        </h1>
        <p className="mt-3 text-base text-[#30221D]/75 leading-relaxed">
          Confirm your cake selection, enter your name, phone number, and pickup or Kathmandu Valley
          delivery details, and redirect straight to our owner&rsquo;s WhatsApp chat.
        </p>
      </div>

      {submittedResult ? (
        <div className="glass-card p-7 sm:p-10 max-w-2xl space-y-6">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#70452F]/10 text-[#70452F] flex items-center justify-center shrink-0 mt-0.5">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#70452F] tabular-nums">
                Order Reference #KB-{submittedResult.orderId}
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#30221D]">
                Opening Owner WhatsApp Chat
              </h2>
              <p className="mt-2 text-sm text-[#30221D]/75 leading-relaxed">
                Your order is saved and redirecting to WhatsApp (
                <span className="font-semibold text-[#30221D] tabular-nums">
                  {submittedResult.whatsappDisplay}
                </span>
                ). If WhatsApp did not open automatically, click below.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFDF8] border border-[#DCC6A4]/80 overflow-hidden">
            <div className="px-5 py-3 bg-[#F7F0E6]/80 border-b border-[#DCC6A4]/60 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#70452F]">
                WhatsApp Order Message Preview
              </span>
              <span className="text-[#30221D]/65 tabular-nums">
                To: {submittedResult.whatsappDisplay}
              </span>
            </div>
            <pre className="whitespace-pre-wrap p-5 text-sm text-[#30221D] font-sans leading-relaxed">
              {submittedResult.orderSummary}
            </pre>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={submittedResult.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Open WhatsApp Now ({contactPhone})
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={handleCopyMessage}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-[#70452F]/25 bg-[#FFFDF8] text-[#30221D] text-sm font-semibold hover:bg-[#F7F0E6] transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-[#70452F]" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied Message' : 'Copy Message'}
            </button>

            <button
              type="button"
              onClick={() => setSubmittedResult(null)}
              className="inline-flex items-center justify-center px-5 py-3.5 rounded-xl text-sm font-semibold text-[#70452F] hover:underline"
            >
              Place Another Order
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Mobile Top Price & Selected Cake Summary */}
          {activeProduct && (
            <div className="lg:hidden glass-card p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#EFE3D0] shrink-0">
                  <SafeImage
                    src={activeProduct.imageUrl}
                    alt={activeProduct.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-[#30221D] truncate">
                    {activeProduct.name}
                  </p>
                  <p className="text-xs text-[#70452F] mt-0.5 truncate">
                    {effectiveSize} · Qty {quantity}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[11px] text-[#30221D]/60">Total</p>
                <p className="font-display text-lg font-semibold text-[#70452F] tabular-nums">
                  {formattedTotal || 'Confirmed by bakery'}
                </p>
              </div>
            </div>
          )}

          {/* Left Form */}
          <form
            id="order-form"
            onSubmit={handleSubmit}
            className="lg:col-span-7 glass-card p-6 sm:p-9 space-y-6"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold text-[#30221D]">
                1. Selected Cake &amp; Weight
              </h2>
              <span className="text-sm font-semibold text-[#70452F] tabular-nums">
                {formattedTotal || 'Price confirmed by bakery'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="order-product"
                  className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                >
                  Select Cake / Product
                </label>
                <select
                  id="order-product"
                  value={activeProduct?.id || ''}
                  onChange={(e) => handleProductChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="order-size"
                  className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                >
                  Size / Weight
                </label>
                {variants.length > 0 ? (
                  <select
                    id="order-size"
                    value={useCustomWeight && isCakeProduct ? CUSTOM_WEIGHT_SENTINEL : effectiveSize}
                    onChange={(e) => {
                      if (e.target.value === CUSTOM_WEIGHT_SENTINEL) {
                        setUseCustomWeight(true);
                      } else {
                        setUseCustomWeight(false);
                        setSelectedSize(e.target.value);
                      }
                    }}
                    className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                  >
                    {variants.map((v) => (
                      <option key={v.id} value={v.size}>
                        {v.size}
                        {v.price && Number(v.price) > 0 ? ` (${formatNprPrice(v.price)})` : ''}
                      </option>
                    ))}
                    {isCakeProduct && (
                      <option value={CUSTOM_WEIGHT_SENTINEL}>
                        Custom Weight (0.5 to 5 Pound)
                      </option>
                    )}
                  </select>
                ) : (
                  <input
                    id="order-size"
                    type="text"
                    value={selectedSize || 'Standard'}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D]"
                  />
                )}
              </div>

              <div>
                <label
                  htmlFor="order-quantity"
                  className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                >
                  Quantity
                </label>
                <input
                  id="order-quantity"
                  type="number"
                  min={1}
                  max={50}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                />
              </div>

              {isCakeProduct && useCustomWeight && (
                <div className="sm:col-span-2 rounded-2xl bg-[#F7F0E6]/85 border border-[#DCC6A4]/70 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#70452F]">
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Custom Pound Weight (Up to 5 lb)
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
                    aria-label="Custom cake weight up to 5 pounds"
                    min={0.5}
                    max={5}
                    step={0.5}
                    value={customPounds}
                    onChange={(e) => setCustomPounds(Number(e.target.value))}
                    className="w-full accent-[#70452F] cursor-pointer"
                  />
                </div>
              )}

              <div className="sm:col-span-2">
                <label
                  htmlFor="order-customization"
                  className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                >
                  Customization / Cake Message (Optional)
                </label>
                <input
                  id="order-customization"
                  type="text"
                  value={customization}
                  onChange={(e) => setCustomization(e.target.value)}
                  placeholder="e.g., Happy Birthday message, occasion, or eggless inquiry..."
                  className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                />
              </div>
            </div>

            <h2 className="font-display text-2xl font-semibold text-[#30221D] pt-4 border-t border-[#70452F]/12">
              2. Pickup or Valley Delivery
            </h2>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFulfillmentMethod('Pickup');
                    setSubmitError(null);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-colors ${
                    fulfillmentMethod === 'Pickup'
                      ? 'bg-[#70452F] text-[#FFFDF8] border-[#70452F]'
                      : 'bg-[#FFFDF8] text-[#30221D] border-[#70452F]/20 hover:bg-[#F7F0E6]'
                  }`}
                >
                  <p className="text-sm font-semibold">Pick up from Bakery</p>
                  <p
                    className={`text-xs mt-0.5 ${
                      fulfillmentMethod === 'Pickup' ? 'text-[#DCC6A4]' : 'text-[#30221D]/65'
                    }`}
                  >
                    Prayag Marg, Kathmandu (No delivery address needed)
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFulfillmentMethod('Delivery');
                    setSubmitError(null);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-colors ${
                    fulfillmentMethod === 'Delivery'
                      ? 'bg-[#70452F] text-[#FFFDF8] border-[#70452F]'
                      : 'bg-[#FFFDF8] text-[#30221D] border-[#70452F]/20 hover:bg-[#F7F0E6]'
                  }`}
                >
                  <p className="text-sm font-semibold">Home Delivery</p>
                  <p
                    className={`text-xs mt-0.5 ${
                      fulfillmentMethod === 'Delivery' ? 'text-[#DCC6A4]' : 'text-[#30221D]/65'
                    }`}
                  >
                    Kathmandu, Bhaktapur &amp; Lalitpur only
                  </p>
                </button>
              </div>

              {fulfillmentMethod === 'Delivery' && (
                <div className="rounded-2xl bg-[#F7F0E6]/75 border border-[#DCC6A4]/75 p-4 sm:p-5 space-y-4">
                  <div>
                    <label
                      htmlFor="delivery-district"
                      className="block text-xs font-semibold text-[#30221D]/80 mb-1.5"
                    >
                      Delivery City / District (Kathmandu Valley Only) *
                    </label>
                    <select
                      id="delivery-district"
                      value={deliveryDistrict}
                      onChange={(e) => {
                        setDeliveryDistrict(e.target.value);
                        setSubmitError(null);
                      }}
                      className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                    >
                      {ALLOWED_DELIVERY_DISTRICTS.map((city) => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                      <option value="Outside Valley">Outside Kathmandu Valley</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-address"
                      className="block text-xs font-semibold text-[#30221D]/80 mb-1.5"
                    >
                      Full Delivery Address (Tole, Street, Landmark) *
                    </label>
                    <input
                      id="delivery-address"
                      type="text"
                      required={fulfillmentMethod === 'Delivery'}
                      value={deliveryAddress}
                      onChange={(e) => {
                        setDeliveryAddress(e.target.value);
                        setSubmitError(null);
                      }}
                      placeholder="e.g., New Baneshwor, Near Eye Hospital, Kathmandu"
                      className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                    />
                  </div>

                  {outsideValleyRejected && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-50 border border-red-300 px-4 py-3.5 text-sm text-red-900 space-y-2.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold">
                            Sorry, we can&rsquo;t take this order for delivery outside Kathmandu Valley.
                          </p>
                          <p className="text-xs text-red-800 mt-1">
                            Delivery is currently available within Kathmandu, Bhaktapur, and Lalitpur
                            only. You can still collect your cake fresh from our Prayag Marg bakery.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setFulfillmentMethod('Pickup');
                          setDeliveryDistrict('Kathmandu');
                          setSubmitError(null);
                        }}
                        className="px-3.5 py-2 rounded-lg bg-red-800 text-white text-xs font-semibold hover:bg-red-900 transition-colors"
                      >
                        Switch to Bakery Pickup Instead
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="customer-name"
                    className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="customer-phone"
                    className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="98XXXXXXXX"
                    className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-date"
                    className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                  >
                    Preferred Date *
                  </label>
                  <input
                    id="order-date"
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="customer-email"
                    className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                  >
                    Email (Optional)
                  </label>
                  <input
                    id="customer-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="order-notes"
                    className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                  >
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    id="order-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred pickup or delivery time..."
                    className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                  />
                </div>
              </div>
            </div>

            {submitError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !activeProduct || outsideValleyRejected}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>
                {submitting
                  ? 'Preparing WhatsApp Order...'
                  : formattedTotal
                    ? `Order Now on WhatsApp (${formattedTotal})`
                    : 'Order Now on WhatsApp'}
              </span>
            </button>
          </form>

          {/* Right Sidebar: Order Summary + Bakery Contact Info */}
          <aside className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="glass-card p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#30221D]">
                Order Summary
              </h2>
              {activeProduct && (
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#EFE3D0] shrink-0">
                    <SafeImage
                      src={activeProduct.imageUrl}
                      alt={activeProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-display text-lg font-semibold text-[#30221D]">
                      {activeProduct.name}
                    </p>
                    <p className="text-xs text-[#70452F] mt-0.5">
                      {effectiveSize} · Quantity {quantity}
                    </p>
                    <Link
                      to={`/menu/${activeProduct.slug}`}
                      className="text-xs text-[#30221D]/70 underline mt-1 inline-block"
                    >
                      View product details
                    </Link>
                  </div>
                </div>
              )}

              <dl className="pt-4 border-t border-[#70452F]/12 space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#30221D]/65">Fulfillment</dt>
                  <dd className="font-medium text-[#30221D]">
                    {fulfillmentMethod === 'Delivery'
                      ? `Delivery (${deliveryDistrict})`
                      : 'Bakery Pickup'}
                  </dd>
                </div>
                {fulfillmentMethod === 'Delivery' && deliveryAddress.trim() && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#30221D]/65 shrink-0">Address</dt>
                    <dd className="font-medium text-[#30221D] text-right line-clamp-2">
                      {deliveryAddress}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-4">
                  <dt className="text-[#30221D]/65">Preferred Date</dt>
                  <dd className="font-medium text-[#30221D] tabular-nums">{preferredDate}</dd>
                </div>
                <div className="flex justify-between gap-4 pt-2 border-t border-[#70452F]/10">
                  <dt className="font-semibold text-[#30221D]">Estimated Total</dt>
                  <dd className="font-semibold text-[#30221D] tabular-nums">
                    {formattedTotal || 'Confirmed by bakery'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="glass-card p-6 sm:p-7 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#30221D]">
                Bakery Contact Details
              </h2>

              <div className="space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#70452F] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#30221D]/60">Location</p>
                    <p className="font-medium text-[#30221D]">
                      {settings?.address || 'Prayag Marg, Kathmandu, Nepal'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#70452F] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#30221D]/60">Phone &amp; WhatsApp</p>
                    <p className="font-medium text-[#30221D] tabular-nums">
                      <a href={`tel:${contactPhone}`} className="hover:underline">
                        {contactPhone}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#70452F] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#30221D]/60">Email</p>
                    <p className="font-medium text-[#30221D] break-all">
                      <a href={`mailto:${contactEmail}`} className="hover:underline">
                        {contactEmail}
                      </a>
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#70452F] mt-1 shrink-0" />
                  <div>
                    <p className="text-xs text-[#30221D]/60">Operating Hours</p>
                    <p className="font-medium text-[#30221D]">
                      {settings?.openingHours || 'Sunday - Friday, 9:00 AM - 8:00 PM'}
                    </p>
                  </div>
                </div>
              </div>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#70452F] hover:underline pt-1"
              >
                Open Google Maps Listing
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
