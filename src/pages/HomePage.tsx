import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Cake,
  CheckCircle2,
  Clock,
  ExternalLink,
  HeartHandshake,
  MapPin,
  Mail,
  Navigation,
  Phone,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';
import { KhuwaLocationMap } from '../components/KhuwaLocationMap';
import { PageMeta } from '../components/PageMeta';
import type { GalleryItem } from '../types';

export function HomePage() {
  const { settings, products, reviews, gallery, loading } = useStorefront();
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const heroHeading = settings?.heroHeading || 'A Taste of Tradition, Made to Celebrate.';
  const heroSubheading =
    settings?.heroSubheading ||
    "Discover the rich, irresistible taste of Khuwa Bakery's signature creations.";
  const signatureProducts = products.filter((p) => p.featured).slice(0, 4);
  const displayProducts = signatureProducts.length > 0 ? signatureProducts : products.slice(0, 4);
  const previewGallery = gallery.slice(0, 6);

  const lat = Number(settings?.latitude || 27.687795);
  const lng = Number(settings?.longitude || 85.3416098);
  const mapsUrl =
    settings?.googleMapsUrl ||
    'https://www.google.com/maps/place/Khuwa+Bakery/@27.7172381,85.2930595,13z/data=!4m10!1m2!2m1!1skhuwa+bakery!3m6!1s0x39eb1900222b792b:0xa313adbbfc408141!8m2!3d27.687795!4d85.3416098';

  const customizationOptions = [
    {
      title: 'Custom Celebration Cakes',
      active: settings?.customCakesConfirmed ?? true,
      description: 'Bespoke inscriptions, tier sizing, and celebration styling crafted around our signature khuwa base.',
    },
    {
      title: 'Special Occasion Orders',
      active: settings?.occasionOrdersConfirmed ?? true,
      description: 'Curated cake and dessert boxes for birthdays, anniversaries, family milestones, and festive gifting.',
    },
    {
      title: 'Eggless Creations',
      active: settings?.egglessConfirmed ?? false,
      description: settings?.egglessConfirmed
        ? 'Eggless khuwa cakes and pastries available upon request.'
        : 'Available subject to owner confirmation during order inquiry.',
    },
    {
      title: 'Sugar-Free Options',
      active: settings?.sugarFreeConfirmed ?? false,
      description: settings?.sugarFreeConfirmed
        ? 'Reduced-sugar and sugar-free milk desserts prepared to order.'
        : 'Available subject to owner confirmation during order inquiry.',
    },
  ];

  const contactPhone = settings?.phone || '9767671700';
  const contactEmail = settings?.email || 'thezapkrish@gmail.com';

  return (
    <div>
      <PageMeta
        title="Khuwa Bakery Kathmandu – Signature Khuwa Cakes & Artisanal Desserts"
        description="Traditional Taste. A Modern Experience. Discover signature khuwa cakes, milk-based pastries, and custom celebration orders in Kathmandu, Nepal."
      />

      {/* SECTION 2: HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F7F0E6] via-[#F4EAD9] to-[#F7F0E6] pt-8 pb-16 sm:pt-12 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-[460px] h-[460px] rounded-full bg-[#DCC6A4]/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-20 w-[380px] h-[380px] rounded-full bg-[#B9824C]/15 blur-3xl"
        />

        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Editorial Glass Panel */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 glass-card p-7 sm:p-10 lg:p-12 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs sm:text-sm font-medium text-[#70452F] tracking-wide">
                  Kathmandu, Nepal · Traditional Taste. A Modern Experience.
                </p>

                <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-semibold text-[#30221D] leading-[1.08] tracking-tight text-balance">
                  {heroHeading}
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#30221D]/80 leading-relaxed max-w-xl">
                  {heroSubheading}
                </p>

                <p className="mt-3 font-editorial italic text-xl text-[#70452F]">
                  “Not Just Another Cake. Experience the Richness of Khuwa.”
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="/menu"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
                  >
                    Explore Our Menu
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/order"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#70452F]/30 bg-[#FFFDF8]/80 text-[#30221D] text-sm font-semibold hover:bg-[#FFFDF8] active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
                  >
                    Order Now
                  </Link>
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-[#70452F]/12 grid grid-cols-2 sm:grid-cols-3 gap-5 text-sm">
                <div>
                  <p className="text-xs text-[#30221D]/60">Google Rating</p>
                  <p className="mt-1 font-semibold text-[#30221D] flex items-center gap-1.5 tabular-nums">
                    <Star className="w-4 h-4 fill-[#B9824C] text-[#B9824C]" />
                    {settings?.googleRating || '4.2'} / 5 ({settings?.googleReviewCount ?? 30})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#30221D]/60">House Specialty</p>
                  <p className="mt-1 font-semibold text-[#30221D]">Signature Khuwa Cakes</p>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs text-[#30221D]/60">Ordering</p>
                  <p className="mt-1 font-semibold text-[#30221D]">Direct Online Orders</p>
                </div>
              </div>
            </motion.div>

            {/* Right Visual Anchor: Hero Khuwa Cake Photo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative rounded-[28px] overflow-hidden border border-white/70 shadow-[0_18px_50px_rgba(48,34,29,0.12)] min-h-[340px] lg:min-h-full"
            >
              <SafeImage
                src="/src/assets/images/hero_signature_khuwa_cake_1795579905363.jpg"
                alt="Khuwa Bakery signature caramelized khuwa cake topped with pistachios and almonds"
                loading="eager"
                fallbackLabel="Signature Khuwa Cake"
                className="w-full h-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#30221D]/75 via-[#30221D]/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-[#FFFDF8]">
                <div>
                  <p className="text-xs text-[#DCC6A4] font-medium">Signature Creation</p>
                  <p className="font-display text-xl font-semibold">Signature Khuwa Cake</p>
                </div>
                <Link
                  to="/menu/signature-khuwa-cake"
                  className="px-4 py-2 rounded-xl bg-[#FFFDF8]/90 text-[#30221D] text-xs font-semibold hover:bg-[#FFFDF8] transition-colors whitespace-nowrap shrink-0"
                >
                  View Cake
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 3: SIGNATURE PRODUCTS */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold text-[#70452F] tracking-wide">
              Curated Collection
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#30221D] text-balance">
              The Signature Taste of Khuwa.
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#70452F] hover:text-[#30221D] transition-colors whitespace-nowrap"
          >
            View Full Menu
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((idx) => (
              <div key={idx} className="glass-card h-[410px] animate-pulse bg-[#FFFDF8]/50" />
            ))}
          </div>
        ) : displayProducts.length === 0 ? (
          <div className="glass-card p-10 text-center text-[#30221D]/70">
            Products are being curated in the Owner Admin Portal.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* SECTION 4: WHY CHOOSE KHUWA BAKERY? */}
      <section className="py-16 sm:py-20 bg-[#FFFDF8]/55 border-y border-[#70452F]/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#70452F] tracking-wide">
              Craft &amp; Character
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#30221D]">
              Why Choose Khuwa Bakery?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Sparkles,
                title: 'Signature Khuwa Experience',
                desc: 'Centered around slow-simmered traditional Nepali khuwa paired with refined modern baking.',
              },
              {
                icon: Award,
                title: 'Product Quality',
                desc: 'Milk-based creams, balanced caramelized notes, and freshly baked sponge layers prepared for every order.',
              },
              {
                icon: Cake,
                title: 'Customization Options',
                desc: 'Personalized inscriptions, celebration sizes, and dietary requests confirmed directly with our bakers.',
              },
              {
                icon: HeartHandshake,
                title: 'Customer Experience',
                desc: 'Direct, attentive order guidance from Kathmandu inquiry to your celebration table.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="glass-card p-6 sm:p-7 flex flex-col">
                  <div className="w-11 h-11 rounded-2xl bg-[#70452F]/10 text-[#70452F] flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#30221D]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#30221D]/75 leading-relaxed">{item.desc}</p>
                </div>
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
              Tailored Celebrations
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#30221D] text-balance">
              Crafted Around Your Celebration.
            </h2>
            <p className="text-sm sm:text-base text-[#30221D]/75 leading-relaxed">
              From birthday centerpieces to intimate family milestones, let us know your preferred
              cake weight, inscription, and dietary needs. Options marked below reflect current
              bakery confirmations.
            </p>
            <div className="pt-2">
              <Link
                to="/order"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors whitespace-nowrap"
              >
                Request Custom Order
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
                        {settings?.openingHours || 'Sunday – Friday, 9:00 AM – 8:00 PM'}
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
                  to="/order"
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
    </div>
  );
}
