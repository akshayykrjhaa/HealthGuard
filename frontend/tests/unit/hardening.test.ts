import { describe, expect, test, vi } from "vitest";
import { POST } from "@/app/api/page/route";
import { lookUpCached } from "@/lib/fda";
import { extractPage } from "@/lib/page/extract";
import { createRequestLimiter } from "@/lib/rate-limit";
import { scanAd } from "@/lib/scanner";

const LIMIT_MS = 2_000;
const timed = (work: () => unknown) => {
  const started = performance.now();
  work();
  return performance.now() - started;
};

test.each(["<div>", "<script></script>", "<p>a", "<svg>", "<"])("2 MB of %s is read quickly", (piece) => {
  expect(timed(() => extractPage(piece.repeat(Math.floor(2_000_000 / piece.length))))).toBeLessThan(LIMIT_MS);
});

test.each(["bitcoin ", "1", "\uFDFA", "a\uFDFA", "cure\n", "no cure diabetes tea ", "c.u.r.e "])("40,000 characters of %j are scanned quickly", (piece) => {
  const text = piece.repeat(Math.ceil(40_000 / piece.length)).slice(0, 40_000);
  expect(timed(() => scanAd(text))).toBeLessThan(LIMIT_MS);
});

describe("page endpoint", () => {
  const post = (body: string, type = "application/json") =>
    POST(new Request("http://site/api/page", { method: "POST", body, headers: { "content-type": type } }));

  test("refuses other content types, large bodies and bad JSON", async () => {
    expect((await post("{}", "text/plain")).status).toBe(415);
    expect((await post(JSON.stringify({ url: "a".repeat(10_000) }))).status).toBe(400);
    expect((await post("{oops")).status).toBe(400);
    expect((await post(JSON.stringify({ url: "http://127.0.0.1" }))).status).toBe(400);
  });
});

test("forged visitor addresses still meet the overall limit", () => {
  const allow = createRequestLimiter(5, 20);
  const results = Array.from({ length: 30 }, (_, i) => allow(new Request("http://site", { headers: { "x-forwarded-for": `10.0.0.${i}` } })));
  expect(results.filter(Boolean)).toHaveLength(20);
});

test("complete FDA answers are reused and failures are retried", async () => {
  const none = vi.fn(async () => new Response(JSON.stringify({ error: { code: "NOT_FOUND" } }), { status: 404 }));
  await lookUpCached("Cached name", none);
  await lookUpCached("cached NAME", none);
  expect(none).toHaveBeenCalledTimes(3);

  const down = vi.fn(async () => new Response("{}", { status: 500 }));
  await lookUpCached("Broken name", down);
  await lookUpCached("Broken name", down);
  expect(down).toHaveBeenCalledTimes(6);
});
