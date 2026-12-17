"use client";

import { useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";
import { useDialog } from "@/lib/use-dialog";

/** Desktop: renders children inline as a sidebar. Mobile: children live in a slide-in drawer. */
export function FilterDrawer({ children, activeCount }: { children: ReactNode; activeCount: number }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  useDialog(open, ref, () => setOpen(false));

  return (
    <>
      <button type="button" className="btn btn--secondary btn--sm filter-trigger" aria-expanded={open} aria-controls="filters-panel" onClick={() => setOpen(true)}>
        <Icon name="filter" size={18} /> فیلترها{activeCount > 0 && <span className="badge badge--gold num">{activeCount.toLocaleString("fa-IR")}</span>}
      </button>
      <div className={`filters-backdrop ${open ? "is-open" : ""}`} onClick={() => setOpen(false)} aria-hidden={!open} />
      <div id="filters-panel" ref={ref} className={`filters ${open ? "is-open" : ""}`} role={open ? "dialog" : undefined} aria-modal={open || undefined} aria-label="فیلتر محصولات" tabIndex={-1}>
        <div className="filters-head">
          <h2>فیلترها</h2>
          <button type="button" className="icon-btn" data-autofocus aria-label="بستن فیلترها" onClick={() => setOpen(false)}><Icon name="close" /></button>
        </div>
        <div className="filters-body" onClick={(event) => { if ((event.target as HTMLElement).closest("a")) setOpen(false); }}>{children}</div>
      </div>
    </>
  );
}
