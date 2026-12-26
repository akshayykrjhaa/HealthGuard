import { EXAMPLES } from "./wording";

const PAPER = ["bg-label-yellow", "bg-slip-pink", "bg-paper", "bg-slip-green"];

/** Sample ads, shown as the paper slips that get stuck on walls and pushed under doors. */
export function ExampleSlips({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div>
      <h2 className="mb-3 text-xl font-bold">No ad to hand? Pick one up</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {EXAMPLES.map(({ name, lang, text }, i) => (
          <li key={name}>
            <button type="button" onClick={() => onPick(text)} className={`block h-full w-full border border-ink px-4 py-3 text-left hover:outline-2 hover:outline-ink ${PAPER[i]}`}>
              <span className="font-bold underline underline-offset-4">{name}</span>
              <span lang={lang} className="mt-1 line-clamp-2 text-base">{text}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
