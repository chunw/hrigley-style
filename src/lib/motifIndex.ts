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
    nameEn: "Featured by San Francisco Museum of Modern Art (SFMOMA)",
    nameZh: "Featured by San Francisco Museum of Modern Art (SFMOMA)",
    seeAlso: ["landscape", "mirror", "the-era", "water"],
    items: ["photography-6", "photography-13", "self-portrait-card"],
  },
  {
    id: "cake",
    nameEn: "Cake",
    nameZh: "蛋糕",
    seeAlso: ["eat-and-drink", "residue", "miniature-food"],
    items: ["watercolor-24", "spiked-cupcake-choker", "spiked-strawberry-shortcake-choker"],
  },
  {
    id: "miniature-food",
    nameEn: "Miniature food",
    nameZh: "微缩食物",
    seeAlso: ["cake", "eat-and-drink"],
    items: ["nyc-hotdog-clip", "egg-bacon-breakfast-magnet", "spiked-strawberry-shortcake-choker", "spiked-cupcake-choker"],
  },
  {
    id: "eat-and-drink",
    nameEn: "Eat and drink",
    nameZh: "吃与喝",
    seeAlso: ["cake", "residue", "things-for-the-home"],
    items: [
      "watercolor-2",
      "watercolor-3",
      "watercolor-13",
      "watercolor-54",
      "watercolor-24",
      "egg-bacon-breakfast-magnet",
      "nyc-hotdog-clip",
      "spiked-cupcake-choker",
      "spiked-strawberry-shortcake-choker",
      "mixology-planter-3",
    ],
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
    seeAlso: ["the-road", "mirror", "water", "featured-by-sfmoma"],
    items: ["photography-1", "photography-14", "photography-15", "photography-16", "photography-6", "photography-7"],
  },
  {
    id: "mirror",
    nameEn: "Mirror",
    nameZh: "镜子",
    seeAlso: ["the-era", "landscape", "water", "featured-by-sfmoma"],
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
    id: "red",
    nameEn: "Red",
    nameZh: "红色",
    seeAlso: ["figures", "the-era", "music"],
    items: ["spirit-10", "photography-3", "watercolor-12", "spirit-7", "spirit-1", "photography-11", "photography-2", "spirit-6", "spirit-2", "spirit-5", "spirit-4", "spirit-3", "watercolor-65", "watercolor-50", "watercolor-51", "spiked-strawberry-shortcake-choker"],
  },
  {
    id: "residue",
    nameEn: "Residue",
    nameZh: "残留",
    seeAlso: ["eat-and-drink", "cake"],
    items: [
      "watercolor-1",
      "watercolor-2",
      "watercolor-3",
      "watercolor-7",
      "watercolor-13",
      "watercolor-24",
      "watercolor-54",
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
    items: ["spirit-1", "spirit-7", "spirit-9", "spirit-10", "spirit-11", "spirit-12", "photography-13", "black-mirrors"],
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
    seeAlso: ["eat-and-drink", "water"],
    items: [
      "every-flush-bath-mat",
      "studio-magnetic-bookmark",
      "mixology-planter-3",
      "mixology-planter-4",
      "nyc-hotdog-clip",
      "egg-bacon-breakfast-magnet",
    ],
  },
  {
    id: "water",
    nameEn: "Water",
    nameZh: "水",
    seeAlso: ["mirror", "landscape", "things-for-the-home", "featured-by-sfmoma"],
    items: ["watercolor-14", "photography-6", "every-flush-bath-mat"],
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
