import type { Metadata, Viewport } from "next";
import "./tokens.css";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "خاتون | طعم خوبِ خانه", template: "%s | خاتون" },
  description: "فروشگاه محصولات غذایی خانگی خاتون؛ ادویه‌های خوش‌عطر، رب و چاشنی، سبزی قرمه‌سبزی و مواد پخته با مواد اولیهٔ باکیفیت.",
  openGraph: { title: "خاتون | طعم خوبِ خانه", description: "محصولات خانگی و چاشنی‌های باکیفیت خاتون.", locale: "fa_IR", type: "website" },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F2E9" },
    { media: "(prefers-color-scheme: dark)", color: "#263D32" },
  ],
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fa" dir="rtl"><body suppressHydrationWarning>{children}</body></html>;
}
