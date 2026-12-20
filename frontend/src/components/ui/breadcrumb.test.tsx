import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Breadcrumb } from "./breadcrumb";

describe("Breadcrumb", () => {
  it("renders navigation links and marks the current page", () => {
    render(<Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "محصولات", href: "/products" }, { label: "دارچین" }]} />);
    expect(screen.getByRole("navigation", { name: "مسیر صفحه" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "خانه" }).getAttribute("href")).toBe("/");
    expect(screen.getByText("دارچین").getAttribute("aria-current")).toBe("page");
  });

  it("emits BreadcrumbList structured data with absolute item URLs", () => {
    const { container } = render(<Breadcrumb items={[{ label: "خانه", href: "/" }, { label: "دارچین" }]} />);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(script).toBeTruthy();
    const data = JSON.parse(script?.textContent ?? "{}");
    expect(data["@type"]).toBe("BreadcrumbList");
    expect(data.itemListElement).toHaveLength(2);
    expect(data.itemListElement[0].item).toMatch(/\/$/);
  });
});
