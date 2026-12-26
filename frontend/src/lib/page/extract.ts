import { Parser } from "htmlparser2";

export interface PageText {
  title: string;
  text: string;
  truncated: boolean;
}

const MAX_TEXT = 40_000;
/** Collected before tidying, so a huge page cannot use up memory. */
const MAX_RAW = 400_000;
const CHUNK = 16_384;
/** Real pages nest a few dozen levels. The parser slows down sharply on absurd nesting, so stop there. */
const MAX_DEPTH = 1_000;
const HIDDEN = new Set(["script", "style", "noscript", "template", "svg", "iframe", "nav", "footer"]);
const INLINE = new Set(["a", "abbr", "b", "bdi", "cite", "code", "em", "font", "i", "mark", "q", "s", "small", "span", "strong", "sub", "sup", "u"]);

/** Reads the page as a stream of tags. No document tree is built, so cost grows in step with page size. */
export function extractPage(html: string): PageText {
  let title = "";
  let description = "";
  let raw = "";
  let hiddenDepth = 0;
  let inTitle = false;
  let depth = 0;

  const parser = new Parser({
    onopentag(name, attributes) {
      depth += 1;
      if (HIDDEN.has(name)) hiddenDepth += 1;
      else if (name === "title" && hiddenDepth === 0) inTitle = true;
      else if (name === "meta" && attributes.name?.toLowerCase() === "description") description = attributes.content ?? "";
      if (!INLINE.has(name)) raw += "\n";
    },
    ontext(text) {
      if (hiddenDepth > 0 || raw.length > MAX_RAW) return;
      if (inTitle) title += text;
      else raw += text.replace(/\s+/g, " ");
    },
    onclosetag(name) {
      depth -= 1;
      if (HIDDEN.has(name)) hiddenDepth -= 1;
      if (name === "title") inTitle = false;
      if (!INLINE.has(name)) raw += "\n";
    },
  });
  let read = 0;
  for (; read < html.length && depth < MAX_DEPTH; read += CHUNK) parser.write(html.slice(read, read + CHUNK));
  const stoppedEarly = read < html.length;
  parser.end();

  const lines = [title, description, ...raw.split("\n")].map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean);
  const text = [...new Set(lines)].join("\n");
  return { title: title.trim(), text: text.slice(0, MAX_TEXT), truncated: text.length > MAX_TEXT || raw.length > MAX_RAW || stoppedEarly };
}
