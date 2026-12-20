import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Pagination } from "./pagination";

const href = (page: number) => `/products?page=${page}`;

describe("Pagination", () => {
  it("renders nothing when there is a single page", () => {
    const { container } = render(<Pagination page={1} totalPages={1} href={href} />);
    expect(container.innerHTML).toBe("");
  });

  it("marks the current page and links the next page", () => {
    render(<Pagination page={2} totalPages={5} href={href} />);
    const current = screen.getByRole("link", { name: "صفحهٔ ۲" });
    expect(current.getAttribute("aria-current")).toBe("page");
    const next = screen.getByRole("link", { name: /بعدی/ });
    expect(next.getAttribute("href")).toBe("/products?page=3");
    expect(next.getAttribute("rel")).toBe("next");
  });

  it("links the previous page when not on the first page", () => {
    render(<Pagination page={3} totalPages={5} href={href} />);
    const prev = screen.getByRole("link", { name: /قبلی/ });
    expect(prev.getAttribute("href")).toBe("/products?page=2");
    expect(prev.getAttribute("rel")).toBe("prev");
  });
});
