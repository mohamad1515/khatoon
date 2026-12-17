"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiGet } from "@/lib/api";
import { formatNumber, orderStatusLabels, orderStatusTone, paymentStatusLabels, toman } from "@/lib/format";
import { Icon } from "@/components/icons";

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

  if (error) return <div className="stack"><Link className="back-link" href="/account"><Icon name="arrow-right" size={16} /> بازگشت به حساب</Link><p className="form-error" role="alert">{error}</p></div>;
  if (!order) return <div role="status" aria-busy="true" aria-label="در حال دریافت سفارش" style={{ display: "grid", gap: 16 }}><span className="skeleton skeleton--title" /><span className="skeleton" style={{ height: 220, borderRadius: 20 }} /></div>;

  const tone = orderStatusTone(order.status);

  return (
    <div className="stack-lg">
      <Link className="back-link" href="/account"><Icon name="arrow-right" size={16} /> بازگشت به سفارش‌ها</Link>
      <header>
        <span className="eyebrow">جزئیات سفارش</span>
        <h1>{order.orderNumber}</h1>
        <p className="order-badges">
          <span className={`badge badge--${tone === "neutral" ? "plain" : tone}`}>{orderStatusLabels[order.status] ?? order.status}</span>
          <span className="badge">پرداخت: {paymentStatusLabels[order.paymentStatus] ?? order.paymentStatus}</span>
          <span className="muted">{new Date(order.createdAt).toLocaleDateString("fa-IR")}</span>
        </p>
      </header>

      <section className="card" aria-labelledby="items-title">
        <h2 id="items-title" className="card-title">اقلام</h2>
        <ul className="order-items">
          {order.items.map((item) => (
            <li key={item.productSlug}>
              <span><Link href={`/products/${item.productSlug}`}><strong>{item.productName}</strong></Link>{item.weight && <small className="muted"> {item.weight}</small>}</span>
              <span className="muted num">{formatNumber(item.quantity)} × {toman(item.unitPriceToman)}</span>
              <b className="num">{toman(item.lineTotalToman)}</b>
            </li>
          ))}
        </ul>
      </section>

      {order.shipment && (
        <section className="card" aria-labelledby="ship-title">
          <h2 id="ship-title" className="card-title">ارسال</h2>
          <p>{order.shipment.carrier ?? "حامل هنوز ثبت نشده است"}</p>
          <p className="muted">شمارهٔ پیگیری: {order.shipment.trackingNumber ?? "هنوز صادر نشده است"}</p>
        </section>
      )}

      <section className="card summary-lines" aria-label="خلاصهٔ مبلغ">
        <div><span>جمع کالاها</span><b className="num">{toman(order.subtotalToman)}</b></div>
        {order.discountToman > 0 && <div><span>تخفیف {order.couponCode ? `(${order.couponCode})` : ""}</span><b className="num">−{toman(order.discountToman)}</b></div>}
        <div><span>ارسال</span><b className="num">{toman(order.shippingCostToman)}</b></div>
        <div className="summary-total"><span>جمع کل</span><b className="num">{toman(order.totalToman)}</b></div>
      </section>
    </div>
  );
}
