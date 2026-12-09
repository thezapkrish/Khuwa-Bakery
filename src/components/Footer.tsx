import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MapPin, Phone, Star } from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';

export function Footer() {
  const { settings } = useStorefront();

  const businessName = settings?.businessName || 'Khuwa Bakery';
  const tagline = settings?.tagline || 'A Taste of Tradition, Made for Every Celebration.';
  const logoSrc = settings?.logoUrl || '/assets/khuwa/logo-khuwa.png';
  const address = settings?.address || 'Kathmandu, Nepal';
  const phone = settings?.phone || '9767671700';
  const email = settings?.email || 'thezapkrish@gmail.com';
  const mapsUrl =
    settings?.googleMapsUrl ||
    'https://www.google.com/maps/place/Khuwa+Bakery/@27.7172381,85.2930595,13z/data=!4m10!1m2!2m1!1skhuwa+bakery!3m6!1s0x39eb1900222b792b:0xa313adbbfc408141!8m2!3d27.687795!4d85.3416098';

  return (
    <footer className="border-t border-[#70452F]/15 bg-[#FFFDF8]/75 backdrop-blur-md text-[#30221D]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-3 font-display text-2xl font-semibold text-[#30221D]">
              <img
                src={logoSrc}
                alt="Khuwa Bakery logo"
                className="w-11 h-11 object-contain shrink-0"
              />
              <span>{businessName}</span>
            </Link>
            <p className="font-editorial italic text-lg text-[#70452F]">{tagline}</p>
            <p className="text-sm text-[#30221D]/75 leading-relaxed max-w-xs">
              Distinctive Khuwa Cakes made without added sugar, crafted for modern celebrations and everyday moments in Kathmandu.
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-[#70452F] font-medium tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[#B9824C] text-[#B9824C]" />
              <span>
                {settings?.googleRating || '4.2'} / 5 · {settings?.googleReviewCount ?? 30} Google
                Reviews
              </span>
            </div>
          </div>

          {/* Quick Navigation */}
          <div>
            <h2 className="text-sm font-semibold text-[#30221D] mb-4">Explore</h2>
            <ul className="space-y-2.5 text-sm text-[#30221D]/80">
              <li>
                <Link to="/menu" className="hover:text-[#70452F] transition-colors">
                  Full Menu
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#70452F] transition-colors">
                  Order Online
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#70452F] transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#70452F] transition-colors">
                  Photo Gallery
                </Link>
              </li>
              <li>
                <Link to="/location" className="hover:text-[#70452F] transition-colors">
                  Location &amp; Directions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Hours */}
          <div>
            <h2 className="text-sm font-semibold text-[#30221D] mb-4">Visit &amp; Contact</h2>
            <ul className="space-y-3 text-sm text-[#30221D]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#70452F] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#70452F] shrink-0 mt-0.5" />
                <a href={`tel:${phone}`} className="hover:text-[#70452F] tabular-nums">
                  {phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#70452F] shrink-0 mt-0.5" />
                <a href={`mailto:${email}`} className="hover:text-[#70452F] break-all">
                  {email}
                </a>
              </li>
              <li className="text-xs text-[#30221D]/65">
                Hours: {settings?.openingHours || 'Sunday - Friday, 9:00 AM - 8:00 PM'}
              </li>
            </ul>
          </div>

          {/* Links & Legal */}
          <div>
            <h2 className="text-sm font-semibold text-[#30221D] mb-4">Connect &amp; Portal</h2>
            <ul className="space-y-2.5 text-sm text-[#30221D]/80">
              <li>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#70452F] transition-colors"
                >
                  Google Maps Listing
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              {settings?.instagramUrl && (
                <li>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#70452F] transition-colors"
                  >
                    Instagram
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              )}
              {settings?.facebookUrl && (
                <li>
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#70452F] transition-colors"
                  >
                    Facebook
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              )}
              <li>
                <Link to="/contact" className="hover:text-[#70452F] transition-colors">
                  Contact &amp; Inquiries
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-[#70452F] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-[#70452F] font-medium hover:underline">
                  Owner Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#70452F]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#30221D]/65">
          <p>© {new Date().getFullYear()} {businessName}. Kathmandu, Nepal.</p>
          <p>
            Crafted with love by{' '}
            <a
              href="https://uparrow-media.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#70452F] hover:underline"
            >
              Up Arrow Media
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
