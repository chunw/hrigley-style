import { pickLang } from "@/lib/bilingual";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CatalogCardHeader } from "@/components/CatalogCardHeader";
import { watercolors, seriesList, catalogMeta, watercolorMainImage, watercolorThumbImage, watercolorPlaceTitle, watercolorShopTitle, type Watercolor } from "@/lib/watercolors";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { watercolorOptionSummary } from "@/lib/optionSummary";


export const WorkCard = ({ work, showCityTitle, linkTo, image, headerCode, optionSummary }: {
  work: Watercolor;
  showCityTitle?: boolean;
  /** Overrides for a product listing shown in the same grid (the series
      catalogs' extra listings): its own page, its own image, and no
      watercolor catalog code in the header row. */
  linkTo?: string;
  image?: string;
  headerCode?: string;
  /** Option line for an extra product listing, derived from the
      product's own categories by the caller; work cards derive
      theirs from the work record. */
  optionSummary?: string;
}) => {
  const { lang, t } = useLanguage();
  const padded = work.id.padStart(2, "0");
  const highlighted = !!work.highlight;
  // Her ruling, 2026-12-07: a work whose framed original has sold carries
  // the SOLD OUT badge on catalog cards too, even while its prints still
  // sell (the detail page marks the sold-out option itself).
  const soldOutBadge =
    !!work.soldOut || (work.soldOutOptions ?? []).includes("framed-original");
  const series = seriesList.find((s) => s.id === work.series);
  const [hovered, setHovered] = useState(false);
  // Behind the card image: a spinner while it loads, the "no image"
  // label only once it has actually failed (her call, 2026-12-08: a
  // loading image must not read as a missing one).
  const [imgState, setImgState] = useState<"loading" | "loaded" | "error">("loading");
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverHandlers = {
    onMouseEnter: () => {
      if (typeof window !== "undefined" && window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) {
        // Hover-intent delay: only a resting pointer opens the full-photo
        // preview; sweeping across the grid does nothing.
        if (hoverTimer.current) clearTimeout(hoverTimer.current);
        hoverTimer.current = setTimeout(() => setHovered(true), 400);
      }
    },
    onMouseLeave: () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
      setHovered(false);
    },
  };

  return (
    <article>
      <CatalogCardHeader
        code={headerCode ?? `P${padded}`}
        highlighted={highlighted}
        seriesName={series ? (pickLang(lang, series.chineseName, series.englishName)) : `Series ${work.series}`}
      />

      <Link
        to={linkTo ?? `/watercolors/${work.id}`}
        state={{ navFrom: "catalog" }}
        className="block relative overflow-hidden border border-border"
        style={{
          aspectRatio: "8.5/11",
          backgroundColor: "#111",
        }}
        {...hoverHandlers}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          {imgState === "loading" ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground/40" />
          ) : imgState === "error" ? (
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground/40">
              {t.productDetails.noImage}
            </span>
          ) : null}
        </div>

        <img
          src={image ?? watercolorThumbImage(work)}
          alt={work.title}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0,
            transition: "opacity 0.2s",
          }}
          onLoad={(e) => {
            (e.target as HTMLImageElement).style.opacity = "1";
            setImgState("loaded");
          }}
          onError={(e) => {
            const img = e.target as HTMLImageElement;
            if (!image && !img.src.endsWith("/main-wm-20261219.jpg")) {
              img.src = watercolorMainImage(work);
            } else {
              img.style.display = "none";
              setImgState("error");
            }
          }}
        />

        {soldOutBadge && !work.notForSale && (
          <div className="absolute top-2 right-2 w-11 h-11 bg-red-600 rounded-full z-10 shadow-lg border-2 border-white/80 flex items-center justify-center p-1">
            <span className="text-white text-[11px] leading-tight text-center" style={{ fontFamily: "'Gloria Hallelujah', cursive" }}>{pickLang(lang, "售罄", "SOLD OUT")}</span>
          </div>
        )}
        {work.notForSale && (
          <div className="absolute top-2 right-2 z-10 bg-background/90 border border-foreground/30 px-2 py-1 shadow-lg">
            <span className="font-helvetica text-[10px] uppercase tracking-[0.15em] text-foreground">{t.productDetails.notForSale}</span>
          </div>
        )}
      </Link>

      <div className="mt-3">
        <h3 className="text-sm leading-snug product-title">
          {showCityTitle && watercolorPlaceTitle(work, lang === "zh")
            ? watercolorPlaceTitle(work, lang === "zh")
            : watercolorShopTitle(work, lang === "zh")}
        </h3>
        {work.notForSale ? (
          <p className="mt-1 text-[11px] font-helvetica uppercase tracking-[0.12em] text-muted-foreground">
            {t.productDetails.notForSale}
          </p>
        ) : (optionSummary ?? watercolorOptionSummary(work, lang === "zh")) && (
          <p className="mt-1 text-[11px] font-helvetica uppercase tracking-[0.12em] text-muted-foreground">
            {optionSummary ?? watercolorOptionSummary(work, lang === "zh")}
          </p>
        )}
      </div>

      {hovered && (
        <>
          <div className="fixed inset-0 z-40 bg-black/60 pointer-events-none" />
          <img
            src={image ?? watercolorMainImage(work)}
            alt={work.title}
            className="fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 pointer-events-none shadow-2xl"
            style={{ maxWidth: "92vw", maxHeight: "88vh", width: "auto", height: "auto" }}
          />
        </>
      )}
    </article>
  );
};

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------

const WatercolorCatalog = () => {
  const { lang, t } = useLanguage();

  usePageMeta({
    title: pickLang(lang, catalogMeta.zh, `${catalogMeta.en} - Original Watercolor Fine Art Prints`),
    description: "Original watercolor paintings and fine art prints by Chun Wang, whimsical, one-of-a-kind wall art from the Residuals, Still Things, and Notes from the Road series.",
    image: "/watercolors/01/main-wm-20261219.jpg",
    path: "/watercolor-catalog",
  });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 md:px-10 py-10 md:py-14">

        <div className="relative z-10 mb-6">
          <Link to="/catalogs" className="font-helvetica text-xs text-muted-foreground hover:text-foreground transition-colors">
            ← Back to Catalogs
          </Link>
        </div>

        {/* Catalog header */}
        <header className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
            <p className="small-title mt-3 text-4xl ">{t.watercolorCatalog.subtitle}</p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              {pickLang(lang, catalogMeta.mediumZh, catalogMeta.medium)}
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              {watercolors.filter((w) => !w.hidden).length} {t.watercolorCatalog.works}
            </p>
            {(pickLang(lang, catalogMeta.descriptionHtmlZh, catalogMeta.descriptionHtml)) ? (
              <div
                className="description-html text-base leading-relaxed text-muted-foreground mt-3 max-w-prose space-y-3 [&_em]:italic"
                dangerouslySetInnerHTML={{
                  __html: (pickLang(lang, catalogMeta.descriptionHtmlZh, catalogMeta.descriptionHtml)) ?? "",
                }}
              />
            ) : (pickLang(lang, catalogMeta.descriptionZh, catalogMeta.description)) ? (
              <p
                className="description-html text-base leading-relaxed text-muted-foreground mt-3 max-w-prose"
                dangerouslySetInnerHTML={{ __html: (pickLang(lang, catalogMeta.descriptionZh, catalogMeta.description)) ?? "" }}
              />
            ) : null}
          </div>
        </header>

        {/* Series tiles */}
        <section className="mt-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-14">
            {seriesList.filter((srs) => !srs.hidden).map((srs) => {
              const works = watercolors.filter((w) => w.series === srs.id && !w.hidden);
              const cover = works[0];
              return (
                <article key={srs.id}>
                  <Link
                    to={`/watercolor-catalog/${srs.slug}`}
                    className="block relative overflow-hidden border border-border"
                    style={{ aspectRatio: "8.5/11", backgroundColor: "#111" }}
                  >
                    {cover && (
                      <img
                        src={watercolorThumbImage(cover)}
                        alt={pickLang(lang, srs.chineseName, srs.englishName)}
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    )}
                  </Link>
                  <div className="mt-3">
                    <Link to={`/watercolor-catalog/${srs.slug}`} className="hover:opacity-70 transition-opacity">
                      <h3 className="text-xl leading-snug product-title">
                        {pickLang(lang, srs.chineseName, srs.englishName)}
                      </h3>
                    </Link>
                    <p className="text-xs mt-1 text-muted-foreground">
                      {works.length} {t.watercolorCatalog.works}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
};

export default WatercolorCatalog;
