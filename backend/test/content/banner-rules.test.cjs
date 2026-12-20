const assert = require("node:assert/strict");
const { test } = require("node:test");
const { filterVisibleBanners, isBannerVisible } = require("../../dist/content/content-rules.js");

const now = new Date("2026-12-20T12:00:00Z");

test("inactive banners are hidden regardless of their window", () => {
  assert.equal(isBannerVisible({ isActive: false, startsAt: null, endsAt: null, sortOrder: 0 }, now), false);
});

test("banners are hidden before their start date and after their end date", () => {
  assert.equal(isBannerVisible({ isActive: true, startsAt: new Date("2026-12-21T00:00:00Z"), endsAt: null, sortOrder: 0 }, now), false);
  assert.equal(isBannerVisible({ isActive: true, startsAt: null, endsAt: new Date("2026-12-19T23:59:59Z"), sortOrder: 0 }, now), false);
});

test("banners are visible inside their scheduled window", () => {
  assert.equal(isBannerVisible({ isActive: true, startsAt: new Date("2026-12-01T00:00:00Z"), endsAt: new Date("2026-12-31T23:59:59Z"), sortOrder: 0 }, now), true);
  assert.equal(isBannerVisible({ isActive: true, startsAt: null, endsAt: null, sortOrder: 0 }, now), true);
});

test("visible banners are ordered by sort order", () => {
  const banners = [
    { id: "c", isActive: true, startsAt: null, endsAt: null, sortOrder: 3 },
    { id: "a", isActive: true, startsAt: null, endsAt: null, sortOrder: 1 },
    { id: "hidden", isActive: false, startsAt: null, endsAt: null, sortOrder: 0 },
    { id: "b", isActive: true, startsAt: null, endsAt: null, sortOrder: 2 },
  ];
  assert.deepEqual(filterVisibleBanners(banners, now).map((banner) => banner.id), ["a", "b", "c"]);
});
