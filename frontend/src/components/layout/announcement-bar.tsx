import type { CSSProperties } from "react";
import { Icon } from "@/components/icons";

/** Storefront notices used when settings are unavailable or left empty. */
export const DEFAULT_ANNOUNCEMENT_TEXT =
  "ارسال بالای ۲ میلیون تومان ارسال رایگان در تهران\nپشتیبانی از ۷ صبح تا ۱۰ شب";
export const DEFAULT_ANNOUNCEMENT_BACKGROUND_COLOR = "#263d32";

/** Time one notice takes to cross the full width of the bar. */
export const ANNOUNCEMENT_CROSS_MS = 18_000;

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/** Each non-empty line of the configured text is one notice, shown on its own. */
export function parseAnnouncementNotices(text: string | null | undefined): string[] {
  return (text ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/** One round shifts the track by half the bar per notice, so a notice crosses the bar in CROSS_MS. */
export function announcementRoundDurationMs(noticeCount: number): number {
  return (Math.max(noticeCount, 1) * ANNOUNCEMENT_CROSS_MS) / 2;
}

export function normalizeAnnouncementColor(color: string | null | undefined): string {
  const trimmed = color?.trim();
  return trimmed && HEX_COLOR.test(trimmed) ? trimmed : DEFAULT_ANNOUNCEMENT_BACKGROUND_COLOR;
}

/** Picks brand ink or cream so the notice stays readable on any admin-chosen background. */
export function readableAnnouncementTextColor(background: string): string {
  const hex = normalizeAnnouncementColor(background);
  const [r, g, b] = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.4 ? "var(--green-900)" : "var(--cream)";
}

export type AnnouncementBarProps = {
  /** One notice per line. Omitted/null falls back to the default notices. */
  text?: string | null;
  backgroundColor?: string | null;
  enabled?: boolean;
};

/**
 * Announcement ticker pinned to the top of every storefront page. The bar is split into
 * two half-width slots, so two notices are on screen at once: when one passes the middle
 * of the bar it leaves and the next notice enters from the other side. The track holds two
 * copies of the notice list and slides by exactly one round for a seamless loop; every
 * notice is rendered so the bar always keeps the height of the tallest one (no layout shift).
 * Screen readers get every notice once, in order.
 */
export function AnnouncementBar({ text, backgroundColor, enabled = true }: AnnouncementBarProps) {
  const notices = parseAnnouncementNotices(text === undefined || text === null ? DEFAULT_ANNOUNCEMENT_TEXT : text);
  if (!enabled || notices.length === 0) return null;

  const background = normalizeAnnouncementColor(backgroundColor);
  const style = {
    "--announcement-bg": background,
    "--announcement-fg": readableAnnouncementTextColor(background),
    "--announcement-count": String(notices.length),
    "--announcement-round-duration": `${announcementRoundDurationMs(notices.length)}ms`,
  } as CSSProperties;
  const round = notices.map((notice, index) => ({ notice, key: `${index}-${notice}` }));

  return (
    <div className="announcement-bar" style={style}>
      <p className="visually-hidden">{notices.map((notice) => `${notice}.`).join(" ")}</p>
      <div className="announcement-viewport" aria-hidden="true">
        <div className="announcement-track">
          {[...round, ...round].map(({ notice, key }, position) => (
            <span className="announcement-item" key={`${position}-${key}`}>
              {notice}
              <Icon className="announcement-star" name="star" size={13} fill="currentColor" stroke="none" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
