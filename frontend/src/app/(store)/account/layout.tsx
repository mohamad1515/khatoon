import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AccountNav } from "@/components/layout/account-nav";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="page container account-layout">
      <AccountNav />
      <div className="account-content">{children}</div>
    </div>
  );
}
