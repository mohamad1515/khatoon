"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), password: data.get("password") }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message ?? "ورود انجام نشد");
      router.push("/");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "اتصال به سرویس برقرار نشد");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="brand" href="/">خاتون<span>.</span></Link>
      <section className="auth-card" aria-labelledby="login-title">
        <span className="eyebrow">خوش برگشتی</span>
        <h1 id="login-title">ورود به حساب</h1>
        <p>برای ادامه و دیدن انتخاب‌های دوست‌داشتنی‌ات وارد شو.</p>
        <form onSubmit={submit} aria-busy={busy}>
          <label htmlFor="email">ایمیل</label>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="email"
            placeholder="name@example.com"
            required
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "login-error" : undefined}
          />
          <label htmlFor="password">رمز عبور</label>
          <div className="password-field">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="رمز عبورت را وارد کن"
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "login-error" : undefined}
            />
            <button
              className="password-toggle"
              type="button"
              aria-label={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? "پنهان" : "نمایش"}
            </button>
          </div>
          {error && <p id="login-error" className="form-error" role="alert">{error}</p>}
          <button className="primary" type="submit" disabled={busy}>
            {busy ? "در حال ورود…" : "ورود به حساب"}
            <span aria-hidden="true">←</span>
          </button>
        </form>
        <div className="auth-bottom">
          <Link href="/forgot-password">رمز عبور را فراموش کرده‌ای؟</Link>
          <span>حساب نداری؟ <Link href="/register">ثبت‌نام کن</Link></span>
        </div>
      </section>
      <span className="auth-foot">طعم خوبِ خانه، برای هر روز</span>
    </main>
  );
}
