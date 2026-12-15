"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">(token ? "loading" : "error");

  useEffect(() => {
    if (!token) {
      return;
    }
    let active = true;
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    }).then(async (response) => {
      if (active) setStatus(response.ok ? "success" : "error");
    }).catch(() => {
      if (active) setStatus("error");
    });
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <main className="auth-page">
      <Link className="brand" href="/">خاتون<span>.</span></Link>
      <section className="auth-card" aria-busy={status === "loading"}>
        <span className="eyebrow">تأیید حساب</span>
        <h1 aria-live="polite">{status === "success" ? "ایمیل تأیید شد" : status === "error" ? "تأیید ناموفق بود" : "در حال تأیید…"}</h1>
        {status === "error" && <p className="form-error" role="alert">پیوند تأیید معتبر نیست یا سرویس پاسخ نداد. می‌توانی دوباره وارد شوی و درخواست پیوند تازه کنی.</p>}
        {status !== "loading" && (
          <div className="auth-bottom">
            {status === "success" ? <Link href="/account">رفتن به حساب کاربری</Link> : <Link href="/login">ورود و درخواست پیوند تازه</Link>}
          </div>
        )}
      </section>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <main className="auth-page">
        <Link className="brand" href="/">خاتون<span>.</span></Link>
        <section className="auth-card" role="status" aria-busy="true">
          <span className="eyebrow">تأیید حساب</span>
          <h1>در حال بررسی پیوند…</h1>
        </section>
      </main>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
