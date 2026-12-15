"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { orderStatusUpdateSchema } from "@khatoon/shared";
import { z } from "zod";
import { apiGet, apiRequest } from "@/lib/api";
import { PageState } from "@/components/page-state";

const orderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  status: z.enum(["pending", "confirmed", "preparing", "shipped", "delivered", "cancelled"]),
  paymentStatus: z.enum(["unpaid", "paid", "refunded", "failed"]),
  subtotalToman: z.number(),
  shippingCostToman: z.number(),
  totalToman: z.number(),
  createdAt: z.string(),
  customer: z.object({ fullName: z.string(), email: z.string() }).nullable(),
  address: z.object({
    recipientName: z.string(),
    phone: z.string(),
    province: z.string(),
    city: z.string(),
    postalCode: z.string(),
    addressLine: z.string(),
  }).nullable(),
  items: z.array(z.object({
    productSlug: z.string(),
    productName: z.string(),
    weight: z.string().nullable(),
    unitPriceToman: z.number(),
    quantity: z.number(),
    lineTotalToman: z.number(),
  })),
  shipment: z.object({
    carrier: z.string().nullable(),
    trackingNumber: z.string().nullable(),
  }).nullable(),
});
const ordersSchema = z.array(orderSchema);
const updateResultSchema = z.object({
  id: z.string(),
  status: orderSchema.shape.status,
  paymentStatus: orderSchema.shape.paymentStatus,
});
type AdminOrder = z.infer<typeof orderSchema>;

const statusLabels: Record<AdminOrder["status"], string> = {
  pending: "در انتظار تأیید",
  confirmed: "تأیید شده",
  preparing: "در حال آماده‌سازی",
  shipped: "ارسال شده",
  delivered: "تحویل شده",
  cancelled: "لغو شده",
};
const paymentLabels: Record<AdminOrder["paymentStatus"], string> = {
  unpaid: "پرداخت‌نشده",
  paid: "پرداخت‌شده",
  refunded: "بازپرداخت‌شده",
  failed: "ناموفق",
};

function getLoadError(cause: unknown): string {
  if (!(cause instanceof Error)) return "دریافت سفارش‌ها ناموفق بود.";
  if (cause.message.includes("(401)")) return "برای مدیریت سفارش‌ها باید وارد حساب مدیر شوید.";
  if (cause.message.includes("(403)")) return "حساب شما مجوز مشاهدهٔ سفارش‌های مدیریتی را ندارد.";
  return cause.message;
}

function fetchOrders() {
  return apiGet("/admin/orders", ordersSchema);
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);
  const [savingOrderId, setSavingOrderId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function loadOrders() {
    setLoading(true);
    setError("");
    setLoadFailed(false);
    setAccessDenied(false);
    fetchOrders().then((result) => {
      setOrders(result);
      setError("");
      setLoadFailed(false);
      setAccessDenied(false);
    }).catch((cause: unknown) => {
      setError(getLoadError(cause));
      setLoadFailed(true);
      if (cause instanceof Error && (cause.message.includes("(401)") || cause.message.includes("(403)"))) {
        setAccessDenied(true);
      }
    }).finally(() => {
      setLoading(false);
    });
  }

  useEffect(() => {
    let active = true;
    fetchOrders().then((result) => {
      if (active) setOrders(result);
    }).catch((cause: unknown) => {
      if (!active) return;
      setError(getLoadError(cause));
      setLoadFailed(true);
      if (cause instanceof Error && (cause.message.includes("(401)") || cause.message.includes("(403)"))) {
        setAccessDenied(true);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const visibleOrders = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    if (!term) return orders;
    return orders.filter((order) =>
      order.orderNumber.toLocaleLowerCase().includes(term)
      || order.customer?.fullName.toLocaleLowerCase().includes(term)
      || order.customer?.email.toLocaleLowerCase().includes(term),
    );
  }, [orders, search]);

  async function updateOrder(event: FormEvent<HTMLFormElement>, order: AdminOrder) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError("");
    setNotice("");

    let input: z.infer<typeof orderStatusUpdateSchema>;
    try {
      input = orderStatusUpdateSchema.parse({
        status: formData.get("status"),
        paymentStatus: formData.get("paymentStatus"),
        carrier: String(formData.get("carrier") ?? "").trim() || undefined,
        trackingNumber: String(formData.get("trackingNumber") ?? "").trim() || undefined,
      });
    } catch (cause) {
      setError(cause instanceof z.ZodError
        ? cause.issues.map((issue) => issue.message).join("، ")
        : "اطلاعات سفارش معتبر نیست.");
      return;
    }

    setSavingOrderId(order.id);
    try {
      await apiRequest(
        `/admin/orders/${encodeURIComponent(order.id)}/status`,
        "PATCH",
        updateResultSchema,
        input,
      );
      setNotice(`سفارش ${order.orderNumber} به‌روزرسانی شد.`);
      try {
        setOrders(await apiGet("/admin/orders", ordersSchema));
      } catch {
        setError("وضعیت ذخیره شد، اما تازه‌سازی فهرست ناموفق بود. صفحه را دوباره بارگذاری کنید.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "به‌روزرسانی سفارش ناموفق بود.");
    } finally {
      setSavingOrderId("");
    }
  }

  if (!loading && accessDenied) {
    return (
      <main className="admin-page">
        <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
        <h1>مدیریت سفارش‌ها</h1>
        <PageState kind="error" title="دسترسی به سفارش‌ها ممکن نیست" description={error}>
          <Link className="admin-secondary" href="/login">ورود به حساب مدیر</Link>
        </PageState>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <Link className="back-link" href="/account">← بازگشت به حساب کاربری</Link>
      <span className="eyebrow">مدیریت فروشگاه</span>
      <h1>مدیریت سفارش‌ها</h1>
      <p>تغییر وضعیت‌ها با قواعد مجاز سفارش انجام می‌شود؛ ارسال پس از تأیید پرداخت و لغو سفارش پرداخت‌شده پس از بازپرداخت ممکن است.</p>

      {error && !loadFailed && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="admin-notice" role="status">{notice}</p>}

      <section className="admin-panel">
        <div className="admin-list-head">
          <h2>سفارش‌ها</h2>
          <label>
            جستجو
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="شماره سفارش، نام یا ایمیل مشتری"
            />
          </label>
        </div>
        {loading ? <PageState kind="loading" title="در حال دریافت سفارش‌ها" /> : loadFailed ? (
          <PageState kind="error" title="سفارش‌ها در دسترس نیستند" description={error}>
            <button className="primary" type="button" onClick={loadOrders}>تلاش دوباره</button>
          </PageState>
        ) : visibleOrders.length === 0 ? (
          <PageState
            kind="empty"
            title={orders.length ? "سفارشی با این جستجو پیدا نشد" : "هنوز سفارشی ثبت نشده"}
            description={orders.length ? "شمارهٔ سفارش، نام یا ایمیل دیگری را جستجو کن." : "سفارش‌های مشتریان بعد از ثبت در این بخش نمایش داده می‌شوند."}
          >
            {orders.length
              ? <button className="admin-secondary" type="button" onClick={() => setSearch("")}>پاک‌کردن جستجو</button>
              : <Link className="admin-secondary" href="/admin/catalog">رفتن به کاتالوگ</Link>}
          </PageState>
        ) : (
          <div className="admin-orders-list">
            {visibleOrders.map((order) => (
              <article className="admin-order-card" key={order.id} aria-busy={savingOrderId === order.id}>
                <div className="admin-order-heading">
                  <h2>{order.orderNumber}</h2>
                  <span>{statusLabels[order.status]} · {paymentLabels[order.paymentStatus]}</span>
                </div>
                <div className="admin-order-meta">
                  <span>{new Date(order.createdAt).toLocaleString("fa-IR")}</span>
                  <strong>{order.totalToman.toLocaleString("fa-IR")} تومان</strong>
                </div>

                <div className="admin-order-details">
                  <section>
                    <h3>مشتری و نشانی</h3>
                    {order.customer ? (
                      <>
                        <p>{order.customer.fullName}</p>
                        <p>{order.customer.email}</p>
                      </>
                    ) : <p>اطلاعات مشتری در دسترس نیست.</p>}
                    {order.address ? (
                      <>
                        <p>{order.address.recipientName} · {order.address.phone}</p>
                        <p>{order.address.province}، {order.address.city}، {order.address.addressLine}</p>
                        <p>کد پستی: {order.address.postalCode}</p>
                      </>
                    ) : <p>نشانی ثبت‌شده برای این سفارش در دسترس نیست.</p>}
                  </section>
                  <section>
                    <h3>اقلام سفارش</h3>
                    <ul className="admin-order-items">
                      {order.items.map((item) => (
                        <li key={item.productSlug}>
                          {item.productName}{item.weight ? ` (${item.weight})` : ""} · {item.quantity.toLocaleString("fa-IR")} عدد · {item.lineTotalToman.toLocaleString("fa-IR")} تومان
                        </li>
                      ))}
                    </ul>
                    <p>جمع کالاها: {order.subtotalToman.toLocaleString("fa-IR")} تومان · ارسال: {order.shippingCostToman.toLocaleString("fa-IR")} تومان</p>
                  </section>
                </div>

                <form className="admin-order-form" onSubmit={(event) => updateOrder(event, order)}>
                  <label>
                    وضعیت سفارش
                    <select name="status" defaultValue={order.status}>
                      {Object.entries(statusLabels).map(([status, label]) => (
                        <option key={status} value={status}>{label}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    وضعیت پرداخت
                    <select name="paymentStatus" defaultValue={order.paymentStatus}>
                      {Object.entries(paymentLabels).map(([status, label]) => (
                        <option key={status} value={status}>{label}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    شرکت حمل
                    <input name="carrier" maxLength={120} defaultValue={order.shipment?.carrier ?? ""} />
                  </label>
                  <label>
                    شماره پیگیری
                    <input name="trackingNumber" maxLength={120} defaultValue={order.shipment?.trackingNumber ?? ""} />
                  </label>
                  <button className="primary" type="submit" disabled={savingOrderId === order.id}>
                    {savingOrderId === order.id ? "در حال ذخیره…" : "ذخیرهٔ تغییرات"}
                  </button>
                </form>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
