export interface OcrResult {
  text: string;
  confidence: number;
}

/** Reads English text from a picture in the browser. The picture is not uploaded. */
export async function readImage(file: File, onProgress: (share: number) => void): Promise<OcrResult> {
  const { createWorker, OEM } = await import("tesseract.js");
  const worker = await createWorker("eng", OEM.LSTM_ONLY, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr",
    langPath: "/ocr",
    workerBlobURL: false,
    logger: ({ status, progress }) => {
      if (status === "recognizing text") onProgress(progress);
    },
  });
  try {
    const { data } = await worker.recognize(file);
    return { text: data.text.trim(), confidence: data.confidence };
  } finally {
    await worker.terminate();
  }
}
