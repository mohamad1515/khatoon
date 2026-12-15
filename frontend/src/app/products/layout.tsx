import type { ReactNode } from "react";
import { StoreShell } from "@/components/store-shell";

export default function ProductsLayout({ children }: { children: ReactNode }) {
  return <StoreShell>{children}</StoreShell>;
}
