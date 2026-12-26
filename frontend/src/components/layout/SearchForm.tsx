"use client";

import { useId, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import styles from "./site-header.module.css";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function SearchForm({ value, onChange, onSubmit }: Props) {
  const id = useId(); // فرم دو بار رندر می‌شود؛ id نباید تکراری باشد

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form className={styles.search} role="search" onSubmit={submit}>
      <label className="visually-hidden" htmlFor={id}>
        جستجوی محصولات
      </label>
      <Icon name="search" size={18} />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="جستجوی محصولات…"
        maxLength={100}
        style={{border:"none"}}
      />
      {value && (
        <button type="button" aria-label="پاک کردن جستجو" onClick={() => onChange("")}>
          <Icon name="close" size={16} />
        </button>
      )}
    </form>
  );
}