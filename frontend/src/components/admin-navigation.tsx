"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const adminLinks = [
  { href: "/admin/catalog", label: "کاتالوگ" },
  { href: "/admin/orders", label: "سفارش‌ها" },
  { href: "/admin/users", label: "کاربران" },
  { href: "/admin/reports", label: "گزارش‌ها" },
  { href: "/admin/coupons", label: "کوپن و تخفیف" },
];

export function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav className="admin-section-nav" aria-label="بخش‌های مدیریت فروشگاه">
      {adminLinks.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
