import { pickLang } from "@/lib/bilingual";
import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useLocation, Link, Navigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getWatercolor, seriesList, studioCardPayLink, PRINT_9X12_PAYLINK, watercolorMainImage, descriptionForLang, watercolorPlaceTitle, watercolorShopTitle } from "@/lib/watercolors";
import InstagramEmbed from "@/components/InstagramEmbed";
import { withInches } from "@/lib/dimensions";
import { buyableNavigableItems, watercolorSeriesNavigableItems } from "@/hooks/useProducts";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ZoomableImage } from "@/components/ZoomableImage";
import { useProbedImages } from "@/hooks/useProbedImages";
import { ImageStateBox } from "@/components/ImageStateBox";
import { SeriesLine } from "@/components/SeriesLine";
import { ProvenanceSection } from "@/components/ProvenanceSection";
import { toast } from "sonner";
import { usePageMeta } from "@/hooks/usePageMeta";
import { buildArtworkJsonLd } from "@/lib/seo";
import ArtworkPurchase, { type ArtworkCartOption, SIGNED_EDITIONED_NOTE } from "@/components/ArtworkPurchase";
import { Badge } from "@/components/ui/badge";
import { FRAMED_ART_CATEGORY, FRAMED_ART_CATEGORY_ZH, ORIGINAL_ART_CATEGORY, ORIGINAL_ART_CATEGORY_ZH } from "@/lib/products";

const INQUIRY_EMAIL = "chunwang.me@gmail.com";
const MAX_DETAIL_IMAGES = 20;

const WatercolorDetail = () => {
  const { t, lang } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const work = id ? getWatercolor(id) : undefined;
  const paddedId = id?.padStart(2, "0") ?? "";
  const desc = work ? descriptionForLang(work, lang) : undefined;
  // Notes from the Road background text is always bilingual, whatever
  // the site language (her call, 2026-12-12): Chinese first, then
  // English, showing whichever versions exist. Every other series
  // keeps following the language switch.
  const backgroundTexts =
    work?.series === "IV"
      ? [work.backgroundZh, work.background].filter((text): text is string => Boolean(text))
      : [pickLang(lang, work?.backgroundZh, work?.background)].filter(
          (text): text is string => Boolean(text),
        );
  const noteDates =
    work?.series === "IV"
      ? [work.noteDateZh, work.noteDate].filter((text): text is string => Boolean(text))
      : [pickLang(lang, work?.noteDateZh, work?.noteDate)].filter(
          (text): text is string => Boolean(text),
        );
  // Notes from the Road detail titles match the road catalog: the
  // place title ("City, Country"), not the recorded work title (her
  // correction, 2026-12-08). One shared derivation, in the lib.
  const titleEn = work ? (work.series === "IV" ? (watercolorPlaceTitle(work, false) ?? watercolorShopTitle(work, false)) : watercolorShopTitle(work, false)) : undefined;
  const titleZh = work ? (work.series === "IV" ? (watercolorPlaceTitle(work, true) ?? watercolorShopTitle(work, true)) : watercolorShopTitle(work, true)) : undefined;

  usePageMeta({
    title: work ? (titleEn ?? work.title) : "Watercolor",
    description: desc || `${titleEn ?? work?.title ?? ""} - ${work?.medium ?? "Watercolor"}, ${work?.year ?? ""}. Original watercolor painting by Chun Wang.`,
    image: work ? watercolorMainImage(work) : undefined,
    path: `/watercolors/${id ?? ""}`,
    type: "product",
    jsonLd: work
      ? buildArtworkJsonLd({
          path: `/watercolors/${id}`,
          title: titleEn ?? work.title,
          medium: work.medium ?? "Watercolor",
          year: work.year,
          image: watercolorMainImage(work),
          description: desc,
          price: work.notForSale ? undefined : work.price ?? work.printPrice,
          soldOut: work.soldOut,
        })
      : undefined,
  });

  // Works with a printed postcard front (Notes from the Road) show that
  // single updated image only, not the painting scan as well (her call,
  // 2026-12-04: "there should be just 1, true for all items in this
  // series"). Any other series' cardImage is a cover photograph (the
  // framed Two Guitars photo, 2026-12-06): it leads the gallery and the
  // painting scans follow.
  // Redirects are decided before any gallery probing: a hidden or
  // merged record must leave immediately, in whatever language the
  // link carried. Probing its 21 candidate images anyway (the old
  // order) fired a burst of requests that competed with the catalog
  // on a cold first visit and could leave a blank page for seconds.
  // #62 is #2's book-catalog record and #2 itself is now hidden, so
  // #62 goes straight to the catalog instead of hopping through #2.
  const redirectTo =
    id === "62"
      ? "/watercolor-catalog"
      : id === "64"
        ? "/watercolors/14"
        : work?.hidden
          ? work.mergedInto
            ? `/watercolors/${work.mergedInto}`
            : "/watercolor-catalog"
          : work?.series === "III"
            ? "/watercolor-catalog"
            : null;

  const candidates = useMemo(() => {
    if (redirectTo) return [];
    const list = work?.cardImage
      ? work.series === "IV"
        ? [work.cardImage]
        : [
            work.cardImage,
            ...(work.extraGalleryImages ?? []),
            `/watercolors/${paddedId}/main-wm-20261219.jpg`,
            ...Array.from({ length: MAX_DETAIL_IMAGES }, (_, i) => `/watercolors/${paddedId}/${i + 1}-wm-20261219.jpg`),
          ]
      : [
          `/watercolors/${paddedId}/main-wm-20261219.jpg`,
          ...(work?.extraGalleryImages ?? []),
          ...Array.from({ length: MAX_DETAIL_IMAGES }, (_, i) => `/watercolors/${paddedId}/${i + 1}-wm-20261219.jpg`),
        ];

    // The same file can be nominated twice (a cardImage that is also one
    // of the numbered gallery scans); show it once, at its first place.
    // An unwatermarked original and its "-wm-20261219" copy are the same
    // picture too, but that pairing is only settled after probing, in
    // useProbedImages: dropping the original here, on the strength of a
    // guessed watermarked filename, lost Breakfast Residuals No. 3's
    // cover when its watermarked copy had been renamed cover-wm.
    const deduped = list.filter((src, idx) => list.indexOf(src) === idx);
    return work?.hiddenGalleryImages?.length
      ? deduped.filter((src) => !work.hiddenGalleryImages!.includes((src.split("/").pop() ?? "").replace("-wm-20261219.jpg", ".jpg").replace("-wm-20261219.webp", ".webp")))
      : deduped;
  }, [work, paddedId, redirectTo]);

  const { images, probed } = useProbedImages(candidates, paddedId);

  useEffect(() => {
    setSelectedIndex(0);
  }, [paddedId]);

  if (redirectTo) {
    return <Navigate to={`${redirectTo}?lang=${lang}`} replace />;
  }

  if (!work) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="handwritten text-muted-foreground">{t.watercolor.notFound}</p>
        </div>
        <Footer />
      </div>
    );
  }

  const currentImage = images[selectedIndex] ?? null;
  // Caption for the selected gallery image, if the work defines one for
  // that file (her call, 2026-12-08). Current language only, no fallback.
  const currentCaption = (() => {
    if (!currentImage || !work.imageCaptions) return undefined;
    const cap = work.imageCaptions[currentImage.split("/").pop() ?? ""];
    if (!cap) return undefined;
    const text = pickLang(lang, cap.zh, cap.en);
    return text ? text : undefined;
  })();

  const seriesData = seriesList.find((s) => s.id === work.series);

  const handleInquire = () => {
    navigator.clipboard.writeText(INQUIRY_EMAIL).then(() => {
      toast(pickLang(lang, "邮箱已复制到剪贴板", "Email copied to clipboard"), { description: INQUIRY_EMAIL });
    });
  };

  // Prev/next follows the catalog list only when the visitor arrived from
  // the catalog; otherwise it cycles the buyable works only.
  const fromCatalog =
    (location.state as { navFrom?: string } | null)?.navFrom === "catalog";
  const navItems = fromCatalog ? watercolorSeriesNavigableItems(work.series) : buyableNavigableItems;
  const prevLabel = fromCatalog
    ? lang === "zh"
      ? `${seriesData?.chineseName ?? "水彩"}的上一件`
      : `Previous work in ${seriesData?.englishName ?? "Watercolor"}`
    : lang === "zh"
      ? "上一件"
      : "Previous work";
  const nextLabel = fromCatalog
    ? lang === "zh"
      ? `${seriesData?.chineseName ?? "水彩"}的下一件`
      : `Next work in ${seriesData?.englishName ?? "Watercolor"}`
    : lang === "zh"
      ? "下一件"
      : "Next work";
  const currentIndex = navItems.findIndex(
    (item) => item.type === "watercolor" && item.id === work.id
  );
  const prevItem = currentIndex > 0 ? navItems[currentIndex - 1] : undefined;
  const nextItem =
    currentIndex >= 0 && currentIndex < navItems.length - 1
      ? navItems[currentIndex + 1]
      : undefined;

  // Purchasable options for the cart. Works with a two-price label
  // (e.g. "$10 / $35") offer the 23 × 30 cm print at the first price and the
  // framed original at the second; everything else is a single option at
  // the price the page already charges through its PayPal link.
  const priceLabelPrices = work.priceLabel
    ? [...work.priceLabel.matchAll(/\$(\d+(?:\.\d+)?)/g)].map((m) => parseFloat(m[1]))
    : [];
  const isMultiOption = Boolean(work.multiOptionsPaylink) || priceLabelPrices.length === 2;
  let purchaseOptions: ArtworkCartOption[];
  if (work.purchaseOptions?.length) {
    // Explicit offer list (e.g. watercolors/3's four print offers):
    // sell exactly these, in the record's order.
    purchaseOptions = work.purchaseOptions.map((o) => ({ ...o }));
  } else if (isMultiOption) {
    const [firstPrice, secondPrice] =
      priceLabelPrices.length === 2
        ? (priceLabelPrices as [number, number])
        : [work.price ?? 10, work.printPrice ?? 35];
    purchaseOptions = [
      { key: work.printOnlyOptions ? "print-4x6" : "print-9x12", labelEn: work.printOptionLabel ?? '23 × 30 cm fine art print', labelZh: work.printOptionLabelZh ?? "23 × 30 厘米艺术微喷印刷品", price: firstPrice },
      work.printOnlyOptions
        ? {
            key: "print-9x12",
            labelEn: '23 × 30 cm fine art print',
            labelZh: "23 × 30 厘米艺术微喷印刷品",
            price: secondPrice,
          }
        : {
            key: "framed-original",
            labelEn: work.framedDimensions ? `Framed original ${work.framedDimensions}` : "Framed original",
            labelZh: work.framedDimensionsZh ? `原作（已装裱）${work.framedDimensionsZh}` : "原作（已装裱）",
            price: secondPrice,
          },
    ];
  } else {
    const price = work.price ?? work.printPrice ?? 10;
    const isStudioCard = work.series === "III";
    const labelEn = isStudioCard
      ? "Studio card"
      : price === 25
        ? "Framed print"
        : work.series === "IV"
          ? "10 × 15 cm giclée postcard, printed on matte art paper"
          : (work.printInfo ?? (price === 4 ? '10 × 15 cm fine art print' : '23 × 30 cm fine art print'));
    const labelZh = isStudioCard
      ? "工作室卡片"
      : price === 25
        ? "装裱印刷品"
        : work.series === "IV"
          ? "10 × 15 厘米艺术微喷明信片，哑光艺术纸印制"
          : (work.printInfoZh ?? (price === 4 ? "10 × 15 厘米艺术微喷印刷品" : "23 × 30 厘米艺术微喷印刷品"));
    purchaseOptions = [{ key: "standard", labelEn, labelZh, price }];
    // Works that also sell as a single postcard print (postcardPrice):
    // the postcard stands first at its price, the regular option the
    // page already offered stays untouched behind it. The label is
    // the road postcards' own printInfo wording, so the option reads
    // the same across the series.
    if (work.postcardPrice) {
      purchaseOptions = [
        { key: "postcard", labelEn: "10 \u00d7 15 cm gicl\u00e9e postcard, printed on matte art paper", labelZh: "10 \u00d7 15 \u5398\u7c73\u827a\u672f\u5fae\u55b7\u660e\u4fe1\u7247\uff0c\u54d1\u5149\u827a\u672f\u7eb8\u5370\u5236", price: work.postcardPrice },
        ...purchaseOptions,
      ];
    }
  }

  // Shop display rule (2026-11-20): option labels carry inch conversions.
  purchaseOptions.forEach((o) => {
    o.labelEn = withInches(o.labelEn, "en");
    o.labelZh = withInches(o.labelZh, "zh");
  });

  // Her rule (2026-12-24): every framed option says so at the end of
  // its name, frame included, in both languages.
  purchaseOptions.forEach((o) => {
    const framed = o.key.startsWith("framed") || o.labelEn === "Framed print";
    if (!framed) return;
    if (!o.labelEn.includes("(frame included)")) o.labelEn = `${o.labelEn} (frame included)`;
    if (!o.labelZh.includes("（含框）")) o.labelZh = `${o.labelZh}（含框）`;
  });

  // Per-option sold-out state, from real sales data only (watercolors
  // .soldOutOptions): a sold-out option stays visible and selectable so
  // its note can be read, but it cannot be added to the cart.
  for (const o of purchaseOptions) {
    if (work.soldOutOptions?.includes(o.key)) {
      o.soldOut = true;
      if (o.key.startsWith("framed-original")) o.soldOriginal = true;
    }
  }

  // Multi-option works (her design, approved 2026-12-06 after the
  // watercolor 7 prototype): each option carries its own facts under the
  // selector instead of stacking them in the info block - a print option
  // states its paper, the framed-original option states the certificate
  // line. An option can also be sold out on its own via ArtworkCartOption
  // .soldOut (set from real sales data only). Series IV keeps its own
  // postcard lines and is excluded here.
  const OPTION_NOTES = (isMultiOption || Boolean(work.purchaseOptions?.length)) && work.series !== "IV";
  if (OPTION_NOTES) {
    for (const o of purchaseOptions) {
      if (o.key.startsWith("print") || o.key.startsWith("framed-print")) {
        o.noteEn = "Printed on matte fine art paper.";
        o.noteZh = "哑光艺术纸印制。";
      } else if (o.key === "framed-original-floating") {
        o.noteEn = "Original artwork in a floating frame, ready to hang, with a certificate of authenticity signed by the artist.";
        o.noteZh = "原作，悬浮框装裱，随时可挂，附艺术家亲笔签名的真品证书。";
      } else if (o.key.startsWith("framed-original")) {
        o.noteEn = "Original artwork, framed and ready to hang, with a certificate of authenticity signed by the artist.";
        o.noteZh = "原作，已装裱，随时可挂，附艺术家亲笔签名的真品证书。";
      }
    }
  }

  // Prints of 9 x 12 in or larger are signed and editioned by the
  // artist, and the listing says so (her rule, 2026-12-09): the
  // 23 x 30 cm print options carry the line in their notes, appended
  // to the paper note where one is set. Smaller prints (10 x 15 cm,
  // the framed 13 x 18 and 20 x 25 cm prints) are not covered.
  for (const o of purchaseOptions) {
    const bigPrint = o.key === "print-9x12" || (o.key === "standard" && o.labelEn.includes("23 × 30"));
    if (!bigPrint) continue;
    o.noteEn = o.noteEn ? `${o.noteEn} ${SIGNED_EDITIONED_NOTE.en}` : SIGNED_EDITIONED_NOTE.en;
    o.noteZh = o.noteZh ? `${o.noteZh}${SIGNED_EDITIONED_NOTE.zh}` : SIGNED_EDITIONED_NOTE.zh;
  }

  const seriesEntry = seriesList.find((s) => s.id === work.series);

  // Not-for-sale listings carry no shop category label, same as
  // photography notForSale works (her call, 2026-12-09 there).
  const detailChips: { en: string; zh: string }[] = work.notForSale ? [] : [
    ...(work.noPrintChip ? [] : [work.postcard ? { en: "Stationery", zh: "文具" } : work.series === "III" ? { en: "Cards", zh: "卡片" } : { en: "Fine Art Prints", zh: "版画 限量版号" }]),
    ...(work.postcard ? [{ en: "Fine Art Prints", zh: "艺术微喷" }] : []),
    // Notes from the Road prints sit in Stationery (Postcards merged
    // into Stationery, her call 2026-12-18); series IV works whose base
    // chip is Fine Art Prints carry the Stationery chip too, matching
    // the grid composition in useProducts. Postcard works already lead
    // with the Stationery chip above.
    ...((work.series === "IV" && !work.postcard) ? [{ en: "Stationery", zh: "文具" }] : []),
    ...(work.framed ? [{ en: FRAMED_ART_CATEGORY, zh: FRAMED_ART_CATEGORY_ZH }] : []),
    ...(((isMultiOption && !work.printOnlyOptions) || work.originalArt) ? [{ en: ORIGINAL_ART_CATEGORY, zh: ORIGINAL_ART_CATEGORY_ZH }] : []),
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        {(prevItem || nextItem) && (
          <div className="flex items-center gap-3 mt-4 mb-10">
              {prevItem && (
                <button
                  type="button"
                  onClick={() => navigate(prevItem.path, { state: location.state })}
                  className={`prev-next-btn inline-flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors${fromCatalog ? " border border-foreground/30 rounded-full" : ""}`}
                >
                  <ArrowLeft className="h-4 w-4" />
                  {prevLabel}
                </button>
              )}
              {nextItem && (
                <button
                  type="button"
                  onClick={() => navigate(nextItem.path, { state: location.state })}
                  className={`prev-next-btn inline-flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors${fromCatalog ? " border border-foreground/30 rounded-full" : ""}`}
                >
                  {nextLabel}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Main image */}
          <div className="space-y-3">
            {currentImage ? (
              <ZoomableImage
                src={currentImage}
                alt={work.title}
                imgClassName="w-full h-auto"
                images={images}
                startIndex={selectedIndex}
                onNavigate={setSelectedIndex}
              />
            ) : (
              <ImageStateBox state={probed ? "empty" : "loading"} />
            )}

            {currentCaption && (
              <p className="text-sm text-muted-foreground">{currentCaption}</p>
            )}

            {/* Detail image thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 flex-wrap">
                {images.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedIndex(i)}
                    className={`w-24 h-24 flex-shrink-0 overflow-hidden transition-all ${
                      selectedIndex === i ? "ring-2 ring-primary" : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={src} alt={`view ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-8">
            <div>
              <p className="text-xs tracking-widest text-muted-foreground uppercase mb-2">
                {seriesData ? `${pickLang(lang, seriesData.chineseName, seriesData.englishName)}` : `${t.watercolor.seriesPrefix} ${work.series}`}
              </p>
              <h1 className="shop-title product-title text-4xl leading-none flex items-center">
                <span>{pickLang(lang, titleZh, titleEn)}</span>
              </h1>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {detailChips.map((chip) => (
                <Link key={chip.en} to={`/?category=${encodeURIComponent(chip.en)}`}>
                  <Badge variant="outline" className="rounded-none font-helvetica text-[11px] uppercase tracking-[0.1em] border-foreground/30 text-muted-foreground hover:border-foreground hover:text-foreground cursor-pointer transition-colors">
                    {pickLang(lang, chip.zh, chip.en)}
                  </Badge>
                </Link>
              ))}
            </div>

            {/* A work with a Provenance block carries its exhibition
                sentence there, so the description (the same sentence)
                does not repeat under the title (her call, 2026-12-16,
                Breakfast Residuals No. 1 in the After Hours Altar
                format). Grid, search and print catalog still read
                the description. */}
            {desc && !work.contextHtml && !work.contextHtmlZh && (
              <p
                className="description-html text-sm text-muted-foreground leading-relaxed"
                dangerouslySetInnerHTML={{ __html: withInches(desc, lang) }}
              />
            )}

            <div className={`space-y-1 text-muted-foreground ${pickLang(lang, "text-sm", "text-xs")}`}>
              {(pickLang(lang, work.mediumZh, work.medium)) && <p>{pickLang(lang, work.mediumZh, work.medium)}</p>}
              <p>{work.year}</p>
              {/* Dimensions line: the data has always carried it, this
                  page never rendered it (her call, 2026-12-07, adding
                  the framed size to watercolors/25). */}
              {(pickLang(lang, work.dimensionsZh, work.dimensions)) && (
                <p>{withInches(pickLang(lang, work.dimensionsZh, work.dimensions), lang)}</p>
              )}
              {/* Frame type line, when the frame is part of the offer
                  (her call, 2026-12-17, Lunch Residuals No. 1). */}
              {(pickLang(lang, work.frameInfoZh, work.frameInfo)) && (
                <p>{withInches(pickLang(lang, work.frameInfoZh, work.frameInfo), lang)}</p>
              )}
              {seriesEntry && (
                <SeriesLine nameEn={seriesEntry.englishName} nameZh={seriesEntry.chineseName} path={`/watercolor-catalog/${seriesEntry.slug}`} />
              )}
              {/* Notes from the Road prints state what they are in the
                  details block (her call, 2026-12-04): a postcard on
                  matte fine art paper. The Postcards chip above is the
                  label; this line is the product detail. */}
              {work.series === "IV" && (
                <p>{pickLang(lang, "艺术微喷明信片，哑光艺术纸印制。", "Giclée postcard, printed on matte art paper.")}</p>
              )}
              {/* Every printed work states its print paper in the
                  details block (her call, 2026-12-04). Series IV's
                  postcard line above already states it; original-only
                  works sell no print, so they skip this line. */}
              {work.series !== "IV" && !work.originalArt && !OPTION_NOTES && (
                <p>{pickLang(lang, "哑光艺术纸印制。", "Printed on matte fine art paper.")}</p>
              )}
              {/* An original states clearly that it comes with a
                  certificate of authenticity signed by the artist
                  (her call, 2026-12-04). The same condition drives
                  the Original Art chip above. */}
              {(((isMultiOption && !work.printOnlyOptions) || work.originalArt) && !OPTION_NOTES && !work.notForSale) && (
                <p>{pickLang(lang, "原作，附艺术家亲笔签名的真品证书。", "Original artwork, with a certificate of authenticity signed by the artist.")}</p>
              )}
            </div>

            {work.notForSale ? (
              <div className="w-full border border-foreground/30 px-8 py-4 text-center font-helvetica text-sm uppercase tracking-[0.15em] text-muted-foreground">
                {t.productDetails.notForSale}
              </div>
            ) : (
              <ArtworkPurchase
                baseId={`watercolor-${work.id}`}
                title={titleEn ?? work.title}
                imageUrl={watercolorMainImage(work)}
                options={purchaseOptions}
                defaultOptionKey={work.defaultPurchaseOptionKey}
                soldOut={work.soldOut}
                soldOriginal={work.soldOriginal}
              />
            )}
          </div>
        </div>

        {(backgroundTexts.length > 0 || (work.instagramPost && !work.instagramLast)) && (
          <section className="mt-16 border-t border-border pt-10 max-w-3xl">
            {backgroundTexts.length > 0 && (
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {/* Notes from the Road works carry the series name as this
                  section's title instead of Background (her call,
                  2026-12-04), in both languages like the text below;
                  every other series keeps Background. */}
              {work.series === "IV"
                ? "行旅拾记 Notes from the Road"
                : lang === "zh"
                  ? "作品背景"
                  : "Background"}
            </h2>
            )}
            {noteDates.length > 0 && (
              <p className="mt-6 text-sm text-muted-foreground">
                {noteDates.join(" / ")}
              </p>
            )}
            {backgroundTexts.map((text, textIndex) => (
            <div key={textIndex} className="mt-6 space-y-4">
              {text
                .split("\n\n")
                .map((para, i) => (
                  <p key={i} className="text-base leading-relaxed text-muted-foreground whitespace-pre-line">
                    {para}
                  </p>
                ))}
            </div>
            ))}
            {work.instagramPost && !work.instagramLast && (
              <div className="mt-8">
                <InstagramEmbed url={work.instagramPost} />
              </div>
            )}
          </section>
        )}

        <ProvenanceSection htmlEn={work.contextHtml} htmlZh={work.contextHtmlZh} />

        {/* IG post last, after the 参展信息 block, for works that
            ask for it (her call, 2026-12-17, Breakfast Residuals
            No. 1). Other works keep the post in the section above. */}
        {work.instagramPost && work.instagramLast && (
          <section className="mt-16 border-t border-border pt-10 max-w-3xl">
            <InstagramEmbed url={work.instagramPost} />
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default WatercolorDetail;
