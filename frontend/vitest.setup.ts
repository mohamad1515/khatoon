import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";

afterEach(() => {
  cleanup();
});

vi.mock("next/link", async () => {
  const React = await import("react");
  return {
    default: function MockLink({
      href,
      children,
      ...props
    }: { href: string | { pathname?: string }; children?: ReactNode } & Record<string, unknown>) {
      const target = typeof href === "string" ? href : href?.pathname ?? "";
      return React.createElement(
        "a",
        { ...props, href: target } as AnchorHTMLAttributes<HTMLAnchorElement>,
        children,
      );
    },
  };
});
