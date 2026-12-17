"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { userProfileSchema } from "@khatoon/shared";
import { apiRequest } from "@/lib/api";
import { refreshShopState } from "@/lib/shop-state";
import { z } from "zod";
import { PasswordField } from "@/components/auth/password-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { Icon } from "@/components/icons";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    if (data.get("password") !== data.get("confirm")) {
      setConfirmError("رمز عبور و تکرار آن یکسان نیستند.");
      return;
    }
    setConfirmError("");
    setBusy(true);
    try {
      await apiRequest("/auth/register", "POST", z.object({ user: userProfileSchema }), {
        fullName: data.get("name"),
        email: data.get("email"),
        password: data.get("password"),
      });
      await refreshShopState();
      router.push("/");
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
        <span className="eyebrow">به جمع خاتون خوش آمدی</span>
        <h1>حساب تازه بساز</h1>
        <p className="muted">ساخت حساب فقط چند لحظه زمان می‌برد.</p>
      </header>
      <form className="form-stack" onSubmit={submit} aria-busy={busy}>
        <div className="field">
          <label htmlFor="name">نام و نام خانوادگی</label>
          <input id="name" name="name" autoComplete="name" placeholder="نام کاملت" minLength={2} maxLength={120} required />
        </div>
        <div className="field">
          <label htmlFor="email">ایمیل</label>
          <input id="email" name="email" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" autoComplete="email" placeholder="name@example.com" required />
        </div>
        <PasswordField id="password" name="password" label="رمز عبور" autoComplete="new-password" minLength={10} maxLength={128} placeholder="حداقل ۱۰ کاراکتر" hint="رمز عبور حداقل ۱۰ کاراکتر باشد." />
        <PasswordField id="confirm" name="confirm" label="تکرار رمز عبور" autoComplete="new-password" minLength={10} maxLength={128} placeholder="رمز عبور را دوباره وارد کن" error={confirmError} />
        {error && <p id="register-error" className="form-error" role="alert"><Icon name="close" size={18} />{error}</p>}
        <SubmitButton busy={busy} busyLabel="در حال ساخت حساب…">ساخت حساب <Icon name="arrow-left" size={18} /></SubmitButton>
      </form>
      <p className="auth-switch">قبلاً حساب ساخته‌ای؟ <Link href="/login">وارد شو</Link></p>
    </div>
  );
}
