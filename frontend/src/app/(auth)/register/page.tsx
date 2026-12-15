"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
export default function RegisterPage() {
 const router=useRouter(); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const [showPassword,setShowPassword]=useState(false);
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();setBusy(true);setError("");const data=new FormData(event.currentTarget);try{const response=await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/register`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({fullName:data.get("name"),email:data.get("email"),password:data.get("password")})});const result=await response.json(); if(!response.ok)throw new Error(result.message??"ثبت‌نام انجام نشد");router.push("/");router.refresh();}catch(e){setError(e instanceof Error?e.message:"اتصال به سرویس برقرار نشد");}finally{setBusy(false);}}
 return (
  <main className="auth-page">
   <Link className="brand" href="/">خاتون<span>.</span></Link>
   <section className="auth-card">
    <span className="eyebrow">به جمع خاتون خوش آمدی</span>
    <h1>حساب تازه بساز</h1>
    <p>ساخت حساب فقط چند لحظه زمان می‌برد.</p>
    <form onSubmit={submit}>
     <label htmlFor="name">نام و نام خانوادگی</label>
     <input id="name" name="name" autoComplete="name" placeholder="نام کاملت" minLength={2} maxLength={120} required aria-describedby={error ? "register-error" : undefined}/>
     <label htmlFor="email">ایمیل</label>
     <input id="email" name="email" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" autoComplete="email" placeholder="name@example.com" required aria-describedby={error ? "register-error" : undefined}/>
     <label htmlFor="password">رمز عبور</label>
     <div className="password-field">
      <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={10} maxLength={128} placeholder="حداقل ۱۰ کاراکتر" required aria-describedby={error ? "register-error" : "password-help"} />
      <button className="password-toggle" type="button" aria-label={showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"} aria-pressed={showPassword} onClick={() => setShowPassword((current) => !current)}>{showPassword ? "پنهان" : "نمایش"}</button>
     </div>
     <p id="password-help" className="auth-help">رمز عبور حداقل ۱۰ کاراکتر باشد.</p>
     {error && <p id="register-error" className="form-error" role="alert">{error}</p>}
     <button className="primary" type="submit" disabled={busy}>{busy ? "در حال ساخت حساب…" : "ساخت حساب"}<span aria-hidden="true">←</span></button>
    </form>
    <div className="auth-bottom"><span>قبلاً حساب ساخته‌ای؟ <Link href="/login">وارد شو</Link></span></div>
   </section>
   <span className="auth-foot">طعم خوبِ خانه، برای هر روز</span>
  </main>
 )
}
