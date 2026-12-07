import { afterEach, describe, expect, it, vi } from "vitest";

const createClient = vi.hoisted(() => vi.fn(() => ({ tag: "client" })));

vi.mock("@supabase/supabase-js", () => ({ createClient }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  createClient.mockClear();
});

describe("cloud client", () => {
  it("stays disabled without a project URL and key", async () => {
    vi.stubEnv("NEXT_PUBLIC_DATA_MODE", "cloud");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");

    const mod = await import("@/lib/supabase/client");

    expect(mod.cloudEnabled).toBe(false);
    expect(() => mod.getSupabaseClient()).toThrow("supabase_not_configured");
  });

  it("stays disabled outside cloud data mode", async () => {
    vi.stubEnv("NEXT_PUBLIC_DATA_MODE", "local");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_x");

    const mod = await import("@/lib/supabase/client");

    expect(mod.cloudEnabled).toBe(false);
  });

  it("creates one shared client in cloud mode", async () => {
    vi.stubEnv("NEXT_PUBLIC_DATA_MODE", "cloud");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_x");

    const mod = await import("@/lib/supabase/client");
    const first = mod.getSupabaseClient();
    const second = mod.getSupabaseClient();

    expect(mod.cloudEnabled).toBe(true);
    expect(first).toBe(second);
    expect(createClient).toHaveBeenCalledTimes(1);
    expect(createClient).toHaveBeenCalledWith(
      "https://project.supabase.co",
      "sb_publishable_x",
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      },
    );
  });
});
