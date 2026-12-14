import {
  getProductCategories,
  getProductCategoriesZh,
  getProductCollections,
  getProductCollectionsZh,
} from "@/lib/products";

/**
 * Site-wide search over the shop grid's unified item set (the same items
 * useProducts builds: shop products plus the watercolor, photography,
 * Remains and 21st Century Spirit catalog works).
 *
 * Matching is scoped to the visitor's current language, the same rule the
 * cards render by: English mode searches the English title and
 * description (plus the English category/collection labels the card
 * shows), Chinese mode searches the Chinese title and description (plus
 * the Chinese labels). There is no cross-language fallback: an item whose
 * Chinese title is missing does not surface in Chinese mode off its
 * English text.
 *
 * Exact substring matching is the primary path. Behind it sits a narrow
 * typo tolerance: when a query word is not found verbatim, a word in the
 * same fields within a small edit distance still counts (distance 1 for
 * words up to 5 characters, 2 for longer words; Latin words need at
 * least 3 characters, Chinese runs at least 2, and Chinese is compared
 * character by character). Fuzzy hits always rank after every exact hit,
 * and a misspelling too far from every word in the data still finds
 * nothing.
 */
export interface SearchableGridItem {
  id: string;
  name: string;
  title?: string | null;
  title_zh?: string | null;
  description?: string | null;
  description_zh?: string | null;
  searchKeywords?: string | null;
  searchKeywordsZh?: string | null;
  category?: string | null;
  category_zh?: string | null;
  categories?: string[];
  categories_zh?: string[];
  collections?: string[];
  collections_zh?: string[];
  showInStorefront?: boolean;
  notForSale?: boolean;
}

const stripHtml = (text: string): string => text.replace(/<[^>]*>/g, " ");

const searchFieldsFor = (item: SearchableGridItem, lang: "en" | "zh" | "bi"): string[] => {
  const parts =
    lang === "bi"
      ? [...searchFieldsFor(item, "zh"), ...searchFieldsFor(item, "en")]
      : lang === "zh"
      ? [
          item.title_zh,
          item.description_zh,
          item.searchKeywordsZh,
          ...getProductCategoriesZh(item),
          ...getProductCollectionsZh(item),
        ]
      : [
          item.name,
          item.title,
          item.description,
          item.searchKeywords,
          ...getProductCategories(item),
          ...getProductCollections(item),
        ];
  return parts
    .filter((part): part is string => typeof part === "string" && part.length > 0)
    .map((part) => stripHtml(part).toLowerCase());
};

const searchTextFor = (item: SearchableGridItem, lang: "en" | "zh" | "bi"): string =>
  searchFieldsFor(item, lang).join(" ");

/** Levenshtein distance over code points (so Chinese characters count once). */
const editDistance = (a: string, b: string): number => {
  const s = [...a];
  const t = [...b];
  if (s.length === 0) return t.length;
  if (t.length === 0) return s.length;
  let prev = Array.from({ length: t.length + 1 }, (_, j) => j);
  for (let i = 1; i <= s.length; i++) {
    const cur = [i];
    for (let j = 1; j <= t.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1)
      );
    }
    prev = cur;
  }
  return prev[t.length];
};

/** How far a query word may drift from a real word and still count as a typo of it. */
const maxFuzzyDistance = (wordLength: number): number => (wordLength <= 5 ? 1 : 2);

const LATIN_RUN = /[a-z0-9]+/g;
const CJK_RUN = /[㐀-鿿]+/g;

interface QueryUnit {
  kind: "latin" | "cjk";
  text: string;
}

const queryUnitsOf = (normalized: string): QueryUnit[] => {
  const units: QueryUnit[] = [];
  for (const word of normalized.match(LATIN_RUN) ?? []) units.push({ kind: "latin", text: word });
  for (const run of normalized.match(CJK_RUN) ?? []) units.push({ kind: "cjk", text: run });
  return units;
};

/**
 * Typo-tolerant match of one item's fields: every word of the query must
 * be found, either verbatim somewhere in the fields or within the small
 * edit distance above of a word (Latin) or a same-length-ish character
 * window (Chinese) in the fields.
 */
const fuzzyMatches = (fields: string[], normalized: string): boolean => {
  const units = queryUnitsOf(normalized);
  if (units.length === 0) return false;
  const joined = fields.join(" ");
  const latinWords = new Set<string>();
  const cjkRuns: string[] = [];
  for (const field of fields) {
    for (const word of field.match(LATIN_RUN) ?? []) latinWords.add(word);
    for (const run of field.match(CJK_RUN) ?? []) cjkRuns.push(run);
  }
  return units.every((unit) => {
    if (joined.includes(unit.text)) return true;
    const maxDist = maxFuzzyDistance([...unit.text].length);
    if (unit.kind === "latin") {
      if (unit.text.length < 3) return false;
      for (const word of latinWords) {
        if (
          Math.abs(word.length - unit.text.length) <= maxDist &&
          editDistance(unit.text, word) <= maxDist
        ) {
          return true;
        }
      }
      return false;
    }
    const chars = [...unit.text];
    if (chars.length < 2) return false;
    for (const run of cjkRuns) {
      const runChars = [...run];
      for (let start = 0; start < runChars.length; start++) {
        const minLen = Math.max(1, chars.length - maxDist);
        const maxLen = Math.min(chars.length + maxDist, runChars.length - start);
        for (let len = minLen; len <= maxLen; len++) {
          if (editDistance(unit.text, runChars.slice(start, start + len).join("")) <= maxDist) {
            return true;
          }
        }
      }
    }
    return false;
  });
};

export const searchGridItems = <T extends SearchableGridItem>(
  items: T[],
  query: string,
  lang: "en" | "zh" | "bi"
): T[] => {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  const exact: T[] = [];
  const fuzzy: T[] = [];
  for (const item of items) {
    const fields = searchFieldsFor(item, lang);
    if (fields.join(" ").includes(normalized)) {
      exact.push(item);
    } else if (fuzzyMatches(fields, normalized)) {
      fuzzy.push(item);
    }
  }
  return [...exact, ...fuzzy];
};
