import { pickLang } from "@/lib/bilingual";
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link, Navigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { withInches } from "@/lib/dimensions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useProductDetails, useProductImages } from "@/hooks/useProductDetails";
import { buyableNavigableItems, getArtboxPrintCount } from "@/hooks/useProducts";
import { getProductCategories, getProductCategoriesZh, getProductCollections, getProductCollectionsZh, ORIGINAL_ART_CATEGORY, productImageCaption } from "@/lib/products";
import { SeriesLine, COLLECTION_CATALOGS } from "@/components/SeriesLine";
import { ProvenanceSection } from "@/components/ProvenanceSection";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { ZoomableImage } from "@/components/ZoomableImage";
import { usePageMeta } from "@/hooks/usePageMeta";
import { SHOP_URL } from "@/lib/constants";
import { OFFER_SELLER_SHIPPING } from "@/lib/seo";
import { useCart } from "@/contexts/CartContext";

// Products that belong to a catalog series page link back to it.
const SERIES_PAGE_LINKS: Record<string, { path: string; labelEn: string; labelZh: string }> = {
  "notes-from-the-road-postcard-packet": {
    path: "/watercolor-catalog/notes-from-the-road",
    labelEn: "Notes from the Road",
    labelZh: "行旅拾记",
  },
};

const ProductDetails = () => {
  const { t, lang } = useLanguage();
  const zh = lang === "zh";
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: product, isLoading: productLoading, error: productError } = useProductDetails(id!);
  const { data: images, isLoading: imagesLoading } = useProductImages(id!);
  const notForSale = (product as { notForSale?: boolean } | undefined)?.notForSale === true;
  const madeToOrder = (product as { madeToOrder?: boolean } | undefined)?.madeToOrder === true;
  const { addItem } = useCart();

  const rawImages = (images && images.length > 0)
    ? images
    : product ? [{ image_url: product.image_url, alt_text: product.name || product.title }] : [];
  const galleryImages = rawImages.filter(img => img && img.image_url);
  // A product may carry one video (video_url), shown as the last
  // gallery slide with the last photo as its poster thumbnail.
  const videoUrl = (product as { video_url?: string } | undefined)?.video_url;
  const allImages = videoUrl
    ? [...galleryImages, { image_url: galleryImages[galleryImages.length - 1]?.image_url || product?.image_url || "", video_url: videoUrl }]
    : galleryImages;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedVideoUrl = (allImages[selectedIndex] as { video_url?: string } | undefined)?.video_url;

  useEffect(() => {
    setSelectedIndex(0);
  }, [id]);



  usePageMeta({
    title: product ? (product.title || product.name) : "Product",
    description: product?.description || product?.detailed_description_html,
    image: product?.image_url,
    path: `/product/${id ?? ""}`,
    type: "product",
    jsonLd: product
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.title || product.name,
          description: (product.description || "").replace(/<[^>]*>/g, " ").trim() || undefined,
          image: product.image_url,
          category: getProductCategories(product).join(", ") || undefined,
          offers: {
            "@type": "Offer",
            url: `${SHOP_URL.replace(/\/$/, "")}/product/${id ?? ""}`,
            price: product.price,
            priceCurrency: product.currency ?? "USD",
            itemCondition: "https://schema.org/NewCondition",
            availability: product.soldOut ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
            ...OFFER_SELLER_SHIPPING,
          },
        }
      : undefined,
  });

  if (productLoading || imagesLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-lg text-muted-foreground handwritten">{t.productDetails.loading}</div>
        </div>
      </div>
    );
  }

  if (productError || !product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
      </div>
    );
  }

  // A product flagged hidden (the product counterpart of the catalog
  // works' hidden flag) has no page: the direct URL lands back on the
  // shop, the same way a hidden spirit work returns to its catalog.
  if ((product as { hidden?: boolean }).hidden) {
    return <Navigate to="/" replace />;
  }



  const currentShopIndex = buyableNavigableItems.findIndex(
    (item) => item.type === "product" && item.id === id
  );
  const prevItem = currentShopIndex > 0 ? buyableNavigableItems[currentShopIndex - 1] : undefined;
  const nextItem = currentShopIndex >= 0 && currentShopIndex < buyableNavigableItems.length - 1
    ? buyableNavigableItems[currentShopIndex + 1]
    : undefined;

  const formatPrice = (price: number) =>
    `$${Number.isInteger(price) ? price.toLocaleString() : price.toFixed(2)}`;

  const INQUIRY_EMAIL = "chunwang.me@gmail.com";

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      title: product.title || product.name,
      price: product.price,
      currency: product.currency ?? "USD",
      image_url: product.image_url,
    });
    // Feedback is centralised in CartProvider.addItem (desktop: cart
    // drawer; mobile: header count only), so no toast here.
  };

  // Language fields never fall back across languages: in Chinese mode a field
  // without a Chinese version is not shown at all (no English mixed in).
  const displayTitle = pickLang(lang, product.title_zh, (product.title || product.name));
  // Same highlight marker as the catalog works: a small pink star by the title.
  const highlighted = !!(product as { highlight?: boolean }).highlight;
  const englishCategories = getProductCategories(product);
  const displayCategories = pickLang(lang, getProductCategoriesZh(product), englishCategories);
  const englishCollections = getProductCollections(product);
  const displayCollections = pickLang(lang, getProductCollectionsZh(product), englishCollections);
  const seriesCollection = englishCollections.find((name) => COLLECTION_CATALOGS[name]);
  const displayDescription = pickLang(lang, product.description_zh, product.description);
  const displayDetailedHtml = pickLang(lang, product.detailed_description_html_zh, product.detailed_description_html);
  const displayEditionInfo = pickLang(lang, product.edition_info_zh, product.edition_info);
  const artboxPrintCount = getArtboxPrintCount(product.id);
  const displayDimensions = pickLang(lang, (product as any).dimensions_zh, product.dimensions);
  const seriesPageLink = SERIES_PAGE_LINKS[product.id];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-2">
        {(prevItem || nextItem) && (
          <div className="flex items-center gap-3 mt-4 mb-8">
            {prevItem && (
              <button
                type="button"
                onClick={() => navigate(prevItem.path)}
                className="prev-next-btn inline-flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                {pickLang(lang, "上一件", "Previous work")}
              </button>
            )}
            {nextItem && (
              <button
                type="button"
                onClick={() => navigate(nextItem.path)}
                className="prev-next-btn inline-flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                {pickLang(lang, "下一件", "Next work")}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 mb-16 items-start">
          {/* Image Gallery */}
          <div className="flex gap-3 lg:gap-4 items-start">
            {allImages.length > 1 && (
              <div className="flex max-h-[70vh] w-20 shrink-0 flex-col gap-2 overflow-y-auto pr-1">
                {allImages.map((image, index) => (
                  <button
                    key={`${image.image_url}-${index}`}
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    className={`w-full overflow-hidden border transition-all ${
                      selectedIndex === index
                        ? "border-foreground opacity-100"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={image.image_url || "/placeholder.svg"}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      className="h-20 w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1">
              <div className="bg-[#f7f6f3]">
                {selectedVideoUrl ? (
                  <video
                    src={selectedVideoUrl}
                    poster={allImages[selectedIndex]?.image_url}
                    controls
                    playsInline
                    className="w-full h-auto block"
                  />
                ) : allImages.length > 0 ? (
                  <ZoomableImage
                    src={allImages[selectedIndex]?.image_url || "/placeholder.svg"}
                    alt={`${product.name} view ${selectedIndex + 1}`}
                    imgClassName="w-full h-auto object-contain block"
                    images={galleryImages.map((img) => img.image_url)}
                    startIndex={selectedIndex}
                    onNavigate={setSelectedIndex}
                  />
                ) : (
                  <div className="aspect-[4/5] bg-[#f7f6f3] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-muted-foreground/60">
                    {t.productDetails.noImage}
                  </div>
                )}
              </div>
              {(() => {
                const caption = product && allImages[selectedIndex]
                  ? productImageCaption(product.id, allImages[selectedIndex].image_url, pickLang(lang, "zh", "en"))
                  : null;
                return caption ? (
                  <p className="mt-2 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">{caption}</p>
                ) : null;
              })()}
            </div>
          </div>

          {/* Product Information */}
          <div className="space-y-6">
            <div>
              <h1 className="product-title text-3xl md:text-4xl leading-tight mb-2 mt-4 text-foreground flex items-center">
                <span>{displayTitle}</span>
                {highlighted && <span className="ml-2 leading-none" style={{ color: "rgb(244,114,182)", fontSize: "0.55em" }}>★</span>}
              </h1>
              {(displayCategories.length > 0 || displayCollections.length > 0) && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {displayCategories.map((label, index) => (
                    <Link key={label} to={`/?category=${encodeURIComponent(englishCategories[index] ?? "")}`}>
                      <Badge variant="outline" className="rounded-none font-helvetica text-[11px] uppercase tracking-[0.1em] border-foreground/30 text-muted-foreground hover:border-foreground hover:text-foreground cursor-pointer transition-colors">
                        {label}
                      </Badge>
                    </Link>
                  ))}
                  {displayCollections.map((label, index) => (
                    <Link key={label} to={`/?category=${encodeURIComponent(englishCollections[index] ?? "")}`}>
                      <Badge variant="outline" className="rounded-none font-helvetica text-[11px] uppercase tracking-[0.1em] border-foreground/30 text-muted-foreground hover:border-foreground hover:text-foreground cursor-pointer transition-colors">
                        {label}
                      </Badge>
                    </Link>
                  ))}
                </div>
              )}

              {seriesCollection && (
                <SeriesLine
                  nameEn={COLLECTION_CATALOGS[seriesCollection].nameEn ?? seriesCollection}
                  nameZh={COLLECTION_CATALOGS[seriesCollection].nameZh}
                  path={COLLECTION_CATALOGS[seriesCollection].path}
                  className="text-sm text-muted-foreground font-helvetica mt-3"
                />
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-xl font-helvetica tracking-wide text-foreground">
                {formatPrice(product.price)}
              </span>
              {madeToOrder && !product.soldOut && !notForSale && (
                <span className="border border-foreground/40 px-2.5 py-1 font-helvetica text-[10px] uppercase tracking-[0.15em] text-foreground">
                  {t.productDetails.madeToOrder}
                </span>
              )}
            </div>

            {/* An original states clearly that it comes with a
                certificate of authenticity signed by the artist
                (her call, 2026-12-04). */}
            {englishCategories.includes(ORIGINAL_ART_CATEGORY) && (
              <p className="text-sm text-muted-foreground font-helvetica">
                {pickLang(lang, "原作，附艺术家亲笔签名的真品证书。", "Original artwork, with a certificate of authenticity signed by the artist.")}
              </p>
            )}

            {displayDescription && (
              <div className="space-y-2">
                <p className="text-muted-foreground font-helvetica">{withInches(displayDescription, pickLang(lang, "zh", "en"))}</p>
              </div>
            )}

            {artboxPrintCount > 0 && (
              <p className="text-sm text-muted-foreground">
                {artboxPrintCount} {pickLang(lang, "张印刷品", "prints included")}
              </p>
            )}

            {displayDetailedHtml && (
              <div className="space-y-2">
                <h3 className="font-helvetica text-[11px] uppercase tracking-[0.15em] text-muted-foreground">{t.productDetails.details}</h3>
                <div
                  className="text-muted-foreground font-helvetica whitespace-pre-wrap product-details-html"
                  dangerouslySetInnerHTML={{ __html: withInches(displayDetailedHtml, pickLang(lang, "zh", "en")) }}
                />
              </div>
            )}

            {displayDimensions && (
              <div className="space-y-2">
                <p className="text-muted-foreground font-helvetica">{withInches(displayDimensions, pickLang(lang, "zh", "en"))}</p>
              </div>
            )}

            {displayEditionInfo && (
              <div className="space-y-2">
                <p className="text-muted-foreground font-helvetica">{displayEditionInfo}</p>
              </div>
            )}

            {product.edition_size && (
              <div className="space-y-2">
                <p className="text-muted-foreground font-helvetica">
                  {t.productDetails.limitedEditionPrefix} {product.edition_size}{t.productDetails.limitedEditionSuffix}
                </p>
              </div>
            )}

            {!product.soldOut && !notForSale && (
              <div className="pt-4">
                <Button
                  variant="default"
                  size="lg"
                  onClick={handleAddToCart}
                  className="w-full rounded-none text-sm px-8 py-6 transition-colors"
                >
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  {t.productDetails.addToCart}
                </Button>
              </div>
            )}

            {product.soldOut && (
              <div className="pt-4">
                <div className="w-full border border-foreground/30 px-8 py-4 text-center font-helvetica text-sm uppercase tracking-[0.15em] text-muted-foreground">
                  {pickLang(lang, "售罄", "Sold Out")}
                </div>
              </div>
            )}

            {notForSale && (
              <div className="pt-4">
                <div className="w-full border border-foreground/30 px-8 py-4 text-center font-helvetica text-sm uppercase tracking-[0.15em] text-muted-foreground">
                  {t.productDetails.notForSale}
                </div>
              </div>
            )}

            {seriesPageLink && (
              <div className="pt-4">
                <Link
                  to={seriesPageLink.path}
                  className="font-helvetica text-sm text-foreground underline underline-offset-4 hover:opacity-70 transition-opacity"
                >
                  {pickLang(lang, `查看完整系列：${seriesPageLink.labelZh}`, `View the full series: ${seriesPageLink.labelEn}`)} →
                </Link>
              </div>
            )}

          </div>
        </div>

        <ProvenanceSection
          htmlEn={(product as { context_html?: string }).context_html}
          htmlZh={(product as { context_html_zh?: string }).context_html_zh}
          headingEn={(product as { context_heading?: string }).context_heading}
          headingZh={(product as { context_heading_zh?: string }).context_heading_zh}
        />

      </main>

      <Footer />
    </div>
  );
};

export default ProductDetails;
