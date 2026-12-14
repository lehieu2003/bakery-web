'use client';



// ─── Pagination ───────────────────────────────────────────────────────────────
export default function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <nav
      className='flex items-center justify-center gap-2 mt-10'
      aria-label='Phân trang blog'
    >
      <button
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className='px-4 py-2 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-40 disabled:pointer-events-none'
      >
        Trước
      </button>
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onChange(p)}
          aria-current={p === page ? 'page' : undefined}
          className={`min-w-[36px] h-9 rounded-lg border text-sm font-medium transition-colors ${
            p === page
              ? 'bg-primary text-primary-foreground border-primary'
              : 'border-border text-muted-foreground hover:border-primary hover:text-primary'
          }`}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className='px-4 py-2 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:border-primary hover:text-primary transition-colors disabled:opacity-40 disabled:pointer-events-none'
      >
        Sau
      </button>
    </nav>
  );
}
