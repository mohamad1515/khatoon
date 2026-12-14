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
    fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    }).then(async (response) => {
      setStatus(response.ok ? "success" : "error");
    }).catch(() => setStatus("error"));
  }, [token]);

  return (
    <main className="auth-page">
      <Link className="brand" href="/">خاتون<span>.</span></Link>
      <section className="auth-card">
        <span className="eyebrow">تأیید حساب</span>
        <h1>{status === "success" ? "ایمیل تأیید شد" : status === "error" ? "تأیید ناموفق بود" : "در حال تأیید…"}</h1>
        {status !== "loading" && <div className="auth-bottom"><Link href="/account">رفتن به حساب کاربری</Link></div>}
      </section>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<main className="auth-page"><p role="status">در حال بارگذاری…</p></main>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
