import type { Metadata, Viewport } from "next";
import { ToastViewport } from "@/components/toast";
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
  themeColor: "#f6f2e9",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700&display=swap" />
      </head>
      <body suppressHydrationWarning>
        <a className="skip-link" href="#main-content">رفتن به محتوای اصلی</a>
        {children}
        <ToastViewport />
      </body>
    </html>
  );
}
