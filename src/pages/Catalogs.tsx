import { pickLang } from "@/lib/bilingual";
import { Link } from "react-router-dom";
import { BookImage, Frame } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import CatalogPrintButtons from "@/components/CatalogPrintButtons";
import { watercolors, seriesList, watercolorThumbImage } from "@/lib/watercolors";

// Each /catalogs tile shows exactly ONE cover image (her 2026-12-03 rule:
// one image per series tile on this page, no second image, no hover swap).
const CATALOGS = [
  {
    to: "/slightlyusefulobject",
    // The old first image pointed at spikedcupcakechoker/main.webp, a file
    // that does not exist in the repo (that layer never rendered). Use the
    // choker cover photo she picked for the homepage SUO tile (PR #507).
    image: new URL("../assets/products/spikedcupcakechoker/cover-in-hand-20261203-wm-20261219.jpg", import.meta.url).href,
    labelKey: "usefulCatalog" as const,
  },
  {
    to: "/remains-catalog",
    image: "/remains/01/thumb-wm-20261219.jpg",
    labelKey: "remainsCatalog" as const,
  },
  {
    to: "/21spirit-catalog",
    image: "/21spirit/01/thumb-wm-20261219.jpg",
    labelKey: "spirit21Catalog" as const,
  },
  {
    to: "/photography-catalog",
    image: "/photography/01/thumb-wm-20261219.jpg",
    labelKey: "photographyCatalog" as const,
  },
  {
    // The SFMOMA-featured catalog joins the tiles (her call,
    // 2026-12-08). One cover image, per the page's rule: the Death
    // Valley packet cover, the lead featured work. The label is the
    // full name, as everywhere else; the tile title wraps it.
    to: "/featured-by-sfmoma",
    image: "/photography/06/packet-cover-wm-20261219.jpg",
    labelKey: "sfmomaCatalog" as const,
  },
];

const CatalogTile = ({
  to,
  image,
  label,
  isLeftColumn,
}: {
  to: string;
  image: string;
  label: string;
  isLeftColumn: boolean;
}) => {
  return (
    <Link
      to={to}
      className={`relative block bg-black border-b border-border overflow-hidden aspect-video ${
        isLeftColumn ? "sm:border-r" : ""
      }`}
      style={{ maxHeight: "85vh", minHeight: "300px" }}
    >
      {/* ── TITLE, behind the cover image ── */}
      {/* spans the full row width */}
      <div
        className="absolute bottom-0 left-0 right-0 px-5 pb-5"
        style={{ zIndex: 10 }}
      >
        <h2 className="shop-title gloria-title text-white leading-none w-full text-[clamp(2rem,9vw,7.5rem)] sm:text-[clamp(1.5rem,4.5vw,6rem)]">
          {label}
        </h2>
      </div>

      {/* ── Single COVER image, ON TOP of the title, rests on the text ── */}
      {/* bottom mask lets title peek through; no hover change */}
      <div
        className="absolute top-0 left-0 overflow-hidden"
        style={{
          width: "37%",
          height: "68%",
          zIndex: 20,
          maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
        }}
      >
        <img
          src={image}
          alt={`${label} original artwork`}
          className="w-full h-full object-cover opacity-90"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      </div>
    </Link>
  );
};

const Catalogs = () => {
  const { lang, t } = useLanguage();

  usePageMeta({
    title: "Catalogs - Fine Art Prints & Wall Art",
    description: "Browse Chun Wang's fine Catalogs, original watercolor, mixed-media, and photography wall art and prints, from Watercolors, Remains, In the Spirit of the 21st Century, and Photography.",
    path: "/catalogs",
  });

  // The four watercolor series each get their own tile, in place of the
  // former single watercolor entry, linking straight to the series page.
  const seriesTiles = seriesList.filter((s) => !s.hidden).map((s) => {
    const firstWork = watercolors.find((w) => w.series === s.id);
    return {
      to: `/watercolor-catalog/${s.slug}`,
      image: firstWork ? watercolorThumbImage(firstWork) : "",
      label: pickLang(lang, s.chineseName, s.englishName),
    };
  });
  const tiles = [
    ...CATALOGS.slice(0, 1).map((c) => ({ to: c.to, image: c.image, label: t[c.labelKey].subtitle })),
    ...seriesTiles,
    ...CATALOGS.slice(1).map((c) => ({ to: c.to, image: c.image, label: t[c.labelKey].subtitle })),
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">

          <div className="flex items-center gap-2">
            <CatalogPrintButtons />
          </div>

          <Link
            to="/wall-preview"
            className="sans-label font-normal inline-flex items-center gap-2 transition-colors text-xs uppercase tracking-widest px-3 py-2 hover:text-primary"
          >
            <Frame className="h-4 w-4" />
            {pickLang(lang, "在墙上看看", "View on Your Wall")}
          </Link>
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 border-t border-border">
        {tiles.map((tile, index) => (
          <CatalogTile
            key={tile.to}
            to={tile.to}
            image={tile.image}
            label={tile.label}
            isLeftColumn={index % 2 === 0}
          />
        ))}
      </section>

      <Footer />
    </div>
  );
};

export default Catalogs;
