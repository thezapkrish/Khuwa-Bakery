import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { useStorefront } from '../contexts/StorefrontContext';
import { getProductStartingPrice } from '../utils/format';
import { SafeImage } from './SafeImage';

export function Navbar() {
  const { settings, products } = useStorefront();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setProductsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProductsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const brandName = settings?.businessName || 'Khuwa Bakery';
  const logoSrc = settings?.logoUrl || '/assets/khuwa/logo-khuwa.png';

  const cakeList = products.filter(
    (p) => !/pastry|ball/i.test(p.slug) && !/pastry|ball/i.test(p.name)
  );
  const otherList = products.filter(
    (p) => /pastry|ball/i.test(p.slug) || /pastry|ball/i.test(p.name)
  );
  const menuHighlightProducts = [...cakeList, ...otherList];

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

        {/* Zone 2: 5 concise single-line navigation links with Products dropdown */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#30221D]/80"
        >
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#70452F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C] rounded ${
                isActive
                  ? 'text-[#70452F] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#B9824C]'
                  : ''
              }`
            }
          >
            Home
          </NavLink>

          {/* Products Dropdown Menu */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setProductsMenuOpen(true)}
            onMouseLeave={() => setProductsMenuOpen(false)}
          >
            <button
              type="button"
              aria-expanded={productsMenuOpen}
              aria-haspopup="true"
              onClick={() => setProductsMenuOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#70452F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C] rounded ${
                location.pathname.startsWith('/menu') ? 'text-[#70452F] font-semibold' : ''
              }`}
            >
              <span>Products</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  productsMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {productsMenuOpen && (
              <div className="absolute left-0 top-full pt-2 w-[380px] z-50">
                <div className="rounded-2xl bg-[#FFFDF8] border border-[#DCC6A4]/75 shadow-[0_20px_50px_rgba(48,34,29,0.16)] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#70452F]/10">
                    <span className="text-xs font-semibold text-[#70452F]">
                      All Cakes &amp; Bakery Items ({products.length})
                    </span>
                    <Link
                      to="/menu"
                      onClick={() => setProductsMenuOpen(false)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#70452F] hover:underline"
                    >
                      View Full Menu
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>

                  <div className="max-h-[340px] overflow-y-auto space-y-1.5 pr-1">
                    {menuHighlightProducts.map((product) => (
                      <Link
                        key={product.id}
                        to={`/menu/${product.slug}`}
                        onClick={() => setProductsMenuOpen(false)}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#F7F0E6] transition-colors group"
                      >
                        <div className="w-12 h-9 rounded-lg overflow-hidden bg-[#EFE3D0] shrink-0">
                          <SafeImage
                            src={product.imageUrl}
                            alt={product.name}
                            fallbackLabel={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#30221D] group-hover:text-[#70452F] truncate">
                            {product.name}
                          </p>
                          <p className="text-xs text-[#70452F]/85 tabular-nums truncate">
                            {getProductStartingPrice(product)}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-[#70452F]/10 flex items-center justify-between gap-2">
                    <Link
                      to="/menu"
                      onClick={() => setProductsMenuOpen(false)}
                      className="flex-1 text-center px-3 py-2 rounded-xl border border-[#70452F]/20 text-xs font-semibold text-[#30221D] hover:bg-[#F7F0E6]"
                    >
                      Browse Catalogue
                    </Link>
                    <Link
                      to="/contact"
                      onClick={() => setProductsMenuOpen(false)}
                      className="flex-1 text-center px-3 py-2 rounded-xl bg-[#70452F] text-[#FFFDF8] text-xs font-semibold hover:bg-[#30221D]"
                    >
                      Order Now
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <NavLink
            to="/about"
            className={({ isActive }) =>
              `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#70452F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C] rounded ${
                isActive
                  ? 'text-[#70452F] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#B9824C]'
                  : ''
              }`
            }
          >
            Our Story
          </NavLink>

          <NavLink
            to="/gallery"
            className={({ isActive }) =>
              `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#70452F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C] rounded ${
                isActive
                  ? 'text-[#70452F] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#B9824C]'
                  : ''
              }`
            }
          >
            Gallery
          </NavLink>

          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#70452F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C] rounded ${
                isActive
                  ? 'text-[#70452F] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-[1.5px] after:bg-[#B9824C]'
                  : ''
              }`
            }
          >
            Contact
          </NavLink>
        </nav>

        {/* Zone 3: Single primary CTA + Mobile Drawer trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            to="/contact"
            className="inline-flex items-center justify-center px-3.5 sm:px-5 py-2 rounded-xl bg-[#70452F] text-[#FFFDF8] text-xs sm:text-sm font-semibold hover:bg-[#30221D] active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9824C]"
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
        <div className="md:hidden border-t border-[#70452F]/10 bg-[#FFFDF8]/95 backdrop-blur-xl px-5 py-5 space-y-3 max-h-[82vh] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive ? 'bg-[#F7F0E6] text-[#70452F] font-semibold' : 'text-[#30221D]/85'
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/menu"
              className={({ isActive }) =>
                `px-3 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive ? 'bg-[#F7F0E6] text-[#70452F] font-semibold' : 'text-[#30221D]/85'
                }`
              }
            >
              All Products &amp; Cakes
            </NavLink>
            {menuHighlightProducts.length > 0 && (
              <div className="pl-4 pr-2 py-1 space-y-1 border-l border-[#70452F]/15 ml-3">
                {menuHighlightProducts.map((product) => (
                  <Link
                    key={product.id}
                    to={`/menu/${product.slug}`}
                    className="flex items-center justify-between gap-2 py-1.5 text-sm text-[#30221D]/80 hover:text-[#70452F]"
                  >
                    <span className="min-w-0 flex-1 truncate">{product.name}</span>
                    <span className="text-xs font-semibold text-[#70452F] shrink-0 tabular-nums">
                      {getProductStartingPrice(product)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `px-3 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive ? 'bg-[#F7F0E6] text-[#70452F] font-semibold' : 'text-[#30221D]/85'
                }`
              }
            >
              Our Story
            </NavLink>
            <NavLink
              to="/gallery"
              className={({ isActive }) =>
                `px-3 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive ? 'bg-[#F7F0E6] text-[#70452F] font-semibold' : 'text-[#30221D]/85'
                }`
              }
            >
              Gallery
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `px-3 py-3 rounded-xl text-base font-medium transition-colors ${
                  isActive ? 'bg-[#F7F0E6] text-[#70452F] font-semibold' : 'text-[#30221D]/85'
                }`
              }
            >
              Contact &amp; Order
            </NavLink>
          </nav>
          <div className="pt-2">
            <Link
              to="/contact"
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
