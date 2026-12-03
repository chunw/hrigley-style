import { useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AboutSection from "@/components/AboutSection";
import { SITE_URL } from "@/lib/constants";
import { usePageMeta } from "@/hooks/usePageMeta";

const About = () => {
  const { t, lang } = useLanguage();
  const { forceDark } = useTheme();

  usePageMeta({
    title: t.about.title,
    description: t.about.body,
    path: "/about",
  });

  useEffect(() => {
    forceDark(true);
    return () => forceDark(false);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <AboutSection />

      {/* The Works Timeline lives on the artist site; the About page links
          out to it, same banner as the homepage. */}
      <section className="border-t border-border">
        <a
          href={`${SITE_URL}timeline.html`}
          target="_blank"
          rel="noreferrer"
          className="group block bg-black text-white"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-8 md:px-10 md:py-10">
            <div>
              <p className="small-title text-3xl md:text-4xl">
                {lang === "zh" ? "作品时间线" : "Works Timeline"}
              </p>
              <p className="mt-2 text-sm text-white/70">
                {lang === "zh"
                  ? "2017–2026 年精选作品与展览，在 chunwang.art 上看完整时间线。"
                  : "Selected works and exhibitions, 2017–2026. See the full timeline at chunwang.art."}
              </p>
            </div>
            <span aria-hidden="true" className="text-3xl transition-transform duration-300 group-hover:translate-x-1.5">
              →
            </span>
          </div>
        </a>
      </section>

      <Footer />
    </div>
  );
};

export default About;
