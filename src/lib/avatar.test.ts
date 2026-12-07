import { describe, expect, it } from "vitest";
import { fallbackAvatarUrl } from "@/lib/avatar";

describe("fallbackAvatarUrl", () => {
  it("returns a deterministic SVG data URI", () => {
    const first = fallbackAvatarUrl("ana_demo");
    expect(first).toMatch(/^data:image\/svg\+xml/);
    expect(fallbackAvatarUrl("ana_demo")).toBe(first);
    expect(fallbackAvatarUrl("  ana_demo  ")).toBe(first);
  });

  it("gives different names different faces", () => {
    expect(fallbackAvatarUrl("ana_demo")).not.toBe(fallbackAvatarUrl("marta"));
  });

  it("falls back to a stable seed for an empty name", () => {
    expect(fallbackAvatarUrl("   ")).toBe(fallbackAvatarUrl("keveky"));
  });
});
