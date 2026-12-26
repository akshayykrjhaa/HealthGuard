"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { readImage } from "@/lib/ocr";

const MAX_BYTES = 12_000_000;
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/bmp"];
const SURE = 75;

type State = { step: "idle" } | { step: "reading"; share: number } | { step: "error"; message: string };

interface Props {
  /** Called when reading begins; the returned function says whether the result is still wanted. */
  onStart: () => () => boolean;
  onRead: (text: string, sure: boolean) => void;
}

export function ImagePanel({ onStart, onRead }: Props) {
  const [state, setState] = useState<State>({ step: "idle" });
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const read = async (file: File | undefined) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) return setState({ step: "error", message: "Use a PNG, JPG or WebP picture." });
    if (file.size > MAX_BYTES) return setState({ step: "error", message: "That picture is over 12 MB. Crop it to the ad and try again." });
    const isCurrent = onStart();
    setPreview(URL.createObjectURL(file));
    setState({ step: "reading", share: 0 });
    try {
      const { text, confidence } = await readImage(file, (share) => { if (isCurrent()) setState({ step: "reading", share }); });
      if (!isCurrent()) return setState({ step: "idle" });
      if (!text) return setState({ step: "error", message: "We found no words in that picture. Try a sharper screenshot, or type the ad in." });
      setState({ step: "idle" });
      onRead(text, confidence >= SURE);
    } catch (error) {
      console.error("Could not read the picture:", error);
      if (isCurrent()) setState({ step: "error", message: "Something went wrong while reading the picture. Try again, or type the ad in." });
    }
  };

  return (
    <div
      className="mb-6"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        void read(event.dataTransfer.files[0]);
      }}
    >
      <label htmlFor="ad-image" className="mb-2 block font-bold">Picture of the ad</label>
      <input
        id="ad-image"
        type="file"
        accept={TYPES.join(",")}
        onChange={(event) => {
          void read(event.target.files?.[0]);
          event.target.value = "";
        }}
        className="block w-full border border-dashed border-ink bg-paper p-3 file:mr-4 file:min-h-10 file:border file:border-ink file:bg-tray file:px-4"
      />
      {state.step === "reading" && (
        <p role="status" className="mt-3 flex items-center gap-3">
          Reading the picture
          <progress max={1} value={state.share} aria-label="Progress" className="h-3 accent-ink" />
        </p>
      )}
      {state.step === "error" && <p role="alert" className="mt-3 font-bold text-label-red">{state.message}</p>}
      {preview && <Image src={preview} alt="Your picture" width={320} height={320} unoptimized className="mt-4 h-auto max-h-80 w-auto max-w-full border border-line" />}
    </div>
  );
}
