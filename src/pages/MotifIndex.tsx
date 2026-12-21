import { useSearchParams } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import IndexViews, { indexViewName, parseViewParam } from "@/components/IndexViews";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";

// The shop as an index of motifs, after the Cyberfeminism Index: entries
// are motifs, works sit under the motifs they belong to, and each entry
// points sideways with see also references. The Grid view is the ordinary
// shop grid, one toggle away, so the plain way out is always there. The
// Stream view (added 2026-12-08, her call) is the river: the shop's dated
// works as a streamgraph, one stream per series, in StreamView. The four
// views themselves live in components/IndexViews, shared with the
// homepage shop section. The heading and browser title name the view
// actually shown (Grid / Map / Timeline / Motifs), following the same
// ?view= parsing as IndexViews, old view=stream alias included; a
// missing or unknown view falls back to the IndexViews default.
const MotifIndex = () => {
  const { lang } = useLanguage();
  const [searchParams] = useSearchParams();
  const viewName = indexViewName(lang, parseViewParam(searchParams.get("view")) ?? "timeline");

  usePageMeta({
    title: `${viewName} - Chun Wang Studio Shop`,
    description: "Every work in the Chun Wang Studio Shop, filed by motif, with cross references between entries.",
    path: "/index",
  });

  return (
    <div className="relative min-h-screen bg-background">
      <Header />
      <main>
        <IndexViews title={viewName} headerClassName="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8" catalogButtons />
      </main>
      <Footer />
    </div>
  );
};

export default MotifIndex;
