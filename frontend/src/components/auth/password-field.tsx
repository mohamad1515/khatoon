"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";

export function PasswordField({
  id, name, label, autoComplete, placeholder, minLength, maxLength, hint, error, required = true,
}: {
  id: string; name: string; label: string; autoComplete: string; placeholder?: string;
  minLength?: number; maxLength?: number; hint?: string; error?: string; required?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="password-field">
        <input id={id} name={name} type={visible ? "text" : "password"} autoComplete={autoComplete} placeholder={placeholder}
          minLength={minLength} maxLength={maxLength} required={required} aria-invalid={error ? true : undefined} aria-describedby={describedBy} />
        <button className="password-toggle" type="button" aria-label={visible ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"}
          aria-pressed={visible} onClick={() => setVisible((value) => !value)}><Icon name={visible ? "eye-off" : "eye"} size={20} /></button>
      </div>
      {hint && !error && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}
