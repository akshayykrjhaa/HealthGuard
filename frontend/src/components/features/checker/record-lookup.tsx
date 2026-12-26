"use client";

import { useState } from "react";
import { findRecords } from "@/lib/client";
import type { Lookup, ProductRecords } from "@/lib/fda";

type State = { step: "idle" | "busy" } | { step: "error"; message: string } | { step: "done"; name: string; records: ProductRecords };

function Outcome<T>({ lookup, none, found }: { lookup: Lookup<T>; none: string; found: (items: T[], total: number) => React.ReactNode }) {
  if (lookup.status === "failed") return <p className="font-bold">The FDA database did not answer. We do not know whether there are records. Try again later.</p>;
  if (lookup.status === "none") return <p>{none}</p>;
  return (
    <>
      {lookup.incomplete && <p className="font-bold">One FDA database did not answer, so this list may be incomplete.</p>}
      {found(lookup.items, lookup.total)}
    </>
  );
}

export function RecordLookup() {
  const [name, setName] = useState("");
  const [state, setState] = useState<State>({ step: "idle" });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const wanted = name.trim();
    setState({ step: "busy" });
    try {
      setState({ step: "done", name: wanted, records: await findRecords(wanted) });
    } catch (error) {
      setState({ step: "error", message: error instanceof Error ? error.message : "Something went wrong. Try again." });
    }
  };

  return (
    <div>
      <h3 className="mb-3 text-xl font-bold">Look the product up</h3>
      <p className="mb-4">
        In India, the drug regulator publishes monthly <a href="https://cdsco.gov.in/opencms/opencms/en/Alerts/" target="_blank" rel="noreferrer">lists of fake and failed medicines</a>. They cannot be searched from here.
      </p>
      <form onSubmit={submit}>
        <label htmlFor="product-name" className="mb-2 block">Search US FDA recall and approval records by product name</label>
        <div className="flex gap-3">
          <input id="product-name" required minLength={3} maxLength={60} autoComplete="off" value={name} onChange={(event) => setName(event.target.value)} className="min-h-12 min-w-0 flex-1 border border-ink bg-paper px-3" />
          <button type="submit" disabled={state.step === "busy"} className="min-h-12 border-2 border-ink px-5 font-bold enabled:hover:bg-ink enabled:hover:text-white">
            {state.step === "busy" ? "Searching…" : "Search"}
          </button>
        </div>
      </form>
      {state.step === "error" && <p role="alert" className="mt-3 font-bold text-label-red">{state.message}</p>}
      {state.step === "done" && (
        <div role="status" className="mt-5 space-y-5">
          <div>
            <h4 className="font-bold">Recalls that mention “{state.name}”</h4>
            <Outcome
              lookup={state.records.recalls}
              none="None found. Most fake products never appear in recall records, so this is not reassurance."
              found={(items, total) => (
                <>
                  <p>{total === 1 ? "One record." : `${total} records, newest first.`} Check that the maker and product match yours.</p>
                  <ul className="mt-2">
                    {items.map((item) => (
                      <li key={item.product + item.date + item.firm} className="border-t border-line py-3">
                        <p className="line-clamp-3 break-words">{item.product}</p>
                        <p className="text-base text-soft">{item.firm}, {item.date}, {item.classification}, {item.status.toLowerCase()}</p>
                        <p className="break-words">{item.reason}</p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            />
          </div>
          <div>
            <h4 className="font-bold">FDA drug approvals named “{state.name}”</h4>
            <Outcome
              lookup={state.records.approvals}
              none="No drug approval under this exact name. Supplements, many over-the-counter medicines and medicines approved only in other countries are not on this list."
              found={(items) => (
                <>
                  <p>This name is on record. A seller can still put a real name on a fake product.</p>
                  <ul className="mt-2">
                    {items.map((item) => (
                      <li key={item.brand + item.maker + item.form + item.status} className="border-t border-line py-3">
                        {item.brand} ({item.ingredients.toLowerCase()}), {item.form.toLowerCase()}
                        <span className="block text-base text-soft">{item.maker}. Status: {item.status.toLowerCase()}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            />
          </div>
        </div>
      )}
    </div>
  );
}
