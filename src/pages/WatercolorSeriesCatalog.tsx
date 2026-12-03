import { Link, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { watercolors, seriesList, catalogMeta } from "@/lib/watercolors";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { WorkCard } from "@/pages/WatercolorCatalog";
import { products } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

const WatercolorSeriesCatalog = () => {
  const { lang, t } = useLanguage();
  const { seriesSlug } = useParams<{ seriesSlug: string }>();
  const series = seriesList.find((s) => s.slug === seriesSlug);
  const works = series ? watercolors.filter((w) => w.series === series.id) : [];

  const isRoad = series?.slug === "notes-from-the-road";
  const packet = isRoad ? products.find((p) => p.id === "notes-from-the-road-postcard-packet") : undefined;
  const roadIntro = isRoad ? (lang === "zh" ? series?.introZh : series?.intro) : undefined;
  const backgroundTexts: string[] = [];
  if (isRoad) {
    const seen = new Set<string>();
    for (const w of works) {
      const txt = lang === "zh" ? w.backgroundZh : w.background;
      if (txt && !seen.has(txt)) {
        seen.add(txt);
        backgroundTexts.push(txt);
      }
    }
  }

  usePageMeta({
    title: series ? (lang === "zh" ? series.chineseName : series.englishName) : (lang === "zh" ? catalogMeta.zh : catalogMeta.en),
    description: "Original watercolor paintings and fine art prints by Chun Wang.",
    image: works[0] ? `/watercolors/${works[0].id.padStart(2, "0")}/main.jpg` : "/watercolors/01/main.jpg",
    path: `/watercolor-catalog/${seriesSlug ?? ""}`,
  });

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
            ← {lang === "zh" ? catalogMeta.zh : catalogMeta.en}
          </Link>
        </div>

        <header>
          <p className="small-title mt-3 text-4xl">{lang === "zh" ? series.chineseName : series.englishName}</p>
          {isRoad && works[0] && (
            <p className="text-xs text-muted-foreground/60 mt-1">
              {lang === "zh" ? works[0].mediumZh : works[0].medium}
            </p>
          )}
          <p className="text-xs text-muted-foreground/60 mt-1">
            {works.length} {t.watercolorCatalog.works}
          </p>
          {series.description && (
            <p
              className="description-html text-base leading-relaxed text-muted-foreground mt-3 max-w-prose"
              dangerouslySetInnerHTML={{ __html: lang === "zh" ? (series.descriptionZh ?? series.description) : series.description }}
            />
          )}
          {isRoad && roadIntro && (
            <div className="description-html mt-8 rounded-[1.25rem] bg-black p-7 font-helvetica text-[clamp(1.55rem,3.2vw,2.75rem)] font-bold leading-[1.04] tracking-[-0.01em] text-white ring-1 ring-white/20 md:p-12">
              <div className="space-y-5">
                {roadIntro.split("\n\n").map((para, i) => (
                  <p key={i} className="whitespace-pre-line">{para}</p>
                ))}
              </div>
            </div>
          )}
        </header>

        {isRoad && packet && (
          <section className="mt-12 max-w-xs">
            <ProductCard
              id={packet.id}
              name={packet.name}
              title={packet.title}
              title_zh={packet.title_zh}
              description={packet.description}
              description_zh={packet.description_zh}
              price={packet.price}
              currency={packet.currency}
              image_url={packet.image_url}
              category={packet.category}
              category_zh={packet.category_zh}
              paylink={packet.paylink}
              is_active={packet.is_active}
            />
          </section>
        )}

        <section className="mt-12">
          <div className={`grid grid-cols-1 md:grid-cols-2 ${isRoad ? "" : "lg:grid-cols-3"} gap-x-8 gap-y-14`}>
            {works.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        </section>

        {isRoad && backgroundTexts.length > 0 && (
          <section className="mt-16 border-t border-border pt-10 max-w-3xl">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {lang === "zh" ? "作品背景" : "Background"}
            </h2>
            {backgroundTexts.map((txt, i) => {
              const sep = txt.indexOf("\n\n");
              const firstChunk = sep >= 0 ? txt.slice(0, sep) : txt;
              const hasHead = sep >= 0 && firstChunk.length <= 60 && !firstChunk.includes("\n");
              const head = hasHead ? firstChunk : null;
              const body = hasHead ? txt.slice(sep + 2) : txt;
              return (
                <div key={i} className="mt-8">
                  {head && <h3 className="text-base font-semibold text-foreground">{head}</h3>}
                  <div className={`${head ? "mt-3 " : ""}text-base leading-relaxed text-muted-foreground whitespace-pre-line`}>{body}</div>
                </div>
              );
            })}
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default WatercolorSeriesCatalog;
