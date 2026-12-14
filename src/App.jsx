import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import HomePage from './pages/HomePage.jsx';
import { useBookmarks } from './hooks/useBookmarks.js';

const ArticleDetailPage = lazy(() => import('./pages/ArticleDetailPage.jsx'));
const BookmarksDrawer = lazy(() => import('./components/BookmarksDrawer.jsx'));

function ScrollToTopOnRoute() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export default function App() {
  const { bookmarks, isBookmarked, toggleBookmark, clearBookmarks } = useBookmarks();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrolledDown = window.scrollY > 520;
      const distanceFromBottom =
        document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      setShowBackToTop(scrolledDown && distanceFromBottom > 220);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1F2937] overflow-x-clip">
      <ScrollToTopOnRoute />

      <Navbar
        bookmarkCount={bookmarks.length}
        onOpenBookmarks={() => setDrawerOpen(true)}
      />

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                isBookmarked={isBookmarked}
                onToggleBookmark={toggleBookmark}
              />
            }
          />
          <Route
            path="/kategori/:slug"
            element={
              <HomePage
                isBookmarked={isBookmarked}
                onToggleBookmark={toggleBookmark}
              />
            }
          />
          <Route
            path="/berita/:id"
            element={
              <Suspense
                fallback={
                  <main className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 min-h-[60vh]">
                    <div className="h-8 w-64 bg-gray-200 rounded animate-pulse" />
                  </main>
                }
              >
                <ArticleDetailPage
                  isBookmarked={isBookmarked}
                  onToggleBookmark={toggleBookmark}
                />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      <Footer />

      {drawerOpen && (
        <Suspense fallback={null}>
          <BookmarksDrawer
            open={drawerOpen}
            onClose={() => setDrawerOpen(false)}
            bookmarks={bookmarks}
            onRemove={toggleBookmark}
            onClearAll={clearBookmarks}
          />
        </Suspense>
      )}

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Kembali ke atas"
          className="fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#0073E6] hover:bg-[#005EC0] text-white shadow-lg shadow-[#0073E6]/30 flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <ArrowUp className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      )}
    </div>
  );
}
