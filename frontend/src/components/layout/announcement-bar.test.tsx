import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import {
  ANNOUNCEMENT_CROSS_MS,
  AnnouncementBar,
  DEFAULT_ANNOUNCEMENT_BACKGROUND_COLOR,
  announcementRoundDurationMs,
  parseAnnouncementNotices,
  readableAnnouncementTextColor,
} from "./announcement-bar";

describe("AnnouncementBar", () => {
  it("announces both notices once, in reading order, for assistive tech", () => {
    const { container } = render(<AnnouncementBar />);
    const summary = container.querySelector(".visually-hidden")?.textContent ?? "";
    expect(summary).toContain("ارسال بالای ۲ میلیون تومان ارسال رایگان در تهران");
    expect(summary).toContain("پشتیبانی از ۷ صبح تا ۱۰ شب");
    expect(summary.indexOf("ارسال بالای")).toBeLessThan(summary.indexOf("پشتیبانی از"));
  });

  it("keeps two notices on screen by rendering two identical rounds of half-width slots", () => {
    const { container } = render(<AnnouncementBar />);
    expect(container.querySelector(".announcement-viewport")?.getAttribute("aria-hidden")).toBe("true");

    const items = container.querySelectorAll(".announcement-item");
    expect(items).toHaveLength(4);
    const texts = Array.from(items, (item) => item.textContent);
    expect(texts[0]).toContain("ارسال بالای ۲ میلیون تومان ارسال رایگان در تهران");
    expect(texts[1]).toContain("پشتیبانی از ۷ صبح تا ۱۰ شب");
    expect(texts[2]).toBe(texts[0]);
    expect(texts[3]).toBe(texts[1]);
    expect(container.querySelectorAll(".announcement-star")).toHaveLength(4);
    expect(container.querySelectorAll(".announcement-track")).toHaveLength(1);
  });

  it("sets the loop timing so each notice crosses the whole bar at the configured speed", () => {
    const { container } = render(<AnnouncementBar text={"پیام اول\nپیام دوم\nپیام سوم"} />);
    const bar = container.querySelector(".announcement-bar") as HTMLElement;
    expect(bar.style.getPropertyValue("--announcement-count")).toBe("3");
    expect(bar.style.getPropertyValue("--announcement-round-duration")).toBe(`${announcementRoundDurationMs(3)}ms`);
    expect(announcementRoundDurationMs(2)).toBe(ANNOUNCEMENT_CROSS_MS);
    expect(announcementRoundDurationMs(1)).toBe(ANNOUNCEMENT_CROSS_MS / 2);
  });

  it("applies the configured background with a readable text color", () => {
    const { container } = render(<AnnouncementBar backgroundColor="#ffe08a" />);
    const bar = container.querySelector(".announcement-bar") as HTMLElement;
    expect(bar.style.getPropertyValue("--announcement-bg")).toBe("#ffe08a");
    expect(bar.style.getPropertyValue("--announcement-fg")).toBe("var(--green-900)");
    expect(readableAnnouncementTextColor("#263d32")).toBe("var(--cream)");
  });

  it("falls back to the default background when the stored color is invalid", () => {
    const { container } = render(<AnnouncementBar backgroundColor="green" />);
    const bar = container.querySelector(".announcement-bar") as HTMLElement;
    expect(bar.style.getPropertyValue("--announcement-bg")).toBe(DEFAULT_ANNOUNCEMENT_BACKGROUND_COLOR);
  });

  it("renders nothing when disabled or when no notice is configured", () => {
    const disabled = render(<AnnouncementBar enabled={false} />);
    expect(disabled.container.firstChild).toBeNull();

    const empty = render(<AnnouncementBar text={"  \n "} />);
    expect(empty.container.firstChild).toBeNull();
  });

  it("treats every non-empty configured line as one notice", () => {
    expect(parseAnnouncementNotices("  اول  \n\n دوم\r\nسوم ")).toEqual(["اول", "دوم", "سوم"]);
  });
});
