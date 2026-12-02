import { Link, useParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { watercolors, seriesList, catalogMeta } from "@/lib/watercolors";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { WorkCard } from "@/pages/WatercolorCatalog";

const WatercolorSeriesCatalog = () => {
  const { lang, t } = useLanguage();
  const { seriesSlug } = useParams<{ seriesSlug: string }>();
  const series = seriesList.find((s) => s.slug === seriesSlug);
  const works = series ? watercolors.filter((w) => w.series === series.id) : [];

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
          <p className="text-xs text-muted-foreground/60 mt-1">
            {works.length} {t.watercolorCatalog.works}
          </p>
          {series.description && (
            <p
              className="description-html text-base leading-relaxed text-muted-foreground mt-3 max-w-prose"
              dangerouslySetInnerHTML={{ __html: lang === "zh" ? (series.descriptionZh ?? series.description) : series.description }}
            />
          )}
        </header>

        <section className="mt-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {works.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default WatercolorSeriesCatalog;
