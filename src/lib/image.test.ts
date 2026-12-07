import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { downloadJson, fileToAvatarDataUrl, ImageError } from "@/lib/image";

const createObjectURL = vi.fn<(blob: Blob | MediaSource) => string>(
  () => "blob:mock",
);
const revokeObjectURL = vi.fn();

class LoadedImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  width = 600;
  height = 400;

  set src(_value: string) {
    queueMicrotask(() => this.onload?.());
  }
}

class BrokenImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  width = 0;
  height = 0;

  set src(_value: string) {
    queueMicrotask(() => this.onerror?.());
  }
}

function mockCanvas(options: { context?: unknown; dataUrl?: string } = {}) {
  const drawImage = vi.fn();
  const context = "context" in options ? options.context : { drawImage };
  const getContext = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockReturnValue(context as never);
  const toDataURL = vi
    .spyOn(HTMLCanvasElement.prototype, "toDataURL")
    .mockReturnValue(options.dataUrl ?? "data:image/webp;base64,abc");
  return { drawImage, getContext, toDataURL };
}

beforeEach(() => {
  Object.defineProperty(URL, "createObjectURL", {
    configurable: true,
    value: createObjectURL,
  });
  Object.defineProperty(URL, "revokeObjectURL", {
    configurable: true,
    value: revokeObjectURL,
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  createObjectURL.mockClear();
  revokeObjectURL.mockClear();
});

describe("fileToAvatarDataUrl", () => {
  it("rejects unsupported image types", async () => {
    const file = new File(["gif"], "avatar.gif", { type: "image/gif" });
    await expect(fileToAvatarDataUrl(file)).rejects.toMatchObject({
      name: "ImageError",
      code: "invalidType",
    });
  });

  it("rejects files larger than 4 MB", async () => {
    const file = new File([new Uint8Array(4 * 1024 * 1024 + 1)], "big.png", {
      type: "image/png",
    });
    await expect(fileToAvatarDataUrl(file)).rejects.toMatchObject({
      code: "tooLarge",
    });
  });

  it("crops a centred square and encodes a webp data URL", async () => {
    vi.stubGlobal("Image", LoadedImage);
    const { drawImage } = mockCanvas();
    const file = new File(["image-bytes"], "avatar.png", {
      type: "image/png",
    });

    const result = await fileToAvatarDataUrl(file);

    expect(result).toBe("data:image/webp;base64,abc");
    expect(createObjectURL).toHaveBeenCalledWith(file);
    expect(drawImage).toHaveBeenCalledWith(
      expect.any(LoadedImage),
      100,
      0,
      400,
      400,
      0,
      0,
      256,
      256,
    );
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock");
  });

  it("fails when the image cannot be decoded", async () => {
    vi.stubGlobal("Image", BrokenImage);
    const file = new File(["broken"], "avatar.webp", {
      type: "image/webp",
    });

    await expect(fileToAvatarDataUrl(file)).rejects.toMatchObject({
      code: "decode",
    });
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock");
  });

  it("fails when the canvas context is unavailable", async () => {
    vi.stubGlobal("Image", LoadedImage);
    mockCanvas({ context: null });
    const file = new File(["image-bytes"], "avatar.jpg", {
      type: "image/jpeg",
    });

    await expect(fileToAvatarDataUrl(file)).rejects.toBeInstanceOf(ImageError);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock");
  });
});

describe("downloadJson", () => {
  it("downloads the data as a JSON file and cleans up", () => {
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    downloadJson("keveky.json", { movies: [{ title: "Dune" }] });

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0] as Blob;
    expect(blob).toBeInstanceOf(Blob);
    expect(blob.type).toBe("application/json");

    expect(click).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll("a")).toHaveLength(0);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock");
  });
});
