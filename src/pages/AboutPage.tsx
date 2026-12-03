import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { PageMeta } from '../components/PageMeta';

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-16">
      <PageMeta
        title="Our Story – Khuwa Bakery Kathmandu"
        description="A Taste of Tradition, Made for Every Celebration. Learn how Khuwa Bakery crafts distinctive Khuwa Cakes made without added sugar in Kathmandu."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-semibold text-[#70452F] tracking-wide">
            Our Story · Prayag Marg, Kathmandu
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#30221D] leading-tight text-balance">
            A Taste of Tradition, Made for Every Celebration.
          </h1>
          <p className="font-editorial italic text-2xl text-[#70452F]">
            “Every celebration deserves something memorable.”
          </p>
          <p className="text-base text-[#30221D]/80 leading-relaxed">
            Khuwa Bakery brings people together through a distinctive Khuwa Cake made without added
            sugar, offering a different dessert experience for modern celebrations and everyday
            moments.
          </p>
          <p className="text-base text-[#30221D]/80 leading-relaxed">
            Whether it is a Sunday family dessert, visiting relatives, a small celebration, office
            treats, or thoughtful gifts, we bring the familiar richness of slow-reduced Nepali khuwa
            into a special experience worth sharing.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors"
            >
              Explore Our Menu
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/location"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#70452F]/25 text-[#30221D] text-sm font-semibold hover:bg-[#FFFDF8] transition-colors"
            >
              Visit the Bakery
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <div className="aspect-[3/4] rounded-[24px] overflow-hidden border border-white/70 shadow-lg">
            <SafeImage
              src="/assets/khuwa/bakery-emblem-wall.jpg"
              alt="Khuwa Bakery wooden emblem wall sign in Kathmandu"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-4">
            <div className="aspect-[4/3] rounded-[22px] overflow-hidden border border-white/70 shadow-lg">
              <SafeImage
                src="/assets/khuwa/bakery-showcase.jpg"
                alt="Freshly made Khuwa Cakes in the Khuwa Bakery showcase counter"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/3] rounded-[22px] overflow-hidden border border-white/70 shadow-lg">
              <SafeImage
                src="/assets/khuwa/bakery-storefront.jpg"
                alt="Khuwa Bakery storefront at Prayag Marg, Kathmandu"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
