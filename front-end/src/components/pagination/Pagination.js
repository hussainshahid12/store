"use client";
import React from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

const Pagination = ({ currentPage, totalPages, onPageChange, unitLabel = "Units", endLabel = "End of Collection", variant = "primary", align = "center" }) => {
  if (totalPages <= 1) return null;

  const activeClass =
    variant === "dark"
      ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20 cursor-default"
      : "bg-primary text-white shadow-lg shadow-primary/30 cursor-default";

  const handleLoadMore = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const getPages = () => {
    const pages = [];
    if (totalPages <= 6) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("...");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <nav aria-label="Pagination Navigation" className="w-full mt-20">
      {/* --- DESKTOP DESIGN (Hidden on Mobile) --- */}
      <div className={`hidden lg:flex flex-col gap-4 ${align === "end" ? "items-end" : "items-center"}`}>
        <div className="flex items-center gap-3">
          {/* Previous: round icon button */}
          <button
            onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
            className="flex items-center justify-center w-11 h-11 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-900 hover:text-white hover:border-slate-900 dark:hover:bg-primary dark:hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
          >
            <FiArrowLeft size={18} />
          </button>

          {/* Numbers: round, borderless, active = primary */}
          <div className="flex items-center gap-1.5 mx-2">
            {getPages().map((page, index) =>
              page === "..." ? (
                <span key={index} aria-hidden="true" className="w-8 text-center text-slate-400 dark:text-slate-600 font-bold">
                  …
                </span>
              ) : (
                <button
                  key={index}
                  onClick={() => onPageChange(page)}
                  aria-label={`Page ${page}`}
                  aria-current={page === currentPage ? "page" : undefined}
                  className={`w-11 h-11 rounded-full text-sm font-bold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 transition-all duration-200 ${
                    page === currentPage
                      ? activeClass
                      : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {page}
                </button>
              )
            )}
          </div>

          {/* Next: round icon button */}
          <button
            onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
            className="flex items-center justify-center w-11 h-11 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-900 hover:text-white hover:border-slate-900 dark:hover:bg-primary dark:hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-30 disabled:pointer-events-none transition-all duration-200"
          >
            <FiArrowRight size={18} />
          </button>
        </div>

        {/* Page counter */}
        <p aria-live="polite" className="text-xs font-semibold text-slate-400 dark:text-slate-500">
          Page <span className="text-slate-900 dark:text-white">{currentPage}</span> of {totalPages}
        </p>
      </div>

      {/* --- MOBILE DESIGN (Hidden on Desktop): load more, no progress bar --- */}
      <div className="lg:hidden flex flex-col items-center gap-6 px-4">
        {currentPage < totalPages ? (
          <div className="w-full max-w-xs space-y-4">
            <button
              onClick={handleLoadMore}
              className="w-full flex items-center justify-center px-6 py-4 bg-slate-900 dark:bg-primary text-white rounded-2xl shadow-2xl shadow-slate-200 dark:shadow-primary/20 active:scale-[0.98] transition-all duration-300"
            >
              <span className="text-xs font-black uppercase tracking-[0.2em]">Load More</span>
            </button>

            <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
               Viewing {currentPage} of {totalPages} {unitLabel}
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 opacity-60">
            <div className="w-12 h-12 rounded-full border-2 border-slate-100 dark:border-slate-800 flex items-center justify-center">
               <div className="w-2 h-2 bg-slate-300 dark:bg-slate-600 rounded-full" />
            </div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">
               {endLabel}
            </p>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Pagination;
