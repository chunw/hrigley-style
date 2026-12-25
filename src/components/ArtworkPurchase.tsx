import { pickLang } from "@/lib/bilingual";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { shippingClassForVariant } from "@/lib/shippingRates";
import { useLanguage } from "@/contexts/LanguageContext";

export interface ArtworkCartOption {
  key: string;
  labelEn: string;
  labelZh: string;
  price: number;
  // Per-option facts shown under the option selector (e.g. the print's
  // paper, the original's certificate line), and a per-option sold-out
  // state: a sold-out option stays visible and selectable so its note can
  // be read, but it cannot be added to the cart.
  noteEn?: string;
  noteZh?: string;
  soldOut?: boolean;
  // Sold unique original option: label SOLD / 已售 (her call, 2026-12-22).
  soldOriginal?: boolean;
}

// Her rule, 2026-12-09: every print of 9 x 12 inches or larger is
// signed and editioned by the artist, and the listing says so. The
// detail pages append this line to the notes of qualifying print
// options (23 x 30 cm and up). The Chinese line is a draft rendering
// (拟译待审). 4 x 6 prints are not covered.
export const SIGNED_EDITIONED_NOTE = {
  en: "Signed and editioned by the artist.",
  zh: "艺术家亲笔签名，编号版数。",
};

interface ArtworkPurchaseProps {
  // Catalog id of the work, matching the id used by the shop grid cards
  // (e.g. "watercolor-1", "remains-2"), so adding the default option from a
  // detail page and from a grid card lands on the same cart line.
  baseId: string;
  title: string;
  imageUrl: string | null;
  options: ArtworkCartOption[];
  // Option preselected when the page opens, by key. Unset keeps the
  // first option as the default.
  defaultOptionKey?: string;
  soldOut?: boolean;
  soldOriginal?: boolean;
}

// Purchase block for artwork detail pages: option selector (when a work has
// more than one purchasable option), Add to Cart for the selected option,
// Checkout is cart-only (owner decision, Oct 2026): no single-item Buy Now links.
// Whole dollars stay whole ("$65"); a price with cents shows both
// decimals ("$4.50"), never a bare "$4.5".
const formatPrice = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

const ArtworkPurchase = ({ baseId, title, imageUrl, options, defaultOptionKey, soldOut, soldOriginal }: ArtworkPurchaseProps) => {
  const { t, lang } = useLanguage();
  const { addItem } = useCart();
  const defaultIndex = Math.max(0, options.findIndex((o) => o.key === defaultOptionKey));
  const [selectedIndex, setSelectedIndex] = useState(() => {
    if (!options[defaultIndex]?.soldOut) return defaultIndex;
    const firstOpen = options.findIndex((o) => !o.soldOut);
    return firstOpen === -1 ? 0 : firstOpen;
  });
  const zh = lang === "zh";

  const selected = options[selectedIndex] ?? options[0];
  if (!selected) return null;

  const optionLabel = (option: ArtworkCartOption) => (pickLang(lang, option.labelZh, option.labelEn));

  const handleAddToCart = () => {
    addItem({
      // The default option keeps the plain catalog id so it merges
      // with the same item added from a grid card; other options get a
      // suffixed id and stay separate cart lines.
      id: selectedIndex === defaultIndex ? baseId : `${baseId}-${selected.key}`,
      name: title,
      title,
      price: selected.price,
      currency: "USD",
      image_url: imageUrl,
      variant: optionLabel(selected),
      shippingClass: shippingClassForVariant(selected.labelEn, selected.labelZh),
    });
    // Feedback is centralised in CartProvider.addItem (desktop: cart
    // drawer; mobile: header count only), so no toast here.
  };

  return (
    <div className="border-t border-border pt-8 space-y-4">
      {options.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {options.map((option, i) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setSelectedIndex(i)}
              className={`sans-label px-4 py-2 text-sm border transition-colors ${
                i === selectedIndex
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-transparent text-foreground border-border hover:border-primary"
              } ${option.soldOut ? "opacity-60" : ""}`}
            >
              {optionLabel(option)} ${formatPrice(option.price)}
              {option.soldOut ? ` ${option.soldOriginal ? t.productDetails.sold : t.productDetails.soldOut}` : ""}
            </button>
          ))}
        </div>
      )}

      {/* A single framed option has no selector button, so its label
          (which carries frame included / 含框) would otherwise only
          reach the cart variant and never show on the page. */}
      {options.length === 1 &&
        (selected.labelEn.includes("(frame included)") ||
          selected.labelZh.includes("（含框）")) && (
          <p className="text-sm text-muted-foreground">{optionLabel(selected)}</p>
        )}

      {(selected.noteEn || selected.noteZh) && (
        <p className="text-sm text-muted-foreground">
          {pickLang(lang, selected.noteZh ?? selected.noteEn, selected.noteEn)}
        </p>
      )}

      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="sans-label text-2xl font-bold">${formatPrice(selected.price)}</p>
      </div>

      <button
        onClick={soldOut || selected.soldOut ? undefined : handleAddToCart}
        disabled={soldOut || selected.soldOut}
        className={`shop-btn-primary w-full ${soldOut || selected.soldOut ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        {soldOut || selected.soldOut ? (soldOriginal || selected.soldOriginal ? t.productDetails.sold : t.productDetails.soldOut) : pickLang(lang, "加入购物车", "Add to Cart")}
      </button>

    </div>
  );
};

export default ArtworkPurchase;
