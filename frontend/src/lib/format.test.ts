import { describe, expect, it } from "vitest";
import { formatNumber, orderStatusLabels, orderStatusTone, toman } from "./format";

describe("format helpers", () => {
  it("formats numbers and toman amounts with the Persian locale", () => {
    expect(formatNumber(1500)).toContain("۱");
    expect(toman(1500)).toContain("تومان");
  });

  it("maps order statuses to labels and tones", () => {
    expect(orderStatusTone("delivered")).toBe("success");
    expect(orderStatusTone("cancelled")).toBe("error");
    expect(orderStatusTone("pending")).toBe("gold");
    expect(orderStatusTone("shipped")).toBe("neutral");
    expect(orderStatusLabels.shipped).toBe("ارسال شده");
  });
});
