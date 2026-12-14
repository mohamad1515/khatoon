import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "خاتون | طعم خوبِ خانه", template: "%s | خاتون" },
  description: "فروشگاه محصولات غذایی خانگی خاتون؛ ادویه‌های خوش‌عطر، رب و چاشنی، سبزی قرمه‌سبزی و مواد پخته با مواد اولیهٔ باکیفیت.",
  openGraph: { title: "خاتون | طعم خوبِ خانه", description: "محصولات خانگی و چاشنی‌های باکیفیت خاتون.", locale: "fa_IR", type: "website" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fa" dir="rtl"><body>{children}</body></html>;
}
