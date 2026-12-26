import type { Finding } from "@/lib/scanner";
import { SEVERITY_LABEL, SEVERITY_MARK } from "./wording";

export function FindingNotes({ findings }: { findings: Finding[] }) {
  return (
    <div>
      <h3 className="mb-3 text-xl font-bold">What is wrong with it</h3>
      <ol>
        {findings.map((finding, i) => (
          <li key={finding.ruleId + finding.start} id={`note-${i + 1}`} className="grid scroll-mt-6 grid-cols-[2rem_1fr] gap-x-3 border-t border-line py-5 target:bg-tray">
            <span aria-hidden="true" className="h-7 w-7 bg-ink text-center leading-7 font-bold text-white">{i + 1}</span>
            <div className="min-w-0">
              <h4 className="text-lg leading-snug font-bold">
                <span className="sr-only">Note {i + 1}: </span>
                {finding.title}
              </h4>
              <p className="mt-1">
                <span className={`px-1.5 ${SEVERITY_MARK[finding.severity]}`}>{SEVERITY_LABEL[finding.severity]}</span>{" "}
                <q className="break-words">{finding.quote.replace(/\s+/g, " ").trim()}</q>
              </p>
              <p className="mt-2">{finding.why}</p>
              <p className="mt-2 text-base text-soft">
                Guidance:{" "}
                {finding.sources.map((source, index) => (
                  <span key={source.id}>
                    {index > 0 && "; "}
                    <a href={source.url} target="_blank" rel="noreferrer">{source.publisher}, {source.title}</a>
                  </span>
                ))}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
