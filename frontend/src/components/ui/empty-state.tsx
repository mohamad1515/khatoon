import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";

export function EmptyState({
  title, text, actionHref, actionLabel, icon = "package", children,
}: {
  title: string; text?: string; actionHref?: string; actionLabel?: string;
  icon?: Parameters<typeof Icon>[0]["name"]; children?: ReactNode;
}) {
  return (
    <div className="empty-state" role="status">
      <span className="empty-icon"><Icon name={icon} size={28} /></span>
      <h2 style={{ fontSize: "var(--fs-lg)" }}>{title}</h2>
      {text && <p>{text}</p>}
      {actionHref && actionLabel && <Link className="btn" href={actionHref}>{actionLabel}</Link>}
      {children}
    </div>
  );
}
