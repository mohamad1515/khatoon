import Link from "next/link";
import { Icon } from "@/components/icons";
import { formatNumber } from "@/lib/format";

function getItems(current: number, total: number): Array<number | "gap"> {
  const pages = new Set([1, total]);
  for (let page = Math.max(2, current - 1); page <= Math.min(total - 1, current + 1); page += 1) pages.add(page);
  const sorted = Array.from(pages).sort((a, b) => a - b);
  return sorted.flatMap((page, index) => {
    const previous = sorted[index - 1];
    return previous && page - previous > 1 ? ["gap" as const, page] : [page];
  });
}

export function Pagination({ page, totalPages, href }: { page: number; totalPages: number; href: (page: number) => string }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="صفحه‌بندی محصولات">
      {page > 1 && (
        <Link className="page-step" href={href(page - 1)} rel="prev"><Icon name="chevron-right" size={16} /> قبلی</Link>
      )}
      {getItems(page, totalPages).map((item, index) => item === "gap" ? (
        <span className="page-gap" key={`gap-${index}`} aria-hidden="true">…</span>
      ) : (
        <Link key={item} href={href(item)} aria-label={`صفحهٔ ${formatNumber(item)}`} aria-current={item === page ? "page" : undefined}>
          {formatNumber(item)}
        </Link>
      ))}
      {page < totalPages && (
        <Link className="page-step" href={href(page + 1)} rel="next">بعدی <Icon name="chevron-left" size={16} /></Link>
      )}
    </nav>
  );
}
