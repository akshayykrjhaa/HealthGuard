import type { Metadata } from "next";
import { BLIND_TEST } from "@/lib/accuracy";
import { RULES } from "@/lib/scanner/rules";
import { SOURCES } from "@/lib/scanner/sources";

export const metadata: Metadata = { title: "How it works" };

const { deceptive, honest } = BLIND_TEST;
const answered = deceptive.warned + deceptive.wrong + honest.clear + honest.wrong;
const right = deceptive.warned + honest.clear;

const ROWS = [
  { name: "Deceptive ads", total: deceptive.total, right: deceptive.warned, declined: deceptive.declined, wrong: deceptive.wrong },
  { name: "Honest ads", total: honest.total, right: honest.clear, declined: honest.declined, wrong: honest.wrong },
];

export default function HowItWorks() {
  const titles = [...new Set(RULES.map((rule) => rule.title))];
  return (
    <div className="max-w-3xl space-y-12">
      <div>
        <h1 className="mb-4 text-4xl leading-tight font-bold sm:text-5xl">How it works</h1>
        <p className="text-lg">
          HealthGuard compares an ad with a fixed list of claims that the US Food and Drug Administration and Federal Trade Commission
          describe as signs of health fraud. The same ad always gets the same answer, and every mark shows the words that caused it.
        </p>
      </div>

      <section>
        <h2 className="mb-3 text-2xl font-bold">How often it is right</h2>
        <p>
          We tested the rules on {deceptive.total + honest.total} health ads that were kept apart while the rules were written. When the
          checker gave an answer, it was right {right} times out of {answered}. For the rest it said it could not judge.
        </p>
        <div className="mt-5">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-2 border-ink">
                {["", "Tested", "Right", "Would not judge", "Wrong"].map((heading) => (
                  <th key={heading} scope="col" className="py-2 pr-2 align-bottom leading-tight sm:pr-4">{heading || <span className="sr-only">Kind of ad</span>}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.name} className="border-b border-line tabular-nums">
                  <th scope="row" className="py-3 pr-2 sm:pr-4 font-normal">{row.name}</th>
                  <td className="py-3 pr-2 sm:pr-4">{row.total}</td>
                  <td className="py-3 pr-2 sm:pr-4">{row.right}</td>
                  <td className="py-3 pr-2 sm:pr-4">{row.declined}</td>
                  <td className="py-3 pr-2 sm:pr-4 font-bold">{row.wrong}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4">The test ads are invented examples modelled on real ones, so results on ads in the wild may be worse.</p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-bold">What it cannot do</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>It cannot tell you that a product is genuine, safe or effective. No result here means that.</li>
          <li>It only reads English.</li>
          <li>It misses claims made only in pictures, video or voice.</li>
          <li>It can miss a false claim that is worded in a way the rules do not expect.</li>
          <li>FDA records cover the United States. A medicine approved elsewhere may not appear.</li>
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-bold">What it looks for</h2>
        <ul className="list-disc space-y-1 pl-5 sm:columns-2 sm:gap-10">
          {titles.map((title) => <li key={title} className="break-inside-avoid">{title}</li>)}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-bold">Guidance the rules come from</h2>
        <ul className="space-y-2">
          {Object.values(SOURCES).map((source) => (
            <li key={source.id}>{source.publisher}: <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-bold">Your privacy</h2>
        <p>
          Text and pictures are checked in your browser and never leave your device. If you check a link, our server opens that
          page. If you search for a product, the name goes to the FDA&apos;s public database. We keep no accounts and no history.
        </p>
      </section>
    </div>
  );
}
