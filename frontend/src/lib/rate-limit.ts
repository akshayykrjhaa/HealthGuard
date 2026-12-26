interface Options {
  limit: number;
  windowMs: number;
}
const MAX_KEYS = 5_000;

/** Fixed-window limiter held in memory, so each server process counts separately. */
export function createRateLimiter({ limit, windowMs }: Options) {
  const windows = new Map<string, { startedAt: number; count: number }>();
  return (key: string, now = Date.now()): boolean => {
    const current = windows.get(key);
    if (current && now - current.startedAt < windowMs) {
      windows.set(key, { ...current, count: current.count + 1 });
      return current.count < limit;
    }
    windows.delete(key);
    const oldest = windows.keys().next();
    if (windows.size >= MAX_KEYS && !oldest.done) windows.delete(oldest.value);
    windows.set(key, { startedAt: now, count: 1 });
    return true;
  };
}

/** The last entry is the one added by our own proxy; earlier ones can be forged by the visitor. */
const clientKey = (request: Request): string => request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "local";

/** One limit per visitor, plus one for everybody in case visitor addresses are forged. */
export function createRequestLimiter(perVisitor: number, overall: number) {
  const windowMs = 60_000;
  const visitor = createRateLimiter({ limit: perVisitor, windowMs });
  const everyone = createRateLimiter({ limit: overall, windowMs });
  return (request: Request): boolean => visitor(clientKey(request)) && everyone("all");
}
