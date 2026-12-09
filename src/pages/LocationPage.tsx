import { Clock, ExternalLink, Mail, MapPin, Navigation, Phone, Star } from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';
import { KhuwaLocationMap } from '../components/KhuwaLocationMap';
import { PageMeta } from '../components/PageMeta';

export function LocationPage() {
  const { settings } = useStorefront();

  const phone = settings?.phone || '9767671700';
  const email = settings?.email || 'thezapkrish@gmail.com';
  const lat = Number(settings?.latitude || 27.687795);
  const lng = Number(settings?.longitude || 85.3416098);
  const mapsUrl =
    settings?.googleMapsUrl ||
    'https://www.google.com/maps/place/Khuwa+Bakery/@27.7172381,85.2930595,13z/data=!4m10!1m2!2m1!1skhuwa+bakery!3m6!1s0x39eb1900222b792b:0xa313adbbfc408141!8m2!3d27.687795!4d85.3416098';

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <PageMeta
        title="Location & Directions - Khuwa Bakery Kathmandu"
        description="Find Khuwa Bakery in Kathmandu, Nepal on Google Maps with verified coordinates and directions."
      />

      <div className="max-w-2xl mb-10">
        <p className="text-xs font-semibold text-[#70452F] tracking-wide">
          Kathmandu, Nepal
        </p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-semibold text-[#30221D]">
          Visit Khuwa Bakery
        </h1>
        <p className="mt-3 text-base text-[#30221D]/75">
          Use the interactive map below or open Google Maps directly for turn-by-turn directions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-4 glass-card p-7 space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#70452F] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#30221D]/60">Address</p>
                <p className="font-medium text-[#30221D] mt-0.5">
                  {settings?.address || 'Kathmandu, Nepal'}
                </p>
                <p className="text-xs text-[#30221D]/60 tabular-nums mt-1">
                  {lat.toFixed(6)}, {lng.toFixed(6)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#70452F] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#30221D]/60">Phone</p>
                <p className="font-medium text-[#30221D] mt-0.5 tabular-nums">
                  <a href={`tel:${phone}`} className="hover:underline">
                    {phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#70452F] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#30221D]/60">Email</p>
                <p className="font-medium text-[#30221D] mt-0.5 break-all">
                  <a href={`mailto:${email}`} className="hover:underline">
                    {email}
                  </a>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#70452F] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#30221D]/60">Operating Hours</p>
                <p className="font-medium text-[#30221D] mt-0.5">
                  {settings?.openingHours || 'Sunday - Friday, 9:00 AM - 8:00 PM'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Star className="w-5 h-5 text-[#B9824C] fill-[#B9824C] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs text-[#30221D]/60">Google Maps Rating</p>
                <p className="font-medium text-[#30221D] tabular-nums mt-0.5">
                  {settings?.googleRating || '4.2'} / 5 ({settings?.googleReviewCount ?? 30} reviews)
                </p>
              </div>
            </div>
          </div>

          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full px-5 py-3.5 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors"
          >
            <Navigation className="w-4 h-4" />
            Directions in Google Maps
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <div className="lg:col-span-8">
          <KhuwaLocationMap
            latitude={lat}
            longitude={lng}
            businessName={settings?.businessName || 'Khuwa Bakery'}
            address={settings?.address || 'Kathmandu, Nepal'}
            googleMapsUrl={mapsUrl}
            heightClass="h-[440px] lg:h-[500px]"
          />
        </div>
      </div>
    </div>
  );
}
