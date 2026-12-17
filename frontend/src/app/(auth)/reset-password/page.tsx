"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { z } from "zod";
import { apiRequest } from "@/lib/api";
import { PasswordField } from "@/components/auth/password-field";
import { SubmitButton } from "@/components/auth/submit-button";
import { Icon } from "@/components/icons";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("/auth/reset-password", "POST", z.unknown(), { token, password: form.get("password") });
      setSuccess(true);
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
        <span className="eyebrow">رمز تازه</span>
        <h1>بازنشانی رمز عبور</h1>
      </header>
      {success ? (
        <>
          <p className="alert alert--success" role="status"><Icon name="check" size={18} />رمز عبور تغییر کرد. حالا می‌توانی وارد شوی.</p>
          <Link className="btn btn--block" href="/login">ورود به حساب</Link>
        </>
      ) : (
        <form className="form-stack" onSubmit={submit} aria-busy={busy}>
          {!token && <p className="form-error" role="alert">پیوند بازنشانی معتبر نیست. دوباره درخواست بازیابی بده.</p>}
          <PasswordField id="password" name="password" label="رمز عبور تازه" autoComplete="new-password" minLength={10} maxLength={128} hint="رمز عبور حداقل ۱۰ کاراکتر باشد." />
          {error && <p className="form-error" role="alert"><Icon name="close" size={18} />{error}</p>}
          <SubmitButton busy={busy} busyLabel="در حال تغییر…" disabled={!token}>تغییر رمز عبور</SubmitButton>
        </form>
      )}
      <p className="auth-switch"><Link href="/login">ورود به حساب</Link></p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="auth-card" role="status" aria-busy="true"><span className="skeleton skeleton--title" /></div>}><ResetPasswordForm /></Suspense>;
}
