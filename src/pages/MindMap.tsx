import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MindMapView from "@/components/MindMapView";
import { useLanguage } from "@/contexts/LanguageContext";
import { pickLang } from "@/lib/bilingual";

// The shop map as a normal page (her call, 2026-12-20): shop nav bar on
// top, a clear way back to the shop, then the map filling the page body.
// No fullscreen overlay. The map itself is the shared MindMapView, the
// same component the homepage Map view uses.
const MindMap = () => {
  const { lang } = useLanguage();
  return (
    <div className="relative min-h-screen bg-background">
      <Header />
      <main>
        <section className="mx-auto flex w-full max-w-7xl flex-wrap items-baseline gap-x-5 gap-y-1 px-4 pt-4 sm:px-6 lg:px-8">
          <Link
            to={`/?lang=${lang}#products`}
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {pickLang(lang, "返回商店", "Back to the shop")}
          </Link>
          <h1 className="shop-title text-2xl leading-none md:text-3xl">
            {pickLang(lang, "商店地图", "Shop map")}
          </h1>
        </section>
        <MindMapView variant="page" />
      </main>
      <Footer />
    </div>
  );
};

export default MindMap;
