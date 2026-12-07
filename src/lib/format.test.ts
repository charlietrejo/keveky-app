import { describe, expect, it } from "vitest";
import { formatDate, formatRuntime, formatScore } from "@/lib/format";

describe("formatDate", () => {
  it("returns a dash for empty or invalid dates", () => {
    expect(formatDate(null, "es")).toBe("—");
    expect(formatDate(undefined, "es")).toBe("—");
    expect(formatDate("not-a-date", "es")).toBe("—");
  });

  it("formats dates using the locale", () => {
    const iso = "2026-12-04T12:00:00.000Z";
    expect(formatDate(iso, "es")).toMatch(/2026/);
    expect(formatDate(iso, "en")).toMatch(/2026/);
    expect(formatDate(iso, "es")).not.toBe(formatDate(iso, "en"));
  });
});

describe("formatScore", () => {
  it("always shows one decimal", () => {
    expect(formatScore(8.25, "es")).toBe("8.3");
    expect(formatScore(8.25, "en")).toBe("8.3");
    expect(formatScore(10, "es")).toBe("10.0");
    expect(formatScore(7, "en")).toBe("7.0");
  });
});

describe("formatRuntime", () => {
  it("returns a dash when there is no runtime", () => {
    expect(formatRuntime(null, "es")).toBe("—");
    expect(formatRuntime(0, "es")).toBe("—");
  });

  it("formats short runtimes in minutes", () => {
    expect(formatRuntime(45, "es")).toBe("45 min");
    expect(formatRuntime(45, "en")).toBe("45 min");
  });

  it("formats exact hours", () => {
    expect(formatRuntime(120, "es")).toBe("2 h");
    expect(formatRuntime(120, "en")).toBe("2 hr");
  });

  it("formats hours plus minutes", () => {
    expect(formatRuntime(135, "es")).toBe("2 h 15 min");
    expect(formatRuntime(135, "en")).toBe("2 hr 15 min");
  });
});
