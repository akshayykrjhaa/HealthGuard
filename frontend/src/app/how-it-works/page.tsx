import type { Metadata } from "next";
import { AccuracyTable } from "@/components/features/method/accuracy-table";
import { BLIND_TESTS } from "@/lib/accuracy";
import { RULES } from "@/lib/scanner/rules";
import { SOURCES } from "@/lib/scanner/sources";

export const metadata: Metadata = { title: "How it works" };

export default function HowItWorks() {
  const titles = [...new Set(RULES.map((rule) => rule.title))];
  return (
    <div className="wide py-8 sm:py-12">
    <div className="max-w-4xl space-y-12 border-2 border-ink bg-paper p-5 sm:p-10">
      <div>
        <h1 className="mb-4 text-4xl leading-tight font-bold sm:text-5xl">How it works</h1>
        <p className="text-lg">
          HealthGuard compares an ad with a fixed list of claims that regulators in the United States and India
          ban or describe as signs of health fraud. The same ad always gets the same answer, and every mark shows the words that caused it.
        </p>
      </div>

      <section>
        <h2 className="mb-3 text-2xl font-bold">How often it is right</h2>
        <p>
          We tested the rules on ads that were kept apart while the rules were written. When the wording is unclear, the checker says it
          cannot judge instead of guessing.
        </p>
        <AccuracyTable title="Indian ads in English, Hindi and Hinglish" result={BLIND_TESTS.india} />
        <AccuracyTable title="American and British ads" result={BLIND_TESTS.abroad} />
        <p className="mt-4">The test ads were invented for this purpose, so results on real ads may be worse.</p>
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-bold">What it cannot do</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>It cannot tell you that a product is genuine, safe or effective. No result here means that.</li>
          <li>It reads English, Hindi and Hinglish. It does not read Tamil, Bengali, Marathi or other languages.</li>
          <li>Reading a picture can go wrong. Compare the text with your picture before you check it; words that were hard to read are named.</li>
          <li>It misses claims made only in pictures, video or voice.</li>
          <li>It can miss a false claim that is worded in a way the rules do not expect.</li>
          <li>FDA records cover the United States. A medicine approved in India may not appear.</li>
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
    </div>
  );
}
