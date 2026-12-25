import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { AnnouncementBar } from "./announcement-bar";

describe("AnnouncementBar", () => {
  it("announces both notices once, in reading order, for assistive tech", () => {
    const { container } = render(<AnnouncementBar />);
    const summary = container.querySelector(".visually-hidden")?.textContent ?? "";
    expect(summary).toContain("ارسال بالای ۲ میلیون تومان ارسال رایگان در تهران");
    expect(summary).toContain("پشتیبانی از ۷ صبح تا ۱۰ شب");
    expect(summary.indexOf("ارسال بالای")).toBeLessThan(summary.indexOf("پشتیبانی از"));
  });

  it("keeps the moving copies decorative so the notice is not read repeatedly", () => {
    const { container } = render(<AnnouncementBar />);
    expect(container.querySelector(".announcement-track")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector(".announcement-bar .announcement-track .announcement-half")).toBeTruthy();
  });

  it("renders two identical halves of alternating notices, each followed by a star", () => {
    const { container } = render(<AnnouncementBar />);
    const halves = container.querySelectorAll(".announcement-half");
    expect(halves).toHaveLength(2);

    const items = container.querySelectorAll(".announcement-item");
    expect(items.length).toBeGreaterThanOrEqual(4);
    expect(items.length % 2).toBe(0);
    expect(container.querySelectorAll(".announcement-star")).toHaveLength(items.length);

    const texts = Array.from(items, (item) => item.textContent);
    expect(texts[0]).toContain("ارسال بالای ۲ میلیون تومان ارسال رایگان در تهران");
    expect(texts[1]).toContain("پشتیبانی از ۷ صبح تا ۱۰ شب");
    expect(texts[2]).toBe(texts[0]);
    expect(halves[1].textContent).toBe(halves[0].textContent);
  });
});
