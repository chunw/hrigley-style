// Motif index data for the /index page: the shop reorganized by motif
// instead of by series, in the manner of an index with cross references.
// Items are keyed by the normalized shop item ids the product grid uses
// (raw product slugs, and "<source>-<id>" for catalog works), never by
// title, so renames cannot break an entry. Every purchasable item in the
// storefront grid appears in at least one motif; every motif holds at
// least two items. See also links only join motifs that share an item or
// state a plain relation (a place, a material, a habit).
export interface Motif {
  id: string;
  nameEn: string;
  nameZh: string;
  seeAlso: string[];
  items: string[];
}



export const motifs: Motif[] = [
  {
    id: "featured-by-sfmoma",
    nameEn: "Featured by San Francisco Museum of Modern Art",
    nameZh: "旧金山现代艺术博物馆精选",
    seeAlso: ["landscape", "mirror", "the-era"],
    items: ["photography-6", "photography-13", "self-portrait-card"],
  },
  {
    id: "abstract",
    nameEn: "Abstract",
    nameZh: "抽象",
    seeAlso: ["texture", "residue", "landscape"],
    items: ["watercolor-7", "watercolor-24", "watercolor-52"],
  },
  {
    id: "texture",
    nameEn: "Texture",
    nameZh: "肌理",
    seeAlso: ["abstract", "residue"],
    items: ["residuals-25-original", "watercolor-24", "watercolor-7", "watercolor-1"],
  },
  {
    id: "red",
    nameEn: "Red",
    nameZh: "红色",
    seeAlso: ["figures", "the-era", "music"],
    items: ["spirit-10", "photography-3", "watercolor-12", "spirit-7", "spirit-1", "photography-11", "photography-2", "watercolor-65", "watercolor-7", "spiked-strawberry-shortcake-choker", "watercolor-24", "residuals-25-original", "egg-bacon-breakfast-magnet", "spiked-cupcake-choker", "watercolor-52", "watercolor-56", "watercolor-69", "watercolor-70", "watercolor-54", "spirit-2", "spirit-3", "spirit-4", "spirit-5", "spirit-6", "spirit-9", "spirit-11", "spirit-21-fine-art-print-packet", "photography-4", "photography-12", "photography-13", "watercolor-43", "watercolor-50", "watercolor-51", "watercolor-53", "watercolor-55", "watercolor-57", "watercolor-60", "notes-from-the-road-postcard-packet", "remains-6", "artbox-photography", "hand-painted-watercolor-bookmark-set"],
  },
  {
    id: "miniature-food",
    nameEn: "Miniature food",
    nameZh: "微缩食物",
    seeAlso: ["wearable"],
    items: ["nyc-hotdog-clip", "egg-bacon-breakfast-magnet", "spiked-strawberry-shortcake-choker", "spiked-cupcake-choker", "toaster-necklace"],
  },
  {
    id: "wearable",
    nameEn: "Wearable",
    nameZh: "可穿戴",
    seeAlso: ["miniature-food"],
    items: ["remain-tshirt", "spiked-strawberry-shortcake-choker", "spiked-cupcake-choker", "nyc-hotdog-clip", "cursor-hair-clip", "toaster-necklace"],
  },
  {
    id: "figures",
    nameEn: "Figures",
    nameZh: "人像",
    seeAlso: ["red", "the-era", "sets-and-packets", "the-road"],
    items: ["photography-2", "photography-3", "spirit-12", "tote", "remain-tshirt", "remains-sticker-packet", "remains-fine-art-print-packet", "watercolor-43", "watercolor-65"],
  },
  {
    id: "landscape",
    nameEn: "Landscape",
    nameZh: "地景",
    seeAlso: ["the-road", "mirror", "featured-by-sfmoma"],
    items: ["photography-1", "photography-14", "photography-15", "photography-16", "photography-6", "photography-7"],
  },
  {
    id: "mirror",
    nameEn: "Mirror",
    nameZh: "镜子",
    seeAlso: ["the-era", "landscape", "featured-by-sfmoma"],
    items: ["black-mirrors", "spirit-1", "photography-6"],
  },
  {
    id: "music",
    nameEn: "Music",
    nameZh: "音乐",
    seeAlso: ["red"],
    items: ["watercolor-16", "watercolor-12"],
  },
  {
    id: "residue",
    nameEn: "Residue",
    nameZh: "残留",
    seeAlso: ["miniature-food"],
    items: [
      "watercolor-1",
      "watercolor-2",
      "watercolor-3",
      "watercolor-7",
      "watercolor-13",
      "watercolor-24",
      "watercolor-5",
      "watercolor-54",
      "watercolor-69",
      "watercolor-70",
      "breakfast-residuals-no-1-print",
      "residuals-25-original",
    ],
  },
  {
    id: "sets-and-packets",
    nameEn: "Sets and packets",
    nameZh: "成套",
    seeAlso: ["the-road", "figures"],
    items: [
      "artbox-watercolor",
      "artbox-photography",
      "remains-fine-art-print-packet",
      "spirit-21-fine-art-print-packet",
      "notes-from-the-road-postcard-packet",
      "notes-from-the-road-mini-artbox",
    ],
  },
  {
    id: "the-era",
    nameEn: "The era",
    nameZh: "时代",
    seeAlso: ["mirror", "figures", "red", "featured-by-sfmoma"],
    items: ["spirit-1", "spirit-7", "spirit-9", "spirit-10", "spirit-11", "spirit-12", "photography-13", "black-mirrors", "boxes-for-meaningless-work-postcard"],
  },
  {
    id: "the-road",
    nameEn: "The road",
    nameZh: "在路上",
    seeAlso: ["landscape", "theater", "sets-and-packets", "figures"],
    items: [
      "notes-from-the-road-postcard-packet",
      "notes-from-the-road-mini-artbox",
      "photography-1",
      "photography-14",
      "photography-15",
      "photography-16",
      "photography-7",
      "photography-9",
      "photography-11",
      "watercolor-65",
    ],
  },
  {
    id: "theater",
    nameEn: "Theater",
    nameZh: "剧场",
    seeAlso: ["the-road"],
    items: ["photography-9", "photography-11"],
  },
  {
    id: "things-for-the-home",
    nameEn: "Things for the home",
    nameZh: "家里的东西",
    seeAlso: [],
    items: [
      "every-flush-bath-mat",
      "studio-magnetic-bookmark",
      "hand-painted-watercolor-bookmark-set",
      "mixology-planter-3",
      "mixology-planter-4",
      "egg-bacon-breakfast-magnet",
    ],
  },
];

/** Grid ids of the Featured by SFMOMA entry, for surfaces that select
 * the same set the index entry holds (the homepage grid's filter under
 * Highlighted). Read from the entry itself so the two never drift. */
export const featuredBySfmomaItems: ReadonlySet<string> = new Set(
  motifs.find((m) => m.id === "featured-by-sfmoma")?.items ?? [],
);
export const isFeaturedBySfmomaItem = (gridId: string) =>
  featuredBySfmomaItems.has(gridId);

/** Works filed under a motif by her direction even though they are not
 * in the storefront grid (the Medellin rooftops card, watercolor-52,
 * filed under Abstract 2026-12-21; the Lofoten card, watercolor-56,
 * and the not-for-sale strawberry choker, filed under Red the same
 * day). The Motifs view shows these; the grid and every other surface
 * keep their own visibility rules. */
export const motifOnlyItemIds: ReadonlySet<string> = new Set([
  "watercolor-52",
  "watercolor-56",
  "spiked-strawberry-shortcake-choker",
  "photography-3",
  "photography-4",
  "photography-12",
  "spirit-2",
  "spirit-3",
  "spirit-4",
  "spirit-5",
  "spirit-6",
  "remains-6",
  "watercolor-50",
  "watercolor-51",
  "watercolor-53",
  "watercolor-55",
  "watercolor-57",
  "watercolor-60",
]);
