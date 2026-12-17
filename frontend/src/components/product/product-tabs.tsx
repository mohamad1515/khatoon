"use client";

import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

export type TabItem = { id: string; label: string; content: ReactNode };

export function ProductTabs({ tabs }: { tabs: TabItem[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const base = useId();
  if (tabs.length === 0) return null;

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = event.key === "ArrowLeft" ? 1 : event.key === "ArrowRight" ? -1 : 0; // RTL: left = next
    if (!step) return;
    event.preventDefault();
    const next = tabs[(index + step + tabs.length) % tabs.length];
    setActive(next.id);
    document.getElementById(`${base}-tab-${next.id}`)?.focus();
  }

  return (
    <div className="tabs">
      <div role="tablist" aria-label="اطلاعات محصول">
        {tabs.map((tab, index) => (
          <button key={tab.id} id={`${base}-tab-${tab.id}`} role="tab" type="button" aria-selected={active === tab.id}
            aria-controls={`${base}-panel-${tab.id}`} tabIndex={active === tab.id ? 0 : -1}
            onClick={() => setActive(tab.id)} onKeyDown={(event) => onKeyDown(event, index)}>{tab.label}</button>
        ))}
      </div>
      {tabs.map((tab) => active === tab.id && (
        <div key={tab.id} id={`${base}-panel-${tab.id}`} role="tabpanel" aria-labelledby={`${base}-tab-${tab.id}`} tabIndex={0}>{tab.content}</div>
      ))}
    </div>
  );
}
