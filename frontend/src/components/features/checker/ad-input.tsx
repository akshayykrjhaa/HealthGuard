"use client";

import { useRef, useState } from "react";
import { ExampleSlips } from "./example-slips";
import { ImagePanel } from "./image-panel";
import { LinkPanel } from "./link-panel";
import { readingNotice } from "./wording";

type Mode = "text" | "image" | "link";
const MODES: { id: Mode; name: string }[] = [
  { id: "text", name: "Paste text" },
  { id: "image", name: "Screenshot" },
  { id: "link", name: "Web link" },
];
const MAX_TEXT = 40_000;

interface Props {
  onCheck: (text: string, partial?: boolean) => void;
  onEdit: () => void;
}

export function AdInput({ onCheck, onEdit }: Props) {
  const [mode, setMode] = useState<Mode>("text");
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  /** A new number gives the picture and link panels a clean start. */
  const [round, setRound] = useState(0);

  /** Counts edits, so a slow picture or page cannot overwrite something newer. */
  const edits = useRef(0);

  const startReading = () => {
    onEdit();
    const current = (edits.current += 1);
    return () => edits.current === current;
  };
  const change = (next: string, message = "") => {
    edits.current += 1;
    setText(next.slice(0, MAX_TEXT));
    setNotice(next.length > MAX_TEXT ? "The text was too long, so only the first 40,000 characters were kept." : message);
    onEdit();
  };

  /** Choosing how to add an ad always begins a new one, so nothing from the last ad is left behind. */
  const startOver = (next: Mode) => {
    change("");
    setMode(next);
    setRound((count) => count + 1);
  };

  return (
    <div className="no-print grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-12">
    <div className="border-2 border-ink bg-paper">
      <fieldset className="flex border-b-2 border-ink">
        <legend className="sr-only">How do you want to add the ad?</legend>
        {MODES.map(({ id, name }) => (
          <label
            key={id}
            className="flex min-h-12 flex-1 cursor-pointer items-center justify-center border-ink px-2 text-center leading-tight not-last:border-r-2 has-checked:bg-ink has-checked:font-bold has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-[-6px] has-focus-visible:outline-label-yellow sm:flex-none sm:px-6"
          >
            <input type="radio" name="mode" className="sr-only" checked={mode === id} readOnly onClick={() => { if (id !== mode) startOver(id); }} />
            {name}
          </label>
        ))}
      </fieldset>

      <div className="p-4 sm:p-6">
        {mode === "image" && (
          <ImagePanel
            key={round}
            onStart={startReading}
            onRead={(found, unsureWords) => change(found, readingNotice(unsureWords))}
          />
        )}
        {mode === "link" && (
          <LinkPanel
            key={round}
            onStart={startReading}
            onRead={(page) => {
              change(page.text, page.truncated ? "This page is long. We read the first part only." : "This is the text we found on the page.");
              onCheck(page.text, page.truncated);
            }}
          />
        )}

        <form
          onSubmit={(event) => {
            event.preventDefault();
            onCheck(text);
          }}
        >
          <label htmlFor="claim-text" className="mb-2 block font-bold">{mode === "text" ? "The ad, word for word" : "Text we will check"}</label>
          {notice && <p role="status" className="mb-2">{notice}</p>}
          <textarea
            id="claim-text"
            value={text}
            onChange={(event) => change(event.target.value)}
            rows={7}
            className="block w-full resize-y border border-ink bg-paper p-3 text-lg"
          />
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button
              type="submit"
              disabled={!text.trim()}
              className="min-h-12 border-2 border-ink bg-label-yellow px-7 text-lg font-bold enabled:hover:bg-ink enabled:hover:text-white disabled:border-line disabled:bg-paper disabled:text-soft"
            >
              Check this ad
            </button>
            {(text || mode !== "text") && <button type="button" className="min-h-11 underline" onClick={() => startOver(mode)}>Clear</button>}
          </div>
        </form>
      </div>
      <p className="border-t border-line px-4 py-3 text-base text-soft sm:px-6">
        Text and pictures are checked on your device and are not sent to us. Links are opened by our server.
      </p>
    </div>
    <ExampleSlips onPick={(example) => {
      startOver("text");
      change(example);
    }} />
    </div>
  );
}
