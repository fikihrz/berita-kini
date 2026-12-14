import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { FALLBACK_NEWS_IMAGE, formatFullDate } from '../utils/formatters.js';

export default function HeadlineCarousel({
  articles = [],
  loading = false,
  categoryLabel = null,
  onHeroSettled,
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (activeIndex >= articles.length) {
      setActiveIndex(0);
    }
  }, [articles.length, activeIndex]);

  if (loading) {
    return (
      <section className="pt-5 pb-5 sm:pt-8 sm:pb-6 md:pt-11 md:pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 lg:gap-12 items-center animate-pulse">
          <div className="lg:col-span-5 order-2 lg:order-1 space-y-4">
            <div className="h-5 w-36 bg-gray-200 rounded" />
            <div className="h-9 w-full bg-gray-200 rounded-lg" />
            <div className="h-9 w-5/6 bg-gray-200 rounded-lg" />
            <div className="space-y-2 pt-2">
              <div className="h-4 w-full bg-gray-100 rounded" />
              <div className="h-4 w-11/12 bg-gray-100 rounded" />
              <div className="h-4 w-3/4 bg-gray-100 rounded" />
            </div>
            <div className="h-4 w-44 bg-gray-200 rounded pt-2" />
            <div className="h-5 w-40 bg-blue-100 rounded pt-1" />
          </div>
          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="aspect-[16/10] w-full bg-gray-200 rounded-[20px]" />
          </div>
        </div>
        <div className="mt-8 h-7" aria-hidden="true" />
      </section>
    );
  }

  if (!articles.length) return null;

  const safeIndex = activeIndex % articles.length;
  const current = articles[safeIndex];
  const heroSrc = current.heroImage || current.image;
  const heroMobileSrc = current.heroImageMobile || heroSrc;
  const chosenHeroSrc =
    typeof window !== 'undefined' && window.innerWidth <= 640 ? heroMobileSrc : heroSrc;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + articles.length) % articles.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % articles.length);
  };

  return (
    <section
      className="pt-5 pb-5 sm:pt-8 sm:pb-6 md:pt-11 md:pb-8"
      aria-label="Berita Headline"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-7 lg:gap-12 items-center">
        {/* Left Content Column */}
        <div className="lg:col-span-5 order-2 lg:order-1">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm">
            <span className="font-semibold text-[#4B5563]">
              {categoryLabel ? `Headline • ${categoryLabel}` : 'Headline'}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EBF5FF] text-[#005EC0]">
              {current.sourceName}
            </span>
          </div>

          <h1 className="mt-2.5 sm:mt-3 text-[23px] sm:text-[32px] lg:text-[36px] font-bold leading-[1.24] tracking-[-0.02em] text-[#1F2937] line-clamp-3">
            <Link
              to={`/berita/${current.id}`}
              state={{ article: current }}
              className="hover:text-[#0073E6] transition-colors"
            >
              {current.title}
            </Link>
          </h1>

          <p className="mt-4 text-[14.5px] sm:text-[15px] leading-[1.68] text-[#4B5563] line-clamp-3">
            {current.snippet}
          </p>

          <div className="mt-4 flex items-center gap-2 text-xs text-[#596574]">
            <Calendar className="w-3.5 h-3.5 text-[#596574] shrink-0" aria-hidden="true" />
            <time dateTime={current.isoDate}>{formatFullDate(current.isoDate)}</time>
            <span aria-hidden="true" className="text-gray-300">
              •
            </span>
            <span className="text-[#0073E6] font-semibold">{current.categoryLabel}</span>
          </div>

          <div className="mt-5">
            <Link
              to={`/berita/${current.id}`}
              state={{ article: current }}
              aria-label={`Baca selengkapnya: ${current.title}`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#0073E6] hover:text-[#005EC0] transition-colors group"
            >
              <span>Baca Selengkapnya</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Right Featured Photo (LCP element: high fetch priority + explicit dimensions) */}
        <div className="lg:col-span-7 order-1 lg:order-2">
          <Link
            to={`/berita/${current.id}`}
            state={{ article: current }}
            className="block relative aspect-[16/10] w-full rounded-[20px] overflow-hidden bg-slate-100 shadow-sm group"
          >
            <img
              src={chosenHeroSrc}
              alt={current.title}
              width="580"
              height="362"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              onLoad={() => onHeroSettled?.()}
              onError={(e) => {
                const img = e.currentTarget;
                if (
                  current.fallbackImage &&
                  img.src !== current.fallbackImage &&
                  !img.dataset.retried
                ) {
                  img.dataset.retried = '1';
                  img.src = current.fallbackImage;
                } else {
                  img.src = FALLBACK_NEWS_IMAGE;
                  onHeroSettled?.();
                }
              }}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          </Link>
        </div>
      </div>

      {/* Centered Carousel Pager: < 1 dari 5 > */}
      {articles.length > 1 && (
        <div className="mt-8 flex items-center justify-center gap-5 text-sm text-[#4B5563] select-none">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Headline sebelumnya"
            className="p-2 rounded-full hover:bg-gray-100 text-[#4B5563] hover:text-[#0073E6] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 text-[13px]">
            <span className="font-bold text-[#1F2937]">{safeIndex + 1}</span>
            <span className="text-[#596574]">dari</span>
            <span className="font-medium text-[#4B5563]">{articles.length}</span>
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Headline berikutnya"
            className="p-2 rounded-full hover:bg-gray-100 text-[#4B5563] hover:text-[#0073E6] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
}
