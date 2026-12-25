import type { Watercolor } from "./watercolors";

// Small option line under a card title (her call, 2026-12-12): say
// plainly whether a listing is an original or a print, and whether it
// comes framed, so two cards of the same work cannot be confused.
// The facts come from the same option setup the detail page sells by
// (WatercolorDetail's purchase options), never from the cover image.
// When the record does not say whether a piece is framed, the line
// says only original or print rather than guessing.

export interface OptionFact {
  kind: "original" | "print";
  /** Undefined when the record does not state framed or unframed. */
  framed?: boolean;
  /** The floating-frame offer, named as such on the card. */
  floating?: boolean;
}

const factLabel = (fact: OptionFact, zh: boolean): string => {
  // Her rule (2026-12-24): a framed option says frame included at the
  // end of its name, in both languages.
  if (fact.floating) return zh ? "悬浮框原作（含框）" : "Floating-frame original (frame included)";
  if (zh) {
    // Her wording (2026-12-12): a print is 艺术微喷, framed or not.
    if (fact.kind === "print") return fact.framed ? "装框艺术微喷（含框）" : "艺术微喷";
    if (fact.framed === undefined) return "原作";
    return fact.framed ? "装框原作（含框）" : "未装框原作";
  }
  // Her wording (2026-12-12): a print is a giclée print, framed or not,
  // matching 艺术微喷 on the Chinese card.
  if (fact.kind === "print") return fact.framed ? "Framed giclée print (frame included)" : "Giclée print";
  if (fact.framed === undefined) return "Original";
  return fact.framed ? "Framed original (frame included)" : "Unframed original";
};

/** One quiet line naming every distinct option, in option order. */
export function formatOptionSummary(facts: OptionFact[], zh: boolean): string | undefined {
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const fact of facts) {
    const key = `${fact.kind}:${fact.framed ?? "?"}:${fact.floating ? "floating" : ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    labels.push(factLabel(fact, zh));
  }
  if (labels.length === 0) return undefined;
  // Her call (2026-12-12): separate options with a slash, no "and".
  return labels.join(" / ");
}

const factFromOptionKey = (key: string): OptionFact | undefined => {
  if (key === "framed-original-floating") return { kind: "original", framed: true, floating: true };
  if (key.startsWith("framed-original")) return { kind: "original", framed: true };
  if (key.startsWith("framed-print")) return { kind: "print", framed: true };
  if (key.startsWith("print") || key === "postcard") return { kind: "print", framed: false };
  return undefined;
};

/** Option facts for a watercolor record, mirroring WatercolorDetail. */
export function watercolorOptionFacts(work: Watercolor): OptionFact[] {
  // Studio cards and road postcards are neither: postcard originals
  // are never sold, so there is nothing to tell apart.
  if (work.series === "III" || work.series === "IV") return [];
  if (work.purchaseOptions?.length) {
    return work.purchaseOptions
      .map((o) => factFromOptionKey(o.key))
      .filter((f): f is OptionFact => !!f);
  }
  const priceLabelPrices = work.priceLabel?.match(/\$/g)?.length ?? 0;
  if (work.multiOptionsPaylink || priceLabelPrices === 2) {
    if (work.printOnlyOptions) return [{ kind: "print", framed: false }];
    return [
      { kind: "print", framed: false },
      { kind: "original", framed: true },
    ];
  }
  const facts: OptionFact[] = [];
  if (work.postcardPrice) facts.push({ kind: "print", framed: false });
  const price = work.price ?? work.printPrice ?? 10;
  if (work.originalArt) {
    const framed = work.framed || /framed/i.test(work.printInfo ?? "") ? true : undefined;
    facts.push({ kind: "original", framed });
  } else if (price === 25 || /framed/i.test(work.printInfo ?? "")) {
    facts.push({ kind: "print", framed: true });
  } else {
    facts.push({ kind: "print", framed: false });
  }
  return facts;
}

export function watercolorOptionSummary(work: Watercolor, zh: boolean): string | undefined {
  return formatOptionSummary(watercolorOptionFacts(work), zh);
}

/**
 * Option facts for a plain shop product, from its categories. Only
 * artwork listings (original or fine art print, nothing else) get a
 * line; objects, packets, boxes and apparel do not, since original
 * versus print does not describe them.
 */
export function productOptionFacts(product: {
  id: string;
  category?: string | null;
  categories?: string[];
}): OptionFact[] {
  if (/packet|box/i.test(product.id)) return [];
  const cats = product.categories?.length
    ? product.categories
    : product.category
      ? [product.category]
      : [];
  const artworkOnly = cats.every((c) =>
    ["Original Art", "Fine Art Prints", "Framed Art"].includes(c)
  );
  if (!artworkOnly || cats.length === 0) return [];
  const framed = cats.includes("Framed Art") ? true : undefined;
  if (cats.includes("Original Art")) return [{ kind: "original", framed }];
  if (cats.includes("Fine Art Prints")) {
    return [{ kind: "print", framed: framed ?? false }];
  }
  return [];
}

export function productOptionSummary(
  product: { id: string; category?: string | null; categories?: string[] },
  zh: boolean
): string | undefined {
  return formatOptionSummary(productOptionFacts(product), zh);
}
