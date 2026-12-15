"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/forgot-password`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email") }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message ?? "درخواست بازیابی انجام نشد");
      setSent(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "اتصال به سرویس برقرار نشد");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="brand" href="/">خاتون<span>.</span></Link>
      <section className="auth-card">
        <span className="eyebrow">بازیابی رمز</span>
        <h1>رمزت را فراموش کردی؟</h1>
        {sent ? (
          <p role="status">اگر حسابی با این ایمیل وجود داشته باشد، دستور بازیابی برای آن آماده می‌شود.</p>
        ) : (
          <form onSubmit={submit} aria-busy={busy}>
            <label htmlFor="email">ایمیل</label>
            <input id="email" name="email" type="email" required autoComplete="email" />
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary" type="submit" aria-busy={busy} disabled={busy}>{busy ? "در حال بررسی…" : "درخواست بازیابی"}</button>
          </form>
        )}
        <div className="auth-bottom"><Link href="/login">بازگشت به ورود</Link></div>
      </section>
    </main>
  );
}
