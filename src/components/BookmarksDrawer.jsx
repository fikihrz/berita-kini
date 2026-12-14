import { Link } from 'react-router-dom';
import { Bookmark, Trash2, X } from 'lucide-react';
import { FALLBACK_NEWS_IMAGE, formatShortDate } from '../utils/formatters.js';

export default function BookmarksDrawer({
  open,
  onClose,
  bookmarks = [],
  onRemove,
  onClearAll,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex justify-end"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Berita Tersimpan"
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Bookmark className="w-5 h-5 text-[#0090FF]" />
            <h2 className="text-lg font-bold text-[#1F2937]">
              Berita Tersimpan ({bookmarks.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel tersimpan"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {bookmarks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EBF5FF] text-[#0090FF] flex items-center justify-center mb-4">
                <Bookmark className="w-6 h-6" />
              </div>
              <p className="font-bold text-[#1F2937]">Belum ada berita tersimpan</p>
              <p className="mt-1.5 text-sm text-[#6B7280] max-w-xs">
                Klik ikon bookmark pada kartu berita mana saja untuk menyimpannya di sini agar mudah dibaca kembali.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookmarks.map((article) => (
                <div
                  key={article.id}
                  className="group flex items-start gap-3.5 p-3 rounded-xl border border-gray-100 hover:border-[#0090FF]/30 hover:bg-[#F8FBFF] transition-colors"
                >
                  <Link
                    to={`/berita/${article.id}`}
                    state={{ article }}
                    onClick={onClose}
                    className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 shrink-0"
                  >
                    <img
                      src={article.image}
                      alt={article.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_NEWS_IMAGE;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/berita/${article.id}`}
                      state={{ article }}
                      onClick={onClose}
                      className="text-sm font-bold text-[#1F2937] hover:text-[#0090FF] line-clamp-2 leading-snug"
                    >
                      {article.title}
                    </Link>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#6B7280]">
                      <span className="font-semibold text-[#0090FF]">{article.categoryLabel}</span>
                      <span>•</span>
                      <span>{formatShortDate(article.isoDate)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(article)}
                    aria-label="Hapus dari tersimpan"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {bookmarks.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
            >
              Hapus Semua Tersimpan
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
