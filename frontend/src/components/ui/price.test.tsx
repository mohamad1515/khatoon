import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Price } from "./price";

describe("Price", () => {
  it("shows the missing-price label when no price is recorded", () => {
    const { container } = render(<Price value={null} />);
    expect(screen.getByText("قیمت ثبت نشده")).toBeTruthy();
    expect(container.querySelector(".price--missing")).toBeTruthy();
  });

  it("formats prices with Persian digits, toman suffix, and large size class", () => {
    const { container } = render(<Price value={125000} size="lg" />);
    expect(container.querySelector(".price--lg")).toBeTruthy();
    expect(container.textContent).toContain("تومان");
    expect(container.textContent).toContain("۱۲۵");
  });
});
