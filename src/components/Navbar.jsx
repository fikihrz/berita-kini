import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, Menu, X } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';
import { NAV_ITEMS } from '../constants/newsConfig.js';

export default function Navbar({ bookmarkCount = 0, onOpenBookmarks }) {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDetailPage = location.pathname.startsWith('/berita/');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 72);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Figma Screen 1 (white top) -> Screen 2 (solid #0090FF blue when scrolled on Home/Category)
  // Screen 3 (Detail page stays clean white with subtle shadow on scroll)
  const useBlueTheme = scrolled && !isDetailPage;

  const isItemActive = (item) => {
    if (item.slug === 'beranda') {
      return location.pathname === '/' || location.pathname === '';
    }
    return location.pathname === item.path;
  };

  return (
    <header
      className={`sticky top-0 z-40 ${
        useBlueTheme
          ? 'bg-[#0073E6] text-white shadow-md shadow-[#0073E6]/20 border-b border-white/15'
          : scrolled
            ? 'bg-white text-[#1F2937] shadow-sm border-b border-gray-200/80'
            : 'bg-white text-[#1F2937] border-b border-gray-100'
      }`}
    >
      <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 h-[66px] sm:h-[74px] flex items-center justify-between gap-4">
        <Link
          to="/"
          className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0073E6] rounded-lg"
        >
          <BrandLogo variant={useBlueTheme ? 'white' : 'default'} />
        </Link>

        {/* Right-aligned Nav + Bookmark (matches Figma flush-right navigation balance) */}
        <div className="flex items-center gap-1.5 lg:gap-3 min-w-0">
          <nav
            aria-label="Kategori Berita"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item);
              return (
                <Link
                  key={item.slug}
                  to={item.path}
                  className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-[13.5px] font-medium whitespace-nowrap transition-colors ${
                    useBlueTheme
                      ? active
                        ? 'bg-white/20 text-white font-semibold'
                        : 'text-white/95 hover:text-white hover:bg-white/10'
                      : active
                        ? 'text-[#0068D6] font-semibold bg-[#EBF5FF]'
                        : 'text-[#4B5563] hover:text-[#0068D6] hover:bg-gray-50'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Subtle divider on desktop */}
          <span
            aria-hidden="true"
            className={`hidden lg:block h-5 w-px ${
              useBlueTheme ? 'bg-white/25' : 'bg-gray-200'
            }`}
          />

          <button
            type="button"
            onClick={onOpenBookmarks}
            title="Berita Tersimpan"
            aria-label={`Berita Tersimpan (${bookmarkCount})`}
            className={`relative inline-flex items-center gap-1.5 px-2 py-2 lg:pr-0 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              useBlueTheme
                ? 'text-white hover:text-white/85'
                : 'text-[#4B5563] hover:text-[#0068D6]'
            }`}
          >
            <Bookmark className="w-[18px] h-[18px]" />
            <span className="hidden xl:inline">Tersimpan</span>
            {bookmarkCount > 0 && (
              <span
                className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold ${
                  useBlueTheme ? 'bg-white text-[#0068D6]' : 'bg-[#0073E6] text-white'
                }`}
              >
                {bookmarkCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileOpen}
            className={`lg:hidden p-2 -mr-2 rounded-lg transition-colors cursor-pointer shrink-0 ${
              useBlueTheme
                ? 'text-white hover:bg-white/15'
                : 'text-[#1F2937] hover:bg-gray-100'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className={`lg:hidden border-t animate-fade-up ${
            useBlueTheme
              ? 'bg-[#0082E6] border-white/15 text-white'
              : 'bg-white border-gray-100 text-[#1F2937] shadow-lg'
          }`}
        >
          <nav className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 py-3 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item);
              return (
                <Link
                  key={item.slug}
                  to={item.path}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    useBlueTheme
                      ? active
                        ? 'bg-white/20 text-white font-semibold'
                        : 'text-white/90 hover:bg-white/10'
                      : active
                        ? 'bg-[#EBF5FF] text-[#0090FF] font-semibold'
                        : 'text-[#4B5563] hover:bg-gray-50 hover:text-[#0090FF]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
