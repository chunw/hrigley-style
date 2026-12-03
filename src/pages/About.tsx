import { useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AboutSection from "@/components/AboutSection";
import { usePageMeta } from "@/hooks/usePageMeta";

const About = () => {
  const { t } = useLanguage();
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

      {/* The Works Timeline banner lives inside AboutSection, directly
          below the sticky note (her call, 2026-12-03). */}
      <AboutSection />

      <Footer />
    </div>
  );
};

export default About;
