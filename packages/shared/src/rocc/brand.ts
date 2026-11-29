/**
 * rocc fork: upstream's trademark rules allow the code but not the "T3 Code" name, so the built apps
 * show "rocc". Source strings and i18n catalog keys stay as upstream wrote them (catalogs are keyed
 * by a hash of the English text), and this substitution runs where text is formatted or loaded.
 */
export const ROCC_BRAND = "rocc";

// "T3 Connect" first: it is the longer, more specific name.
const REBRAND_PATTERNS: ReadonlyArray<readonly [RegExp, string]> = [
  [/T3 Connect/g, `${ROCC_BRAND} Connect`],
  [/T3 Code/g, ROCC_BRAND],
];

export function rebrandText(text: string): string {
  let result = text;
  for (const [pattern, replacement] of REBRAND_PATTERNS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

/** Applies {@link rebrandText} to every string in a loaded i18n catalog; keys are never touched. */
export function rebrandCatalog<T>(catalog: T): T {
  if (typeof catalog === "string") return rebrandText(catalog) as T;
  if (Array.isArray(catalog)) return catalog.map(rebrandCatalog) as T;
  if (catalog !== null && typeof catalog === "object") {
    return Object.fromEntries(
      Object.entries(catalog).map(([key, value]) => [key, rebrandCatalog(value)]),
    ) as T;
  }
  return catalog;
}
