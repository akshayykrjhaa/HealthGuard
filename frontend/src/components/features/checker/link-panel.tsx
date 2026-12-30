"use client";

import { useState } from "react";
import { readLink, type PageData } from "@/lib/client";

export function LinkPanel({ onStart, onRead }: { onStart: () => () => boolean; onRead: (page: PageData) => void }) {
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const isCurrent = onStart();
    setBusy(true);
    setError("");
    try {
      const page = await readLink(url);
      if (isCurrent()) onRead(page);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mb-6">
      <label htmlFor="claim-link" className="mb-2 block font-bold">Address of the page</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="claim-link"
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          aria-describedby="link-help"
          className="min-h-12 flex-1 border border-ink bg-paper px-3"
        />
        <button type="submit" disabled={busy} className="min-h-12 border-2 border-ink bg-paper px-6 font-bold enabled:hover:bg-ink enabled:hover:text-white">
          {busy ? "Opening…" : "Open and check"}
        </button>
      </div>
      <p id="link-help" className="mt-2 text-base text-soft">Posts on Facebook, Instagram and similar sites cannot be opened. Use a screenshot for those.</p>
      {error && <p role="alert" className="mt-3 font-bold text-label-red">{error}</p>}
    </form>
  );
}
