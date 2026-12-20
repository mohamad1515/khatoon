export const siteName = "خاتون";
export const siteDescription = "فروشگاه محصولات غذایی خانگی خاتون؛ ادویه‌های خوش‌عطر، رب و چاشنی، سبزی قرمه‌سبزی و مواد پخته با مواد اولیهٔ باکیفیت.";
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
export const defaultTitle = `${siteName} | طعم خوبِ خانه`;
export const defaultOpenGraph = {
  title: defaultTitle,
  description: siteDescription,
  siteName,
  locale: "fa_IR",
  type: "website" as const,
};
export const defaultTwitter = {
  card: "summary_large_image" as const,
  title: defaultTitle,
  description: siteDescription,
};

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
