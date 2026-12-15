import type { ReactNode } from "react";

type PageStateProps = {
  kind: "loading" | "empty" | "error";
  title: string;
  description?: string;
  children?: ReactNode;
};

export function PageState({ kind, title, description, children }: PageStateProps) {
  return (
    <section
      className={`page-state page-state-${kind}`}
      role={kind === "error" ? "alert" : "status"}
      aria-busy={kind === "loading" ? true : undefined}
    >
      <span className="page-state-mark" aria-hidden="true" />
      <div className="page-state-content">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
        {kind === "loading" && (
          <div className="page-state-skeleton" aria-hidden="true">
            <span />
            <span />
          </div>
        )}
        {children && <div className="page-state-actions">{children}</div>}
      </div>
    </section>
  );
}
