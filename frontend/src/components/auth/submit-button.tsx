import type { ReactNode } from "react";

export function SubmitButton({ busy, busyLabel, children, disabled }: { busy: boolean; busyLabel: string; children: ReactNode; disabled?: boolean }) {
  return (
    <button className="btn btn--block" type="submit" disabled={busy || disabled}>
      {busy ? <><span className="spinner" aria-hidden="true" /> {busyLabel}</> : children}
    </button>
  );
}
