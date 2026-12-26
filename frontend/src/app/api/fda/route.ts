import { fail, succeed } from "@/lib/api";
import { lookUpCached, productNameSchema } from "@/lib/fda";
import { createRequestLimiter } from "@/lib/rate-limit";

const allow = createRequestLimiter(20, 200);

export async function GET(request: Request) {
  if (!allow(request)) return fail(429, "Too many searches in a short time. Wait a minute and try again.");
  const name = productNameSchema.safeParse(new URL(request.url).searchParams.get("name") ?? "");
  if (!name.success) return fail(400, "Type a product name of 3 to 60 letters or numbers.");
  return succeed(await lookUpCached(name.data));
}
