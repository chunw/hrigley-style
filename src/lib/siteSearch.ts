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
 */
export interface SearchableGridItem {
  id: string;
  name: string;
  title?: string | null;
  title_zh?: string | null;
  description?: string | null;
  description_zh?: string | null;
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

const searchTextFor = (item: SearchableGridItem, lang: "en" | "zh"): string => {
  const parts =
    lang === "zh"
      ? [
          item.title_zh,
          item.description_zh,
          ...getProductCategoriesZh(item),
          ...getProductCollectionsZh(item),
        ]
      : [
          item.name,
          item.title,
          item.description,
          ...getProductCategories(item),
          ...getProductCollections(item),
        ];
  return parts
    .filter((part): part is string => typeof part === "string" && part.length > 0)
    .map((part) => stripHtml(part).toLowerCase())
    .join(" ");
};

export const searchGridItems = <T extends SearchableGridItem>(
  items: T[],
  query: string,
  lang: "en" | "zh"
): T[] => {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  return items.filter((item) => searchTextFor(item, lang).includes(normalized));
};
