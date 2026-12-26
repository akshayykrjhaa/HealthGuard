import type { Page, Worker } from "tesseract.js";
import { prepareForReading } from "./ocr-image";
import { averageConfidence, hasMisreadHindi, insertWord, preferEnglishNumbers, preferHindiWords, toText, unreadPlaces, unsureWordsIn, type Box, type Reading } from "./ocr-words";

export interface OcrResult {
  text: string;
  /** Words to compare with the picture. */
  unsureWords: string[];
}

type Progress = (share: number) => void;

/** Below this, an English reading is probably Hindi letters forced into Latin ones. */
const SURELY_ENGLISH = 80;
const MAX_REREADS = 12;
const MARGIN = 6;
/** Logos and drawings beside the text also leave ink; they read as low-confidence noise. */
const PLAUSIBLE = 50;

const toReading = ({ blocks }: Page): Reading =>
  (blocks ?? []).flatMap((block) =>
    block.paragraphs.flatMap((paragraph) =>
      paragraph.lines.map((line) => line.words.map(({ text, confidence, bbox }) => ({ text, confidence, box: bbox }))),
    ),
  );

async function withReader<T>(languages: string, onProgress: Progress, read: (worker: Worker) => Promise<T>): Promise<T> {
  const { createWorker, OEM } = await import("tesseract.js");
  const worker = await createWorker(languages, OEM.LSTM_ONLY, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr",
    langPath: "/ocr",
    workerBlobURL: false,
    logger: ({ status, progress }) => {
      if (status === "recognizing text") onProgress(progress);
    },
  });
  try {
    return await read(worker);
  } finally {
    await worker.terminate();
  }
}

const readPage = async (worker: Worker, picture: HTMLCanvasElement) =>
  toReading((await worker.recognize(picture, {}, { blocks: true })).data);

/** The Hindi reader sometimes drops a word without a trace. Each gap is read again on its own. */
async function fillGaps(worker: Worker, picture: HTMLCanvasElement, reading: Reading, places: Box[]): Promise<Reading> {
  const { PSM } = await import("tesseract.js");
  await worker.setParameters({ tessedit_pageseg_mode: PSM.SINGLE_WORD });
  let filled = reading;
  for (const box of places.slice(0, MAX_REREADS)) {
    const left = Math.max(0, box.x0 - MARGIN);
    const top = Math.max(0, box.y0 - MARGIN);
    const rectangle = {
      left,
      top,
      width: Math.min(picture.width, box.x1 + MARGIN) - left,
      height: Math.min(picture.height, box.y1 + MARGIN) - top,
    };
    const { data } = await worker.recognize(picture, { rectangle });
    const text = data.text.trim();
    // Confidence 0 keeps the word on the list to compare with the picture.
    if (text && data.confidence >= PLAUSIBLE) filled = insertWord(filled, { text, confidence: 0, box });
  }
  return filled;
}

const toResult = (reading: Reading): OcrResult => ({ text: toText(reading), unsureWords: unsureWordsIn(reading) });

/** Reads English or Hindi text from a picture in the browser. The picture is not uploaded. */
export async function readImage(file: File, onProgress: Progress): Promise<OcrResult> {
  const picture = await prepareForReading(file);
  const english = await withReader("eng", (share) => onProgress(share / 2), (worker) => readPage(worker, picture));
  if (averageConfidence(english) >= SURELY_ENGLISH) return toResult(english);

  return withReader("hin+eng", (share) => onProgress(0.5 + share / 2), async (worker) => {
    const firstMixed = await readPage(worker, picture);
    if (averageConfidence(firstMixed) < averageConfidence(english)) return toResult(english);
    const mixed = hasMisreadHindi(firstMixed)
      ? preferHindiWords(firstMixed, await withReader("hin", () => undefined, (hindi) => readPage(hindi, picture)))
      : firstMixed;
    const pixels = picture.getContext("2d")?.getImageData(0, 0, picture.width, picture.height);
    const places = pixels ? unreadPlaces(pixels, mixed) : [];
    return toResult(await fillGaps(worker, picture, preferEnglishNumbers(mixed, english), places));
  });
}
