const GOOD_WIDTH = 800;
const MAX_ENLARGE = 3;
const MAX_SIDE = 4000;
const DARK_BELOW = 110;
/** Cropped screenshots often keep a thin bright or dark edge, which the reader takes for part of a letter. */
const EDGE = 6;

export interface Tones {
  /** Darkest and lightest tone in real use, ignoring stray pixels. */
  low: number;
  high: number;
  isDark: boolean;
}

/** Works out how to stretch the picture to black text on a white ground. `counts` holds the pixels at each of 256 tones. */
export function measureTones(counts: readonly number[]): Tones {
  const total = counts.reduce((sum, count) => sum + count, 0);
  const toneAt = (share: number) => {
    let seen = 0;
    const tone = counts.findIndex((count) => (seen += count) >= total * share);
    return tone < 0 ? 255 : tone;
  };
  return { low: toneAt(0.005), high: toneAt(0.995), isDark: toneAt(0.5) < DARK_BELOW };
}

export function enlargement(width: number, height: number): number {
  const wanted = Math.min(MAX_ENLARGE, Math.max(1, GOOD_WIDTH / width));
  return Math.min(wanted, MAX_SIDE / Math.max(width, height));
}

const toneOf = (red: number, green: number, blue: number) => Math.round(0.299 * red + 0.587 * green + 0.114 * blue);

/** Enlarges small pictures and turns them into dark text on a light ground, which is what the reader does best. */
export async function prepareForReading(file: Blob): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const scale = enlargement(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("This browser cannot draw pictures");
  context.imageSmoothingQuality = "high";
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const picture = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = picture;
  const counts = new Array<number>(256).fill(0);
  for (let i = 0; i < data.length; i += 4) counts[toneOf(data[i], data[i + 1], data[i + 2])] += 1;
  const { low, high, isDark } = measureTones(counts);
  const range = Math.max(1, high - low);
  for (let i = 0; i < data.length; i += 4) {
    const stretched = Math.min(255, Math.max(0, ((toneOf(data[i], data[i + 1], data[i + 2]) - low) / range) * 255));
    data.fill(isDark ? 255 - stretched : stretched, i, i + 3);
  }
  context.putImageData(picture, 0, 0);
  context.lineWidth = EDGE * 2;
  context.strokeStyle = "#ffffff";
  context.strokeRect(0, 0, canvas.width, canvas.height);
  return canvas;
}
