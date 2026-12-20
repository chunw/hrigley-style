import { pickLang } from "@/lib/bilingual";
import { useState, useEffect, useMemo } from "react";
import InstagramEmbed from "@/components/InstagramEmbed";
import { useParams, useNavigate, useLocation, Link, Navigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { SeriesLine } from "@/components/SeriesLine";
import { spiritWorks, spiritMainImage, catalogMeta } from "@/lib/21spirit";
import { withInches } from "@/lib/dimensions";
import { studioCardPayLink, PRINT_9X12_PAYLINK } from "@/lib/watercolors";
import { buyableNavigableItems, spiritCatalogNavigableItems } from "@/hooks/useProducts";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ZoomableImage } from "@/components/ZoomableImage";
import { useProbedImages } from "@/hooks/useProbedImages";
import { ImageStateBox } from "@/components/ImageStateBox";
import { toast } from "sonner";
import { usePageMeta } from "@/hooks/usePageMeta";
import { buildArtworkJsonLd } from "@/lib/seo";
import { getSpiritEssay } from "@/lib/spiritEssays";
import ArtworkPurchase, { type ArtworkCartOption, SIGNED_EDITIONED_NOTE } from "@/components/ArtworkPurchase";
import { ProvenanceSection } from "@/components/ProvenanceSection";
import { Badge } from "@/components/ui/badge";

const INQUIRY_EMAIL = "chunwang.me@gmail.com";
const MAX_DETAIL_IMAGES = 20;

const Spirit21Detail = () => {
  const { t, lang } = useLanguage();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const work = id ? spiritWorks.find((w) => w.id === id) : undefined;
  const paddedId = id?.padStart(2, "0") ?? "";

  usePageMeta({
    title: work ? work.title : "In the Spirit of the 21st Century",
    description: work?.description ? work.description.replace(/<[^>]*>/g, " ").trim() : catalogMeta.description.replace(/<[^>]*>/g, " ").trim(),
    image: work ? spiritMainImage(work) : undefined,
    path: `/21spirit/${id ?? ""}`,
    type: "product",
    jsonLd: work
      ? buildArtworkJsonLd({
          path: `/21spirit/${id}`,
          title: work.title,
          medium: work.medium ?? catalogMeta.medium,
          year: work.year,
          image: spiritMainImage(work),
          description: work.description || catalogMeta.description,
          price: work.price,
        })
      : undefined,
  });

  // Cover first (a work's image override, e.g. the double-sided prints'
  // front/back collage), then the conventional main.jpg when it differs,
  // then the numbered gallery files. Deduped: without an override the
  // first two are the same path.
  const candidates = useMemo(
    () => [
      ...new Set([
        work ? spiritMainImage(work) : `/21spirit/${paddedId}/main-wm-20261219.jpg`,
        ...(work?.hideMainImage ? [] : [`/21spirit/${paddedId}/main-wm-20261219.jpg`]),
        ...Array.from({ length: MAX_DETAIL_IMAGES }, (_, i) => `/21spirit/${paddedId}/${i + 1}-wm-20261219.jpg`),
      ]),
    ],
    [work, paddedId]
  );

  const { images, probed } = useProbedImages(candidates, paddedId);

  useEffect(() => {
    setSelectedIndex(0);
  }, [paddedId]);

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

  // Hidden works leave the shop entirely; their URL lands on the catalog.
  if (work.hidden) {
    return <Navigate to="/21spirit-catalog" replace />;
  }

  const currentImage = images[selectedIndex] ?? null;

  const handleInquire = () => {
    navigator.clipboard.writeText(INQUIRY_EMAIL).then(() => {
      toast(pickLang(lang, "邮箱已复制到剪贴板", "Email copied to clipboard"), { description: INQUIRY_EMAIL });
    });
  };

  // Prev/next follows the catalog list only when the visitor arrived from
  // the catalog; otherwise it cycles the buyable works only.
  const fromCatalog =
    (location.state as { navFrom?: string } | null)?.navFrom === "catalog";
  const navItems = fromCatalog ? spiritCatalogNavigableItems : buyableNavigableItems;
  const currentIndex = navItems.findIndex(
    (item) => item.type === "spirit" && item.id === work.id
  );
  const prevItem = currentIndex > 0 ? navItems[currentIndex - 1] : undefined;
  const nextItem = currentIndex >= 0 && currentIndex < navItems.length - 1
    ? navItems[currentIndex + 1]
    : undefined;
  // At the ends of the series the disabled button says so instead of
  // naming a catalog step that does not exist (her call, 2026-12-06:
  // "when this happens just say this is the last work of the series").
  const prevLabel = !prevItem && fromCatalog
    ? lang === "zh"
      ? "这是本系列的第一件"
      : "This is the first work of the series"
    : fromCatalog
      ? lang === "zh"
        ? `${catalogMeta.zh}的上一件`
        : `Previous work in ${catalogMeta.en}`
      : lang === "zh"
        ? "上一件"
        : "Previous work";
  const nextLabel = !nextItem && fromCatalog
    ? lang === "zh"
      ? "这是本系列的最后一件"
      : "This is the last work of the series"
    : fromCatalog
      ? lang === "zh"
        ? `${catalogMeta.zh}的下一件`
        : `Next work in ${catalogMeta.en}`
      : lang === "zh"
        ? "下一件"
        : "Next work";

  // Purchasable options for the cart. The one work with its own paylink has
  // a two-price label ("$4 / $10"): the 10 × 15 cm print at the first price and
  // the 23 × 30 cm print at the second. Every other work is the 10 × 15 cm print only,
  // at the same $4 the studio-card PayPal link charges, except a work marked
  // printSize "9x12" (the Alone Together poster), which is the 23 × 30 cm
  // print only, at its own price.
  const priceLabelPrices = work.priceLabel
    ? [...work.priceLabel.matchAll(/\$(\d+(?:\.\d+)?)/g)].map((m) => parseFloat(m[1]))
    : [];
  const purchaseOptions: ArtworkCartOption[] = work.doubleSidedPrint
      ? [
          {
            key: "print-double-sided",
            labelEn: 'Double-sided 10 × 15 cm fine art print',
            labelZh: "双面 10 × 15 厘米艺术微喷印刷品",
            price: work.price ?? 6,
            noteEn: work.printNoteEn ?? "Printed on matte fine art paper.",
            noteZh: work.printNoteZh ?? "哑光艺术纸印制。",
          },
        ]
      : work.paylink && priceLabelPrices.length === 2
      ? [
          { key: "print-4x6", labelEn: '10 × 15 cm fine art print', labelZh: "10 × 15 厘米艺术微喷印刷品", price: priceLabelPrices[0] },
          { key: "print-9x12", labelEn: '23 × 30 cm fine art print', labelZh: "23 × 30 厘米艺术微喷印刷品", price: priceLabelPrices[1] },
        ]
      : work.printSize === "9x12"
        ? [
            {
              key: "print-9x12",
              labelEn: '23 × 30 cm fine art print',
              labelZh: "23 × 30 厘米艺术微喷印刷品",
              price: work.price ?? 10,
            },
          ]
      : work.metallicPrint
        ? [
            {
              key: "print-4x6-metallic",
              labelEn: '10 × 15 cm metallic print',
              labelZh: "10 × 15 厘米金属相纸印刷品",
              price: work.price ?? 5,
              noteEn: "Printed on metallic photo paper.",
              noteZh: "金属相纸印制。",
            },
          ]
        : work.postcard
        ? [
            {
              key: "postcard-4x6",
              labelEn: work.postcardSize ? `${work.postcardSize} cm giclée postcard` : '10 × 15 cm giclée postcard',
              labelZh: work.postcardSize ? `${work.postcardSize} 厘米艺术微喷明信片` : "10 × 15 厘米艺术微喷明信片",
              price: work.price ?? 4,
            },
          ]
        : [
            {
              key: "print-4x6",
              labelEn: '10 × 15 cm fine art print',
              labelZh: "10 × 15 厘米艺术微喷印刷品",
              price: work.price ?? 4,
            },
          ];

  // Shop display rule (2026-11-20): option labels carry inch conversions.
  purchaseOptions.forEach((o) => {
    o.labelEn = withInches(o.labelEn, "en");
    o.labelZh = withInches(o.labelZh, "zh");
  });

  // Every spirit purchase option is a print; state its paper under the
  // selector (same per-option notes design as the watercolor pages,
  // approved 2026-12-06).
  for (const o of purchaseOptions) {
    o.noteEn ??= "Printed on matte fine art paper.";
    o.noteZh ??= "哑光艺术纸印制。";
    // The 23 x 30 cm print (9 x 12 in) also carries the signed and
    // editioned line (her rule, 2026-12-09); the 10 x 15 cm prints
    // are not covered.
    if (o.key === "print-9x12") {
      o.noteEn += ` ${SIGNED_EDITIONED_NOTE.en}`;
      o.noteZh += SIGNED_EDITIONED_NOTE.zh;
    }
  }

  const title = pickLang(lang, work.titleZh, work.title);
  const essay = work.essayId ? getSpiritEssay(work.essayId) : undefined;

  const detailChips: { en: string; zh: string }[] = work.postcard
    ? [{ en: "Stationery", zh: "文具" }, { en: "Fine Art Prints", zh: "艺术微喷" }]
    : [{ en: "Fine Art Prints", zh: "版画 限量版号" }];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center gap-3 mt-4 mb-10">
          <button
            type="button"
            onClick={() => prevItem && navigate(prevItem.path, { state: location.state })}
            disabled={!prevItem}
            className={`prev-next-btn inline-flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 hover:text-foreground transition-colors${fromCatalog ? " border border-foreground/30 rounded-full" : ""}`}
          >
            {prevItem && <ArrowLeft className="h-4 w-4" />}
            {prevLabel}
          </button>
          <button
            type="button"
            onClick={() => nextItem && navigate(nextItem.path, { state: location.state })}
            disabled={!nextItem}
            className={`prev-next-btn inline-flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 hover:text-foreground transition-colors${fromCatalog ? " border border-foreground/30 rounded-full" : ""}`}
          >
            {nextLabel}
            {nextItem && <ArrowRight className="h-4 w-4" />}
          </button>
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
              <ImageStateBox state={probed ? "empty" : "loading"} />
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
                In The Spirit of the 21st Century {paddedId}
              </p>
              <h1 className="shop-title product-title text-4xl leading-none flex items-center"><span>{title}</span>{work.highlight && <span className="ml-2 leading-none" style={{ color: "rgb(244,114,182)", fontSize: "0.55em" }}>★</span>}</h1>
            </div>
            {!work.catalogOnly && (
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
              <SeriesLine nameEn="In the Spirit of the 21st Century" nameZh="21世纪精神" path="/21spirit-catalog" />
              {!work.catalogOnly && (
              <p>{withInches(work.paylink
                ? (pickLang(lang, "现提供23 × 30 厘米或10 × 15 厘米精细艺术哑光纸印刷品", `Available as 23 × 30 cm or 10 × 15 cm fine art matte paper print`))
                : work.doubleSidedPrint
                  ? (pickLang(lang, "现提供双面10 × 15 厘米精细艺术哑光纸印刷品", `Available as a double-sided 10 × 15 cm fine art matte paper print`))
                : work.printSize === "9x12"
                  ? (pickLang(lang, "现提供23 × 30 厘米精细艺术哑光纸印刷品", `Available as 23 × 30 cm fine art matte paper print`))
                : work.metallicPrint
                  ? (pickLang(lang, "现提供10 × 15 厘米金属相纸印刷品", `Available as 10 × 15 cm metallic print`))
                : work.postcard
                  ? (pickLang(lang, `现提供${work.postcardSize ?? "10 × 15"} 厘米艺术微喷明信片，哑光艺术纸印制`, `Available as ${work.postcardSize ?? "10 × 15"} cm giclée postcard, printed on matte art paper`))
                  : (pickLang(lang, "现提供10 × 15 厘米精细艺术哑光纸印刷品", `Available as 10 × 15 cm fine art matte paper print`)), lang)}</p>
              )}
            </div>

            {!work.catalogOnly && (
            <ArtworkPurchase
              baseId={`spirit-${work.id}`}
              title={work.title}
              imageUrl={spiritMainImage(work)}
              options={purchaseOptions}
            />
            )}
          </div>
        </div>

        {(pickLang(lang, work.backgroundZh, work.background)) && (
          <section className="mt-16 border-t border-border pt-10 max-w-3xl">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {pickLang(lang, "作品背景", "Conceptual Background")}
            </h2>
            {((pickLang(lang, work.backgroundZh, work.background)) ?? "").split("\n\n").map((para, i) => (
              <p key={i} className="mt-4 text-base leading-relaxed text-muted-foreground">
                {para}
              </p>
            ))}
            {work.instagramPost && (
              <div className="mt-8">
                <InstagramEmbed url={work.instagramPost} />
              </div>
            )}
          </section>
        )}

        {essay && (
          <section className="mt-16 border-t border-border pt-10 max-w-3xl">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {pickLang(lang, "作品背景", "Conceptual Background")}
            </h2>
            {(pickLang(lang, essay.leadZh, essay.leadEn)) && (
              <p className="mt-4 text-base italic leading-relaxed text-muted-foreground">
                {pickLang(lang, essay.leadZh, essay.leadEn)}
              </p>
            )}
            {work.extraMedia?.map((m, i) =>
              m.kind === "video" ? (
                <div key={i} className="mt-6 aspect-video w-full">
                  <iframe
                    src={m.src}
                    className="h-full w-full"
                    allowFullScreen
                    title={work.title}
                  />
                </div>
              ) : (
                <img key={i} src={m.src} alt={work.title} className="mt-6 w-full h-auto" />
              )
            )}
            <div className="mt-6 space-y-4">
              {(pickLang(lang, essay.parasZh, essay.paras)).map((para, i) =>
                typeof para === "string" ? (
                  <p key={i} className="text-base leading-relaxed text-muted-foreground">
                    {para}
                  </p>
                ) : (
                  <h3 key={i} className="pt-2 text-sm font-semibold text-foreground">
                    {para.head}
                  </h3>
                )
              )}
            </div>
            {(pickLang(lang, essay.creditZh, essay.creditEn)) && (
              <p className="mt-6 text-xs text-muted-foreground/70">
                {pickLang(lang, essay.creditZh, essay.creditEn)}
              </p>
            )}
          </section>
        )}

        {/* Exhibition Information, same shared block and placement as
            the watercolor detail pages: below the product area and
            the background text (her call, 2026-12-17). */}
        <ProvenanceSection htmlEn={work.contextHtml} htmlZh={work.contextHtmlZh} />
      </main>

      <Footer />
    </div>
  );
};

export default Spirit21Detail;
