// Evidence grounding: normalise text while keeping a map back to original offsets,
// so a quote found in normalised space can be highlighted in the original message.

export type Normalized = { text: string; starts: number[]; ends: number[] };

const QUOTES: Record<string, string> = {
  "‘": "'", "’": "'", "‛": "'", "′": "'",
  "“": '"', "”": '"', "‟": '"', "″": '"',
  "「": '"', "」": '"', "『": '"', "』": '"',
  "–": "-", "—": "-", "−": "-",
};

/** NFKC + lowercase + unified quotes/dashes + collapsed whitespace, with an offset map. */
export function normalizeWithMap(input: string): Normalized {
  let text = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let lastWasSpace = true; // trims leading whitespace
  let i = 0;
  for (const ch of input) {
    const start = i;
    const end = i + ch.length;
    i = end;
    if (/\s/u.test(ch)) {
      if (!lastWasSpace) {
        text += " ";
        starts.push(start);
        ends.push(end);
        lastWasSpace = true;
      }
      continue;
    }
    const mapped = (QUOTES[ch] ?? ch.normalize("NFKC")).toLowerCase();
    for (const c of mapped) {
      if (/\s/u.test(c)) {
        if (lastWasSpace) continue;
        text += " ";
        lastWasSpace = true;
      } else {
        text += c;
        lastWasSpace = false;
      }
      // every code unit of the output maps to the source char
      for (let k = 0; k < c.length; k++) {
        starts.push(start);
        ends.push(end);
      }
    }
  }
  if (text.endsWith(" ")) {
    text = text.slice(0, -1);
    starts.pop();
    ends.pop();
  }
  return { text, starts, ends };
}

export function normalize(s: string): string {
  return normalizeWithMap(s).text;
}

/** Map a [start,end) range in normalised text back to original offsets. */
export function toOriginal(n: Normalized, start: number, end: number): { start: number; end: number } {
  return { start: n.starts[start], end: n.ends[end - 1] };
}

const TRIM = /^[\s"'.,:;!?…。，、！？：；()（）\[\]]+|[\s"'.,:;!?…。，、！？：；()（）\[\]]+$/gu;

/**
 * Find where `quote` occurs in `text`, tolerant of case, width, quotes and whitespace.
 * Returns original offsets, or null if the quote is not actually in the text.
 */
export function findQuoteSpan(
  text: string,
  quote: string,
  pre?: Normalized,
): { start: number; end: number } | null {
  const n = pre ?? normalizeWithMap(text);
  const candidates = [quote];
  // Models sometimes elide the middle of a long quote with an ellipsis: try the longest fragment.
  if (/…|\.\.\./u.test(quote)) {
    const frags = quote.split(/…|\.\.\./u).sort((a, b) => b.length - a.length);
    if (frags[0]) candidates.push(frags[0]);
  }
  for (const c of candidates) {
    const q = normalize(c).replace(TRIM, "");
    if (q.length < 2) continue;
    const idx = n.text.indexOf(q);
    if (idx >= 0) return toOriginal(n, idx, idx + q.length);
  }
  return null;
}
