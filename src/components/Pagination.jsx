import { ArrowLeft, ArrowRight } from 'lucide-react';

function buildPageRange(currentPage, totalPages, compact = false) {
  if (compact) {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 2) {
      return [1, 2, 3, '...', totalPages];
    }
    if (currentPage >= totalPages - 1) {
      return [1, '...', totalPages - 2, totalPages - 1, totalPages];
    }
    return [1, '...', currentPage, '...', totalPages];
  }

  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, '...', totalPages - 1, totalPages];
  }
  if (currentPage >= totalPages - 2) {
    return [1, 2, '...', totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
}

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}) {
  if (totalItems === 0) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);
  const desktopPages = buildPageRange(currentPage, totalPages, false);
  const mobilePages = buildPageRange(currentPage, totalPages, true);

  return (
    <div className="mt-8 sm:mt-10 pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
      <p className="text-xs sm:text-[13px] text-[#596574] text-center sm:text-left">
        Showing <span className="font-medium text-[#374151]">{start}</span> to{' '}
        <span className="font-medium text-[#374151]">{end}</span> of{' '}
        <span className="font-medium text-[#374151]">{totalItems}</span> results
      </p>

      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman"
          className="w-full sm:w-auto flex items-center justify-center sm:justify-end gap-1 sm:gap-1.5"
        >
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Halaman sebelumnya"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium text-[#526071] hover:text-[#0090FF] hover:bg-gray-100 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          {/* Compact mobile page list (guarantees zero overflow on 320px-375px screens) */}
          <div className="flex sm:hidden items-center gap-1">
            {mobilePages.map((item, idx) =>
              item === '...' ? (
                <span
                  key={`m-ellipsis-${idx}`}
                  className="w-6 h-8 flex items-center justify-center text-xs text-[#596574] select-none"
                >
                  ...
                </span>
              ) : (
                <button
                  key={`m-${item}`}
                  type="button"
                  onClick={() => onPageChange(item)}
                  aria-current={item === currentPage ? 'page' : undefined}
                  className={`min-w-[32px] h-8 px-1.5 rounded-lg text-xs font-medium flex items-center justify-center transition-colors cursor-pointer ${
                      item === currentPage
                        ? 'bg-[#0073E6] text-white font-semibold shadow-xs'
                        : 'text-[#4B5563] hover:bg-gray-100 hover:text-[#1F2937]'
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>

          {/* Full desktop page list */}
          <div className="hidden sm:flex items-center gap-1">
            {desktopPages.map((item, idx) =>
              item === '...' ? (
                <span
                  key={`d-ellipsis-${idx}`}
                  className="w-8 h-8 flex items-center justify-center text-[13px] text-[#596574] select-none"
                >
                  ...
                </span>
              ) : (
                <button
                  key={`d-${item}`}
                  type="button"
                  onClick={() => onPageChange(item)}
                  aria-current={item === currentPage ? 'page' : undefined}
                  className={`w-8 h-8 rounded-lg text-[13px] font-medium flex items-center justify-center transition-colors cursor-pointer ${
                      item === currentPage
                        ? 'bg-[#0073E6] text-white font-semibold shadow-xs'
                        : 'text-[#4B5563] hover:bg-gray-100 hover:text-[#1F2937]'
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>

          <button
            type="button"
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Halaman berikutnya"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs sm:text-[13px] font-medium text-[#526071] hover:text-[#0090FF] hover:bg-gray-100 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer shrink-0"
          >
            <span className="hidden sm:inline">Next</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
}
