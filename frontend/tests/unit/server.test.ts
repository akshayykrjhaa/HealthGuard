import { describe, expect, test, vi } from "vitest";
import { lookUpProduct } from "@/lib/fda";
import { extractPage } from "@/lib/page/extract";
import { fetchPage } from "@/lib/page/fetch-page";
import { isPublicAddress, parsePublicUrl } from "@/lib/page/address";
import { createRateLimiter } from "@/lib/rate-limit";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe("address checks", () => {
  test.each(["127.0.0.1", "10.0.0.5", "192.168.1.1", "172.16.0.1", "169.254.169.254", "0.0.0.0", "100.64.0.1", "::1", "fe80::1", "fc00::1", "::ffff:127.0.0.1", "64:ff9b::7f00:1", "2002:7f00:1::", "224.0.0.1"])(
    "%s is private", (address) => expect(isPublicAddress(address)).toBe(false));
  test.each(["93.184.216.34", "2606:4700::1111"])("%s is public", (address) => expect(isPublicAddress(address)).toBe(true));
  test.each(["file:///etc/passwd", "ftp://example.com", "http://localhost", "http://127.0.0.1", "http://2130706433", "http://0x7f.1", "http://[::1]/", "http://user:pw@example.com", "http://example.com:8080", "http://printer.local", "nonsense"])(
    "%s is refused", (url) => expect(parsePublicUrl(url)).toBeNull());
  test("adds https when the scheme is missing", () => expect(parsePublicUrl("example.com/ad")?.href).toBe("https://example.com/ad"));
});

describe("fetchPage", () => {
  const html = (body: string) => new Response(body, { headers: { "content-type": "text/html" } });

  test("returns readable text", async () => {
    const result = await fetchPage("https://example.com", async () => html("<title>Ad</title><p>Hello there</p>"));
    expect(result).toMatchObject({ ok: true, page: { title: "Ad" } });
  });
  test("refuses a redirect to a private address", async () => {
    const fetcher = vi.fn(async () => new Response(null, { status: 302, headers: { location: "http://169.254.169.254/" } }));
    expect(await fetchPage("https://example.com", fetcher)).toEqual({ ok: false, reason: "blocked" });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  test("gives up on endless redirects", async () => {
    const result = await fetchPage("https://example.com", async () => new Response(null, { status: 302, headers: { location: "/again" } }));
    expect(result).toEqual({ ok: false, reason: "unreachable" });
  });
  test("reports refusals, wrong types, empty pages, oversize pages and network errors", async () => {
    const reason = async (respond: () => Promise<Response>) => {
      const result = await fetchPage("https://example.com", respond);
      return result.ok ? "ok" : result.reason;
    };
    expect(await reason(async () => new Response("no", { status: 403 }))).toBe("refused");
    expect(await reason(async () => new Response("x", { headers: { "content-type": "image/png" } }))).toBe("not-a-page");
    expect(await reason(async () => html("<script>app()</script>"))).toBe("empty");
    expect(await reason(async () => html("a".repeat(3_000_000)))).toBe("too-large");
    expect(await reason(async () => { throw new Error("dns"); })).toBe("unreachable");
  });
  test("the default fetcher refuses names that resolve to this machine", async () => {
    expect(await fetchPage("http://localtest.me")).toMatchObject({ ok: false });
  });
});

describe("extractPage", () => {
  test("keeps visible words, drops code, separates blocks", () => {
    const page = extractPage("<title>T</title><meta name=description content='Lose fat'><style>x{}</style><script>bad()</script><h1>Big &amp; bold</h1><p>One</p><p>Two</p>");
    expect(page.title).toBe("T");
    expect(page.text).toBe("T\nLose fat\nBig & bold\nOne\nTwo");
  });
});

describe("FDA lookup", () => {
  const recall = { product_description: "GlucoFix capsules", recalling_firm: "Acme", reason_for_recall: "Contains sildenafil", classification: "Class I", report_date: "20260102", status: "Ongoing" };
  const respond = (handlers: Record<string, () => Response>) => async (url: string) => {
    const key = Object.keys(handlers).find((part) => url.includes(part));
    return key ? handlers[key]() : json({ error: { code: "NOT_FOUND" } }, 404);
  };

  test("separates found, none and failed", async () => {
    const result = await lookUpProduct("GlucoFix", respond({
      "food/enforcement": () => json({ meta: { results: { total: 1 } }, results: [recall] }),
      drugsfda: () => json({ error: "down" }, 500),
    }));
    expect(result.recalls).toMatchObject({ status: "found", total: 1 });
    expect(result.recalls.status === "found" && result.recalls.items[0]).toMatchObject({ firm: "Acme", date: "2026-01-02" });
    expect(result.approvals.status).toBe("failed");
  });
  test("says none only when both recall databases answered", async () => {
    expect((await lookUpProduct("Zzz", respond({}))).recalls.status).toBe("none");
    const partial = await lookUpProduct("Zzz", respond({ "drug/enforcement": () => json({}, 503) }));
    expect(partial.recalls.status).toBe("failed");
  });
  test("lists only exact product or ingredient names as approved", async () => {
    const application = (brand_name: string) => ({
      application_number: "NDA1", sponsor_name: "Maker",
      products: [{ brand_name, active_ingredients: [{ name: "SEMAGLUTIDE" }], marketing_status: "Prescription", dosage_form: "INJECTABLE" }],
    });
    const approvals = async (brand: string) =>
      (await lookUpProduct("Ozempic", respond({ drugsfda: () => json({ meta: { results: { total: 1 } }, results: [application(brand)] }) }))).approvals.status;
    expect(await approvals("OZEMPIC")).toBe("found");
    expect(await approvals("OZEMPIC PLUS")).toBe("none");
  });
  test("a changed response shape is a failure, not an empty result", async () => {
    const result = await lookUpProduct("X1", respond({ drugsfda: () => json({ surprise: true }) }));
    expect(result.approvals.status).toBe("failed");
  });
});

test("rate limiter blocks after the limit and recovers", () => {
  const allow = createRateLimiter({ limit: 2, windowMs: 1000 });
  expect([allow("a", 0), allow("a", 1), allow("a", 2), allow("b", 2), allow("a", 1001)]).toEqual([true, true, false, true, true]);
});
