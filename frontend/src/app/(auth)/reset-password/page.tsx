"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: searchParams.get("token"), password: form.get("password") }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message ?? "بازنشانی رمز انجام نشد");
      setSuccess(true);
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
        <span className="eyebrow">رمز تازه</span>
        <h1>بازنشانی رمز عبور</h1>
        {success ? <p role="status">رمز عبور تغییر کرد. حالا می‌توانی وارد شوی.</p> : (
          <form onSubmit={submit}>
            <label htmlFor="password">رمز عبور تازه</label>
            <input id="password" name="password" type="password" minLength={10} maxLength={128} required autoComplete="new-password" />
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary" type="submit" disabled={busy || !searchParams.get("token")}>{busy ? "در حال تغییر…" : "تغییر رمز عبور"}</button>
          </form>
        )}
        <div className="auth-bottom"><Link href="/login">ورود به حساب</Link></div>
      </section>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<main className="auth-page"><p role="status">در حال بارگذاری…</p></main>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
