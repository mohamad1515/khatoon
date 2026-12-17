"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import { apiRequest } from "@/lib/api";
import { refreshShopState } from "@/lib/shop-state";
import { PasswordField } from "@/components/auth/password-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { Icon } from "@/components/icons";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      await apiRequest("/auth/login", "POST", z.unknown(), { email: data.get("email"), password: data.get("password") });
      await refreshShopState();
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next && next.startsWith("/") && !next.startsWith("//") ? next : "/");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "اتصال به سرویس برقرار نشد");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-card">
      <Link className="brand auth-brand" href="/">خاتون<span>.</span></Link>
      <header>
        <span className="eyebrow">خوش برگشتی</span>
        <h1>ورود به حساب</h1>
        <p className="muted">برای ادامه و دیدن انتخاب‌های دوست‌داشتنی‌ات وارد شو.</p>
      </header>
      <form className="form-stack" onSubmit={submit} aria-busy={busy}>
        <div className="field">
          <label htmlFor="email">ایمیل</label>
          <input id="email" name="email" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" autoComplete="email"
            placeholder="name@example.com" required aria-invalid={error ? true : undefined} aria-describedby={error ? "login-error" : undefined} />
        </div>
        <PasswordField id="password" name="password" label="رمز عبور" autoComplete="current-password" placeholder="رمز عبورت را وارد کن" />
        <div className="auth-row"><Link className="link-arrow" href="/forgot-password">رمز عبور را فراموش کرده‌ای؟</Link></div>
        {error && <p id="login-error" className="form-error" role="alert"><Icon name="close" size={18} />{error}</p>}
        <SubmitButton busy={busy} busyLabel="در حال ورود…">ورود به حساب <Icon name="arrow-left" size={18} /></SubmitButton>
      </form>
      <p className="auth-switch">حساب نداری؟ <Link href="/register">ثبت‌نام</Link></p>
    </div>
  );
}
