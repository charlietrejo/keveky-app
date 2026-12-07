import { beforeEach, describe, expect, it, vi } from "vitest";
import { removeCloudAvatar, uploadCloudAvatar } from "@/lib/supabase/storage";

const mocks = vi.hoisted(() => ({ client: {} as Record<string, unknown> }));

vi.mock("@/lib/supabase/client", () => ({
  getSupabaseClient: () => mocks.client,
}));

beforeEach(() => {
  vi.unstubAllGlobals();
});

describe("uploadCloudAvatar", () => {
  it("uploads the blob and returns a cache-busted public URL", async () => {
    const blob = new Blob(["avatar"], { type: "image/webp" });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ blob: async () => blob })),
    );
    const upload = vi.fn(async () => ({ error: null }));
    const getPublicUrl = vi.fn(() => ({
      data: { publicUrl: "https://cdn/avatars/u1/avatar.webp" },
    }));
    mocks.client = {
      storage: { from: vi.fn(() => ({ upload, getPublicUrl })) },
    };

    const url = await uploadCloudAvatar("u1", "data:image/webp;base64,abc");

    expect(upload).toHaveBeenCalledWith("u1/avatar.webp", blob, {
      upsert: true,
      contentType: "image/webp",
      cacheControl: "3600",
    });
    expect(url).toMatch(
      /^https:\/\/cdn\/avatars\/u1\/avatar\.webp\?v=\d+$/,
    );
  });

  it("uploads a JPEG fallback with the matching content type", async () => {
    const blob = new Blob(["avatar"], { type: "image/jpeg" });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ blob: async () => blob })),
    );
    const upload = vi.fn(async () => ({ error: null }));
    const getPublicUrl = vi.fn(() => ({
      data: { publicUrl: "https://cdn/avatars/u1/avatar.webp" },
    }));
    mocks.client = {
      storage: { from: vi.fn(() => ({ upload, getPublicUrl })) },
    };

    await uploadCloudAvatar("u1", "data:image/jpeg;base64,abc");

    expect(upload).toHaveBeenCalledWith("u1/avatar.webp", blob, {
      upsert: true,
      contentType: "image/jpeg",
      cacheControl: "3600",
    });
  });

  it("throws when the upload fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ blob: async () => new Blob(["x"]) })),
    );
    mocks.client = {
      storage: {
        from: vi.fn(() => ({
          upload: vi.fn(async () => ({ error: { message: "denied" } })),
          getPublicUrl: vi.fn(),
        })),
      },
    };

    await expect(uploadCloudAvatar("u1", "data:x")).rejects.toThrow("denied");
  });
});

describe("removeCloudAvatar", () => {
  it("removes the avatar file", async () => {
    const remove = vi.fn(async () => ({ error: null }));
    mocks.client = { storage: { from: vi.fn(() => ({ remove })) } };

    await expect(removeCloudAvatar("u1")).resolves.toBeUndefined();
    expect(remove).toHaveBeenCalledWith(["u1/avatar.webp"]);
  });

  it("throws when removal fails", async () => {
    mocks.client = {
      storage: {
        from: vi.fn(() => ({
          remove: vi.fn(async () => ({ error: { message: "boom" } })),
        })),
      },
    };

    await expect(removeCloudAvatar("u1")).rejects.toThrow("boom");
  });
});
