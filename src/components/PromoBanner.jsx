import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FALLBACK_NEWS_IMAGE } from '../utils/formatters.js';

const MALANG_CARDS = [
  {
    src: './promo/museum-brawijaya.jpg',
    label: 'Museum Brawijaya',
    rotate: '-rotate-3 sm:-rotate-6',
    position: 'sm:translate-y-4 z-10',
  },
  {
    src: './promo/kayoetangan.jpg',
    label: 'Kayoetangan',
    rotate: 'rotate-1 sm:rotate-2',
    position: '-translate-y-1 sm:-translate-y-2 z-20',
  },
  {
    src: './promo/kebun-binatang.jpg',
    label: 'Kebun Binatang',
    rotate: 'rotate-3 sm:rotate-6',
    position: 'sm:translate-y-3 z-10',
  },
];

const CARD_TRANSFORMS = [
  { rotate: '-rotate-3 sm:-rotate-6', position: 'sm:translate-y-4 z-10' },
  { rotate: 'rotate-1 sm:rotate-2', position: '-translate-y-1 sm:-translate-y-2 z-20' },
  { rotate: 'rotate-3 sm:rotate-6', position: 'sm:translate-y-3 z-10' },
];

export default function PromoBanner({ articles = [] }) {
  // Default to index 1 (middle dot active: • ● •) — Malang Mbois City Tour matching Figma
  const [activeSlide, setActiveSlide] = useState(1);

  const slides = useMemo(() => {
    const withImages = articles.filter(
      (a) => a?.image && a.image !== FALLBACK_NEWS_IMAGE
    );

    const buildArticleCards = (slice) =>
      slice.slice(0, 3).map((article, idx) => ({
        id: article.id,
        to: `/berita/${article.id}`,
        article,
        src: article.image,
        fallback: article.fallbackImage,
        label: article.categoryLabel || article.sourceShortName,
        ...CARD_TRANSFORMS[idx],
      }));

    const slide1Cards =
      withImages.length >= 3 ? buildArticleCards(withImages.slice(0, 3)) : MALANG_CARDS;
    const slide3Cards =
      withImages.length >= 6
        ? buildArticleCards(withImages.slice(3, 6))
        : withImages.length >= 3
          ? buildArticleCards(withImages.slice(0, 3))
          : MALANG_CARDS;

    return [
      {
        id: 'sorotan-utama',
        label: 'Sorotan Utama Hari Ini',
        gradient: 'from-[#006BD6] via-[#005EC0] to-[#004FA6]',
        title: 'Sorotan Berita Nasional & Dunia Terkini',
        subtitle:
          'Ikuti liputan terpilih dari berbagai redaksi terpercaya dalam satu tampilan yang ringkas.',
        cards: slide1Cards,
      },
      {
        id: 'malang-mbois',
        label: 'Malang Mbois City Tour',
        gradient: 'from-[#008C6E] via-[#008366] to-[#007359]',
        title: 'Petualangan Edukatif bersama Malang Mbois City Tour!',
        subtitle: 'Petualangan Edukatif bersama Malang Mbois City Tour!',
        cards: MALANG_CARDS,
      },
      {
        id: 'pilihan-redaksi',
        label: 'Pilihan Kanal Populer',
        gradient: 'from-[#1F3C62] via-[#1B3456] to-[#152945]',
        title: 'Jelajahi Ragam Topik Ekonomi, Tekno & Gaya Hidup',
        subtitle:
          'Temukan bacaan pilihan terbaru lintas kanal untuk menemani aktivitas Anda setiap hari.',
        cards: slide3Cards,
      },
    ];
  }, [articles]);

  const slide = slides[activeSlide] || slides[1];

  return (
    <section aria-label="Banner Promosi" className="py-8 sm:py-10 md:py-12">
      <div
        className={`relative overflow-hidden rounded-[20px] sm:rounded-[24px] bg-gradient-to-r ${slide.gradient} px-5 py-7 sm:px-10 sm:py-11 lg:px-14 lg:py-12 text-white shadow-sm`}
      >
        {/* Subtle decorative background accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/10 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/3 w-72 h-72 rounded-full bg-black/10 blur-2xl"
        />
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-5 w-24 h-24 sm:w-28 sm:h-28 text-white/15"
          viewBox="0 0 100 100"
          fill="currentColor"
        >
          {Array.from({ length: 25 }).map((_, i) => (
            <circle key={i} cx={(i % 5) * 22 + 8} cy={Math.floor(i / 5) * 22 + 8} r="2.5" />
          ))}
        </svg>

        <div
          key={slide.id}
          className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center animate-fade-up"
        >
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-3 sm:space-y-4">
            <h2 className="text-[22px] sm:text-[32px] lg:text-[38px] font-extrabold leading-[1.18] tracking-[-0.02em] text-white">
              {slide.title}
            </h2>

            <p className="text-[13.5px] sm:text-[15.5px] text-white/95 leading-relaxed max-w-lg">
              {slide.subtitle}
            </p>
          </div>

          {/* Right Visual: Unified 3 Tilted Photo Cards across all 3 slides */}
          <div className="lg:col-span-6">
            <div className="flex items-center justify-center lg:justify-end gap-2 sm:gap-4 pt-2 pb-1">
              {slide.cards.map((card, idx) => {
                const inner = (
                  <>
                    <div className="aspect-[4/3] w-full rounded-md sm:rounded-lg overflow-hidden bg-slate-200">
                      <img
                        src={card.src}
                        alt={card.article?.title || card.label}
                        width="360"
                        height="270"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (card.fallback && img.src !== card.fallback && !img.dataset.retried) {
                            img.dataset.retried = '1';
                            img.src = card.fallback;
                          } else {
                            img.src = FALLBACK_NEWS_IMAGE;
                          }
                        }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="mt-1 sm:mt-1.5 mb-0.5 text-center text-[9.5px] sm:text-[11px] font-bold text-[#1F2937] truncate px-0.5">
                      {card.label}
                    </p>
                  </>
                );

                const cardClasses = `block w-[31%] max-w-[168px] bg-white rounded-lg sm:rounded-xl p-1 sm:p-1.5 shadow-xl shadow-black/15 transform transition-transform duration-300 hover:scale-105 hover:rotate-0 hover:z-30 ${card.rotate} ${card.position}`;

                return card.to ? (
                  <Link
                    key={`${slide.id}-${card.id || idx}`}
                    to={card.to}
                    state={{ article: card.article }}
                    aria-label={card.article?.title || card.label}
                    className={cardClasses}
                  >
                    {inner}
                  </Link>
                ) : (
                  <div key={`${slide.id}-${card.label}-${idx}`} className={cardClasses}>
                    {inner}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Centered Pagination Dots matching Figma (middle dot active by default: • ● •) */}
      <div
        className="mt-5 flex items-center justify-center gap-2"
        role="group"
        aria-label="Navigasi slide promosi"
      >
        {slides.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={idx === activeSlide}
            aria-label={`Tampilkan banner ${idx + 1}: ${item.label}`}
            onClick={() => setActiveSlide(idx)}
            className="p-1.5 flex items-center justify-center cursor-pointer"
          >
            <span
              className={`block h-2 rounded-full transition-all duration-300 ${
                idx === activeSlide
                  ? 'w-5 bg-[#0073E6]'
                  : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
              }`}
            />
          </button>
        ))}
      </div>
    </section>
  );
}
