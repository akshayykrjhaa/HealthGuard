"use client";

import { useRef, useState } from "react";
import { scanAd, type ScanResult } from "@/lib/scanner";
import { AdInput } from "./ad-input";
import { ResultSheet } from "./result-sheet";

export interface CheckedAd {
  text: string;
  result: ScanResult;
  /** Set when only the first part of a long page was read. */
  partial: boolean;
}

export function Checker() {
  const [checked, setChecked] = useState<CheckedAd | null>(null);
  const resultRef = useRef<HTMLElement>(null);

  const check = (text: string, partial = false) => {
    setChecked({ text, partial, result: scanAd(text) });
    requestAnimationFrame(() => {
      // Focus alone centres a result taller than the screen, which skips past the verdict.
      resultRef.current?.focus({ preventScroll: true });
      resultRef.current?.scrollIntoView({ block: "start" });
    });
  };

  return (
    <>
      <AdInput onCheck={check} onEdit={() => setChecked(null)} />
      <section ref={resultRef} tabIndex={-1} aria-label="Result" className="scroll-mt-4 outline-none">
        {checked && <ResultSheet key={checked.text} {...checked} />}
      </section>
    </>
  );
}
