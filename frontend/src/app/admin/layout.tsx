import type { ReactNode } from "react";
import { AdminNavigation } from "@/components/admin-navigation";
import { StoreShell } from "@/components/store-shell";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <StoreShell>
      <div className="admin-shell">
        <AdminNavigation />
        {children}
      </div>
    </StoreShell>
  );
}
