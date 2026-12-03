import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, CheckCircle2, Copy, ExternalLink, Mail, MessageCircle, Phone, SlidersHorizontal } from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';
import {
  buildWhatsAppOrderUrl,
  calculateCustomPoundPrice,
  formatDisplayWhatsApp,
  formatNprPrice,
  formatPoundLabel,
  parsePoundSize,
} from '../utils/format';
import { PageMeta } from '../components/PageMeta';
import { SafeImage } from '../components/SafeImage';

const CUSTOM_WEIGHT_SENTINEL = '__custom_weight__';

export function OrderPage() {
  const { products, settings, orderDraft, setOrderDraft } = useStorefront();
  const [searchParams] = useSearchParams();
  const occasionParam = searchParams.get('occasion') || '';

  const [selectedProductId, setSelectedProductId] = useState<number>(
    orderDraft?.productId || products[0]?.id || 0
  );
  const [selectedSize, setSelectedSize] = useState<string>(orderDraft?.selectedSize || '');
  const [customPounds, setCustomPounds] = useState<number>(() => {
    const parsed = orderDraft?.selectedSize ? parsePoundSize(orderDraft.selectedSize) : null;
    return parsed || 3;
  });
  const [useCustomWeight, setUseCustomWeight] = useState<boolean>(false);
  const [quantity, setQuantity] = useState<number>(orderDraft?.quantity || 1);
  const [customization, setCustomization] = useState<string>(
    orderDraft?.customization || (occasionParam ? `Occasion: ${occasionParam}` : '')
  );
  const [fulfillmentMethod, setFulfillmentMethod] = useState<'Pickup' | 'Delivery'>('Pickup');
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
  const effectiveSize = useCustomWeight && isCakeProduct
    ? formatPoundLabel(customPounds)
    : variants.find((v) => v.size === selectedSize)?.size || variants[0]?.size || 'Standard';
  const activeVariant = variants.find((v) => v.size === effectiveSize);
  const rawUnitPrice =
    useCustomWeight && isCakeProduct
      ? calculateCustomPoundPrice(customPounds).toFixed(2)
      : activeVariant?.price ?? activeProduct?.basePrice ?? null;
  const formattedTotal =
    rawUnitPrice && Number(rawUnitPrice) > 0
      ? formatNprPrice(Number(rawUnitPrice) * quantity)
      : null;

  const handleProductChange = (newId: number) => {
    setSelectedProductId(newId);
    const prod = products.find((p) => p.id === newId);
    setUseCustomWeight(false);
    setSelectedSize(prod?.variants?.[0]?.size || 'Standard');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct) return;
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
      setSubmittedResult({
        orderId: data.order.id,
        orderSummary: data.orderSummary,
        whatsappUrl: data.whatsappUrl || fallbackUrl,
        whatsappDisplay: formatDisplayWhatsApp(data.whatsappNumber || ownerWhatsAppRaw),
      });
      setOrderDraft(null);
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
        title="Order Khuwa Cake – Khuwa Bakery Kathmandu"
        description="Place an online order for Khuwa Bakery's signature khuwa cakes, pastries, and custom celebration boxes in Kathmandu."
      />

      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold text-[#70452F] tracking-wide">
          Online Ordering
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#30221D]">
          Place Your Order
        </h1>
        <p className="mt-3 text-base text-[#30221D]/75 leading-relaxed">
          Configure your selection below. Submitting saves your order reference with Khuwa Bakery
          and prepares your formatted order to send directly to the owner&rsquo;s WhatsApp chat.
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
                Send Your Order to Owner WhatsApp
              </h2>
              <p className="mt-2 text-sm text-[#30221D]/75 leading-relaxed">
                Your order has been recorded in our system. Tap the button below to send this
                verified order directly to Khuwa Bakery&rsquo;s WhatsApp chat (
                <span className="font-semibold text-[#30221D] tabular-nums">
                  {submittedResult.whatsappDisplay}
                </span>
                ) for instant confirmation.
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
              Send Order on WhatsApp ({contactPhone})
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

          <div className="rounded-2xl bg-[#F7F0E6]/80 border border-[#DCC6A4]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#30221D]/80">
            <span className="font-medium">Other ways to reach Khuwa Bakery:</span>
            <div className="flex flex-wrap items-center gap-4 font-semibold text-[#70452F]">
              <a href={`tel:${contactPhone}`} className="inline-flex items-center gap-1.5 hover:underline tabular-nums">
                <Phone className="w-3.5 h-3.5" />
                {contactPhone}
              </a>
              <a href={`mailto:${contactEmail}`} className="inline-flex items-center gap-1.5 hover:underline">
                <Mail className="w-3.5 h-3.5" />
                {contactEmail}
              </a>
            </div>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          <div className="lg:col-span-7 glass-card p-7 sm:p-9 space-y-6">
            <h2 className="font-display text-2xl font-semibold text-[#30221D]">
              1. Product &amp; Preferences
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="order-product"
                  className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                >
                  Select Product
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
                        Custom Weight (0.5 – 5 Pound)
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
                      {formatNprPrice(calculateCustomPoundPrice(customPounds))}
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
                  Customization (Inscription, Dietary Request, Occasion)
                </label>
                <input
                  id="order-customization"
                  type="text"
                  value={customization}
                  onChange={(e) => setCustomization(e.target.value)}
                  placeholder="e.g., Happy Birthday message, eggless inquiry..."
                  className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                />
              </div>
            </div>

            <h2 className="font-display text-2xl font-semibold text-[#30221D] pt-4 border-t border-[#70452F]/12">
              2. Date &amp; Contact Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="order-fulfillment"
                  className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                >
                  Fulfillment Method
                </label>
                <select
                  id="order-fulfillment"
                  value={fulfillmentMethod}
                  onChange={(e) =>
                    setFulfillmentMethod(e.target.value === 'Delivery' ? 'Delivery' : 'Pickup')
                  }
                  className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                >
                  <option value="Pickup">Bakery Pickup (Kathmandu)</option>
                  <option value="Delivery">Delivery Inquiry</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="order-date"
                  className="block text-xs font-semibold text-[#30221D]/75 mb-1.5"
                >
                  Preferred Date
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

              <div className="sm:col-span-2">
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
                  placeholder="Delivery area in Kathmandu or preferred pickup time..."
                  className="w-full rounded-xl border border-[#70452F]/20 bg-[#FFFDF8] px-4 py-3 text-sm text-[#30221D] focus:outline-none focus:ring-2 focus:ring-[#B9824C]"
                />
              </div>
            </div>

            {submitError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !activeProduct}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] disabled:opacity-50 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              {submitting ? 'Submitting Order...' : 'Place Order & Send to WhatsApp'}
            </button>
          </div>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-5 glass-card p-6 sm:p-8 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-semibold text-[#30221D]">Order Summary</h2>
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
                <dd className="font-medium text-[#30221D]">{fulfillmentMethod}</dd>
              </div>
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

            <p className="text-xs text-[#30221D]/65 leading-relaxed">
              Submitting saves your order reference and lets you send the full order directly to
              the owner&rsquo;s WhatsApp ({contactPhone}). You can also reach us via{' '}
              <a href={`mailto:${contactEmail}`} className="font-medium text-[#70452F] hover:underline">
                {contactEmail}
              </a>
              .
            </p>
          </aside>
        </form>
      )}
    </div>
  );
}
