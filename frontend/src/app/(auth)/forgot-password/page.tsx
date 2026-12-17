"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiRequest } from "@/lib/api";
import { SubmitButton } from "@/components/auth/submit-button";
import { Icon } from "@/components/icons";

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
      await apiRequest("/auth/forgot-password", "POST", z.unknown(), { email: form.get("email") });
      setSent(true);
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
        <span className="eyebrow">بازیابی رمز</span>
        <h1>رمزت را فراموش کردی؟</h1>
        {!sent && <p className="muted">ایمیل حسابت را وارد کن تا دستور بازیابی برایت آماده شود.</p>}
      </header>
      {sent ? (
        <p className="alert alert--success" role="status"><Icon name="check" size={18} />اگر حسابی با این ایمیل وجود داشته باشد، دستور بازیابی برای آن آماده می‌شود.</p>
      ) : (
        <form className="form-stack" onSubmit={submit} aria-busy={busy}>
          <div className="field">
            <label htmlFor="email">ایمیل</label>
            <input id="email" name="email" type="email" required autoComplete="email" placeholder="name@example.com" />
          </div>
          {error && <p className="form-error" role="alert"><Icon name="close" size={18} />{error}</p>}
          <SubmitButton busy={busy} busyLabel="در حال بررسی…">درخواست بازیابی</SubmitButton>
        </form>
      )}
      <p className="auth-switch"><Link href="/login">بازگشت به ورود</Link></p>
    </div>
  );
}
