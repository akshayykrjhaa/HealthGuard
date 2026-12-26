import { z } from "zod";

const recallSchema = z.object({
  product_description: z.string(),
  recalling_firm: z.string(),
  reason_for_recall: z.string(),
  classification: z.string(),
  report_date: z.string(),
  status: z.string(),
});
const applicationSchema = z.object({
  application_number: z.string(),
  sponsor_name: z.string(),
  products: z
    .array(
      z.object({
        brand_name: z.string(),
        active_ingredients: z.array(z.object({ name: z.string() })).default([]),
        marketing_status: z.string().default("Unknown"),
        dosage_form: z.string().default(""),
      }),
    )
    .default([]),
});
const envelope = <T extends z.ZodType>(item: T) =>
  z.object({ meta: z.object({ results: z.object({ total: z.number() }) }), results: z.array(item) });

export interface Recall {
  product: string;
  firm: string;
  reason: string;
  classification: string;
  date: string;
  status: string;
}
export interface Approval {
  brand: string;
  ingredients: string;
  maker: string;
  status: string;
  form: string;
}
export type Lookup<T> = { status: "found"; total: number; items: T[]; incomplete?: boolean } | { status: "none" } | { status: "failed" };
export interface ProductRecords {
  recalls: Lookup<Recall>;
  approvals: Lookup<Approval>;
}
type Fetcher = (url: string) => Promise<Response>;

const TIMEOUT_MS = 8_000;
const SHOWN = 5;
const defaultFetcher: Fetcher = (url) => fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });

async function query<T extends z.ZodType>(path: string, search: string, item: T, fetcher: Fetcher, sort?: string): Promise<Lookup<z.infer<T>>> {
  const params = new URLSearchParams({ search, limit: "20", ...(sort && { sort }) });
  const key = process.env.OPENFDA_API_KEY;
  if (key) params.set("api_key", key);
  try {
    const response = await fetcher(`https://api.fda.gov/${path}.json?${params}`);
    if (response.status === 404) {
      const body = z.object({ error: z.object({ code: z.literal("NOT_FOUND") }) }).safeParse(await response.json());
      return body.success ? { status: "none" } : { status: "failed" };
    }
    if (!response.ok) return { status: "failed" };
    const { meta, results } = envelope(item).parse(await response.json());
    return { status: "found", total: meta.results.total, items: results };
  } catch (error) {
    console.error(`openFDA ${path} failed:`, error instanceof Error ? error.name : "unknown error");
    return { status: "failed" };
  }
}

const isoDate = (value: string) => value.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");

const toRecall = (r: z.infer<typeof recallSchema>): Recall => ({
  product: r.product_description,
  firm: r.recalling_firm,
  reason: r.reason_for_recall,
  classification: r.classification,
  date: isoDate(r.report_date),
  status: r.status,
});

/** "None" needs an answer from both databases; one failure means we do not know. */
function mergeRecalls(lookups: Lookup<z.infer<typeof recallSchema>>[]): Lookup<Recall> {
  const found = lookups.filter((l) => l.status === "found");
  if (found.length > 0) {
    const items = found.flatMap((l) => l.items.map(toRecall)).sort((a, b) => b.date.localeCompare(a.date));
    return { status: "found", total: found.reduce((sum, l) => sum + l.total, 0), items: items.slice(0, SHOWN), incomplete: lookups.some((l) => l.status === "failed") };
  }
  return lookups.some((l) => l.status === "failed") ? { status: "failed" } : { status: "none" };
}

/** openFDA matches single words inside longer names, so exact names are checked again here. */
function exactApprovals(name: string, lookup: Lookup<z.infer<typeof applicationSchema>>): Lookup<Approval> {
  if (lookup.status !== "found") return lookup;
  const wanted = name.toLowerCase();
  const items = lookup.items.flatMap((application) =>
    application.products
      .filter((p) => p.brand_name.toLowerCase() === wanted || p.active_ingredients.some((i) => i.name.toLowerCase() === wanted))
      .map((p) => ({
        brand: p.brand_name,
        ingredients: p.active_ingredients.map((i) => i.name).join(", "),
        maker: application.sponsor_name,
        status: p.marketing_status,
        form: p.dosage_form,
      })),
  );
  const unique = [...new Map(items.map((item) => [`${item.brand}|${item.maker}|${item.form}|${item.status}`, item])).values()];
  return unique.length > 0 ? { status: "found", total: unique.length, items: unique.slice(0, SHOWN) } : { status: "none" };
}

export const productNameSchema = z
  .string()
  .trim()
  .min(3)
  .max(60)
  .regex(/^[\p{L}\p{N}][\p{L}\p{N} .'&+-]*$/u);

export async function lookUpProduct(name: string, fetcher: Fetcher = defaultFetcher): Promise<ProductRecords> {
  const phrase = `"${name.replace(/["\\]/g, " ")}"`;
  const [drug, food, approvals] = await Promise.all([
    query("drug/enforcement", `product_description:${phrase}`, recallSchema, fetcher, "report_date:desc"),
    query("food/enforcement", `product_description:${phrase}`, recallSchema, fetcher, "report_date:desc"),
    query("drug/drugsfda", `products.brand_name:${phrase} products.active_ingredients.name:${phrase}`, applicationSchema, fetcher),
  ]);
  return { recalls: mergeRecalls([drug, food]), approvals: exactApprovals(name, approvals) };
}

const CACHE_MS = 60 * 60 * 1000;
const MAX_CACHED = 500;
const cache = new Map<string, { at: number; records: ProductRecords }>();

const isComplete = ({ recalls, approvals }: ProductRecords) =>
  recalls.status !== "failed" && approvals.status !== "failed" && !(recalls.status === "found" && recalls.incomplete);

/** openFDA allows a limited number of calls a day, so complete answers are kept for an hour. Failures are not. */
export async function lookUpCached(name: string, fetcher: Fetcher = defaultFetcher, now = Date.now()): Promise<ProductRecords> {
  const key = name.toLowerCase();
  const hit = cache.get(key);
  if (hit && now - hit.at < CACHE_MS) return hit.records;
  const records = await lookUpProduct(name, fetcher);
  if (!isComplete(records)) return records;
  const oldest = cache.keys().next();
  if (cache.size >= MAX_CACHED && !oldest.done) cache.delete(oldest.value);
  cache.set(key, { at: now, records });
  return records;
}
