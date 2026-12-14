export default function BrandLogo({ variant = 'default', lazy = false, className = '' }) {
  const isWhite = variant === 'white';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src={isWhite ? './logo-white.png' : './logo-blue.png'}
        alt=""
        aria-hidden="true"
        width="34"
        height="34"
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
        className="w-8 h-8 sm:w-[34px] sm:h-[34px] object-contain shrink-0"
      />
      <span
        className={`text-[18px] sm:text-[19px] font-bold tracking-[-0.02em] font-display ${
          isWhite ? 'text-white' : 'text-[#1F2937]'
        }`}
      >
        Berita Kini
      </span>
    </span>
  );
}
