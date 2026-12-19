import { pickLang } from "@/lib/bilingual";
import { Link, Navigate, useParams } from "react-router-dom";
import Header from "@/components/Header";
import CatalogExhibitions from "@/components/CatalogExhibitions";
import Footer from "@/components/Footer";
import { watercolors, seriesList, catalogMeta, watercolorMainImage, type Watercolor } from "@/lib/watercolors";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { WorkCard } from "@/pages/WatercolorCatalog";
import { products } from "@/lib/products";
import { isHighlightedGridItem } from "@/lib/highlighted";
import { productOptionSummary } from "@/lib/optionSummary";
import { SERIES_EXTRA_PRODUCTS } from "@/lib/seriesCounts";


const WatercolorSeriesCatalog = () => {
  const { lang, t } = useLanguage();
  const { seriesSlug } = useParams<{ seriesSlug: string }>();
  const series = seriesList.find((s) => s.slug === seriesSlug);
  // Grid order: a pinned work leads, highlighted works next, the rest
  // after. Residuals has its own ruling (her calls, 2026-12-08 and
  // 2026-12-19): the first four cards are fixed, in this order: the
  // Breakfast Residuals No. 1 print listing, then records 1, 3, and 7.
  // The third row is Lunch Residuals No. 7, No. 8, and No. 5 (records
  // 69, 70, 26), and the heart, Residuals #25, closes the catalog.
  // The full sequence is spelled out, like ROAD_ORDER below, so the
  // row ruling holds whatever the data order does.
  const RESIDUALS_ORDER = [
    "breakfast-residuals-no-1-print", "1", "3", // row 1
    "7", "54", "24", // row 2
    "69", "70", "26", // row 3: Lunch No. 7, No. 8, No. 5 (her call, 2026-12-19)
    "8", "13", "residuals-25-original", // row 4: the heart last (her call, 2026-12-19)
  ];
  // Notes from the Road country order is hers (2026-12-13): Colombia,
  // Japan, Costa Rica, Thailand, Norway, Mexico, the United States,
  // China. Same country together, in that sequence. The postcard
  // packet leads, as the set that holds them all.
  const ROAD_ORDER = [
    "notes-from-the-road-postcard-packet",
    "52", "49", // Medellín, Colombia (her call, 2026-12-13: the two Medellín works swap places)
    "67", "68", // Tokyo, Nagano, Japan
    "58", // Quepos, Costa Rica
    "57", "50", "51", // Bangkok, Chiang Mai, Thailand (her call, 2026-12-13: 57 leads Thailand)
    "56", // Lofoten Islands, Norway
    "59", "53", "45", "46", "47", // Mexico City, Oaxaca, San Cristóbal de las Casas, Mexico
    "55", "66", // New York City, Hawaii, United States
    "60", // Beijing, China
  ];
  const gridScore = (w: Watercolor) =>
    series?.slug === "residuals"
      ? RESIDUALS_ORDER.indexOf(w.id) >= 0
        ? RESIDUALS_ORDER.indexOf(w.id)
        : RESIDUALS_ORDER.length
      : series?.slug === "notes-from-the-road"
        ? ROAD_ORDER.indexOf(w.id) >= 0
          ? ROAD_ORDER.indexOf(w.id)
          : ROAD_ORDER.length
        : w.pinFirst
          ? 0
          : w.highlight
            ? 1
            : 2;

  const works = series
    ? watercolors
        .filter((w) => w.series === series.id && !w.hidden)
        // Highlighted works lead the series; a pinned work leads them.
        .sort((a, b) => gridScore(a) - gridScore(b))
    : [];

  const isRoad = series?.slug === "notes-from-the-road";
  // Shop products that belong to a series sit on its catalog page too
  // (the road packet; the Still Things magnetic bookmark, her call 2026-12-06).
  const extraProducts = series
    ? (SERIES_EXTRA_PRODUCTS[series.slug] ?? [])
        .map((pid) => products.find((p) => p.id === pid))
        .filter((p): p is NonNullable<typeof p> => !!p)
    : [];
  // The extra listings sit in the same grid as the works, as ordinary
  // cards (her call, 2026-12-08: they belong on the catalog page, but not
  // singled out as big product blocks above the grid). Each listing is
  // adapted to the work-card shape and takes its place by the same grid
  // order, so a highlighted listing sits with the highlighted works.
  // The header count reads gridWorks.length, so it always matches the
  // number of cards actually rendered (her call, 2026-12-08).
  const extraById = new Map(extraProducts.map((p) => [p.id, p]));
  const gridWorks: Watercolor[] = series
    ? [
        ...works,
        ...extraProducts.map(
          (p): Watercolor => ({
            id: p.id,
            title: p.title || p.name,
            titleZh: p.title_zh ?? undefined,
            series: series.id,
            year: "",
            highlight: isHighlightedGridItem(p.id),
            soldOut: !!(p as { soldOut?: boolean }).soldOut,
          })
        ),
      ].sort((a, b) => gridScore(a) - gridScore(b))
    : [];

  // Series intro, rendered as the black overview block (same presentation as
  // the catalog pages' catalogMeta overview). Any series with intro text
  // gets the block; currently Notes from the Road and Residuals have one.
  // Notes from the Road intro always shows both languages, Chinese first,
  // regardless of the language toggle (her 2026-12-13 instruction); other
  // series intros follow the toggle.
  const seriesIntro = series
    ? isRoad && series.introZh && series.intro
      ? `${series.introZh}\n\n${series.intro}`
      : lang === "zh"
        ? series.introZh
        : series.intro
    : undefined;
  const introAttribution = series
    ? lang === "zh"
      ? series.introAttributionZh
      : series.introAttribution
    : undefined;
  // Intro text is plain, with *...* marking italics (work titles in a quote).
  const renderIntroText = (text: string) =>
    text.split(/(\*[^*]+\*)/g).map((part, i) =>
      part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
        <em key={i}>{part.slice(1, -1)}</em>
      ) : (
        part
      )
    );
  usePageMeta({
    title: series ? (pickLang(lang, series.chineseName, series.englishName)) : (pickLang(lang, catalogMeta.zh, catalogMeta.en)),
    description: "Original watercolor paintings and fine art prints by Chun Wang.",
    image: works[0] ? watercolorMainImage(works[0]) : "/watercolors/01/main.jpg",
    path: `/watercolor-catalog/${seriesSlug ?? ""}`,
  });

  if (series?.hidden) {
    return <Navigate to="/watercolor-catalog" replace />;
  }

  if (!series) {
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

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 md:px-10 py-10 md:py-14">
        <div className="relative z-10 mb-6">
          <Link to="/watercolor-catalog" className="font-helvetica text-xs text-muted-foreground hover:text-foreground transition-colors">
            ← {pickLang(lang, catalogMeta.zh, catalogMeta.en)}
          </Link>
        </div>

        <header>
          <p className="small-title mt-3 text-4xl">{pickLang(lang, series.chineseName, series.englishName)}</p>
          {isRoad && works[0] && (
            <p className="text-xs text-muted-foreground/60 mt-1">
              {pickLang(lang, works[0].mediumZh, works[0].medium)}
            </p>
          )}
          <p className="text-xs text-muted-foreground/60 mt-1">
            {gridWorks.length} {t.watercolorCatalog.works}
          </p>
          {series.description && (
            <p
              className="description-html text-base leading-relaxed text-muted-foreground mt-3 max-w-prose"
              dangerouslySetInnerHTML={{ __html: pickLang(lang, (series.descriptionZh ?? series.description), series.description) }}
            />
          )}
          {seriesIntro && (
            <div className="description-html mt-8 rounded-[1.25rem] bg-black p-7 font-helvetica text-[clamp(1.55rem,3.2vw,2.75rem)] font-bold leading-[1.04] tracking-[-0.01em] text-white ring-1 ring-white/20 md:p-12">
              <div className="space-y-5">
                {seriesIntro.split("\n\n").map((para, i, paras) => (
                  <p key={i} className="whitespace-pre-line">
                    {series.introQuote && i === 0 ? "“" : ""}
                    {renderIntroText(para)}
                    {series.introQuote && i === paras.length - 1 ? "”" : ""}
                  </p>
                ))}
              </div>
              {introAttribution && (
                <p className="mt-7 text-sm font-normal leading-relaxed tracking-normal text-white/70 md:text-base">
                  {series.introAttributionUrl ? (
                    <a
                      href={series.introAttributionUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline-offset-4 hover:text-white hover:underline"
                    >
                      {introAttribution}
                    </a>
                  ) : (
                    introAttribution
                  )}
                </p>
              )}
            </div>
          )}
        </header>

        <CatalogExhibitions lines={series.exhibitions} />

        <section className="mt-12">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {gridWorks.map((work) => {
              const extra = extraById.get(work.id);
              return extra ? (
                <WorkCard
                  key={work.id}
                  work={work}
                  showCityTitle={isRoad}
                  linkTo={`/product/${extra.id}`}
                  image={extra.image_url}
                  headerCode=""
                  optionSummary={productOptionSummary(extra, lang === "zh")}
                />
              ) : (
                <WorkCard key={work.id} work={work} showCityTitle={isRoad} />
              );
            })}
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
};

export default WatercolorSeriesCatalog;
