/**
 * Dashboard URL that filters by one tag.
 *
 * Tags may contain spaces, `&` or `+`, so the value has to be encoded: unencoded,
 * `salt & pepper` parses as `tag=salt ` and `c++` as `c  `, and the dashboard then
 * shows no results for a tag the user just clicked.
 */
export function tagFilterUrl(path: string, tag: string): string {
  return `${path}?tag=${encodeURIComponent(tag)}`;
}

/** A path segment that names one entry, day or page rather than a route. */
const ID_SEGMENT = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|\d+)$/i;

/** Collapses entry ids and numbers so every entry shares one route in the reports. */
export function redactPath(pathname: string): string {
  return pathname
    .split('/')
    .map((segment) => (ID_SEGMENT.test(segment) ? ':id' : segment))
    .join('/');
}

/**
 * Strips what a diary URL can reveal before it is measured.
 *
 * `?q=` carries the search text, `?tag=` the tags, `?date=` the day and `/entry/<id>` the
 * entry, so a raw URL would expose writing habits to the measuring service. The query and
 * hash are dropped and id-like path segments become `:id`. Returns null when the input is
 * not a URL, so the caller can drop the event instead of sending it unredacted.
 */
export function redactMeasureUrl(raw: string): string | null {
  try {
    const url = new URL(raw);
    return `${url.origin}${redactPath(url.pathname)}`;
  } catch {
    return null;
  }
}
