"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet } from "@/lib/api";

const orderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  status: z.string(),
  paymentStatus: z.string(),
  subtotalToman: z.number(),
  discountToman: z.number(),
  couponCode: z.string().nullable(),
  shippingCostToman: z.number(),
  totalToman: z.number(),
  createdAt: z.string(),
  items: z.array(z.object({
    productSlug: z.string(),
    productName: z.string(),
    weight: z.string().nullable(),
    unitPriceToman: z.number(),
    quantity: z.number(),
    lineTotalToman: z.number(),
  })),
  shipment: z.object({
    status: z.string(),
    carrier: z.string().nullable(),
    trackingNumber: z.string().nullable(),
  }).nullable(),
});

const statusLabels: Record<string, string> = {
  pending: "در انتظار تأیید",
  confirmed: "تأیید شده",
  preparing: "در حال آماده‌سازی",
  shipped: "ارسال شده",
  delivered: "تحویل شده",
  cancelled: "لغو شده",
};

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [order, setOrder] = useState<z.infer<typeof orderSchema> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    params.then(({ id }) =>
      apiGet(`/me/orders/${encodeURIComponent(id)}`, orderSchema)
        .then(setOrder)
        .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "سفارش قابل دریافت نیست")),
    );
  }, [params]);

  if (error) return <main className="account-page"><p className="form-error" role="alert">{error}</p></main>;
  if (!order) return <main className="account-page"><p role="status">در حال دریافت سفارش…</p></main>;

  return (
    <main className="account-page">
      <Link className="back-link" href="/account">← بازگشت به سفارش‌ها</Link>
      <span className="eyebrow">جزئیات سفارش</span>
      <h1>{order.orderNumber}</h1>
      <p>{statusLabels[order.status] ?? order.status} · پرداخت: {order.paymentStatus}</p>

      <section className="account-section">
        <h2>اقلام</h2>
        <div className="account-orders">
          {order.items.map((item) => (
            <article key={item.productSlug}>
              <div>
                <strong>{item.productName}</strong>
                {item.weight && <small>{item.weight}</small>}
              </div>
              <span>تعداد {item.quantity.toLocaleString("fa-IR")}</span>
              <b>{item.lineTotalToman.toLocaleString("fa-IR")} تومان</b>
            </article>
          ))}
        </div>
      </section>

      {order.shipment && (
        <section className="account-section">
          <h2>ارسال</h2>
          <p>{order.shipment.carrier ?? "حامل هنوز ثبت نشده است"}</p>
          <p>شماره پیگیری: {order.shipment.trackingNumber ?? "هنوز صادر نشده است"}</p>
        </section>
      )}

      <section className="account-section checkout-summary">
        <div className="checkout-item"><span>جمع کالاها</span><b>{order.subtotalToman.toLocaleString("fa-IR")} تومان</b></div>
        {order.discountToman > 0 && (
          <div className="checkout-item"><span>تخفیف {order.couponCode ? `(${order.couponCode})` : ""}</span><b>-{order.discountToman.toLocaleString("fa-IR")} تومان</b></div>
        )}
        <div className="checkout-item"><span>ارسال</span><b>{order.shippingCostToman.toLocaleString("fa-IR")} تومان</b></div>
        <div className="checkout-total"><span>جمع کل</span><b>{order.totalToman.toLocaleString("fa-IR")} تومان</b></div>
      </section>
    </main>
  );
}
