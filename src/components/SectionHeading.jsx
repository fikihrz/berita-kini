export default function SectionHeading({
  title,
  children,
  fullWidthSlot = false,
  className = '',
}) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 sm:gap-4 ${className}`}>
      <div className="flex items-center gap-2.5 sm:gap-3">
        <span className="h-6 sm:h-7 w-1 rounded-full bg-[#0073E6] shrink-0" aria-hidden="true" />
        <h2 className="text-[19px] sm:text-xl md:text-[22px] font-bold tracking-[-0.015em] text-[#1F2937]">
          {title}
        </h2>
      </div>
      {children ? (
        <div className={fullWidthSlot ? 'w-full sm:w-auto' : 'shrink-0'}>{children}</div>
      ) : null}
    </div>
  );
}
