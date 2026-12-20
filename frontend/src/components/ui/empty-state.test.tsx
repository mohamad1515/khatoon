import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { EmptyState } from "./empty-state";

describe("EmptyState", () => {
  it("renders the title and helper text with a status role", () => {
    render(<EmptyState icon="search" title="محصولی پیدا نشد" text="عبارت دیگری را جستجو کن." />);
    expect(screen.getByRole("status").textContent).toContain("محصولی پیدا نشد");
    expect(screen.getByText("عبارت دیگری را جستجو کن.")).toBeTruthy();
  });

  it("renders the recovery action link when provided", () => {
    render(<EmptyState title="خالی" actionHref="/products" actionLabel="دیدن محصولات" />);
    const link = screen.getByRole("link", { name: "دیدن محصولات" });
    expect(link.getAttribute("href")).toBe("/products");
  });
});
