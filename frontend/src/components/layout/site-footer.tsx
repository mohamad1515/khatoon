import Link from "next/link";
import type { PublicStoreSettings } from "@khatoon/shared";
import type { CatalogCategory } from "@/lib/products";
import { Icon } from "@/components/icons";

export function SiteFooter({ categories, settings }: { categories: CatalogCategory[]; settings?: PublicStoreSettings | null }) {
  const description = settings?.aboutText ?? "طعم خوبِ خانه، برای هر روز. ادویه‌های خوش‌عطر، رب و چاشنی، سبزی خشک و مواد پخته با مواد اولیهٔ باکیفیت.";
  const socialLinks = [
    settings?.instagramUrl ? { href: settings.instagramUrl, label: "اینستاگرام" } : null,
    settings?.telegramUrl ? { href: settings.telegramUrl, label: "تلگرام" } : null,
    settings?.whatsappUrl ? { href: settings.whatsappUrl, label: "واتساپ" } : null,
  ].filter((entry): entry is { href: string; label: string } => entry !== null);

  return (
    <footer className="site-footer">
      <div className="container">
        <ul className="footer-trust">
          <li><Icon name="leaf" size={22} /><span>ادویه و گیاهان خشک</span></li>
          <li><Icon name="shield" size={22} /><span>محصولات منتخب خاتون</span></li>
          <li><Icon name="package" size={22} /><span>دسته‌بندی روشن و دقیق</span></li>
        </ul>
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="brand brand--light" href="/">{settings?.storeName ?? "خاتون"}<span>.</span></Link>
            <p>{description}</p>
            {settings?.contactPhone && <p className="footer-contact">تلفن تماس: {settings.contactPhone}</p>}
            {settings?.contactEmail && (
              <p className="footer-contact">ایمیل تماس: <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></p>
            )}
            {settings?.address && <p className="footer-contact">{settings.address}</p>}
            {socialLinks.length > 0 && (
              <div className="footer-social">
                {socialLinks.map((link) => (
                  <a key={link.label} href={link.href} target="_blank" rel="noreferrer noopener">{link.label}</a>
                ))}
              </div>
            )}
          </div>
          <nav aria-label="فروشگاه">
            <h2>فروشگاه</h2>
            <Link href="/products">همهٔ محصولات</Link>
            {categories.slice(0, 5).map((category) => (
              <Link key={category.slug} href={`/categories/${category.slug}`}>{category.name}</Link>
            ))}
          </nav>
          <nav aria-label="حساب کاربری">
            <h2>حساب کاربری</h2>
            <Link href="/login">ورود</Link>
            <Link href="/register">ثبت‌نام</Link>
            <Link href="/account">حساب من</Link>
            <Link href="/account/wishlist">علاقه‌مندی‌ها</Link>
          </nav>
        </div>
        <div className="footer-bottom"><span>© {settings?.storeName ?? "خاتون"} ۱۴۰۵</span><span>{settings?.tagline ?? "طعم خوبِ خانه، برای هر روز"}</span></div>
      </div>
    </footer>
  );
}
