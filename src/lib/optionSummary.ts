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
  if (fact.floating) return zh ? "悬浮框原作" : "Floating-frame original";
  if (zh) {
    const kind = fact.kind === "original" ? "原作" : "印品";
    if (fact.framed === undefined) return kind;
    return `${fact.framed ? "已装框" : "未装框"}${kind}`;
  }
  const kind = fact.kind === "original" ? "original" : "print";
  if (fact.framed === undefined) return kind[0].toUpperCase() + kind.slice(1);
  return `${fact.framed ? "Framed" : "Unframed"} ${kind}`;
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
  if (labels.length === 1) return labels[0];
  if (zh) return labels.join("和");
  const lowered = labels.map((label, i) => (i === 0 ? label : label[0].toLowerCase() + label.slice(1)));
  return `${lowered.slice(0, -1).join(", ")} and ${lowered[lowered.length - 1]}`;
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
