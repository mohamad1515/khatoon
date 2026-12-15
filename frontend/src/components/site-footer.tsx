import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <Link className="brand" href="/">خاتون<span>.</span></Link>
          <p>ادویه‌ها، سبزیجات خشک و چاشنی‌هایی برای آشپزی هر روز.</p>
        </div>
        <nav aria-label="پیوندهای فروشگاه">
          <h2>فروشگاه</h2>
          <Link href="/products">همهٔ محصولات</Link>
          <Link href="/#collections">دسته‌بندی‌ها</Link>
        </nav>
        <nav aria-label="حساب کاربری">
          <h2>حساب کاربری</h2>
          <Link href="/account">حساب من</Link>
          <Link href="/account/wishlist">علاقه‌مندی‌ها</Link>
          <Link href="/checkout">سبد خرید</Link>
        </nav>
      </div>
      <div className="site-footer-bottom">
        <span>© خاتون</span>
        <span>طعم خوبِ خانه، برای هر روز</span>
      </div>
    </footer>
  );
}
