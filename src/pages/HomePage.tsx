import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  CalendarHeart,
  CheckCircle2,
  Clock,
  ExternalLink,
  Gift,
  Home,
  MapPin,
  Mail,
  Navigation,
  Phone,
  SlidersHorizontal,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { KhuwaLocationMap } from '../components/KhuwaLocationMap';
import { PageMeta } from '../components/PageMeta';
import { CustomCakeModal } from '../components/CustomCakeModal';
import type { GalleryItem } from '../types';

export function HomePage() {
  const { settings, products, reviews, gallery, loading } = useStorefront();
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customModalInitialPounds, setCustomModalInitialPounds] = useState(2);
  const [heroView, setHeroView] = useState<'3lb' | 'mini'>('3lb');

  const heroHeading =
    settings?.heroHeading || 'A Taste of Tradition, Made for Every Celebration.';
  const heroSubheading =
    settings?.heroSubheading ||
    'Khuwa Bakery brings people together through a distinctive Khuwa Cake made without added sugar, offering a different dessert experience for modern celebrations and everyday moments.';

  const cakeVarieties = products.filter(
    (p) => !/pastry|ball/i.test(p.slug) && !/pastry|ball/i.test(p.name)
  );
  const displayProducts =
    cakeVarieties.length > 0
      ? cakeVarieties
      : products.filter((p) => p.featured).length > 0
      ? products.filter((p) => p.featured)
      : products;
  const previewGallery = gallery.slice(0, 6);

  const lat = Number(settings?.latitude || 27.687795);
  const lng = Number(settings?.longitude || 85.3416098);
  const mapsUrl =
    settings?.googleMapsUrl ||
    'https://www.google.com/maps/place/Khuwa+Bakery/@27.7172381,85.2930595,13z/data=!4m10!1m2!2m1!1skhuwa+bakery!3m6!1s0x39eb1900222b792b:0xa313adbbfc408141!8m2!3d27.687795!4d85.3416098';

  const purchaseOccasions = [
    {
      icon: Home,
      title: 'Sunday Family Dessert',
      desc: 'Turn weekend family dinners into a warm ritual with slow-reduced khuwa made without added sugar.',
    },
    {
      icon: Users,
      title: 'Visiting Relatives',
      desc: 'Arrive with a familiar traditional richness reimagined into a thoughtful, modern cake everyone enjoys.',
    },
    {
      icon: CalendarHeart,
      title: 'Small Celebrations',
      desc: 'Choose 0.5 lb Mini (NPR 450), 1 lb (NPR 800), 2 lb (NPR 1,600), or 3 lb (NPR 2,400) fresh to order.',
    },
    {
      icon: Briefcase,
      title: 'Office Treats',
      desc: 'Share team wins and afternoon coffee breaks with distinctive khuwa cakes, pastries, and ball cakes.',
    },
    {
      icon: Gift,
      title: 'Thoughtful Gifts',
      desc: 'Present an authentic Kathmandu signature crafted up to 5 pounds to make every celebration memorable.',
    },
  ];

  const customizationOptions = [
    {
      title: 'Made Without Added Sugar',
      active: settings?.sugarFreeConfirmed ?? true,
      description:
        'Our signature Khuwa Cake relies on the natural richness of slow-reduced Nepali milk khuwa with zero added sugar.',
    },
    {
      title: 'Custom Weights Up to 5 Pound',
      active: settings?.customCakesConfirmed ?? true,
      description:
        'Choose 0.5 lb Mini (NPR 450), 1 lb (NPR 800), 2 lb (NPR 1,600), 3 lb (NPR 2,400), or custom weights up to 5 lb (NPR 4,000).',
    },
    {
      title: 'Special Occasion Orders',
      active: settings?.occasionOrdersConfirmed ?? true,
      description:
        'Tailored inscriptions, two-tier celebration finishes, and family or office celebration sizing.',
    },
    {
      title: 'Eggless Creations',
      active: settings?.egglessConfirmed ?? false,
      description: settings?.egglessConfirmed
        ? 'Eggless khuwa cakes and pastries available upon request.'
        : 'Available subject to owner confirmation during order inquiry.',
    },
  ];

  const contactPhone = settings?.phone || '9767671700';
  const contactEmail = settings?.email || 'thezapkrish@gmail.com';

  const openCustomizer = (pounds = 2) => {
    setCustomModalInitialPounds(pounds);
    setCustomModalOpen(true);
  };

  return (
    <div>
      <PageMeta
        title="Khuwa Bakery - A Taste of Tradition, Made for Every Celebration"
        description="Khuwa Bakery brings people together through a distinctive Khuwa Cake made without added sugar, including 0.5 lb Mini NPR 450, 1 lb NPR 800, Fresh Fruit Cake NPR 950, 2 lb NPR 1,600, 3 lb NPR 2,400, and custom up to 5 lb (NPR 4,000)."
      />

      {/* SECTION 2: HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F7F0E6] via-[#F4EAD9] to-[#F7F0E6] pt-8 pb-16 sm:pt-12 sm:pb-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[460px] h-[460px] rounded-full bg-[#DCC6A4]/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-20 w-[380px] h-[380px] rounded-full bg-[#B9824C]/15 blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Editorial Glass Panel */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 glass-card p-7 sm:p-10 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs sm:text-sm font-medium text-[#70452F] tracking-wide">
                  Kathmandu, Nepal · Made Without Added Sugar · Fresh Daily
                </p>

                <h1 className="mt-3.5 font-display text-4xl sm:text-5xl lg:text-[3.2rem] font-semibold text-[#30221D] leading-[1.08] tracking-tight text-balance">
                  {heroHeading}
                </h1>

                <p className="mt-4 text-base sm:text-lg text-[#30221D]/80 leading-relaxed max-w-xl">
                  {heroSubheading}
                </p>

                <p className="mt-3 font-editorial italic text-xl text-[#70452F]">
                  “Every celebration deserves something memorable: the familiar richness of Khuwa,
                  worth sharing.”
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    to="/menu"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
                  >
                    Explore Our Menu
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => openCustomizer(2)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-[#70452F]/35 bg-[#FFFDF8]/90 text-[#30221D] text-sm font-semibold hover:bg-[#FFFDF8] active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
                  >
                    <SlidersHorizontal className="w-4 h-4 text-[#70452F]" />
                    Customize Cake (Up to 5 lb)
                  </button>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-[#70452F]/12 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-xs text-[#30221D]/60">0.5 lb to 3 lb Varieties</p>
                  <p className="mt-1 font-semibold text-[#30221D] tabular-nums">
                    NPR 450 - 2,400
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#30221D]/60">Custom Sizing</p>
                  <p className="mt-1 font-semibold text-[#30221D] tabular-nums">
                    Up to 5 lb (NPR 4,000)
                  </p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs text-[#30221D]/60">Google Rating</p>
                  <p className="mt-1 font-semibold text-[#30221D] flex items-center gap-1.5 tabular-nums">
                    <Star className="w-4 h-4 fill-[#B9824C] text-[#B9824C]" />
                    {settings?.googleRating || '4.2'} / 5 ({settings?.googleReviewCount ?? 30})
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Right Visual Anchor: Whole-Cake 4:3 Showcase (zero side/edge cropping) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-3"
            >
              <div className="aspect-[4/3] w-full rounded-[26px] overflow-hidden border border-white/80 shadow-[0_18px_50px_rgba(48,34,29,0.12)] bg-[#EFE3D0]">
                <SafeImage
                  src={
                    heroView === '3lb'
                      ? '/assets/khuwa/khuwa-cake-3lb.jpg'
                      : '/assets/khuwa/khuwa-cake-mini.jpg'
                  }
                  alt={
                    heroView === '3lb'
                      ? 'Whole view of 3-Pound Two-Tier Celebration Khuwa Cake from Khuwa Bakery'
                      : 'Whole view of 0.5-Pound Mini Khuwa Cake from Khuwa Bakery'
                  }
                  loading="eager"
                  fallbackLabel="Signature Khuwa Cake"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              <div className="glass-surface rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#70452F] tabular-nums">
                    {heroView === '3lb'
                      ? '3 Pound Two-Tier Celebration · NPR 2,400'
                      : '0.5 Pound Mini Khuwa Cake · NPR 450'}
                  </p>
                  <p className="font-display text-base font-semibold text-[#30221D]">
                    {heroView === '3lb' ? '3-Pound Two-Tier Khuwa Cake' : 'Mini Khuwa Cake (0.5 lb)'}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="inline-flex items-center p-1 rounded-xl bg-[#EFE3D0]/80">
                    <button
                      type="button"
                      onClick={() => setHeroView('3lb')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        heroView === '3lb'
                          ? 'bg-[#70452F] text-[#FFFDF8]'
                          : 'text-[#30221D]/75 hover:text-[#30221D]'
                      }`}
                    >
                      3 lb Cake
                    </button>
                    <button
                      type="button"
                      onClick={() => setHeroView('mini')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        heroView === 'mini'
                          ? 'bg-[#70452F] text-[#FFFDF8]'
                          : 'text-[#30221D]/75 hover:text-[#30221D]'
                      }`}
                    >
                      0.5 lb Mini
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCustomizer(heroView === '3lb' ? 3 : 0.5)}
                    className="px-3.5 py-2 rounded-xl bg-[#30221D] text-[#FFFDF8] text-xs font-semibold hover:bg-[#70452F] transition-colors whitespace-nowrap"
                  >
                    Customize
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 3: SIGNATURE KHUWA CAKE LIST */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#70452F] tracking-wide">
              0.5 lb Mini · 1 lb Classic · Fresh Fruit 1 lb · 2 lb · 3 lb Celebration
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#30221D] text-balance">
              Our Khuwa Cakes &amp; Varieties.
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openCustomizer(3)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Customize Cake (Up to 5 lb)
            </button>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#70452F] hover:text-[#30221D] transition-colors whitespace-nowrap"
            >
              Full Menu &amp; Pastries
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="glass-card h-[410px] animate-pulse bg-[#FFFDF8]/50" />
            ))}
          </div>
        ) : displayProducts.length === 0 ? (
          <div className="glass-card p-10 text-center text-[#30221D]/70">
            Products are being curated in the Owner Admin Portal.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
            {displayProducts.length % 3 === 2 && (
              <div className="glass-card p-7 flex flex-col justify-between bg-gradient-to-br from-[#FFFDF8]/90 to-[#EFE3D0]/75">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#70452F]/10 text-[#70452F] flex items-center justify-center">
                    <SlidersHorizontal className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-[#70452F] tracking-wide">
                    Custom Weight Option
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-[#30221D] leading-snug">
                    Custom Celebration Cake (Up to 5 Pound)
                  </h3>
                  <p className="text-sm text-[#30221D]/75 leading-relaxed">
                    Choose any weight from 0.5 lb up to 5 pounds in Classic Signature or Fresh Fruit
                    finish, with instant NPR price calculation up to NPR 4,000.
                  </p>
                </div>
                <div className="pt-6 border-t border-[#70452F]/10 flex items-center justify-between gap-3 mt-6">
                  <div>
                    <p className="text-[11px] text-[#30221D]/60">Up to 5 Pound</p>
                    <p className="text-sm font-semibold text-[#30221D] tabular-nums">
                      Up to NPR 4,000
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCustomizer(5)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-xs font-semibold hover:bg-[#30221D] transition-colors"
                  >
                    Customize
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* SECTION 4: PURCHASE OCCASIONS & BRAND POSITIONING */}
      <section className="py-16 sm:py-20 bg-[#FFFDF8]/55 border-y border-[#70452F]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#70452F] tracking-wide">
              Made for Modern Celebrations &amp; Everyday Moments
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#30221D] text-balance">
              A Special Experience Worth Sharing.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#30221D]/75 leading-relaxed">
              Every celebration deserves something memorable. Pick a moment below to pre-fill your
              Khuwa Bakery order for direct WhatsApp confirmation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {purchaseOccasions.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={`/contact?occasion=${encodeURIComponent(item.title)}`}
                  className="group glass-card p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C]"
                >
                  <div>
                    <div className="w-10 h-10 rounded-2xl bg-[#70452F]/10 text-[#70452F] flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" strokeWidth={1.75} />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#30221D] group-hover:text-[#70452F] transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#30221D]/75 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#70452F]">
                    Order for this occasion
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: CUSTOMIZATION */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="glass-card p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold text-[#70452F] tracking-wide">
              Custom Weight Calculator · 0.5 lb to 5 lb
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#30221D] text-balance">
              Crafted Around Your Celebration.
            </h2>
            <p className="text-sm sm:text-base text-[#30221D]/75 leading-relaxed">
              Need an exact pound weight up to 5 pounds? Click below to customize your weight
              (from NPR 450 for a 0.5 lb mini cake up to NPR 4,000 for 5 pounds), choose your style,
              and calculate your exact price instantly.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openCustomizer(5)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors whitespace-nowrap"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Customize Pound (Up to 5 lb)
              </button>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-[#70452F]/25 text-[#30221D] text-sm font-semibold hover:bg-[#F7F0E6] transition-colors whitespace-nowrap"
              >
                Direct Order Form
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {customizationOptions.map((opt) => (
              <div
                key={opt.title}
                className="rounded-2xl bg-[#FFFDF8]/80 border border-[#DCC6A4]/55 p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#30221D]">
                    {opt.title}
                  </h3>
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-1 ${
                      opt.active ? 'text-[#70452F]' : 'text-[#30221D]/30'
                    }`}
                  />
                </div>
                <p className="mt-1 text-xs font-medium text-[#70452F]">
                  {opt.active ? 'Available' : 'Subject to owner confirmation'}
                </p>
                <p className="mt-2 text-sm text-[#30221D]/75 leading-relaxed">{opt.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: CUSTOMER REVIEWS */}
      <section className="py-16 sm:py-20 bg-[#FFFDF8]/55 border-y border-[#70452F]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#70452F] tracking-wide">
                Verified Google Maps Listing
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#30221D]">
                Guest Impressions in Kathmandu
              </h2>
            </div>

            <div className="glass-surface rounded-2xl px-6 py-4 flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-0.5 text-[#B9824C]">
                  {[1, 2, 3, 4].map((s) => (
                    <Star key={s} className="w-4 h-4 fill-[#B9824C]" />
                  ))}
                  <Star className="w-4 h-4 fill-[#B9824C]/40" />
                </div>
                <span className="font-display text-xl font-semibold text-[#30221D] tabular-nums">
                  {settings?.googleRating || '4.2'} / 5
                </span>
              </div>
              <span className="text-sm text-[#30221D]/75 tabular-nums">
                {settings?.googleReviewCount ?? 30} Google Reviews
              </span>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#70452F] hover:text-[#30221D] underline underline-offset-4"
              >
                Read on Google Maps
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((rev) => (
                <article key={rev.id} className="glass-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1 text-[#B9824C] mb-3">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-[#B9824C]" />
                      ))}
                    </div>
                    <p className="text-sm text-[#30221D]/85 leading-relaxed">“{rev.reviewText}”</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#70452F]/10 flex items-center justify-between text-xs text-[#30221D]/65">
                    <span className="font-semibold text-[#30221D]">{rev.customerName}</span>
                    <span>
                      {rev.verified ? 'Verified Review' : 'Customer Review'}
                      {rev.reviewDate ? ` · ${rev.reviewDate}` : ''}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="glass-card p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#30221D]">
                  Verified Reviews on Google Maps
                </h3>
                <p className="mt-1 text-sm text-[#30221D]/75">
                  View genuine customer feedback directly on our Google Maps profile, or publish
                  verified excerpts from the Owner Admin Dashboard.
                </p>
              </div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors whitespace-nowrap shrink-0"
              >
                View Google Reviews
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 7: PHOTO GALLERY */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#70452F] tracking-wide">
              Inside Khuwa Bakery
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#30221D]">
              Bakery Moments &amp; Creations
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#70452F] hover:text-[#30221D] transition-colors whitespace-nowrap"
          >
            Explore Full Gallery
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {previewGallery.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group relative aspect-[4/3] rounded-[22px] overflow-hidden border border-[#DCC6A4]/50 bg-[#EFE3D0] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C]"
            >
              <SafeImage
                src={item.imageUrl}
                alt={item.caption || item.category}
                fallbackLabel={item.category}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#30221D]/75 via-[#30221D]/30 to-transparent text-[#FFFDF8]">
                <p className="text-xs text-[#DCC6A4] font-medium">{item.category}</p>
                {item.caption && (
                  <p className="text-sm font-medium line-clamp-1 mt-0.5">{item.caption}</p>
                )}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 8: LOCATION */}
      <section className="py-16 sm:py-24 bg-[#FFFDF8]/60 border-t border-[#70452F]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 glass-card p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#70452F] tracking-wide">
                  Kathmandu, Nepal
                </p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#30221D]">
                  Visit Khuwa Bakery.
                </h2>
                <p className="mt-3 text-sm text-[#30221D]/75 leading-relaxed">
                  Stop by our bakery counter for fresh milk-based desserts or message us to plan
                  a custom celebration cake pickup.
                </p>

                <dl className="mt-7 space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#70452F] shrink-0 mt-1" />
                    <div>
                      <dt className="text-xs text-[#30221D]/60">Location</dt>
                      <dd className="font-medium text-[#30221D]">
                        {settings?.address || 'Kathmandu, Nepal'}
                      </dd>
                      <dd className="text-xs text-[#30221D]/60 tabular-nums mt-0.5">
                        {lat.toFixed(6)}, {lng.toFixed(6)}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[#70452F] shrink-0 mt-1" />
                    <div>
                      <dt className="text-xs text-[#30221D]/60">Contact Number</dt>
                      <dd className="font-medium text-[#30221D] tabular-nums">
                        <a href={`tel:${contactPhone}`} className="hover:underline">
                          {contactPhone}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#70452F] shrink-0 mt-1" />
                    <div>
                      <dt className="text-xs text-[#30221D]/60">Email</dt>
                      <dd className="font-medium text-[#30221D] break-all">
                        <a href={`mailto:${contactEmail}`} className="hover:underline">
                          {contactEmail}
                        </a>
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-[#70452F] shrink-0 mt-1" />
                    <div>
                      <dt className="text-xs text-[#30221D]/60">Operating Hours</dt>
                      <dd className="font-medium text-[#30221D]">
                        {settings?.openingHours || 'Sunday - Friday, 9:00 AM - 8:00 PM'}
                      </dd>
                    </div>
                  </div>
                </dl>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors whitespace-nowrap"
                >
                  <Navigation className="w-4 h-4" />
                  Get Directions
                </a>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#70452F]/30 text-[#30221D] text-sm font-semibold hover:bg-[#F7F0E6] transition-colors whitespace-nowrap"
                >
                  Order Online
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <KhuwaLocationMap
                latitude={lat}
                longitude={lng}
                businessName={settings?.businessName || 'Khuwa Bakery'}
                address={settings?.address || 'Kathmandu, Nepal'}
                googleMapsUrl={mapsUrl}
                heightClass="h-[380px] lg:h-full min-h-[380px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image preview"
          className="fixed inset-0 z-50 bg-[#30221D]/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#FFFDF8] rounded-[24px] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setLightboxItem(null)}
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#30221D]/70 text-[#FFFDF8] flex items-center justify-center hover:bg-[#30221D]"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-[16/10] bg-[#F7F0E6]">
              <SafeImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.caption || lightboxItem.category}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#70452F]">{lightboxItem.category}</p>
                <p className="text-sm text-[#30221D] mt-0.5">{lightboxItem.caption}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <CustomCakeModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        initialPounds={customModalInitialPounds}
      />
    </div>
  );
}
