const MAX_AVATAR_BYTES = 4 * 1024 * 1024;
const AVATAR_SIZE = 256;
const VALID_TYPES = ["image/jpeg", "image/png", "image/webp"];

export class ImageError extends Error {
  code: "tooLarge" | "invalidType" | "decode";

  constructor(code: "tooLarge" | "invalidType" | "decode") {
    super(code);
    this.name = "ImageError";
    this.code = code;
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new ImageError("decode"));
    image.src = url;
  });
}

/** Crops to a centred square and downscales to 256px so avatars stay small. */
export async function fileToAvatarDataUrl(file: File): Promise<string> {
  if (!VALID_TYPES.includes(file.type)) throw new ImageError("invalidType");
  if (file.size > MAX_AVATAR_BYTES) throw new ImageError("tooLarge");

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const side = Math.min(image.width, image.height);
    const sx = (image.width - side) / 2;
    const sy = (image.height - side) / 2;

    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_SIZE;
    canvas.height = AVATAR_SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new ImageError("decode");

    context.drawImage(image, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
    return canvas.toDataURL("image/webp", 0.85);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
