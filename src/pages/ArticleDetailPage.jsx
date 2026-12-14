import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronRight,
  Clock,
  ExternalLink,
  Home,
  Share2,
} from 'lucide-react';
import PopularNewsSection from '../components/PopularNewsSection.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import NewsCard from '../components/NewsCard.jsx';
import CommentsSection from '../components/CommentsSection.jsx';
import {
  fetchCategoryNews,
  resolveArticleById,
  selectPopularArticles,
} from '../services/newsApi.js';
import {
  FALLBACK_NEWS_IMAGE,
  formatFullDate,
  formatRelativeTime,
  formatShortDate,
} from '../utils/formatters.js';

export default function ArticleDetailPage({ isBookmarked, onToggleBookmark }) {
  const { id } = useParams();
  const location = useLocation();
  const stateArticle = location.state?.article || null;

  const [article, setArticle] = useState(stateArticle);
  const [loadingArticle, setLoadingArticle] = useState(!stateArticle);
  const [relatedPool, setRelatedPool] = useState([]);
  const [popularPool, setPopularPool] = useState([]);
  const [loadingSide, setLoadingSide] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      let current = stateArticle;
      if (!current || current.id !== id) {
        setLoadingArticle(true);
        current = await resolveArticleById(id);
      }
      if (!active) return;
      setArticle(current);
      setLoadingArticle(false);

      setLoadingSide(true);
      const targetCat = current?.categorySlug || 'terbaru';
      const [catFeed, latestFeed] = await Promise.all([
        fetchCategoryNews(targetCat),
        targetCat === 'terbaru' ? Promise.resolve(null) : fetchCategoryNews('terbaru'),
      ]);
      if (!active) return;

      setRelatedPool(catFeed.articles || []);
      setPopularPool((latestFeed?.articles || catFeed.articles || []));
      setLoadingSide(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [id, stateArticle]);

  useEffect(() => {
    if (article?.title) {
      document.title = `${article.title} — Berita Kini`;
    }
  }, [article?.title]);

  const popularArticles = useMemo(() => {
    const exclude = new Set(article ? [article.id] : []);
    return selectPopularArticles(popularPool, exclude, 3);
  }, [popularPool, article]);

  const relatedArticles = useMemo(() => {
    if (!relatedPool.length) return [];
    return relatedPool.filter((item) => item.id !== article?.id).slice(0, 3);
  }, [relatedPool, article?.id]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share && article) {
      try {
        await navigator.share({ title: article.title, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  if (loadingArticle) {
    return (
      <main className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-8 sm:py-10 animate-pulse">
        <div className="h-4 w-56 bg-gray-200 rounded mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-5">
            <div className="h-9 bg-gray-200 rounded w-full" />
            <div className="h-9 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-100 rounded w-48" />
            <div className="aspect-[16/10] w-full bg-gray-200 rounded-2xl" />
            <div className="space-y-3 pt-4">
              <div className="h-4 bg-gray-100 rounded w-full" />
              <div className="h-4 bg-gray-100 rounded w-11/12" />
              <div className="h-4 bg-gray-100 rounded w-5/6" />
            </div>
          </div>
          <div className="lg:col-span-4 space-y-5">
            <div className="h-6 bg-gray-200 rounded w-44" />
            {[1, 2, 3].map((n) => (
              <div key={n} className="flex gap-4">
                <div className="w-24 h-20 bg-gray-200 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!article) {
    return (
      <main className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#1F2937]">Artikel tidak ditemukan</h1>
        <p className="mt-2 text-sm text-[#6B7280] max-w-md mx-auto">
          Berita yang Anda cari mungkin sudah diperbarui atau tautannya tidak lagi tersedia.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0090FF] hover:bg-[#0077D6] text-white text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </Link>
      </main>
    );
  }

  const saved = isBookmarked(article.id);

  return (
    <main className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 pt-5 sm:pt-7 pb-10">
      {/* Breadcrumb matching Figma Screen 3 */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-[13px] text-[#6B7280] mb-7 flex-wrap">
        <Link to="/" className="inline-flex items-center gap-1.5 hover:text-[#0090FF] transition-colors">
          <Home className="w-3.5 h-3.5" />
          <span>Beranda</span>
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <Link
          to={`/kategori/${article.categorySlug}`}
          className="hover:text-[#0090FF] transition-colors"
        >
          {article.categoryLabel}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="text-[#1F2937] font-medium">Detail</span>
      </nav>

      {/* Main 2-Column Layout matching Figma Screen 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-12 items-start">
        {/* Left Main Article Column */}
        <article className="lg:col-span-8 min-w-0 animate-fade-up">
          <h1 className="text-[24px] sm:text-[30px] lg:text-[34px] font-bold leading-[1.24] tracking-[-0.02em] text-[#1F2937]">
            {article.title}
          </h1>

          {/* Meta & Quick Actions */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-[13px]">
              <Link
                to={`/kategori/${article.categorySlug}`}
                className="font-semibold text-[#0090FF] hover:underline"
              >
                {article.categoryLabel}
              </Link>
              <span className="text-gray-300">•</span>
              <time dateTime={article.isoDate} className="text-[#6B7280]">
                {formatShortDate(article.isoDate)}
              </time>
              <span className="text-gray-300">•</span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EBF5FF] text-[#0090FF]">
                {article.sourceName}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleBookmark(article)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                  saved
                    ? 'bg-[#0090FF] border-[#0090FF] text-white'
                    : 'border-gray-200 text-[#526071] hover:border-[#0090FF] hover:text-[#0090FF]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
                <span>{saved ? 'Tersimpan' : 'Simpan'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-[#526071] hover:border-[#0090FF] hover:text-[#0090FF] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600">Disalin</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Bagikan</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Hero Figure */}
          <figure className="mt-6">
            <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100 shadow-xs">
              <img
                src={article.heroImage || article.image}
                alt={article.title}
                width="760"
                height="475"
                fetchPriority="high"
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
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="mt-2.5 text-xs text-[#6B7280] leading-relaxed">
              {article.title} ({article.sourceName})
            </figcaption>
          </figure>

          {/* Article Editorial Body */}
          <div className="mt-7 space-y-5 text-[15.5px] leading-[1.85] text-[#374151]">
            <p className="font-medium text-[#1F2937]">
              <span className="font-bold text-[#0090FF]">{article.sourceName}</span> —{' '}
              {article.snippet}
            </p>

            <p>
              Laporan ini dipublikasikan pada{' '}
              <strong className="font-semibold text-[#1F2937]">
                {formatFullDate(article.isoDate)}
              </strong>{' '}
              ({formatRelativeTime(article.isoDate)}) dalam rubrik{' '}
              <strong className="font-semibold text-[#1F2937]">{article.categoryLabel}</strong> oleh{' '}
              {article.author}. Portal Berita Kini menghimpun ringkasan berita terkini secara
              real-time dari berbagai media nasional terverifikasi agar pembaca dapat memantau
              perkembangan informasi dari satu tempat.
            </p>

            {/* Attribution & Direct Read Full Article CTA Card */}
            <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-[#F8FBFF] border border-[#DBEAFE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0090FF]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Artikel Asli dari {article.sourceName}</span>
                </div>
                <p className="text-sm text-[#4B5563]">
                  Ingin membaca liputan lengkap beserta foto dan kutipan selengkapnya?
                </p>
              </div>
              <a
                href={article.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0090FF] hover:bg-[#0077D6] text-white text-sm font-semibold transition-colors shadow-xs shrink-0"
              >
                <span>Baca di {article.sourceShortName}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Komentar Section (Exact Figma Screen 3) */}
          <CommentsSection articleId={article.id} />

          {/* Berita Terkait (Exact Figma Screen 3) */}
          <section aria-label="Berita Terkait" className="mt-12 pt-8 border-t border-gray-200">
            <SectionHeading title="Berita Terkait" className="mb-6">
              <Link
                to={`/kategori/${article.categorySlug}`}
                aria-label={`Lihat semua berita ${article.categoryLabel}`}
                className="inline-flex items-center px-4 py-2 rounded-lg bg-[#EBF5FF] border border-[#BFDBFE] text-[#005EC0] hover:bg-[#0073E6] hover:text-white text-xs font-semibold transition-colors"
              >
                Lihat Semua
              </Link>
            </SectionHeading>

            {loadingSide ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="space-y-3">
                    <div className="aspect-[16/10] bg-gray-200 rounded-xl" />
                    <div className="h-4 bg-gray-200 rounded" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {relatedArticles.map((item) => (
                  <NewsCard
                    key={item.id}
                    article={item}
                    bookmarked={isBookmarked(item.id)}
                    onToggleBookmark={onToggleBookmark}
                  />
                ))}
              </div>
            )}
          </section>
        </article>

        {/* Right Sticky Sidebar: Berita Terpopuler */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24">
          <PopularNewsSection
            articles={popularArticles}
            loading={loadingSide}
            layout="sidebar"
          />
        </aside>
      </div>
    </main>
  );
}
