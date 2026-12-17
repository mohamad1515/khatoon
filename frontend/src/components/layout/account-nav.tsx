"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/icons";

const items = [
  { href: "/account", label: "حساب من", icon: "user" as const, exact: true },
  { href: "/account/wishlist", label: "علاقه‌مندی‌ها", icon: "heart" as const },
  { href: "/checkout", label: "تکمیل خرید", icon: "bag" as const },
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav className="account-nav" aria-label="حساب کاربری">
      {items.map((item) => {
        const active = item.exact ? pathname === item.href || pathname.startsWith("/account/orders") : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined}><Icon name={item.icon} size={20} />{item.label}</Link>
        );
      })}
    </nav>
  );
}
