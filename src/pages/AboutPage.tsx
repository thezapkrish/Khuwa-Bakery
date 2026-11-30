import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { PageMeta } from '../components/PageMeta';

export function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-16">
      <PageMeta
        title="Our Story – Khuwa Bakery Kathmandu"
        description="Traditional Taste. A Modern Experience. Learn how Khuwa Bakery brings slow-reduced Nepali khuwa to contemporary patisserie in Kathmandu."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-semibold text-[#70452F] tracking-wide">
            Our Story · Kathmandu, Nepal
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#30221D] leading-tight text-balance">
            Traditional Taste. A Modern Experience.
          </h1>
          <p className="font-editorial italic text-2xl text-[#70452F]">
            “Not Just Another Cake. Experience the Richness of Khuwa.”
          </p>
          <p className="text-base text-[#30221D]/80 leading-relaxed">
            Khuwa Bakery was created in Kathmandu with a clear purpose: to celebrate the timeless
            depth of slow-simmered Nepali khuwa inside modern, thoughtfully crafted cakes and
            milk-based desserts.
          </p>
          <p className="text-base text-[#30221D]/80 leading-relaxed">
            Every celebration cake, layered pastry, and festive gift box is crafted to feel warm,
            authentic, and memorable—pairing traditional milk richness with refined patisserie
            texture.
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
              src="/assets/aistudio/image_b07ba3ff.png"
              alt="Baker preparing fresh desserts beneath the Khuwa Bakery emblem"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-4">
            <div className="aspect-[4/3] rounded-[22px] overflow-hidden border border-white/70 shadow-lg">
              <SafeImage
                src="/assets/aistudio/image_215c8721.png"
                alt="Khuwa Bakery cake display showcase and counter"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-[4/3] rounded-[22px] overflow-hidden border border-white/70 shadow-lg">
              <SafeImage
                src="/assets/aistudio/image_342098bb.png"
                alt="Khuwa Bakery seating lounge and espresso bar"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
