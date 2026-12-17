import Link from "next/link";
import type { CatalogCategory } from "@/lib/products";
import { Icon } from "@/components/icons";

export function SiteFooter({ categories }: { categories: CatalogCategory[] }) {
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
            <Link className="brand brand--light" href="/">خاتون<span>.</span></Link>
            <p>طعم خوبِ خانه، برای هر روز. ادویه‌های خوش‌عطر، رب و چاشنی، سبزی خشک و مواد پخته با مواد اولیهٔ باکیفیت.</p>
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
        <div className="footer-bottom"><span>© خاتون ۱۴۰۵</span><span>طعم خوبِ خانه، برای هر روز</span></div>
      </div>
    </footer>
  );
}
