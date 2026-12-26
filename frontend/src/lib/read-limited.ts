/** Reads a body as text and stops at `maxBytes`. Returns null when it is longer. */
export async function readLimited(source: Request | Response, maxBytes: number): Promise<string | null> {
  if (!source.body) return "";
  const decoder = new TextDecoder();
  const reader = source.body.getReader();
  const parts: string[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return parts.join("") + decoder.decode();
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    parts.push(decoder.decode(value, { stream: true }));
  }
}
