import { useCallback, useEffect, useState } from 'react';

const BOOKMARKS_KEY = 'berita_kini_bookmarks_v1';

function readBookmarks() {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState(() => readBookmarks());

  useEffect(() => {
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  const isBookmarked = useCallback(
    (id) => bookmarks.some((item) => item.id === id),
    [bookmarks]
  );

  const toggleBookmark = useCallback((article) => {
    if (!article?.id) return false;
    let added = false;
    setBookmarks((prev) => {
      const exists = prev.some((item) => item.id === article.id);
      if (exists) {
        added = false;
        return prev.filter((item) => item.id !== article.id);
      }
      added = true;
      return [{ ...article, savedAt: new Date().toISOString() }, ...prev];
    });
    return added;
  }, []);

  const clearBookmarks = useCallback(() => setBookmarks([]), []);

  return { bookmarks, isBookmarked, toggleBookmark, clearBookmarks };
}
