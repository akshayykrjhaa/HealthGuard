"use client";

import { useState } from "react";
import type { ScanResult } from "@/lib/scanner";
import { shareText } from "./wording";

const REPORT = [
  { place: "India", name: "Advertising Standards Council of India", url: "https://www.ascionline.in/complaint-process/" },
  { place: "United States", name: "FTC ReportFraud", url: "https://reportfraud.ftc.gov/" },
  { place: "United Kingdom", name: "Advertising Standards Authority", url: "https://www.asa.org.uk/make-a-complaint.html" },
];

export function NextSteps({ result }: { result: ScanResult }) {
  const [copied, setCopied] = useState<"" | "done" | "failed">("");
  const copy = () => navigator.clipboard.writeText(shareText(result)).then(() => setCopied("done"), () => setCopied("failed"));
  const isWarning = result.verdict === "strong" || result.verdict === "some";

  return (
    <div>
      <h3 className="mb-3 text-xl font-bold">What to do now</h3>
      <ul className="list-disc space-y-2 pl-5">
        {isWarning && <li>Do not pay or share card details until someone qualified has looked at it.</li>}
        <li>Show the ad to a pharmacist or doctor. Asking a pharmacist is usually free.</li>
        <li>Keep taking your prescribed medicine.</li>
        {isWarning && <li>Already used the product and feel unwell? Get medical help and take the packet with you.</li>}
      </ul>
      {isWarning && (
        <>
          <h4 className="mt-6 font-bold">Report the ad</h4>
          <p className="mt-1">
            India: call the National Consumer Helpline on <a href="tel:1915">1915</a>, or <a href="https://wa.me/918800001915" target="_blank" rel="noreferrer">message it on WhatsApp</a>.
            For side effects, call the government medicine safety line on <a href="tel:18001803024">1800 180 3024</a>.
          </p>
          <ul className="mt-1">
            {REPORT.map(({ place, name, url }) => (
              <li key={place} className="py-1">{place}: <a href={url} target="_blank" rel="noreferrer">{name}</a></li>
            ))}
          </ul>
          <button type="button" onClick={copy} className="mt-5 min-h-12 border-2 border-ink px-5 font-bold hover:bg-ink hover:text-white">
            Copy the result to send to someone
          </button>
          <p role="status" className="mt-2">
            {copied === "done" && "Copied."}
            {copied === "failed" && "Your browser blocked copying. Select the text by hand."}
          </p>
        </>
      )}
    </div>
  );
}
