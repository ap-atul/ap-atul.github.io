export function formatDate(date: Date, opts: Intl.DateTimeFormatOptions = {}) {
  return date
    .toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      ...opts,
    })
    .toLowerCase();
}

export function readingTime(text = "") {
  const words = text.trim().split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}

export function yearRange(start: Date, end?: Date) {
  const from = start.getFullYear();
  const to = end ? end.getFullYear() : "now";
  return from === to ? `${from}` : `${from} – ${to}`;
}

/** "Squeeze - Video Compressor" -> "Squeeze" */
export function shortName(title: string) {
  return title.split(" - ")[0];
}

export function linkLabel(title: string) {
  return title.replace(/-/g, " ");
}

/** 12975 -> "12.9k". Rounds down, so it never overstates. */
export function compact(n: number) {
  return n < 1000 ? `${n}` : `${Math.floor(n / 100) / 10}k`;
}

/** "https://kiri.atulpatare.in/x" -> "kiri.atulpatare.in" */
export function hostname(url?: string) {
  return url ? new URL(url).hostname.replace(/^www\./, "") : "";
}
