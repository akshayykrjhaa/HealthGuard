import { lookup } from "node:dns/promises";
import type { LookupFunction } from "node:net";
import { Agent, fetch as undiciFetch } from "undici";
import { isPublicAddress, parsePublicUrl } from "./address";
import { readLimited } from "../read-limited";
import { extractPage, type PageText } from "./extract";

export type PageFailure = "blocked" | "unreachable" | "refused" | "not-a-page" | "empty" | "too-large";
export type PageResult = { ok: true; page: PageText; url: string } | { ok: false; reason: PageFailure };
type Fetcher = (url: string) => Promise<Response>;

const MAX_BYTES = 2_000_000;
const MAX_REDIRECTS = 4;
const TIMEOUT_MS = 10_000;

/** Checks the address actually being connected to, so a name cannot change its answer after the check. */
const publicOnlyLookup: LookupFunction = (hostname, _options, callback) => {
  lookup(hostname, { all: true }).then(
    (addresses) => {
      if (addresses.length === 0 || addresses.some(({ address }) => !isPublicAddress(address))) {
        callback(new Error("Address is not public"), []);
        return;
      }
      callback(null, addresses);
    },
    (error: NodeJS.ErrnoException) => callback(error, []),
  );
};

const agent = new Agent({ connect: { lookup: publicOnlyLookup, timeout: TIMEOUT_MS } });

const fetchPublic: Fetcher = async (url) => {
  const response = await undiciFetch(url, {
    dispatcher: agent,
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { accept: "text/html", "accept-language": "en", "user-agent": "Mozilla/5.0 (compatible; HealthAdCheck/1.0)" },
  });
  return response as unknown as Response;
};

async function toResult(response: Response, url: string): Promise<PageResult> {
  const isPage = /text\/html|application\/xhtml|text\/plain/.test(response.headers.get("content-type") ?? "");
  if (!response.ok || !isPage) {
    await response.body?.cancel();
    return { ok: false, reason: response.ok ? "not-a-page" : "refused" };
  }
  const html = await readLimited(response, MAX_BYTES);
  if (html === null) return { ok: false, reason: "too-large" };
  const page = extractPage(html);
  return page.text ? { ok: true, page, url } : { ok: false, reason: "empty" };
}

export async function fetchPage(input: string, fetcher: Fetcher = fetchPublic): Promise<PageResult> {
  let url = parsePublicUrl(input);
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      if (!url) return { ok: false, reason: "blocked" };
      const response = await fetcher(url.href);
      const location = response.headers.get("location");
      if (response.status < 300 || response.status >= 400 || !location) return await toResult(response, url.href);
      await response.body?.cancel();
      url = URL.canParse(location, url.href) ? parsePublicUrl(new URL(location, url.href).href) : null;
    }
  } catch (error) {
    console.error("Page fetch failed:", error instanceof Error ? error.message : error);
  }
  return { ok: false, reason: "unreachable" };
}
