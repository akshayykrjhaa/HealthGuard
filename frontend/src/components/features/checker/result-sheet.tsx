import type { CheckedAd } from "./checker";
import { FindingNotes } from "./finding-notes";
import { MarkedAd } from "./marked-ad";
import { NextSteps } from "./next-steps";
import { RecordLookup } from "./record-lookup";
import { verdictWording } from "./wording";

export function ResultSheet({ text, result, partial }: CheckedAd) {
  const { title, body, className } = verdictWording(result);
  return (
    <div className="mt-10 space-y-12">
      <div role="status" className={`sticker sticker-in ${className}`}>
        <h2 className="sticker-title">{title}</h2>
        <p className="mt-3 max-w-2xl text-lg">{body}</p>
        {partial && <p className="mt-2 max-w-2xl font-bold">Only the first part of this long page was read.</p>}
      </div>
      {result.findings.length > 0 && (
        <div className="grid items-start gap-8 border-2 border-ink bg-paper p-4 sm:p-8 md:grid-cols-[5fr_6fr] md:gap-12">
          <MarkedAd text={text} findings={result.findings} />
          <FindingNotes findings={result.findings} />
        </div>
      )}
      <div className="no-print grid items-start gap-10 border-t-2 border-ink pt-8 md:grid-cols-2 md:gap-12">
        <NextSteps result={result} />
        <RecordLookup />
      </div>
    </div>
  );
}
