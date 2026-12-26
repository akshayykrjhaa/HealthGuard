import { z } from "zod";
import type { ProductRecords } from "./fda";

const pageSchema = z.object({ title: z.string(), text: z.string(), truncated: z.boolean(), url: z.string() });
export type PageData = z.infer<typeof pageSchema>;

const OFFLINE = "We could not reach the server. Check your connection and try again.";

async function call<T>(request: Promise<Response>, read: (data: unknown) => T): Promise<T> {
  const response = await request.catch(() => {
    throw new Error(OFFLINE);
  });
  const body = z.object({ success: z.boolean(), data: z.unknown(), error: z.string().nullable() }).safeParse(await response.json().catch(() => null));
  if (!body.success) throw new Error(OFFLINE);
  if (!body.data.success) throw new Error(body.data.error ?? OFFLINE);
  return read(body.data.data);
}

export const readLink = (url: string): Promise<PageData> =>
  call(
    fetch("/api/page", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) }),
    (data) => pageSchema.parse(data),
  );

export const findRecords = (name: string): Promise<ProductRecords> =>
  call(fetch(`/api/fda?${new URLSearchParams({ name })}`), (data) => data as ProductRecords);
