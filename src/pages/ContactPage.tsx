import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';
import { PageMeta } from '../components/PageMeta';

export function ContactPage() {
  const { settings } = useStorefront();

  const phone = settings?.phone || '9767671700';
  const email = settings?.email || 'thezapkrish@gmail.com';
  const mapsUrl =
    settings?.googleMapsUrl ||
    'https://www.google.com/maps/place/Khuwa+Bakery/@27.7172381,85.2930595,13z/data=!4m10!1m2!2m1!1skhuwa+bakery!3m6!1s0x39eb1900222b792b:0xa313adbbfc408141!8m2!3d27.687795!4d85.3416098';

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <PageMeta
        title="Contact – Khuwa Bakery Kathmandu"
        description="Get in touch with Khuwa Bakery in Kathmandu for cake inquiries, custom orders, and directions."
      />

      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold text-[#70452F] tracking-wide">Get in Touch</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#30221D]">
          Contact Khuwa Bakery
        </h1>
        <p className="mt-3 text-base text-[#30221D]/75">
          Reach out for custom celebration cakes, gift boxes, or product availability in Kathmandu.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-7 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#30221D]">
            Bakery Information
          </h2>

          <div className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#70452F] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#30221D]/60">Location</p>
                <p className="font-medium text-[#30221D]">
                  {settings?.address || 'Kathmandu, Nepal'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#70452F] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#30221D]/60">Phone Number</p>
                <p className="font-medium text-[#30221D] tabular-nums">
                  <a href={`tel:${phone}`} className="hover:underline">
                    {phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#70452F] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#30221D]/60">Email</p>
                <p className="font-medium text-[#30221D] break-all">
                  <a href={`mailto:${email}`} className="hover:underline">
                    {email}
                  </a>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#70452F] mt-1 shrink-0" />
              <div>
                <p className="text-xs text-[#30221D]/60">Operating Hours</p>
                <p className="font-medium text-[#30221D]">
                  {settings?.openingHours || 'Sunday – Friday, 9:00 AM – 8:00 PM'}
                </p>
              </div>
            </div>
          </div>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#70452F] hover:underline pt-2"
          >
            Open Google Maps Listing
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <div className="glass-card p-7 flex flex-col justify-between space-y-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#30221D]">
              Order &amp; Custom Inquiries
            </h2>
            <p className="mt-3 text-sm text-[#30221D]/75 leading-relaxed">
              Use our guided order builder to select your cake weight, date, and celebration notes
              directly online, or reach our bakery team by phone or email.
            </p>
          </div>

          <div className="space-y-3">
            <Link
              to="/order"
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors"
            >
              Place an Online Order
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={`tel:${phone}`}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-[#70452F]/25 text-[#30221D] text-sm font-semibold hover:bg-[#F7F0E6] transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4" />
              Call {phone}
            </a>
            <a
              href={`mailto:${email}`}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border border-[#70452F]/25 text-[#30221D] text-sm font-semibold hover:bg-[#F7F0E6] transition-colors"
            >
              <Mail className="w-4 h-4" />
              Email {email}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
