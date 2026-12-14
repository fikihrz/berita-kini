import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Send, X } from 'lucide-react';
import BrandLogo from './BrandLogo.jsx';
import { NAV_ITEMS } from '../constants/newsConfig.js';

const HELP_TOPICS = {
  kontak: {
    title: 'Kontak Kami',
    body: 'Punya pertanyaan, saran liputan, atau masukan untuk redaksi Berita Kini? Hubungi tim kami melalui email redaksi@beritakini.id atau kanal media sosial resmi kami.',
  },
  pembajakan: {
    title: 'Laporan Pembajakan',
    body: 'Berita Kini menghormati hak cipta seluruh penerbit dan jurnalis. Seluruh ringkasan berita ditautkan langsung ke halaman sumber resmi (CNN Indonesia, Antara News, CNBC Indonesia, dan Republika).',
  },
  kebijakan: {
    title: 'Kebijakan Privasi',
    body: 'Kami tidak mengumpulkan data pribadi sensitif. Preferensi berita tersimpan dan komentar lokal hanya disimpan di browser Anda melalui localStorage.',
  },
};

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [activeModal, setActiveModal] = useState(null);

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg('Mohon masukkan alamat email yang valid.');
      return;
    }
    setErrorMsg('');
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 5000);
  };

  return (
    <footer className="bg-[#2C3C4D] text-white mt-10 sm:mt-12">
      <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand & Socials */}
          <div className="lg:col-span-4 space-y-5">
            <Link to="/" className="inline-block">
              <BrandLogo variant="white" lazy />
            </Link>

            <p className="text-[13px] text-slate-300/90 leading-relaxed">
              © {new Date().getFullYear()} Berita Kini. All Rights Reserved.
            </p>

            <div className="pt-2">
              <p className="text-sm font-semibold text-white mb-3">Ikuti Kami</p>
              <div className="flex items-center gap-3">
                {/* YouTube */}
                <a
                  href="https://www.youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube Berita Kini"
                  className="w-9 h-9 rounded-lg bg-slate-200/95 text-[#2C3C4D] hover:bg-[#0090FF] hover:text-white flex items-center justify-center transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                  </svg>
                </a>

                {/* Instagram */}
                <a
                  href="https://www.instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram Berita Kini"
                  className="w-9 h-9 rounded-lg bg-slate-200/95 text-[#2C3C4D] hover:bg-[#0090FF] hover:text-white flex items-center justify-center transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                    <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>

                {/* Facebook */}
                <a
                  href="https://www.facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook Berita Kini"
                  className="w-9 h-9 rounded-lg bg-slate-200/95 text-[#2C3C4D] hover:bg-[#0090FF] hover:text-white flex items-center justify-center transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2V11H7.5v3h2.7v8h3.3Z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Telusuri (All required categories) */}
          <div className="lg:col-span-3">
            <h2 className="text-[15px] font-bold text-white mb-4">Telusuri</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[13.5px] text-slate-300">
              {NAV_ITEMS.map((item) => (
                <li key={item.slug}>
                  <Link
                    to={item.path}
                    className="hover:text-[#38BDF8] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Bantuan */}
          <div className="lg:col-span-2">
            <h2 className="text-[15px] font-bold text-white mb-4">Bantuan</h2>
            <ul className="space-y-2.5 text-[13.5px] text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveModal('kontak')}
                  className="hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  Kontak Kami
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveModal('pembajakan')}
                  className="hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  Laporan Pembajakan
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveModal('kebijakan')}
                  className="hover:text-[#38BDF8] transition-colors cursor-pointer"
                >
                  Kebijakan
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Berlangganan Berita Terbaru */}
          <div className="lg:col-span-3">
            <h2 className="text-[15px] font-bold text-white mb-4">Berlangganan Berita Terbaru</h2>
            <form onSubmit={handleSubscribe} noValidate>
              <div className="flex items-center bg-white rounded-xl p-1.5 shadow-sm focus-within:ring-2 focus-within:ring-[#0073E6]">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Masukan email"
                  aria-label="Alamat email untuk berlangganan berita"
                  className="flex-1 min-w-0 px-3 py-2 text-sm text-[#1F2937] placeholder:text-[#596574] bg-transparent focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Kirim langganan email"
                  className="w-10 h-10 rounded-lg bg-[#0073E6] hover:bg-[#005EC0] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              {errorMsg && <p className="mt-2 text-xs text-rose-300">{errorMsg}</p>}
              {subscribed && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  Terima kasih! Anda berhasil berlangganan Berita Kini.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Info Modal for Bantuan links */}
      {activeModal && HELP_TOPICS[activeModal] && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="bg-white text-[#1F2937] rounded-2xl max-w-md w-full p-6 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <h4 className="text-lg font-bold">{HELP_TOPICS[activeModal].title}</h4>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Tutup dialog"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-sm text-[#4B5563] leading-relaxed">
              {HELP_TOPICS[activeModal].body}
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2 rounded-lg bg-[#0090FF] hover:bg-[#0077D6] text-white text-sm font-semibold cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
