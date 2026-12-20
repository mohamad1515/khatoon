import Link from "next/link";
import { Icon } from "@/components/icons";
import { absoluteUrl } from "@/lib/seo";

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: absoluteUrl(item.href) } : {}),
    })),
  };
  return (
    <>
      <nav className="breadcrumb" aria-label="مسیر صفحه">
        {items.map((item, index) => (
          <span key={`${item.label}-${index}`} style={{ display: "contents" }}>
            {index > 0 && <Icon className="sep" name="chevron-left" size={14} />}
            {item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
          </span>
        ))}
      </nav>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
