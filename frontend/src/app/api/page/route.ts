import { z } from "zod";
import { fail, succeed } from "@/lib/api";
import { fetchPage, type PageFailure } from "@/lib/page/fetch-page";
import { createRequestLimiter } from "@/lib/rate-limit";
import { readLimited } from "@/lib/read-limited";

const bodySchema = z.object({ url: z.string().min(4).max(2_000) });
const allow = createRequestLimiter(15, 200);
const MAX_BODY = 4_096;

function parseBody(text: string | null) {
  try {
    return bodySchema.safeParse(JSON.parse(text ?? ""));
  } catch {
    return { success: false } as const;
  }
}

const MESSAGES: Record<PageFailure, string> = {
  blocked: "That does not look like a public web address. Check it and try again.",
  unreachable: "The page did not answer. It may be offline, or the address may be wrong.",
  refused: "The site refused to show us the page. Copy the ad's text and paste it instead.",
  "not-a-page": "That link opens a file, not a web page. If it is a picture, use the screenshot option.",
  empty: "The page has no readable text. Take a screenshot of the ad and use that instead.",
  "too-large": "The page is too large to read. Copy the ad's text and paste it instead.",
};

export async function POST(request: Request) {
  if (!allow(request)) return fail(429, "Too many links in a short time. Wait a minute and try again.");
  if (!request.headers.get("content-type")?.startsWith("application/json")) return fail(415, "Send the address as JSON.");
  const body = parseBody(await readLimited(request, MAX_BODY));
  if (!body.success) return fail(400, MESSAGES.blocked);
  const result = await fetchPage(body.data.url);
  return result.ok ? succeed({ ...result.page, url: result.url }) : fail(result.reason === "blocked" ? 400 : 502, MESSAGES[result.reason]);
}
