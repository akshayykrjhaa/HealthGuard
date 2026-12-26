import { markText } from "@/lib/marks";
import type { Finding } from "@/lib/scanner";
import { SEVERITY_MARK } from "./wording";

export function MarkedAd({ text, findings }: { text: string; findings: Finding[] }) {
  return (
    <div className="md:sticky md:top-6">
      <h3 className="mb-3 text-xl font-bold">The ad</h3>
      <div tabIndex={0} role="region" aria-label="The ad with suspect words marked" className="max-h-[70vh] overflow-y-auto border border-line p-4 text-lg leading-loose break-words whitespace-pre-wrap">
        {markText(text, findings).map(({ text: piece, severity, notes }, i) =>
          severity ? (
            <mark key={i} className={`text-ink underline decoration-2 underline-offset-4 ${SEVERITY_MARK[severity]}`}>
              {notes.map((n) => (
                <a key={n} href={`#note-${n}`} aria-label={`Note ${n}`} className="mr-1 bg-ink px-1.5 text-sm font-bold text-white no-underline">{n}</a>
              ))}
              {piece}
            </mark>
          ) : (
            <span key={i}>{piece}</span>
          ),
        )}
      </div>
    </div>
  );
}
