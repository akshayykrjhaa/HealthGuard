import type { BlindResult } from "@/lib/accuracy";

interface Props {
  title: string;
  result: BlindResult;
}

export function AccuracyTable({ title, result: { deceptive, honest } }: Props) {
  const right = deceptive.warned + honest.clear;
  const answered = right + deceptive.wrong + honest.wrong;
  const rows = [
    { name: "Deceptive ads", total: deceptive.total, right: deceptive.warned, declined: deceptive.declined, wrong: deceptive.wrong },
    { name: "Honest ads", total: honest.total, right: honest.clear, declined: honest.declined, wrong: honest.wrong },
  ];
  return (
    <div className="mt-6">
      <h3 className="text-lg font-bold">{title}</h3>
      <p>Right {right} times out of the {answered} it answered.</p>
      <table className="mt-2 w-full text-left">
        <thead>
          <tr className="border-b-2 border-ink">
            {["", "Tested", "Right", "Would not judge", "Wrong"].map((heading) => (
              <th key={heading} scope="col" className="py-2 pr-2 align-bottom leading-tight sm:pr-4">{heading || <span className="sr-only">Kind of ad</span>}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-b border-line tabular-nums">
              <th scope="row" className="py-3 pr-2 font-normal sm:pr-4">{row.name}</th>
              <td className="py-3 pr-2 sm:pr-4">{row.total}</td>
              <td className="py-3 pr-2 sm:pr-4">{row.right}</td>
              <td className="py-3 pr-2 sm:pr-4">{row.declined}</td>
              <td className="py-3 pr-2 font-bold sm:pr-4">{row.wrong}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
