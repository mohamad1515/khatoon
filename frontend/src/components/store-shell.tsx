"use client";

import type { ReactNode } from "react";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function StoreShell({
  children,
  onCartOpen,
  cartOpen,
}: {
  children: ReactNode;
  onCartOpen?: () => void;
  cartOpen?: boolean;
}) {
  return (
    <div className="store-shell">
      <a className="skip-link" href="#main-content">رفتن به محتوای اصلی</a>
      <SiteHeader onCartOpen={onCartOpen} cartOpen={cartOpen} />
      <div id="main-content" tabIndex={-1}>{children}</div>
      <SiteFooter />
    </div>
  );
}
