import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AlertCircle, RefreshCw, Search, X } from 'lucide-react';
import HeadlineCarousel from '../components/HeadlineCarousel.jsx';
import PopularNewsSection from '../components/PopularNewsSection.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import NewsCard from '../components/NewsCard.jsx';
import Pagination from '../components/Pagination.jsx';
import PromoBanner from '../components/PromoBanner.jsx';
import { CATEGORY_LABEL_MAP } from '../constants/newsConfig.js';
import {
  fetchCategoryNews,
  getPersistedCategoryFeed,
  selectDiverseHeadlines,
  selectPopularArticles,
} from '../services/newsApi.js';

const PAGE_SIZE = 8;
const EMPTY_FEED = {
  articles: [],
  activeSources: [],
  apiStatus: 'primary',
  fetchedAt: null,
};

export default function HomePage({ isBookmarked, onToggleBookmark }) {
  const { slug } = useParams();
  const activeSlug = slug && CATEGORY_LABEL_MAP[slug] ? slug : 'beranda';
  const isHome = activeSlug === 'beranda';
  const activeLabel = CATEGORY_LABEL_MAP[activeSlug] || 'Terbaru';

  const initialCache = getPersistedCategoryFeed(activeSlug);
  const [feed, setFeed] = useState(() => initialCache?.payload || EMPTY_FEED);
  const [loading, setLoading] = useState(() => !initialCache?.payload?.articles?.length);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSource, setSelectedSource] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [heroSettled, setHeroSettled] = useState(false);

  const recommendationsRef = useRef(null);
  const pinnedHeroIdRef = useRef(initialCache?.payload?.articles?.[0]?.id || null);
  const activeRequestIdRef = useRef(0);
  const heroWaitResolverRef = useRef(null);

  const handleHeroSettled = useCallback(() => {
    setHeroSettled(true);
    if (heroWaitResolverRef.current) {
      heroWaitResolverRef.current();
      heroWaitResolverRef.current = null;
    }
  }, []);

  // Safety timeout so below-the-fold images & secondary sources never stall if hero takes >1s
  useEffect(() => {
    if (heroSettled || loading) return undefined;
    const t = setTimeout(handleHeroSettled, 950);
    return () => clearTimeout(t);
  }, [heroSettled, loading, handleHeroSettled]);

  const loadFeed = useCallback(
    async (forceRefresh = false) => {
      const requestId = ++activeRequestIdRef.current;
      const persisted = !forceRefresh ? getPersistedCategoryFeed(activeSlug) : null;

      if (persisted?.payload?.articles?.length) {
        setFeed(persisted.payload);
        setLoading(false);
        setError(null);
        if (!pinnedHeroIdRef.current) {
          pinnedHeroIdRef.current = persisted.payload.articles[0]?.id || null;
        }
        if (persisted.isFresh) return;
      } else {
        setLoading(true);
        setError(null);
        pinnedHeroIdRef.current = null;
      }

      try {
        const data = await fetchCategoryNews(activeSlug, {
          forceRefresh,
          onPartialUpdate: (partialPayload) => {
            if (activeRequestIdRef.current !== requestId) return;
            if (!pinnedHeroIdRef.current && partialPayload.articles.length > 0) {
              const preferred =
                partialPayload.articles.find(
                  (a) =>
                    a.heroImage &&
                    (a.heroImage.includes('.jpeg') || a.heroImage.includes('.jpg'))
                ) || partialPayload.articles[0];
              pinnedHeroIdRef.current = preferred.id;
            }
            setFeed(partialPayload);
            setLoading(false);
          },
          waitForHero: () =>
            new Promise((resolve) => {
              heroWaitResolverRef.current = resolve;
              setTimeout(() => {
                if (heroWaitResolverRef.current === resolve) {
                  heroWaitResolverRef.current = null;
                }
                resolve();
              }, 950);
            }),
        });
        if (activeRequestIdRef.current !== requestId) return;

        if (!data.articles.length) {
          setError('Tidak dapat memuat berita saat ini. Silakan coba muat ulang.');
        } else if (!pinnedHeroIdRef.current) {
          pinnedHeroIdRef.current = data.articles[0].id;
        }
        setFeed(data);
      } catch {
        if (activeRequestIdRef.current !== requestId) return;
        setError('Terjadi kendala jaringan saat mengambil data berita. Silakan coba lagi.');
      } finally {
        if (activeRequestIdRef.current === requestId) {
          setLoading(false);
        }
      }
    },
    [activeSlug]
  );

  useEffect(() => {
    setSearchQuery('');
    setSelectedSource('all');
    setCurrentPage(1);
    setHeroSettled(false);
    pinnedHeroIdRef.current = null;
    loadFeed(false);
  }, [loadFeed]);

  useEffect(() => {
    document.title = isHome
      ? 'Berita Kini — Portal Berita Indonesia Terkini'
      : `${activeLabel} — Berita Kini`;
  }, [isHome, activeLabel]);

  const headlines = useMemo(
    () => selectDiverseHeadlines(feed.articles, 5, pinnedHeroIdRef.current),
    [feed.articles]
  );

  const popularArticles = useMemo(() => {
    const headlineIds = new Set(headlines.map((a) => a.id));
    return selectPopularArticles(feed.articles, headlineIds, 3);
  }, [feed.articles, headlines]);

  const filteredRecommendations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const featuredIds = new Set([
      ...headlines.map((a) => a.id),
      ...popularArticles.map((a) => a.id),
    ]);

    const matched = feed.articles.filter((article) => {
      if (selectedSource !== 'all' && article.sourceId !== selectedSource) {
        return false;
      }
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.snippet.toLowerCase().includes(q) ||
        article.categoryLabel.toLowerCase().includes(q) ||
        article.sourceName.toLowerCase().includes(q)
      );
    });

    if (q || selectedSource !== 'all') return matched;

    const fresh = matched.filter((a) => !featuredIds.has(a.id));
    const featured = matched.filter((a) => featuredIds.has(a.id));
    return [...fresh, ...featured];
  }, [feed.articles, headlines, popularArticles, selectedSource, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredRecommendations.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedArticles = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRecommendations.slice(start, start + PAGE_SIZE);
  }, [filteredRecommendations, safePage]);

  const handlePageChange = (nextPage) => {
    setCurrentPage(nextPage);
    if (recommendationsRef.current) {
      const y = recommendationsRef.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }
  };

  return (
    <main className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12">
      {/* Error Banner */}
      {error && !loading && (
        <div className="mt-8 p-5 rounded-2xl border border-rose-200 bg-rose-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm text-rose-900">Gagal Memuat Berita</p>
              <p className="text-xs text-rose-800 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => loadFeed(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Muat Ulang
          </button>
        </div>
      )}

      {/* 1. Hero Headline Carousel */}
      <HeadlineCarousel
        articles={headlines}
        loading={loading}
        categoryLabel={isHome ? null : activeLabel}
        onHeroSettled={handleHeroSettled}
      />

      {/* 2. Berita Terpopuler */}
      <PopularNewsSection
        articles={popularArticles}
        loading={loading}
        layout="horizontal"
        deferImages={!heroSettled}
      />

      {/* 3. Rekomendasi Untuk Anda */}
      <section
        ref={recommendationsRef}
        aria-label="Rekomendasi Untuk Anda"
        className="py-6 sm:py-8 md:py-10"
      >
        <SectionHeading
          title={isHome ? 'Rekomendasi Untuk Anda' : `Rekomendasi ${activeLabel}`}
          fullWidthSlot
        >
          <div className="relative w-full sm:w-[320px] lg:w-[380px]">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari disini..."
              aria-label="Cari berita"
              className="w-full pl-4 pr-10 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-[#1F2937] placeholder:text-[#596574] focus:outline-none focus:border-[#0073E6] focus:ring-2 focus:ring-[#0073E6]/20 transition"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#596574] hover:text-[#1F2937] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <Search className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#596574]" />
            )}
          </div>
        </SectionHeading>

        {/* Multi-Source Filter Pills + Refresh */}
        {!loading && feed.activeSources.length > 0 && (
          <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="w-full sm:w-auto min-w-0 flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedSource('all');
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedSource === 'all'
                    ? 'bg-[#0073E6] text-white shadow-xs'
                    : 'bg-gray-100 text-[#374151] hover:bg-gray-200/80'
                }`}
              >
                Semua Sumber ({feed.articles.length})
              </button>

              {feed.activeSources.map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => {
                    setSelectedSource(src.id);
                    setCurrentPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedSource === src.id
                      ? 'bg-[#0073E6] text-white shadow-xs'
                      : 'bg-gray-100 text-[#374151] hover:bg-gray-200/80'
                  }`}
                >
                  {src.name} ({src.count})
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2.5 text-xs text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={`w-2 h-2 rounded-full ${
                    feed.apiStatus === 'backup' ? 'bg-amber-600' : 'bg-emerald-600'
                  }`}
                />
                {feed.apiStatus === 'backup' ? 'API Backup' : 'Live Multi-API'}
              </span>
              <button
                type="button"
                onClick={() => loadFeed(true)}
                title="Perbarui berita terbaru"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-300 text-[#374151] hover:text-[#0073E6] hover:border-[#0073E6] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Segarkan</span>
              </button>
            </div>
          </div>
        )}

        {/* 4-Column News Grid */}
        {loading ? (
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 animate-pulse">
            {Array.from({ length: PAGE_SIZE }).map((_, idx) => (
              <div key={idx} className="space-y-3">
                <div className="aspect-[16/10] w-full rounded-xl bg-gray-200" />
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-4/5" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : paginatedArticles.length === 0 ? (
          <div className="mt-8 py-14 px-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50/50 text-center">
            <p className="text-base font-bold text-[#1F2937]">Berita tidak ditemukan</p>
            <p className="mt-1.5 text-sm text-[#4B5563]">
              Tidak ada artikel yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedSource('all');
                setCurrentPage(1);
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-[#0073E6] hover:bg-[#005EC0] text-white text-xs font-semibold cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
              {paginatedArticles.map((article) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  bookmarked={isBookmarked(article.id)}
                  onToggleBookmark={onToggleBookmark}
                  deferImage={!heroSettled}
                />
              ))}
            </div>

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filteredRecommendations.length}
              pageSize={PAGE_SIZE}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </section>

      {/* 4. Promo Banner Carousel (Malang Mbois centered at dot #2) */}
      <PromoBanner articles={feed.articles} />
    </main>
  );
}
