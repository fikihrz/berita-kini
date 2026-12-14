# Berita Kini

Website portal berita statis yang dibuat menggunakan React dan Tailwind CSS untuk technical test Front End Development Magang Mandiri SEAL Batch 1 2027. Tampilannya mengacu ke desain Figma Berita Kini dan menampilkan berita dari beberapa portal media Indonesia lewat API publik.

## Stack yang dipakai

- React 19
- Vite 6
- Tailwind CSS v4
- React Router DOM (`HashRouter`)
- Lucide React

## Fitur

- Halaman beranda dan 8 halaman kategori berita: terbaru, nasional, internasional, ekonomi, olahraga, teknologi, hiburan, dan gaya hidup.
- Mengambil berita dari 4 sumber media (CNN Indonesia, Antara News, CNBC Indonesia, Republika) dengan fallback otomatis ke API backup jika endpoint utama bermasalah.
- Carousel headline 5 berita utama, daftar berita terpopuler, dan grid rekomendasi 4 kolom dengan pencarian, filter sumber media, serta paginasi.
- Navbar responsif yang berubah latar menjadi biru saat halaman beranda atau kategori di-scroll, ditambah drawer navigasi untuk layar mobile.
- Halaman detail berita lengkap dengan breadcrumb, tombol simpan dan bagikan tautan, link ke artikel asli, daftar berita terkait, serta kolom komentar dan balasan yang tersimpan di `localStorage`.
- Panel samping untuk melihat daftar berita yang sudah disimpan (bookmark).
- Banner promo 3 slide dengan Malang Mbois City Tour di posisi tengah dan dua slide berita pilihan di sisi kiri-kanan.

## Sumber API

- API utama: https://berita-indo-api-next.vercel.app/
- API backup: https://api-berita-indonesia-iota.vercel.app/
- Dokumentasi API: https://github.com/renomureza/api-berita-indonesia

## Menjalankan di lokal

Pastikan Node.js sudah terpasang (disarankan v18 ke atas), lalu jalankan:

```bash
git clone https://github.com/fikihrz/berita-kini.git
cd berita-kini
npm install
npm run dev
```

Untuk membuat build produksi dan mencobanya secara lokal:

```bash
npm run build
npm run preview
```

## Struktur folder singkat

```text
src/
  components/   Komponen UI (Navbar, Footer, HeadlineCarousel, NewsCard, dll.)
  constants/    Daftar kategori dan konfigurasi endpoint 4 sumber berita
  hooks/        Custom hook bookmark (localStorage)
  pages/        Halaman HomePage (beranda & kategori) dan ArticleDetailPage
  services/     Pengambilan data API, fallback backup, dan caching
  utils/        Format tanggal Indonesia dan pembersihan teks
```

## Catatan deploy

Konfigurasi `vite.config.js` sudah memakai `base: './'` dan routing memakai `HashRouter`, sehingga hasil build di folder `dist/` bisa langsung di-deploy ke GitHub Pages, Vercel, atau Netlify tanpa perlu konfigurasi rewrite tambahan saat halaman di-refresh.
