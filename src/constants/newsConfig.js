export const PRIMARY_API_BASE = 'https://berita-indo-api-next.vercel.app/api';
export const BACKUP_API_BASE = 'https://api-berita-indonesia-iota.vercel.app';

export const CATEGORIES = [
  { slug: 'terbaru', label: 'Terbaru' },
  { slug: 'nasional', label: 'Nasional' },
  { slug: 'internasional', label: 'Internasional' },
  { slug: 'ekonomi', label: 'Ekonomi' },
  { slug: 'olahraga', label: 'Olahraga' },
  { slug: 'teknologi', label: 'Teknologi' },
  { slug: 'hiburan', label: 'Hiburan' },
  { slug: 'gaya-hidup', label: 'Gaya Hidup' },
];

export const NAV_ITEMS = [
  { slug: 'beranda', label: 'Beranda', path: '/' },
  ...CATEGORIES.map((cat) => ({
    ...cat,
    path: `/kategori/${cat.slug}`,
  })),
];

export const CATEGORY_LABEL_MAP = {
  beranda: 'Terbaru',
  terbaru: 'Terbaru',
  nasional: 'Nasional',
  internasional: 'Internasional',
  ekonomi: 'Ekonomi',
  olahraga: 'Olahraga',
  teknologi: 'Teknologi',
  hiburan: 'Hiburan',
  'gaya-hidup': 'Gaya Hidup',
};

export const NEWS_SOURCES = [
  {
    id: 'cnn',
    name: 'CNN Indonesia',
    shortName: 'CNN',
    badgeClass: 'bg-red-600/90 text-white',
    dotClass: 'bg-red-500',
    endpoints: {
      terbaru: { primary: '/cnn-news', backup: '/cnn/terbaru/' },
      nasional: { primary: '/cnn-news/nasional', backup: '/cnn/nasional/' },
      internasional: { primary: '/cnn-news/internasional', backup: '/cnn/internasional/' },
      ekonomi: { primary: '/cnn-news/ekonomi', backup: '/cnn/ekonomi/' },
      olahraga: { primary: '/cnn-news/olahraga', backup: '/cnn/olahraga/' },
      teknologi: { primary: '/cnn-news/teknologi', backup: '/cnn/teknologi/' },
      hiburan: { primary: '/cnn-news/hiburan', backup: '/cnn/hiburan/' },
      'gaya-hidup': { primary: '/cnn-news/gaya-hidup', backup: '/cnn/gayaHidup/' },
    },
  },
  {
    id: 'antara',
    name: 'Antara News',
    shortName: 'Antara',
    badgeClass: 'bg-rose-700/90 text-white',
    dotClass: 'bg-rose-600',
    endpoints: {
      terbaru: { primary: '/antara-news/terkini', backup: '/antara/terbaru/' },
      nasional: { primary: '/antara-news/politik', backup: '/antara/politik/' },
      internasional: { primary: '/antara-news/dunia', backup: '/antara/dunia/' },
      ekonomi: { primary: '/antara-news/ekonomi', backup: '/antara/ekonomi/' },
      olahraga: { primary: '/antara-news/olahraga', backup: '/antara/olahraga/' },
      teknologi: { primary: '/antara-news/tekno', backup: '/antara/tekno/' },
      hiburan: { primary: '/antara-news/hiburan', backup: '/antara/hiburan/' },
      'gaya-hidup': { primary: '/antara-news/lifestyle', backup: '/antara/lifestyle/' },
    },
  },
  {
    id: 'cnbc',
    name: 'CNBC Indonesia',
    shortName: 'CNBC',
    badgeClass: 'bg-blue-700/90 text-white',
    dotClass: 'bg-blue-600',
    endpoints: {
      terbaru: { primary: '/cnbc-news', backup: '/cnbc/terbaru/' },
      nasional: { primary: '/cnbc-news/news', backup: '/cnbc/news/' },
      ekonomi: { primary: '/cnbc-news/market', backup: '/cnbc/market/' },
      teknologi: { primary: '/cnbc-news/tech', backup: '/cnbc/tech/' },
      'gaya-hidup': { primary: '/cnbc-news/lifestyle', backup: '/cnbc/lifestyle/' },
    },
  },
  {
    id: 'republika',
    name: 'Republika',
    shortName: 'Republika',
    badgeClass: 'bg-emerald-700/90 text-white',
    dotClass: 'bg-emerald-600',
    endpoints: {
      terbaru: { primary: '/republika-news', backup: '/republika/terbaru/' },
      nasional: { primary: '/republika-news/news', backup: '/republika/news/' },
      internasional: { primary: '/republika-news/internasional', backup: '/republika/internasional/' },
      ekonomi: { primary: '/republika-news/ekonomi', backup: '/republika/ekonomi/' },
      olahraga: { primary: '/republika-news/sepakbola', backup: '/republika/bola/' },
      'gaya-hidup': { primary: '/republika-news/leisure', backup: '/republika/leisure/' },
    },
  },
];

export const SOURCE_MAP = Object.fromEntries(NEWS_SOURCES.map((s) => [s.id, s]));
