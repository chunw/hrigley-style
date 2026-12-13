import { useLanguage } from "@/contexts/LanguageContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AboutSection from "@/components/AboutSection";
import { usePageMeta } from "@/hooks/usePageMeta";

const About = () => {
  const { t } = useLanguage();

  usePageMeta({
    title: t.about.title,
    description: t.about.body,
    path: "/about",
  });

  // Follows the site light/dark toggle (her call, 2026-12-13); the
  // light-mode colors for this page live in index.css under
  // :root:not(.theme-dark) .about-hero.

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* The Works Timeline banner lives inside AboutSection, directly
          below the sticky note (her call, 2026-12-03). */}
      <AboutSection />

      <Footer />
    </div>
  );
};

export default About;
