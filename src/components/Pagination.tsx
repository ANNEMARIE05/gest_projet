import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20],
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(totalItems, safePage * pageSize);

  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <div className="px-4 sm:px-5 py-3.5 border-t border-[#F0F1F7] bg-[#FAFBFD] flex flex-wrap items-center justify-between gap-3 text-[12.5px]">
      <div className="flex items-center gap-3 text-[#6B7280] tabular-nums">
        <span>
          Affichage de <strong className="text-[#14151F]">{startIndex}</strong>–
          <strong className="text-[#14151F]">{endIndex}</strong> sur{' '}
          <strong className="text-[#14151F]">{totalItems}</strong>
        </span>

        {onPageSizeChange && (
          <div className="flex items-center gap-1.5">
            <span className="text-[#9CA3AF]">·</span>
            <select
              aria-label="Éléments par page"
              value={pageSize}
              onChange={(e) => {
                onPageSizeChange(Number(e.target.value));
                onPageChange(1);
              }}
              className="bg-white border border-[#E5E7F2] rounded-md px-2 py-1 text-[12px] font-medium text-[#3F4354] focus:outline-none focus:border-[#6D6AF4] cursor-pointer"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} / page
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Page précédente"
          className="px-2.5 py-1.5 rounded-md border border-[#E5E7F2] bg-white text-[#54586A] hover:bg-[#F3F4FA] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 text-xs font-medium cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Précédent</span>
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`min-w-[30px] h-[30px] px-2 rounded-md text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
              p === safePage
                ? 'bg-[#6D6AF4] text-white'
                : 'bg-white border border-[#E5E7F2] text-[#54586A] hover:bg-[#F3F4FA]'
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Page suivante"
          className="px-2.5 py-1.5 rounded-md border border-[#E5E7F2] bg-white text-[#54586A] hover:bg-[#F3F4FA] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1 text-xs font-medium cursor-pointer"
        >
          <span className="hidden sm:inline">Suivant</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
