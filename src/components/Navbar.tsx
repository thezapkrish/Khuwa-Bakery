import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';

export function Navbar() {
  const { settings } = useStorefront();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const brandName = settings?.businessName || 'Khuwa Bakery';
  const logoSrc = settings?.logoUrl || '/assets/khuwa/logo-khuwa.png';

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/menu', label: 'Menu' },
    { to: '/about', label: 'Our Story' },
    { to: '/gallery', label: 'Gallery' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'glass-nav shadow-[0_6px_28px_rgba(48,34,29,0.06)]'
          : 'bg-[#F7F0E6]/75 backdrop-blur-md border-b border-[#70452F]/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand lockup with official emblem */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#30221D] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C] rounded"
        >
          <img
            src={logoSrc}
            alt="Khuwa Bakery logo"
            className="w-9 h-9 object-contain shrink-0"
          />
          <span>{brandName}</span>
        </Link>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#30221D]/80"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#70452F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C] rounded ${
                  isActive
                    ? 'text-[#70452F] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#B9824C]'
                    : ''
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Single primary CTA + Mobile Drawer trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/order"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C]"
          >
            Order Now
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-[#30221D] hover:bg-[#70452F]/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#70452F]/10 bg-[#FFFDF8]/95 backdrop-blur-xl px-5 py-5 space-y-2">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-3 rounded-xl text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#F7F0E6] text-[#70452F] font-semibold'
                      : 'text-[#30221D]/85 hover:bg-[#F7F0E6]/60'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="pt-2">
            <Link
              to="/order"
              className="w-full inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D] transition-colors"
            >
              Order Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
