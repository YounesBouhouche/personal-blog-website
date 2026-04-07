import { Button } from "@/components/ui/button";

interface PaginationProps {
  currentPage: number;
  lastPage: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ currentPage, lastPage, onPageChange }: PaginationProps) {
  if (lastPage <= 1) {
    return null;
  }

  const pages = Array.from({ length: lastPage }, (_, index) => index + 1).slice(Math.max(0, currentPage - 3), Math.max(5, currentPage + 2));

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" disabled={currentPage <= 1} onClick={() => onPageChange(currentPage - 1)}>
        Previous
      </Button>
      {pages.map((page) => (
        <Button key={page} variant={page === currentPage ? "default" : "outline"} onClick={() => onPageChange(page)}>
          {page}
        </Button>
      ))}
      <Button variant="outline" disabled={currentPage >= lastPage} onClick={() => onPageChange(currentPage + 1)}>
        Next
      </Button>
    </div>
  );
}
