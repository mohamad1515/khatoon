"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "داشبورد", exact: true },
  { href: "/admin/catalog", label: "کاتالوگ" },
  { href: "/admin/orders", label: "سفارش‌ها" },
  { href: "/admin/coupons", label: "کوپن و تخفیف" },
  { href: "/admin/settings", label: "تنظیمات فروشگاه" },
  { href: "/admin/banners", label: "بنرهای کمپین" },
  { href: "/admin/reviews", label: "نظرات" },
  { href: "/admin/questions", label: "پرسش‌ها" },
  { href: "/admin/users", label: "کاربران" },
  { href: "/admin/reports", label: "گزارش‌ها" },
  { href: "/admin/audit-logs", label: "گزارش تغییرات" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="admin-nav" aria-label="منوی مدیریت">
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}