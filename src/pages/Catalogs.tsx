import { useState } from "react";
import { Link } from "react-router-dom";
import { BookImage, BookOpen, Frame, Store } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { buildCombinedPrintHTML, buildVendorCatalogHTML, type PrintTheme } from "@/lib/printCatalog";
import { usePageMeta } from "@/hooks/usePageMeta";
import { watercolors, seriesList, watercolorThumbImage } from "@/lib/watercolors";

// Each /catalogs tile shows exactly ONE cover image (her 2026-12-03 rule:
// one image per series tile on this page, no second image, no hover swap).
const CATALOGS = [
  {
    to: "/slightlyusefulobject",
    // The old first image pointed at spikedcupcakechoker/main.webp, a file
    // that does not exist in the repo (that layer never rendered). Use the
    // choker cover photo she picked for the homepage SUO tile (PR #507).
    image: new URL("../assets/products/spikedcupcakechoker/cover-in-hand-20261203.webp", import.meta.url).href,
    labelKey: "usefulCatalog" as const,
  },
  {
    to: "/remains-catalog",
    image: "/remains/01/thumb.jpg",
    labelKey: "remainsCatalog" as const,
  },
  {
    to: "/21spirit-catalog",
    image: "/21spirit/01/thumb.jpg",
    labelKey: "spirit21Catalog" as const,
  },
  {
    to: "/photography-catalog",
    image: "/photography/01/thumb.jpg",
    labelKey: "photographyCatalog" as const,
  },
  {
    // The SFMOMA-featured catalog joins the tiles (her call,
    // 2026-12-08). One cover image, per the page's rule: the Death
    // Valley packet cover, the lead featured work. The label is the
    // full name, as everywhere else; the tile title wraps it.
    to: "/featured-by-sfmoma",
    image: "/photography/06/packet-cover-v3.jpg",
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

/**
 * One of the two print menus in the bar (shop catalog / full catalog):
 * a button whose dropdown offers the print in a Light or Dark theme.
 * Shared by both menus (her reusable-code rule). The dropdown sits at
 * z-40 on purpose: the catalog tiles below carry inline z-index 20
 * cover images, and at z-20 the menu tied with them and lost on DOM
 * order, so a tile photo painted over the open menu (her screenshot,
 * 2026-12-07). Its background is the theme's solid background colour.
 */
const PrintThemeMenu = ({
  icon,
  label,
  open,
  onToggle,
  onClose,
  onPrint,
}: {
  icon: React.ReactNode;
  label: string;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onPrint: (theme: "light" | "dark") => void;
}) => (
  <div className="relative">
    {open && <div className="fixed inset-0 z-10" onClick={onClose} />}
    <button
      type="button"
      onClick={onToggle}
      className="sans-label font-normal inline-flex items-center gap-2 transition-colors text-xs uppercase tracking-widest px-3 py-2 hover:text-primary"
    >
      {icon}
      {label}
    </button>
    {open && (
      <div className="absolute right-0 top-full mt-1 z-40 border border-border bg-background shadow-xl min-w-[160px]">
        {(["light", "dark"] as const).map((theme) => (
          <button
            key={theme}
            type="button"
            onClick={() => onPrint(theme)}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-muted transition-colors text-foreground border-b border-border last:border-b-0"
          >
            <span className={`inline-block w-3 h-3 border border-current ${theme === "dark" ? "bg-foreground" : ""}`} />
            {theme === "light" ? "Light" : "Dark"}
          </button>
        ))}
      </div>
    )}
  </div>
);

const Catalogs = () => {
  const { lang, t } = useLanguage();
  const [openMenu, setOpenMenu] = useState<"art" | "shop" | null>(null);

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
      label: lang === "zh" ? s.chineseName : s.englishName,
    };
  });
  const tiles = [
    ...CATALOGS.slice(0, 1).map((c) => ({ to: c.to, image: c.image, label: t[c.labelKey].subtitle })),
    ...seriesTiles,
    ...CATALOGS.slice(1).map((c) => ({ to: c.to, image: c.image, label: t[c.labelKey].subtitle })),
  ];

  const handlePrint = (theme: "light" | "dark", mode: "combined" | "vendor") => {
    const html = mode === "vendor"
      ? buildVendorCatalogHTML(window.location.origin, lang, theme)
      : buildCombinedPrintHTML(window.location.origin, lang, theme);
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
    setOpenMenu(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">

          <div className="flex items-center gap-2">
            <PrintThemeMenu
              icon={<Store className="h-4 w-4" />}
              label={t.watercolorCatalog.printVendorCatalog}
              open={openMenu === "shop"}
              onToggle={() => setOpenMenu((m) => (m === "shop" ? null : "shop"))}
              onClose={() => setOpenMenu(null)}
              onPrint={(theme) => handlePrint(theme, "vendor")}
            />

            <PrintThemeMenu
              icon={<BookOpen className="h-4 w-4" />}
              label={t.watercolorCatalog.printCatalog}
              open={openMenu === "art"}
              onToggle={() => setOpenMenu((m) => (m === "art" ? null : "art"))}
              onClose={() => setOpenMenu(null)}
              onPrint={(theme) => handlePrint(theme, "combined")}
            />
          </div>

          <Link
            to="/wall-preview"
            className="sans-label font-normal inline-flex items-center gap-2 transition-colors text-xs uppercase tracking-widest px-3 py-2 hover:text-primary"
          >
            <Frame className="h-4 w-4" />
            {lang === "zh" ? "在墙上看看" : "View on Your Wall"}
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
