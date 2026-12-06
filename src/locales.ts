/**
 * Reader-facing strings: the aria label for the progress bar.
 *
 * One string only, in a tiny dictionary. EmDash admin itself uses Lingui
 * with PO files, but that full pipeline is too heavy for this plugin, so
 * the label is resolved here from `<html lang>` at runtime (in the Astro
 * component's script) and from the `customLabel` setting when set.
 *
 * NOTE: a TS dict is used instead of locales.json because this package's
 * tsconfig (mirroring emdash-plugin-bluesky) does not enable
 * resolveJsonModule. The Astro component's inline script carries a copy
 * of this same map; keep the two in sync.
 */

export const LOCALES: Record<string, string> = {
  en: "Reading progress",
  de: "Lesefortschritt",
  fr: "Progression de lecture",
  es: "Progreso de lectura",
  it: "Avanzamento lettura",
  ja: "読書の進捗",
};

/** Primary subtag of a BCP 47 language tag: "de-DE" -> "de". Empty -> "en". */
export function primarySubtag(lang: string | null | undefined): string {
  if (!lang) return "en";
  const tag = lang.trim().toLowerCase();
  if (!tag) return "en";
  return tag.split(/[-_]/)[0] || "en";
}

/**
 * Resolve the aria label. A non-empty custom label always wins; otherwise
 * the dictionary entry for the page language is used, falling back to
 * English for unknown languages.
 */
export function getAriaLabel(
  lang: string | null | undefined,
  customLabel?: string | null,
): string {
  if (customLabel && customLabel.trim()) return customLabel.trim();
  return LOCALES[primarySubtag(lang)] ?? LOCALES.en;
}
