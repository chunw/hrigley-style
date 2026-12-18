// Bilingual ("bi") mode helpers. Chinese first, English second.
// Short labels join with " / "; long copy stacks with a blank line.
// A missing side shows only the side that exists. Nothing is invented.
// Media embedded in both language blocks (the same <img> in the
// Chinese HTML and the English HTML) shows once, with the Chinese
// block; the English block keeps its caption and text (her call,
// 2026-12-18, after the Remains catalog Provenance image doubled).
export type Lang = "en" | "zh" | "bi";

const MEDIA_SRC = /<(?:img|iframe|video|source)\b[^>]*\bsrc="([^"]+)"/g;

const dedupeBilingualMedia = (zh: string, en: string): string => {
  const zhSrcs = new Set([...zh.matchAll(MEDIA_SRC)].map((m) => m[1]));
  if (zhSrcs.size === 0) return en;
  // Drop a paragraph that holds only a duplicated medium, then any
  // remaining duplicated medium tag on its own.
  let out = en.replace(/<p\b[^>]*>\s*<(?:img|iframe|video)\b[^>]*\bsrc="([^"]+)"[^>]*>(?:\s*<\/iframe>|\s*<\/video>)?\s*<\/p>/g,
    (whole, src: string) => (zhSrcs.has(src) ? "" : whole));
  out = out.replace(/<(?:img|iframe|video|source)\b[^>]*\bsrc="([^"]+)"[^>]*>(?:\s*<\/iframe>|\s*<\/video>)?/g,
    (whole, src: string) => (zhSrcs.has(src) ? "" : whole));
  return out;
};

const CJK = /[㐀-鿿]/;

export const bilingualText = (
  zh: string | null | undefined,
  en: string | null | undefined
): string => {
  const z = (zh ?? "").trim();
  const e = (en ?? "").trim();
  if (!z) return en ?? "";
  if (!e) return zh ?? "";
  if (z === e) return zh ?? "";
  // Neither side is Chinese (class names, sizes, symbols): keep English.
  if (!CJK.test(z) && !CJK.test(e)) return en ?? "";
  const long = z.length > 60 || e.length > 90 || z.includes("<") || e.includes("<") || z.includes("\n") || e.includes("\n");
  return long ? `${zh}\n\n${dedupeBilingualMedia(z, e)}` : `${zh} / ${en}`;
};

// pickLang(lang, zhValue, enValue): zh mode takes zh, en mode takes en,
// bi mode combines both when both are strings.
export function pickLang<T>(lang: Lang, zh: T, en: T): T;
export function pickLang(lang: Lang, zh: string | null | undefined, en: string | null | undefined): string;
export function pickLang(lang: Lang, zh: unknown, en: unknown): unknown {
  if (lang === "zh") return zh;
  if (lang === "en") return en;
  if (typeof zh === "string" || typeof en === "string") {
    return bilingualText(
      typeof zh === "string" ? zh : null,
      typeof en === "string" ? en : null
    );
  }
  if (Array.isArray(zh) && Array.isArray(en)) {
    return zh.map((z, i) => pickLang(lang, z, en[i]));
  }
  return en ?? zh;
}

// Deep-merge the zh and en translation trees into one bilingual tree.
export const mergeBilingual = <T,>(zh: T, en: T): T => {
  if (typeof zh === "string" || typeof en === "string") {
    return bilingualText(
      typeof zh === "string" ? zh : null,
      typeof en === "string" ? en : null
    ) as T;
  }
  if (Array.isArray(zh) && Array.isArray(en)) {
    return zh.map((z, i) => mergeBilingual(z, en[i])) as T;
  }
  if (zh && en && typeof zh === "object" && typeof en === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(zh as Record<string, unknown>)) {
      out[key] = mergeBilingual(
        (zh as Record<string, unknown>)[key],
        (en as Record<string, unknown>)[key]
      );
    }
    return out as T;
  }
  return en ?? zh;
};
