import { pickLang } from "@/lib/bilingual";
import { shippingClassForCategory, shippingClassForVariant } from "@/lib/shippingRates";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { getProductCategories, getProductCategoriesZh, getProductCollections, getProductCollectionsZh } from "@/lib/products";
import { useImageHoverExpand } from "@/hooks/useImageHoverExpand";
import { useCart } from "@/contexts/CartContext";
import { ShoppingBag } from "lucide-react";
import { withInches } from "@/lib/dimensions";

interface ProductCardProps {
  id: string;
  name: string;
  title: string | null;
  title_zh?: string | null;
  description: string | null;
  description_zh?: string | null;
  price: number;
  currency: string;
  image_url: string | null;
  secondImageUrl?: string | null;
  category?: string | null;
  category_zh?: string | null;
  categories?: string[];
  categories_zh?: string[];
  collections?: string[];
  collections_zh?: string[];
  paylink: string;
  detailPath?: string;
  priceLabel?: string;
  hideOrderButton?: boolean;
  hideShippingLabel?: boolean;
  highlightQuery?: string;
  /** Highlight state is retained for ordering and filtering. No pink
   * star marker is shown on cards or detail pages. */
  highlighted?: boolean;
  artboxPrintCount?: number;
  /** A postcard work's measured size (cm pair) when it is not the
   *  standard 10 × 15, carried from the catalog record. */
  postcardSize?: string;
  soldOut?: boolean;
  notForSale?: boolean;
  madeToOrder?: boolean;
  is_active?: boolean;
  /** Quiet option line under the title (original or print, framed
      or not), derived in useProducts from the listing's own option
      setup. Absent for listings it does not describe. */
  optionSummary?: string;
  optionSummary_zh?: string;
}

const ProductCard = ({ id, name, title, title_zh, description, description_zh, price, priceLabel, currency, image_url, secondImageUrl, category, category_zh, categories, categories_zh, collections, collections_zh, paylink, detailPath, hideOrderButton, hideShippingLabel, highlightQuery, artboxPrintCount, postcardSize, soldOut, notForSale, madeToOrder, is_active, optionSummary, optionSummary_zh }: ProductCardProps) => {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const { addItem } = useCart();
  const { imgRef, imgStyle, hovered, hoverHandlers, wrapperHoverClassName } = useImageHoverExpand("contain");

  // Preload the second photo (if any) so hovering can flip to it instantly,
  // never shown until confirmed loadable, so a missing "if available" image
  // never flashes a broken-image icon.
  const [secondImageReady, setSecondImageReady] = useState(false);
  useEffect(() => {
    setSecondImageReady(false);
    if (!secondImageUrl) return;
    let cancelled = false;
    const preload = new Image();
    preload.onload = () => { if (!cancelled) setSecondImageReady(true); };
    preload.src = secondImageUrl;
    return () => { cancelled = true; };
  }, [secondImageUrl]);

  const displayImageUrl = (hovered && secondImageReady && secondImageUrl) ? secondImageUrl : image_url;

  const zh = lang === "zh";
  const displayTitle = pickLang(lang, title_zh, (title || name));
  const displayDescription = pickLang(lang, description_zh, description);
  const displayCategoryList = zh
    ? getProductCategoriesZh({ category_zh, categories_zh })
    : getProductCategories({ category, categories });
  // Cards without a functional category (e.g. Slightly Useful Object items) fall back
  // to showing their collection instead, so the caption line is never empty.
  const displayCollectionList = zh
    ? getProductCollectionsZh({ id, collections_zh })
    : getProductCollections({ id, collections });
  // Labels are divided with " / ": a plain space runs multi-word
  // categories together into one unreadable line on narrow cards
  // (her report, 2026-12-06; the "\u00b7" separator stays retired).
  const displayCategory = displayCategoryList.length > 0
    ? displayCategoryList.join(" / ")
    : (displayCollectionList.length > 0 ? displayCollectionList.join(" / ") : null);

  const renderHighlightedText = (text: string) => {
    if (!highlightQuery?.trim()) {
      return text;
    }

    const escapedQuery = highlightQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const segments = text.split(new RegExp(`(${escapedQuery})`, "gi"));

    return segments.map((segment, index) =>
      segment.toLowerCase() === highlightQuery.toLowerCase() ? (
        <mark key={`${segment}-${index}`} className="bg-primary/20 text-foreground rounded-sm px-0.5">
          {segment}
        </mark>
      ) : (
        <span key={`${segment}-${index}`}>{segment}</span>
      )
    );
  };

  const renderDescription = (text: string) => {
    if (/<[a-z][\s\S]*>/i.test(text)) {
      return (
        <span
          className="description-html"
          onClick={(e) => e.stopPropagation()}
          dangerouslySetInnerHTML={{ __html: text }}
        />
      );
    }
    return renderHighlightedText(text);
  };

  const handleCardClick = () => {
    navigate(detailPath || `/product/${id}`);
  };

  // Default purchasable option for catalog works, matching the first price
  // shown in priceLabel and the first option on the detail page, so a card
  // add and a detail-page add of the same option share one cart line.
  const cartVariantLabel = (() => {
    const en = lang !== "zh";
    if (id.startsWith("remains-") || id.startsWith("spirit-")) {
      if (category === "Stationery") return postcardSize ? withInches(en ? `${postcardSize} cm giclée postcard` : `${postcardSize} 厘米艺术微喷明信片`, en ? "en" : "zh") : (en ? '10 × 15 cm (4 × 6 in) giclée postcard' : "10 × 15 厘米（4 × 6 英寸）艺术微喷明信片");
      return en ? '10 × 15 cm (4 × 6 in) fine art print' : "10 × 15 厘米（4 × 6 英寸）艺术微喷印刷品";
    }
    if (id.startsWith("photography-")) {
      if (category === "Stationery") return en ? '10 × 15 cm (4 × 6 in) giclée postcard' : "10 × 15 厘米（4 × 6 英寸）艺术微喷明信片";
      return en ? '23 × 30 cm (9 × 12 in) fine art print' : "23 × 30 厘米（9 × 12 英寸）艺术微喷印刷品";
    }
    if (id.startsWith("watercolor-")) {
      if (category === "Stationery") return en ? '10 × 15 cm (4 × 6 in) giclée postcard' : "10 × 15 厘米（4 × 6 英寸）艺术微喷明信片";
      if (category === "Cards") return en ? "Studio card" : "工作室卡片";
      if (price === 4) return en ? '10 × 15 cm (4 × 6 in) fine art print' : "10 × 15 厘米（4 × 6 英寸）艺术微喷印刷品";
      if (price === 25) return en ? "Framed print" : "装裱印刷品";
      return en ? '23 × 30 cm (9 × 12 in) fine art print' : "23 × 30 厘米（9 × 12 英寸）艺术微喷印刷品";
    }
    return null;
  })();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addItem({
      id,
      name,
      title: title || name,
      price,
      currency,
      image_url,
      variant: cartVariantLabel,
      shippingClass:
        shippingClassForCategory(category) === "parcel" ||
        shippingClassForVariant(cartVariantLabel ?? "", cartVariantLabel ?? "") === "parcel"
          ? "parcel"
          : "flat",
    });
    // Feedback is centralised in CartProvider.addItem (desktop: cart
    // drawer; mobile: header count only), so no toast here.
  };

  return (
    <Card
      className="group border-0 rounded-none bg-transparent shadow-none cursor-pointer h-full flex flex-col"
      onClick={handleCardClick}
    >
      <CardContent className="p-0 flex flex-col flex-1">
        <div
          className={`relative aspect-square mb-4 sm:mb-6 overflow-hidden shrink-0 bg-background p-3 sm:p-6 flex items-center justify-center ${wrapperHoverClassName}`}
          {...hoverHandlers}
        >
          <img
            ref={imgRef}
            src={displayImageUrl || "/placeholder.svg"}
            alt={name}
            className="w-full h-full object-contain"
            style={imgStyle}
            onError={(e) => {
              console.log('Image failed to load:', displayImageUrl);
              e.currentTarget.src = "/placeholder.svg";
            }}
            loading="lazy"
          />
          {soldOut && (
            <div className="absolute top-3 left-3 z-10 w-11 h-11 bg-red-600 rounded-full shadow-lg flex items-center justify-center p-1">
              <span className={`text-white text-center leading-tight ${pickLang(lang, "text-[12px]", "text-[11px]")}`} style={{ fontFamily: "'Gloria Hallelujah', cursive" }}>{pickLang(lang, "售罄", "SOLD OUT")}</span>
            </div>
          )}
          {!soldOut && notForSale && (
            <div className="absolute top-3 left-3 z-10 border border-foreground/40 bg-background px-2.5 py-1.5 shadow-lg">
              <span className="font-helvetica text-[10px] uppercase tracking-[0.15em] text-foreground text-center leading-tight">{t.productDetails.notForSale}</span>
            </div>
          )}
          {!soldOut && !notForSale && madeToOrder && (
            <div className="absolute top-3 left-3 z-10 border border-foreground/40 bg-background px-2.5 py-1.5 shadow-lg">
              <span className="font-helvetica text-[10px] uppercase tracking-[0.15em] text-foreground text-center leading-tight">{t.productDetails.madeToOrder}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col flex-1">
          <div className="space-y-2">
            <p className="text-[11px] font-helvetica uppercase tracking-[0.15em] text-muted-foreground">{displayCategory ? renderHighlightedText(displayCategory) : null}</p>
            <h3 className="text-base leading-tight product-title text-foreground">{renderHighlightedText(displayTitle)}</h3>
            {(pickLang(lang, optionSummary_zh, optionSummary)) && (
              <p className="text-[11px] font-helvetica uppercase tracking-[0.12em] text-muted-foreground">{pickLang(lang, optionSummary_zh, optionSummary)}</p>
            )}
            {displayDescription && (
              <p className="text-sm font-helvetica text-muted-foreground">{renderDescription(displayDescription)}</p>
            )}
            {artboxPrintCount !== undefined && artboxPrintCount > 0 && (
              <p className="text-xs text-muted-foreground">{artboxPrintCount} {pickLang(lang, "张印刷品", "prints included")}</p>
            )}
          </div>

          <div className="mt-auto pt-4 space-y-2.5">
            {notForSale ? (
              <p className="text-sm font-helvetica uppercase tracking-[0.15em] text-foreground">{t.productDetails.notForSale}</p>
            ) : (priceLabel || price > 0) && (
              <>
                <p className="text-sm font-helvetica tracking-wide text-foreground product-price">
                  {renderHighlightedText(priceLabel ?? `${currency === 'gbp' ? '£' : '$'}${price.toFixed(2)}`)}
                </p>
                {!hideOrderButton && !soldOut && (
                  <Button
                    variant="default"
                    className="w-full rounded-none text-xs transition-colors"
                    size="sm"
                    onClick={handleAddToCart}
                  >
                    <ShoppingBag className="h-3.5 w-3.5 mr-1.5" />
                    {t.productDetails.addToCart}
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
