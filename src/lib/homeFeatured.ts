import { photographyWorks } from "./photography";
import { remainsWorks } from "./remains";
import { spiritWorks } from "./21spirit";
import { watercolors } from "./watercolors";

/**
 * Homepage curation only: which existing works open the site, and which image
 * fronts each series tile. No titles, prices or descriptions live here, every
 * label is looked up from the catalog modules below so the homepage can never
 * drift from the product data.
 */

/** Translation namespace that names each catalog, see `translations.ts`. */
export type CatalogKey =
  | "watercolorCatalog"
  | "remainsCatalog"
  | "spirit21Catalog"
  | "photographyCatalog"
  | "usefulCatalog";

export interface FeaturedWork {
  /** Stable key for React lists and the thumbnail controls. */
  key: string;
  titleEn: string;
  /** Undefined when the catalog has no Chinese title for this work. The hero
   *  drops such a work from the Chinese view rather than showing English in it. */
  titleZh?: string;
  image: string;
  path: string;
  catalog: CatalogKey;
}

type Source = { id: string; title: string; titleZh?: string };

const pick = (works: Source[], id: string): Source | undefined => works.find((w) => w.id === id);

const pad = (id: string) => id.padStart(2, "0");

/**
 * The five works that open the homepage, chosen across all four art catalogs
 * so the first screen shows the range of the practice: a painting, a
 * mixed-media piece, two photographs and a watercolour.
 */
const FEATURED_IDS: { catalog: CatalogKey; id: string }[] = [
  { catalog: "remainsCatalog", id: "1" },
  { catalog: "photographyCatalog", id: "3" },
  { catalog: "spirit21Catalog", id: "6" },
  { catalog: "watercolorCatalog", id: "12" },
  { catalog: "photographyCatalog", id: "12" },
];

const SOURCES: Record<
  Exclude<CatalogKey, "usefulCatalog">,
  { works: Source[]; imageDir: string; detailBase: string }
> = {
  remainsCatalog: { works: remainsWorks, imageDir: "/remains", detailBase: "/remains" },
  spirit21Catalog: { works: spiritWorks, imageDir: "/21spirit", detailBase: "/21spirit" },
  photographyCatalog: { works: photographyWorks, imageDir: "/photography", detailBase: "/photography" },
  watercolorCatalog: { works: watercolors, imageDir: "/watercolors", detailBase: "/watercolors" },
};

export const featuredWorks: FeaturedWork[] = FEATURED_IDS.flatMap(({ catalog, id }) => {
  if (catalog === "usefulCatalog") return [];
  const source = SOURCES[catalog];
  const work = pick(source.works, id);
  if (!work) return [];
  return [
    {
      key: `${catalog}-${id}`,
      titleEn: work.title,
      titleZh: work.titleZh,
      image: `${source.imageDir}/${pad(id)}/main.jpg`,
      path: `${source.detailBase}/${id}`,
      catalog,
    },
  ];
});

export interface LocalizedFeaturedWork extends FeaturedWork {
  /** The work's title in the requested language. */
  title: string;
}

/**
 * The featured works that carry a title in `lang`. English is never used to
 * fill a gap in the Chinese view (or the other way round): a work the catalog
 * has not translated simply isn't featured in that language.
 */
export const featuredWorksFor = (lang: "en" | "zh"): LocalizedFeaturedWork[] =>
  featuredWorks.flatMap((work) => {
    const title = lang === "zh" ? work.titleZh : work.titleEn;
    return title ? [{ ...work, title }] : [];
  });

export interface SeriesTileData {
  to: string;
  catalog: CatalogKey;
  /** Cover image, and the one swapped in on hover. */
  image: string;
  hoverImage: string;
  /** Tailwind object-position class, tuned per cover so nothing important is cropped away. */
  focus: string;
}

/**
 * The five catalogs, in the order the homepage introduces them: the everyday
 * objects first (the cheapest way in), then the four art series.
 */
export const seriesTiles: SeriesTileData[] = [
  {
    to: "/slightlyusefulobject",
    catalog: "usefulCatalog",
    image: new URL("../assets/products/eggbaconmagnets/main.jpg", import.meta.url).href,
    hoverImage: new URL("../assets/products/spikedcupcakechoker/main.png", import.meta.url).href,
    focus: "object-center",
  },
  {
    to: "/watercolor-catalog",
    catalog: "watercolorCatalog",
    image: "/watercolors/12/main.jpg",
    hoverImage: "/watercolors/01/main.jpg",
    focus: "object-center",
  },
  {
    // Cropped from the top: this painting carries its own caption along the
    // bottom edge, which would otherwise sit under the tile title.
    to: "/remains-catalog",
    catalog: "remainsCatalog",
    image: "/remains/01/main.jpg",
    hoverImage: "/remains/04/main.jpg",
    focus: "object-top",
  },
  {
    to: "/21spirit-catalog",
    catalog: "spirit21Catalog",
    image: "/21spirit/05/main.jpg",
    hoverImage: "/21spirit/06/main.jpg",
    focus: "object-center",
  },
  {
    to: "/photography-catalog",
    catalog: "photographyCatalog",
    image: "/photography/03/main.jpg",
    hoverImage: "/photography/06/packet-cover-v3.jpg",
    focus: "object-center",
  },
];
