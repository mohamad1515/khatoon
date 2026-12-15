"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { userProfileSchema } from "@khatoon/shared";
import { apiRequest } from "@/lib/api";
import { z } from "zod";

export default function RegisterPage() {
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
      await apiRequest("/auth/register", "POST", z.object({ user: userProfileSchema }), {
        fullName: data.get("name"),
        email: data.get("email"),
        password: data.get("password"),
      });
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
      <section className="auth-card" aria-labelledby="register-title">
        <span className="eyebrow">به جمع خاتون خوش آمدی</span>
        <h1 id="register-title">حساب تازه بساز</h1>
        <p>ساخت حساب فقط چند لحظه زمان می‌برد.</p>
        <form onSubmit={submit} aria-busy={busy}>
          <label htmlFor="name">نام و نام خانوادگی</label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            placeholder="نام کاملت"
            minLength={2}
            maxLength={120}
            required
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "register-error" : undefined}
          />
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
            aria-describedby={error ? "register-error" : undefined}
          />
          <label htmlFor="password">رمز عبور</label>
          <div className="password-field">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={10}
              maxLength={128}
              placeholder="حداقل ۱۰ کاراکتر"
              required
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "register-error password-help" : "password-help"}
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
          <p id="password-help" className="auth-help">رمز عبور حداقل ۱۰ کاراکتر باشد.</p>
          {error && <p id="register-error" className="form-error" role="alert">{error}</p>}
          <button className="primary" type="submit" disabled={busy}>
            {busy ? "در حال ساخت حساب…" : "ساخت حساب"}
            <span aria-hidden="true">←</span>
          </button>
        </form>
        <div className="auth-bottom">
          <span>قبلاً حساب ساخته‌ای؟ <Link href="/login">وارد شو</Link></span>
        </div>
      </section>
      <span className="auth-foot">طعم خوبِ خانه، برای هر روز</span>
    </main>
  );
}
