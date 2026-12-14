import {
  BACKUP_API_BASE,
  CATEGORY_LABEL_MAP,
  NEWS_SOURCES,
  PRIMARY_API_BASE,
  SOURCE_MAP,
} from '../constants/newsConfig.js';
import { cleanText, FALLBACK_NEWS_IMAGE, hashString } from '../utils/formatters.js';

const CACHE_TTL_MS = 5 * 60 * 1000;
const STALE_STORAGE_TTL_MS = 30 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8500;
const ARTICLE_STORAGE_KEY = 'berita_kini_articles_v2';
const FEED_STORAGE_PREFIX = 'berita_kini_feed_v2_';

const feedCache = new Map();
const articleRegistry = new Map();

function scheduleIdle(fn, delayMs = 1500) {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(fn, { timeout: delayMs });
  } else {
    setTimeout(fn, delayMs);
  }
}

function hydrateRegistryFromStorage() {
  try {
    const raw = sessionStorage.getItem(ARTICLE_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const item of parsed) {
        if (item?.id) articleRegistry.set(item.id, item);
      }
    }
  } catch {
    // Ignore storage errors
  }
}

function persistRegistryToStorage() {
  scheduleIdle(() => {
    try {
      const recent = Array.from(articleRegistry.values()).slice(-180);
      sessionStorage.setItem(ARTICLE_STORAGE_KEY, JSON.stringify(recent));
    } catch {
      // Ignore quota errors
    }
  }, 2000);
}

hydrateRegistryFromStorage();

export function getPersistedCategoryFeed(categorySlug = 'terbaru') {
  const normalizedCat = categorySlug === 'beranda' ? 'terbaru' : categorySlug;
  const mem = feedCache.get(normalizedCat);
  if (mem && Date.now() - mem.timestamp < CACHE_TTL_MS) {
    return { payload: mem.payload, isFresh: true };
  }

  try {
    const raw = localStorage.getItem(`${FEED_STORAGE_PREFIX}${normalizedCat}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed?.payload?.articles?.length &&
      Date.now() - parsed.timestamp < STALE_STORAGE_TTL_MS
    ) {
      for (const art of parsed.payload.articles) {
        if (art?.id) articleRegistry.set(art.id, art);
      }
      return {
        payload: parsed.payload,
        isFresh: Date.now() - parsed.timestamp < CACHE_TTL_MS,
      };
    }
  } catch {
    // ignore
  }
  return null;
}

function saveCategoryFeedToStorage(normalizedCat, payload) {
  scheduleIdle(() => {
    try {
      const compactPayload = {
        ...payload,
        articles: payload.articles.slice(0, 100),
      };
      localStorage.setItem(
        `${FEED_STORAGE_PREFIX}${normalizedCat}`,
        JSON.stringify({ timestamp: Date.now(), payload: compactPayload })
      );
    } catch {
      // Ignore quota errors
    }
  }, 2200);
}

async function fetchJsonWithTimeout(url, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function optimizeDetikUrl(url, width, quality) {
  if (!url.includes('detik.net.id')) return url;
  return url
    .replace(/w=\d+/g, `w=${width}`)
    .replace(/q=\d+/g, `q=${quality}`);
}

function optimizeAntaraUrl(url, size) {
  if (!url.includes('img.antaranews.com/cache/')) return url;
  return url.replace(/\/cache\/\d+x\d+\//, `/cache/${size}/`);
}

function extractImageUrls(rawImage, fallbackThumbnail) {
  let rawUrl = '';
  if (typeof rawImage === 'string') {
    rawUrl = rawImage;
  } else if (rawImage && typeof rawImage === 'object') {
    rawUrl = rawImage.large || rawImage.small || '';
  } else if (typeof fallbackThumbnail === 'string') {
    rawUrl = fallbackThumbnail;
  }

  if (!rawUrl) {
    return {
      image: FALLBACK_NEWS_IMAGE,
      thumbImage: FALLBACK_NEWS_IMAGE,
      heroImage: FALLBACK_NEWS_IMAGE,
      heroImageMobile: FALLBACK_NEWS_IMAGE,
      fallbackImage: FALLBACK_NEWS_IMAGE,
    };
  }

  if (rawUrl.includes('detik.net.id')) {
    // Use Detik's warm edge-cached presets (w=360&q=90 and w=650&q=90) to avoid slow origin re-encoding
    const edge360 = optimizeDetikUrl(rawUrl, 360, 90);
    const edge650 = optimizeDetikUrl(rawUrl, 650, 90);
    return {
      thumbImage: edge360,
      image: edge360,
      heroImageMobile: edge360,
      heroImage: edge650,
      fallbackImage: rawUrl,
    };
  }

  if (rawUrl.includes('img.antaranews.com/cache/')) {
    const compact = optimizeAntaraUrl(rawUrl, '360x240');
    return {
      thumbImage: compact,
      image: compact,
      heroImageMobile: compact,
      heroImage: rawUrl,
      fallbackImage: rawUrl,
    };
  }

  return {
    thumbImage: rawUrl,
    image: rawUrl,
    heroImageMobile: rawUrl,
    heroImage: rawUrl,
    fallbackImage: rawUrl,
  };
}

function inferCategoryFromUrl(link, requestedCategory) {
  if (requestedCategory && requestedCategory !== 'terbaru' && requestedCategory !== 'beranda') {
    return {
      categorySlug: requestedCategory,
      categoryLabel: CATEGORY_LABEL_MAP[requestedCategory] || 'Nasional',
    };
  }

  const lower = (link || '').toLowerCase();
  if (lower.includes('/nasional/') || lower.includes('/politik/') || lower.includes('/news/')) {
    return { categorySlug: 'nasional', categoryLabel: 'Nasional' };
  }
  if (lower.includes('/internasional/') || lower.includes('/dunia/')) {
    return { categorySlug: 'internasional', categoryLabel: 'Internasional' };
  }
  if (
    lower.includes('/ekonomi/') ||
    lower.includes('/market/') ||
    lower.includes('/investment/') ||
    lower.includes('/entrepreneur/') ||
    lower.includes('/bisnis/')
  ) {
    return { categorySlug: 'ekonomi', categoryLabel: 'Ekonomi' };
  }
  if (lower.includes('/olahraga/') || lower.includes('/sepakbola/') || lower.includes('/sport/')) {
    return { categorySlug: 'olahraga', categoryLabel: 'Olahraga' };
  }
  if (lower.includes('/teknologi/') || lower.includes('/tekno/') || lower.includes('/tech/')) {
    return { categorySlug: 'teknologi', categoryLabel: 'Teknologi' };
  }
  if (lower.includes('/hiburan/') || lower.includes('/entertainment/')) {
    return { categorySlug: 'hiburan', categoryLabel: 'Hiburan' };
  }
  if (
    lower.includes('/gaya-hidup/') ||
    lower.includes('/lifestyle/') ||
    lower.includes('/leisure/')
  ) {
    return { categorySlug: 'gaya-hidup', categoryLabel: 'Gaya Hidup' };
  }

  return { categorySlug: 'terbaru', categoryLabel: 'Terbaru' };
}

function normalizeArticle(raw, source, requestedCategory) {
  const link = raw.link || '';
  const title = cleanText(raw.title);
  if (!title || !link) return null;

  const snippet = cleanText(raw.contentSnippet || raw.description || raw.content || '');
  const isoDate = raw.isoDate || raw.pubDate || new Date().toISOString();
  const { image, thumbImage, heroImage, heroImageMobile, fallbackImage } = extractImageUrls(
    raw.image,
    raw.thumbnail
  );
  const { categorySlug, categoryLabel } = inferCategoryFromUrl(link, requestedCategory);
  const id = `${source.id}-${hashString(`${source.id}:${link}`)}`;

  const article = {
    id,
    title,
    snippet:
      snippet ||
      `Simak liputan selengkapnya mengenai ${title} yang dirangkum dari redaksi ${source.name}.`,
    link,
    isoDate,
    image,
    thumbImage,
    heroImage,
    heroImageMobile,
    fallbackImage,
    sourceId: source.id,
    sourceName: source.name,
    sourceShortName: source.shortName,
    categorySlug,
    categoryLabel,
    author: cleanText(raw.creator) || `Redaksi ${source.name}`,
  };

  articleRegistry.set(id, article);
  return article;
}

async function fetchSourceCategory(source, categorySlug) {
  const endpoint = source.endpoints[categorySlug];
  if (!endpoint) return { articles: [], provider: null };

  // 1. Try Primary API
  try {
    const primaryUrl = `${PRIMARY_API_BASE}${endpoint.primary}`;
    const json = await fetchJsonWithTimeout(primaryUrl);
    const items = Array.isArray(json?.data) ? json.data : [];
    if (items.length > 0) {
      return {
        articles: items
          .map((item) => normalizeArticle(item, source, categorySlug))
          .filter(Boolean),
        provider: 'primary',
      };
    }
  } catch {
    // Fall through to Backup API
  }

  // 2. Fallback to Backup API
  try {
    const backupUrl = `${BACKUP_API_BASE}${endpoint.backup}`;
    const json = await fetchJsonWithTimeout(backupUrl);
    const items = Array.isArray(json?.data?.posts) ? json.data.posts : [];
    if (items.length > 0) {
      return {
        articles: items
          .map((item) => normalizeArticle(item, source, categorySlug))
          .filter(Boolean),
        provider: 'backup',
      };
    }
  } catch {
    // Both failed for this source
  }

  return { articles: [], provider: null };
}

function buildMergedPayload(normalizedCat, collectedResults) {
  const seenLinks = new Set();
  const seenTitles = new Set();
  const merged = [];
  const activeSources = [];
  let usedBackup = false;
  let usedPrimary = false;

  const ordered = NEWS_SOURCES.map((src) =>
    collectedResults.find((r) => r.source.id === src.id)
  ).filter(Boolean);

  for (const { source, articles, provider } of ordered) {
    if (articles.length > 0) {
      activeSources.push({
        id: source.id,
        name: source.name,
        shortName: source.shortName,
        count: articles.length,
        provider,
      });
      if (provider === 'primary') usedPrimary = true;
      if (provider === 'backup') usedBackup = true;
    }

    for (const article of articles) {
      const titleKey = article.title.toLowerCase().slice(0, 80);
      if (seenLinks.has(article.link) || seenTitles.has(titleKey)) continue;
      seenLinks.add(article.link);
      seenTitles.add(titleKey);
      merged.push(article);
    }
  }

  merged.sort((a, b) => new Date(b.isoDate).getTime() - new Date(a.isoDate).getTime());

  return {
    category: normalizedCat,
    articles: merged,
    activeSources,
    apiStatus: usedPrimary ? (usedBackup ? 'mixed' : 'primary') : usedBackup ? 'backup' : 'offline',
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * Fetch news from ALL supporting sources with zero-contention LCP strategy:
 * 1. Consumes early bootstrap promise from index.html (started at t=0ms) when available.
 * 2. Immediately emits partial payload so Hero LCP renders right away.
 * 3. Waits for hero image readiness (or brief fallback) before fetching secondary sources.
 */
export async function fetchCategoryNews(
  categorySlug = 'terbaru',
  { forceRefresh = false, onPartialUpdate = null, waitForHero = null } = {}
) {
  const normalizedCat = categorySlug === 'beranda' ? 'terbaru' : categorySlug;
  const cached = feedCache.get(normalizedCat);
  if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return cached.payload;
  }

  const eligibleSources = NEWS_SOURCES.filter((src) => Boolean(src.endpoints[normalizedCat]));
  const collected = [];
  let leadSourceId = null;

  // Step 1: Consume early t=0ms bootstrap fetch on initial home load
  if (!forceRefresh && normalizedCat === 'terbaru' && typeof window !== 'undefined' && window.__BERITA_KINI_BOOTSTRAP__) {
    const bootPromise = window.__BERITA_KINI_BOOTSTRAP__;
    window.__BERITA_KINI_BOOTSTRAP__ = null;
    const boot = await bootPromise;
    if (boot?.items?.length && SOURCE_MAP[boot.sourceId]) {
      const src = SOURCE_MAP[boot.sourceId];
      // Normalize only the first 16 items synchronously for ultra-low TBT, then process the rest after Hero loads
      const quickArticles = boot.items
        .slice(0, 16)
        .map((item) => normalizeArticle(item, src, normalizedCat))
        .filter(Boolean);
      if (quickArticles.length > 0) {
        leadSourceId = src.id;
        collected.push({ source: src, articles: quickArticles, provider: boot.provider });
        if (onPartialUpdate) {
          onPartialUpdate(buildMergedPayload(normalizedCat, collected));
        }
        // Store remaining raw items to normalize after hero image finishes loading
        collected[0]._remainingRaw = boot.items.slice(16);
      }
    }
  }

  // Step 2: If no bootstrap was used, fetch fast lightweight Republika source first when available
  if (!leadSourceId) {
    const leadSource =
      eligibleSources.find((s) => s.id === 'republika') ||
      eligibleSources.find((s) => s.id === 'cnn') ||
      eligibleSources[0];
    if (leadSource) {
      leadSourceId = leadSource.id;
      const leadRes = await fetchSourceCategory(leadSource, normalizedCat);
      collected.push({ source: leadSource, ...leadRes });
      if (onPartialUpdate && leadRes.articles.length > 0) {
        onPartialUpdate(buildMergedPayload(normalizedCat, collected));
      }
    }
  }

  // Step 3: Let Hero LCP image get uncontested bandwidth before secondary sources & remaining items process
  const secondarySources = eligibleSources.filter((s) => s.id !== leadSourceId);
  if (secondarySources.length > 0 || collected[0]?._remainingRaw?.length) {
    if (typeof waitForHero === 'function') {
      await waitForHero();
    } else {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }

    if (collected[0]?._remainingRaw?.length) {
      const leadSrc = collected[0].source;
      const rest = collected[0]._remainingRaw
        .map((item) => normalizeArticle(item, leadSrc, normalizedCat))
        .filter(Boolean);
      collected[0].articles = [...collected[0].articles, ...rest];
      delete collected[0]._remainingRaw;
    }

    await Promise.all(
      secondarySources.map(async (source) => {
        const res = await fetchSourceCategory(source, normalizedCat);
        collected.push({ source, ...res });
        if (onPartialUpdate && res.articles.length > 0 && collected.length < eligibleSources.length) {
          onPartialUpdate(buildMergedPayload(normalizedCat, collected));
        }
      })
    );
  }

  const payload = buildMergedPayload(normalizedCat, collected);
  persistRegistryToStorage();

  if (payload.articles.length > 0) {
    feedCache.set(normalizedCat, { timestamp: Date.now(), payload });
    saveCategoryFeedToStorage(normalizedCat, payload);
  }

  return payload;
}

export function selectDiverseHeadlines(articles, count = 5, pinnedFirstId = null) {
  if (!articles?.length) return [];
  const picked = [];
  const pickedIds = new Set();

  if (pinnedFirstId) {
    const pinned = articles.find((a) => a.id === pinnedFirstId);
    if (pinned) {
      picked.push(pinned);
      pickedIds.add(pinned.id);
    }
  } else {
    // Prefer fast static.republika.co.id JPEG for Hero slot #1 (matches index.html preload)
    const fastHero =
      articles.find(
        (a) =>
          a.sourceId === 'republika' &&
          a.heroImage &&
          (a.heroImage.includes('.jpg') || a.heroImage.includes('.jpeg'))
      ) ||
      articles.find(
        (a) =>
          a.heroImage &&
          (a.heroImage.includes('.jpeg') || a.heroImage.includes('.jpg'))
      ) ||
      articles.find((a) => a.heroImage && a.heroImage !== FALLBACK_NEWS_IMAGE);
    if (fastHero) {
      picked.push(fastHero);
      pickedIds.add(fastHero.id);
    }
  }

  const bySource = new Map();
  for (const item of articles) {
    if (!bySource.has(item.sourceId)) bySource.set(item.sourceId, []);
    bySource.get(item.sourceId).push(item);
  }

  for (const list of bySource.values()) {
    const candidate =
      list.find((a) => !pickedIds.has(a.id) && a.image && a.image !== FALLBACK_NEWS_IMAGE) ||
      list.find((a) => !pickedIds.has(a.id));
    if (candidate && picked.length < count) {
      picked.push(candidate);
      pickedIds.add(candidate.id);
    }
  }

  for (const item of articles) {
    if (picked.length >= count) break;
    if (!pickedIds.has(item.id)) {
      picked.push(item);
      pickedIds.add(item.id);
    }
  }

  return picked;
}

export function selectPopularArticles(articles, excludeIds = new Set(), count = 3) {
  if (!articles?.length) return [];
  const pool = articles.filter((a) => !excludeIds.has(a.id));
  const sourcePool = pool.length >= count ? pool : articles;
  return selectDiverseHeadlines(sourcePool, count);
}

export function getCachedArticleById(id) {
  if (!id) return null;
  if (articleRegistry.has(id)) return articleRegistry.get(id);
  hydrateRegistryFromStorage();
  return articleRegistry.get(id) || null;
}

export async function resolveArticleById(id) {
  const local = getCachedArticleById(id);
  if (local) return local;

  await fetchCategoryNews('terbaru');
  return getCachedArticleById(id);
}
