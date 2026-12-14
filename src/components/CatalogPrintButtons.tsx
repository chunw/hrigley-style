import { useState } from "react";
import { Store } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { buildVendorCatalogHTML, type PrintTheme } from "@/lib/printCatalog";

/**
 * One of the two print menus (shop catalog / full catalog): a button
 * whose dropdown offers the print in a Light or Dark theme. Shared by
 * both menus (her reusable-code rule). The dropdown sits at z-40 on
 * purpose: the catalog tiles below carry inline z-index 20 cover
 * images, and at z-20 the menu tied with them and lost on DOM order,
 * so a tile photo painted over the open menu (her screenshot,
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
  onPrint: (theme: PrintTheme) => void;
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

/**
 * The catalog print button from the /catalogs page: Print Shop
 * Catalog, opening the Light / Dark theme menu and generating the
 * print page from current data. Her call (2026-12-14): one shop
 * catalog only, with the bio merged into it; the old Complete
 * Catalog print entry is gone.
 * The /index view switch carries the same pair (her direction,
 * 2026-12-09: reuse these buttons as they are, no second copy).
 */
const CatalogPrintButtons = () => {
  const { lang, t } = useLanguage();
  const [openMenu, setOpenMenu] = useState<"shop" | null>(null);

  const handlePrint = (theme: PrintTheme) => {
    const html = buildVendorCatalogHTML(window.location.origin, lang, theme);
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
    setOpenMenu(null);
  };

  return (
    <>
      <PrintThemeMenu
        icon={<Store className="h-4 w-4" />}
        label={t.watercolorCatalog.printVendorCatalog}
        open={openMenu === "shop"}
        onToggle={() => setOpenMenu((m) => (m === "shop" ? null : "shop"))}
        onClose={() => setOpenMenu(null)}
        onPrint={handlePrint}
      />
    </>
  );
};

export default CatalogPrintButtons;
