"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { apiBaseUrl } from "@/lib/api";
import { Icon } from "@/components/icons";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">(token ? "loading" : "error");

  useEffect(() => {
    if (!token) return;
    fetch(`${apiBaseUrl}/auth/verify-email`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    }).then((response) => setStatus(response.ok ? "success" : "error")).catch(() => setStatus("error"));
  }, [token]);

  return (
    <div className="auth-card" aria-live="polite">
      <Link className="brand auth-brand" href="/">خاتون<span>.</span></Link>
      <header>
        <span className="eyebrow">تأیید حساب</span>
        <h1>{status === "success" ? "ایمیل تأیید شد" : status === "error" ? "تأیید ناموفق بود" : "در حال تأیید…"}</h1>
        {status === "loading" && <span className="spinner" role="status" aria-label="در حال تأیید" />}
        {status === "success" && <p className="alert alert--success"><Icon name="check" size={18} />ایمیل حساب شما با موفقیت تأیید شد.</p>}
        {status === "error" && <p className="form-error">پیوند تأیید معتبر نیست یا منقضی شده است.</p>}
      </header>
      {status !== "loading" && <Link className="btn btn--block" href="/account">رفتن به حساب کاربری</Link>}
    </div>
  );
}

export default function VerifyEmailPage() {
  return <Suspense fallback={<div className="auth-card" role="status" aria-busy="true"><span className="skeleton skeleton--title" /></div>}><VerifyEmailContent /></Suspense>;
}
