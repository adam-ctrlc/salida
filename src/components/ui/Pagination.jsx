'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import ChevronLeft from "@material-symbols/svg-400/rounded/chevron_left.svg";
import ChevronRight from "@material-symbols/svg-400/rounded/chevron_right.svg";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Pagination({
  currentPage,
  totalPages,
  hasNextPage,
  hasPreviousPage,
  // Without it, pages are links that change the address.
  onPageChange,
  className,
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createPageURL = (pageNumber) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', pageNumber.toString());
    return `${pathname}?${params.toString()}`;
  };

  const maxPagesToShow = 5;
  const getPageNumbers = () => {
    const pageNumbers = [];

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      let startPage = Math.max(1, currentPage - 1);
      let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);

      if (endPage - startPage < maxPagesToShow - 1) {
        startPage = Math.max(1, endPage - maxPagesToShow + 1);
      }

      if (startPage > 1) {
        pageNumbers.push(1);
        if (startPage > 2) pageNumbers.push('...');
      }

      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }

      if (endPage < totalPages) {
        if (endPage < totalPages - 1) pageNumbers.push('...');
        pageNumbers.push(totalPages);
      }
    }

    return pageNumbers;
  };

  if (totalPages <= 1) return null;

  const renderArrow = (label, Icon, page, enabled) => (
    <Button
      asChild={enabled && !onPageChange}
      disabled={!enabled}
      onClick={onPageChange && (() => onPageChange(page))}
      variant="ghost"
      size="icon"
      aria-label={label}
      data-tooltip={label}
      className="size-9 rounded-full text-gray-400 hover:bg-white/5 hover:text-white disabled:opacity-20 sm:size-10"
    >
      {enabled && !onPageChange ? (
        <Link href={createPageURL(page)}>
          <Icon className="size-6" />
        </Link>
      ) : (
        <Icon className="size-6" />
      )}
    </Button>
  );

  return (
    <div className={cn('flex items-center justify-center my-12', className)}>
      <nav className='flex items-center gap-0.5 sm:gap-2 bg-[#121212]/60 backdrop-blur-xl p-1.5 sm:p-2 rounded-full border border-white/10'>
        {renderArrow("Previous Page", ChevronLeft, currentPage - 1, hasPreviousPage)}

        {/* Page numbers */}
        <div className="flex items-center gap-0.5 sm:gap-1">
          {getPageNumbers().map((pageNumber, index) =>
            pageNumber === '...' ? (
              <span key={`ellipsis-${index}`} className='w-4 sm:w-10 text-center text-gray-500'>
                ...
              </span>
            ) : currentPage === pageNumber ? (
              <Button
                key={pageNumber}
                aria-current="page"
                className='h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-violet-600 hover:bg-violet-700 text-white font-bold shadow-lg shadow-violet-900/20'
              >
                {pageNumber}
              </Button>
            ) : (
              <Button
                key={pageNumber}
                asChild={!onPageChange}
                onClick={onPageChange && (() => onPageChange(pageNumber))}
                variant="ghost"
                aria-label={`Page ${pageNumber}`}
                className={cn(
                  'h-9 w-9 sm:h-10 sm:w-10 rounded-full text-gray-400 hover:text-white hover:bg-white/5',
                  // Phones only have room for the neighbours and the first and last page
                  totalPages > maxPagesToShow &&
                    Math.abs(pageNumber - currentPage) > 1 &&
                    pageNumber !== 1 &&
                    pageNumber !== totalPages &&
                    'max-sm:hidden'
                )}
              >
                {onPageChange ? pageNumber : <Link href={createPageURL(pageNumber)}>{pageNumber}</Link>}
              </Button>
            )
          )}
        </div>

        {renderArrow("Next Page", ChevronRight, currentPage + 1, hasNextPage)}
      </nav>
    </div>
  );
}
