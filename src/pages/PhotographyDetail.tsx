import { pickLang } from "@/lib/bilingual";
import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useLocation, Link, Navigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { photographyWorks, catalogMeta, seriesList } from "@/lib/photography";
import { SeriesLine } from "@/components/SeriesLine";
import { withInches } from "@/lib/dimensions";
import { PRINT_9X12_PAYLINK } from "@/lib/watercolors";
import { buyableNavigableItems, photographyCatalogNavigableItems } from "@/hooks/useProducts";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ZoomableImage } from "@/components/ZoomableImage";
import { useProbedImages } from "@/hooks/useProbedImages";
import { ImageStateBox } from "@/components/ImageStateBox";
import { toast } from "sonner";
import { usePageMeta } from "@/hooks/usePageMeta";
import { buildArtworkJsonLd } from "@/lib/seo";
import ArtworkPurchase, { type ArtworkCartOption, SIGNED_EDITIONED_NOTE } from "@/components/ArtworkPurchase";
import { Badge } from "@/components/ui/badge";

const INQUIRY_EMAIL = "chunwang.me@gmail.com";
const MAX_DETAIL_IMAGES = 20;

const PhotographyDetail = () => {
  const { t, lang } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const work = id ? photographyWorks.find((w) => w.id === id) : undefined;
  // Hidden works are out of the shop entirely (her call, 2026-12-06, PH08 first).
  const paddedId = id?.padStart(2, "0") ?? "";
  const seriesEntry = work ? seriesList.find((s) => s.id === work.series) : undefined;

  usePageMeta({
    title: work ? work.title : "Photography",
    description: work?.description ? work.description.replace(/<[^>]*>/g, " ").trim() : catalogMeta.description.replace(/<[^>]*>/g, " ").trim(),
    image: work ? (work.coverImage ?? `/photography/${paddedId}/main.jpg`) : undefined,
    path: `/photography/${id ?? ""}`,
    type: "product",
    jsonLd: work
      ? buildArtworkJsonLd({
          path: `/photography/${id}`,
          title: work.title,
          medium: work.medium ?? catalogMeta.medium,
          year: work.year,
          image: work.coverImage ?? `/photography/${paddedId}/main.jpg`,
          description: work.description,
          price: work.price,
        })
      : undefined,
  });

  const candidates = useMemo(
    () =>
      work?.galleryImages?.length
        ? work.galleryImages
        : [
            `/photography/${paddedId}/main.jpg`,
            ...Array.from({ length: MAX_DETAIL_IMAGES }, (_, i) => `/photography/${paddedId}/${i + 1}.jpg`),
          ],
    [work, paddedId]
  );

  const { images, probed } = useProbedImages(candidates, paddedId);

  useEffect(() => {
    setSelectedIndex(0);
  }, [paddedId]);

  if (work?.hidden) {
    return <Navigate to="/photography-catalog" replace />;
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
  // that file (same pattern as WatercolorDetail). Current language only.
  const currentCaption = (() => {
    if (!currentImage || !work.imageCaptions) return undefined;
    const cap = work.imageCaptions[currentImage.split("/").pop() ?? ""];
    if (!cap) return undefined;
    const text = pickLang(lang, cap.zh, cap.en);
    return text ? text : undefined;
  })();

  const handleInquire = () => {
    navigator.clipboard.writeText(INQUIRY_EMAIL).then(() => {
      toast(pickLang(lang, "邮箱已复制到剪贴板", "Email copied to clipboard"), { description: INQUIRY_EMAIL });
    });
  };

  // Prev/next follows the catalog list only when the visitor arrived from
  // the photography catalog; otherwise it cycles the buyable works only.
  const fromCatalog =
    (location.state as { navFrom?: string } | null)?.navFrom === "catalog";
  const navItems = fromCatalog ? photographyCatalogNavigableItems : buyableNavigableItems;
  const prevLabel = fromCatalog
    ? lang === "zh"
      ? `${catalogMeta.zh}的上一件`
      : `Previous work in ${catalogMeta.en}`
    : lang === "zh"
      ? "上一件"
      : "Previous work";
  const nextLabel = fromCatalog
    ? lang === "zh"
      ? `${catalogMeta.zh}的下一件`
      : `Next work in ${catalogMeta.en}`
    : lang === "zh"
      ? "下一件"
      : "Next work";
  const shopIndex = navItems.findIndex(
    (item) => item.type === "photography" && item.id === work.id
  );
  const shopPrevItem = shopIndex > 0 ? navItems[shopIndex - 1] : undefined;
  const shopNextItem =
    shopIndex >= 0 && shopIndex < navItems.length - 1
      ? navItems[shopIndex + 1]
      : undefined;

  // Works sold as a print packet (packetPrice set in the data) get a single
  // packet option instead of the standard print sizes.
  const purchaseOptions: ArtworkCartOption[] = work.packetPrice
    ? [
        {
          key: "packet",
          labelEn: work.packetLabelEn ?? work.printInfo ?? "Print packet",
          labelZh: work.packetLabelZh ?? work.printInfoZh ?? "艺术微喷包",
          price: work.packetPrice,
        },
      ]
    : [
    {
      key: "print-9x12",
      labelEn: '23 × 30 cm fine art print',
      labelZh: "23 × 30 厘米艺术微喷印刷品",
      price: work.printPrice ?? work.price ?? 10,
    },
    ...(work.printPrice12x18
      ? [
          {
            key: "print-12x18",
            labelEn: '30 × 46 cm fine art print',
            labelZh: "30 × 46 厘米艺术微喷印刷品",
            price: work.printPrice12x18,
          } as ArtworkCartOption,
        ]
      : []),
    ];

  // Shop display rule (2026-11-20): option labels carry inch conversions.
  purchaseOptions.forEach((o) => {
    o.labelEn = withInches(o.labelEn, "en");
    o.labelZh = withInches(o.labelZh, "zh");
    if (work.soldOutOptions?.includes(o.key)) o.soldOut = true;
    // Every photography print here is 9 x 12 in or larger, so every
    // print option carries the signed and editioned line (her rule,
    // 2026-12-09).
    if (o.key === "print-9x12" || o.key === "print-12x18") {
      o.noteEn = SIGNED_EDITIONED_NOTE.en;
      o.noteZh = SIGNED_EDITIONED_NOTE.zh;
    }
  });

  const title = pickLang(lang, work.titleZh, work.title);

  // Series conceptual background, shown on every work detail page of the
  // series (same mechanism as the watercolor series background fields).
  const seriesData = seriesList.find((s) => s.id === work.series);
  const seriesBackground = work.hideSeriesBackground
    ? undefined
    : seriesData?.background;
  const seriesBackgroundZh = work.hideSeriesBackground
    ? undefined
    : seriesData?.backgroundZh;
  // A work's own background text replaces the series background on its page.
  const workBackground = work.background ?? seriesBackground;
  const workBackgroundZh = work.backgroundZh ?? seriesBackgroundZh;

  // Not-for-sale listings carry no shop category label (her call, 2026-12-09).
  const detailChips: { en: string; zh: string }[] = work.notForSale
    ? []
    : work.postcard
      ? [{ en: "Stationery", zh: "文具" }, { en: "Fine Art Prints", zh: "艺术微喷" }]
      : [{ en: "Fine Art Prints", zh: "版画 限量版号" }];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 mt-4 mb-10">
            {(shopPrevItem || shopNextItem) && (
              <div className="flex items-center gap-3">
                {shopPrevItem && (
                  <button
                    type="button"
                    onClick={() => navigate(shopPrevItem.path, { state: location.state })}
                    className={`prev-next-btn inline-flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors${fromCatalog ? " border border-foreground/30 rounded-full" : ""}`}
                  >
                    <ArrowLeft className="h-4 w-4" />
                    {prevLabel}
                  </button>
                )}
                {shopNextItem && (
                  <button
                    type="button"
                    onClick={() => navigate(shopNextItem.path, { state: location.state })}
                    className={`prev-next-btn inline-flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors${fromCatalog ? " border border-foreground/30 rounded-full" : ""}`}
                  >
                    {nextLabel}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center gap-3 ml-auto">
              <span className="font-helvetica text-[10px] uppercase tracking-widest text-muted-foreground/60">
                {pickLang(lang, (
                  <>
                    查看目录：
                    <Link
                      to="/photography-catalog"
                      className="italic normal-case text-pink hover:text-pink/80 transition-colors"
                    >
                      {catalogMeta.zh}
                    </Link>
                  </>
                ), (
                  <>
                    View in Catalog:{" "}
                    <Link
                      to="/photography-catalog"
                      className="italic normal-case text-pink hover:text-pink/80 transition-colors"
                    >
                      {catalogMeta.en}
                    </Link>
                  </>
                ))}
              </span>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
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
              <ImageStateBox state={probed ? "empty" : "loading"} className="aspect-[4/3]" />
            )}

            {currentCaption && (
              <p className="text-sm text-muted-foreground">{currentCaption}</p>
            )}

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

          <div className="space-y-8">
            <div>
              <p className="text-xs tracking-widest text-muted-foreground uppercase mb-2">
                PH{paddedId}
              </p>
              <h1 className="shop-title product-title text-4xl leading-none flex items-center"><span>{title}</span>{work.highlight && <span className="ml-2 leading-none" style={{ color: "rgb(244,114,182)", fontSize: "0.55em" }}>★</span>}</h1>
            </div>
            {detailChips.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {detailChips.map((chip) => (
                  <Link key={chip.en} to={`/?category=${encodeURIComponent(chip.en)}`}>
                    <Badge variant="outline" className="rounded-none font-helvetica text-[11px] uppercase tracking-[0.1em] border-foreground/30 text-muted-foreground hover:border-foreground hover:text-foreground cursor-pointer transition-colors">
                      {pickLang(lang, chip.zh, chip.en)}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}

            {(pickLang(lang, work.descriptionZh, work.description)) && (
              <p
                className="description-html text-sm text-muted-foreground leading-relaxed"
                dangerouslySetInnerHTML={{ __html: (pickLang(lang, work.descriptionZh, work.description)) ?? "" }}
              />
            )}

            <div className={`space-y-1 text-muted-foreground ${pickLang(lang, "text-sm", "text-xs")}`}>
              {(pickLang(lang, work.mediumZh, work.medium)) && (
                <p>{pickLang(lang, work.mediumZh, work.medium)}</p>
              )}
              {(pickLang(lang, work.dimensionsZh, work.dimensions)) && (
                <p>{withInches(pickLang(lang, work.dimensionsZh, work.dimensions), lang)}</p>
              )}
              {work.year && <p>{work.year}</p>}
              {seriesEntry && (
                <SeriesLine nameEn={seriesEntry.englishName} nameZh={seriesEntry.chineseName} path="/photography-catalog" />
              )}
              {!work.notForSale && (
                <p>{withInches(pickLang(lang, `现提供${work.printInfoZh ?? '23 × 30 厘米精细艺术哑光纸印刷品'}`, `Available as ${work.printInfo ?? '23 × 30 cm fine art matte paper print'}`), lang)}</p>
              )}
            </div>

            {work.notForSale ? (
              <div className="w-full border border-foreground/30 px-8 py-4 text-center font-helvetica text-sm uppercase tracking-[0.15em] text-muted-foreground">
                {t.productDetails.notForSale}
              </div>
            ) : (
              <ArtworkPurchase
                baseId={`photography-${work.id}`}
                title={work.title}
                imageUrl={work.coverImage ?? `/photography/${paddedId}/main.jpg`}
                options={purchaseOptions}
              />
            )}
          </div>
        </div>

        {(pickLang(lang, workBackgroundZh, workBackground)) && (
          <section className="mt-16 border-t border-border pt-10 max-w-3xl">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {pickLang(lang, "作品背景", "Background")}
            </h2>
            <div className="mt-6 space-y-4">
              {((pickLang(lang, workBackgroundZh, workBackground)) ?? "")
                .split("\n\n")
                .map((para, i) => (
                  <p key={i} className="text-base leading-relaxed text-muted-foreground whitespace-pre-line">
                    {para}
                  </p>
                ))}
            </div>
          </section>
        )}

        {work.backgroundImages && (
          <section className="mt-16 border-t border-border pt-10 max-w-3xl">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {pickLang(lang, "幕后", "Behind the Scenes")}
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-4">
              {work.backgroundImages.map((src) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  loading="lazy"
                  className="h-auto w-full"
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default PhotographyDetail;
