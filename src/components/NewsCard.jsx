import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { FALLBACK_NEWS_IMAGE, formatShortDate } from '../utils/formatters.js';

export default function NewsCard({
  article,
  bookmarked = false,
  onToggleBookmark,
  deferImage = false,
}) {
  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100">
        <Link
          to={`/berita/${article.id}`}
          state={{ article }}
          className="block w-full h-full"
        >
          {deferImage ? (
            <div className="w-full h-full bg-slate-100" aria-hidden="true" />
          ) : (
            <img
              src={article.image}
              alt={article.title}
              width="380"
              height="238"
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
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
        </Link>

        {/* Subtle source badge */}
        <span className="pointer-events-none absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/70 text-[10.5px] font-medium text-white tracking-wide">
          {article.sourceShortName}
        </span>

        {/* Bookmark toggle */}
        {onToggleBookmark && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleBookmark(article);
            }}
            aria-label={bookmarked ? `Hapus ${article.title} dari tersimpan` : `Simpan ${article.title}`}
            title={bookmarked ? 'Hapus dari tersimpan' : 'Simpan berita'}
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              bookmarked
                ? 'bg-[#0073E6] text-white shadow-md opacity-100'
                : 'bg-white/95 text-[#1F2937] hover:bg-[#0073E6] hover:text-white opacity-0 group-hover:opacity-100 focus:opacity-100 shadow-sm'
            }`}
          >
            <Bookmark className="w-4 h-4" fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <Link
        to={`/berita/${article.id}`}
        state={{ article }}
        className="mt-3 flex-1 flex flex-col justify-between"
      >
        <h3 className="text-[14.5px] font-bold text-[#1F2937] leading-[1.45] line-clamp-3 group-hover:text-[#0073E6] transition-colors">
          {article.title}
        </h3>

        <div className="mt-2.5 flex items-center gap-2 text-xs">
          <span className="font-semibold text-[#0073E6]">{article.categoryLabel}</span>
          <span aria-hidden="true" className="text-gray-300">
            •
          </span>
          <time dateTime={article.isoDate} className="text-[#596574]">
            {formatShortDate(article.isoDate)}
          </time>
        </div>
      </Link>
    </article>
  );
}
