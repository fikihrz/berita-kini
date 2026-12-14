import { Link } from 'react-router-dom';
import SectionHeading from './SectionHeading.jsx';
import { FALLBACK_NEWS_IMAGE, formatShortDate } from '../utils/formatters.js';

export default function PopularNewsSection({
  articles = [],
  loading = false,
  layout = 'horizontal',
  deferImages = false,
}) {
  const isSidebar = layout === 'sidebar';

  return (
    <section aria-label="Berita Terpopuler" className={isSidebar ? '' : 'py-6 sm:py-8 md:py-10'}>
      <SectionHeading title="Berita Terpopuler" className="mb-5 sm:mb-6" />

      {loading ? (
        <div
          className={
            isSidebar
              ? 'space-y-5 animate-pulse'
              : 'grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse'
          }
        >
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex gap-4">
              <div className="w-[104px] h-[88px] sm:w-[112px] sm:h-[94px] rounded-xl bg-gray-200 shrink-0" />
              <div className="flex-1 space-y-2.5 py-1">
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-4/5" />
                <div className="h-3 bg-gray-100 rounded w-1/2 mt-3" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className={
            isSidebar
              ? 'divide-y divide-gray-200/80'
              : 'grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200/80'
          }
        >
          {articles.slice(0, 3).map((article, index) => (
            <article
              key={article.id}
              className={
                isSidebar
                  ? 'py-4 sm:py-5 first:pt-1 last:pb-0'
                  : 'py-4 first:pt-0 last:pb-0 md:py-0 md:px-6 md:first:pl-0 md:last:pr-0'
              }
            >
              <Link
                to={`/berita/${article.id}`}
                state={{ article }}
                className="group flex items-start gap-3.5 sm:gap-4"
              >
                {/* Padded badge wrapper so circular rank badge stays flush inside left margin */}
                <div className="relative pt-2 pl-2 shrink-0">
                  <div className="w-[98px] h-[84px] sm:w-[112px] sm:h-[96px] rounded-xl overflow-hidden bg-slate-100">
                    {deferImages ? (
                      <div className="w-full h-full bg-slate-100" aria-hidden="true" />
                    ) : (
                      <img
                        src={article.thumbImage || article.image}
                        alt={article.title}
                        width="112"
                        height="96"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (
                            article.fallbackImage &&
                            img.src !== article.fallbackImage &&
                            !img.dataset.retried
                          ) {
                            img.dataset.retried = '1';
                            img.src = article.fallbackImage;
                          } else {
                            img.src = FALLBACK_NEWS_IMAGE;
                          }
                        }}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    )}
                  </div>
                  <span
                    className="absolute top-0 left-0 w-7 h-7 rounded-full bg-[#1F2B3E] text-white text-xs font-bold flex items-center justify-center shadow-md ring-2 ring-white"
                    aria-label={`Peringkat ${index + 1}`}
                  >
                    {index + 1}
                  </span>
                </div>

                {/* Title + Meta */}
                <div className="min-w-0 flex-1 flex flex-col justify-between min-h-[92px] sm:min-h-[104px] pt-2">
                  <h3 className="text-[14px] sm:text-[14.5px] font-bold text-[#1F2937] leading-[1.42] line-clamp-3 group-hover:text-[#0073E6] transition-colors">
                    {article.title}
                  </h3>
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <span className="font-semibold text-[#0073E6]">{article.categoryLabel}</span>
                    <span aria-hidden="true" className="text-gray-300">•</span>
                    <time dateTime={article.isoDate} className="text-[#596574]">
                      {formatShortDate(article.isoDate)}
                    </time>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
