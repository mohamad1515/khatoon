import { Icon } from "@/components/icons";

/** Storefront notices, shown in order and separated by a star. */
const NOTICES = [
  "ارسال بالای ۲ میلیون تومان ارسال رایگان در تهران",
  "پشتیبانی از ۷ صبح تا ۱۰ شب",
] as const;

/**
 * The ticker loops by sliding the track by exactly one half of its width, so every
 * half has to stay wider than the widest viewport (otherwise a blank gap would show).
 * Six repetitions of the notice pair per half keep the marquee seamless on any screen.
 */
const REPEATS_PER_HALF = 6;

function NoticeHalf() {
  return (
    <div className="announcement-half">
      {Array.from({ length: REPEATS_PER_HALF }, (_, repeat) =>
        NOTICES.map((notice) => (
          <span className="announcement-item" key={`${repeat}-${notice}`}>
            {notice}
            <Icon className="announcement-star" name="star" size={13} fill="currentColor" stroke="none" />
          </span>
        )),
      )}
    </div>
  );
}

/**
 * Endless announcement ticker pinned to the top of every storefront page.
 * The visible copies are decorative; screen readers get the notices once, in order.
 */
export function AnnouncementBar() {
  return (
    <div className="announcement-bar">
      <p className="visually-hidden">{NOTICES.map((notice) => `${notice}.`).join(" ")}</p>
      <div className="announcement-track" aria-hidden="true">
        <NoticeHalf />
        <NoticeHalf />
      </div>
    </div>
  );
}
