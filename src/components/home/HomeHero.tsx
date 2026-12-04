import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { featuredWorksFor, seriesTiles } from "@/lib/homeFeatured";
import { SITE_URL } from "@/lib/constants";
import { useStorefrontCount } from "@/hooks/useProducts";

const ROTATE_MS = 6000;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * First screen: the brand, one sentence saying what this site sells, the two
 * things a visitor can do next, and a large stage showing real work from the
 * catalogs. The stage advances on its own so several pieces are seen without
 * scrolling; it stops as soon as the visitor takes over, and never starts when
 * the system asks for reduced motion.
 */
const HomeHero = () => {
  const { t, lang } = useLanguage();
  const works = useMemo(() => featuredWorksFor(lang), [lang]);
  const [active, setActive] = useState(0);
  const [taken, setTaken] = useState(false);
  const pieceCount = useStorefrontCount();

  // The featured set is language-dependent (untranslated works are dropped
  // rather than shown in the other language), so the index has to stay in range.
  const index = works.length > 0 ? active % works.length : 0;

  useEffect(() => {
    if (taken || works.length < 2 || prefersReducedMotion()) return;
    const timer = window.setInterval(() => setActive((i) => (i + 1) % works.length), ROTATE_MS);
    return () => window.clearInterval(timer);
  }, [taken, works.length]);

  const current = works[index];

  // The piece count only appears once the product query has resolved, so the
  // row never flashes a "0 pieces for sale" line on first paint.
  const stats: { value: number; label: string }[] = [
    ...(pieceCount > 0 ? [{ value: pieceCount, label: t.home.statPieces as string }] : []),
    { value: seriesTiles.length, label: t.home.statSeries },
  ];

  return (
    <section className="home-hero">
      <div className="home-container home-hero-grid">
        <div className="home-hero-copy">
          <p className="home-eyebrow">{t.home.heroEyebrow}</p>

          <h1 className="shop-title gloria-title home-hero-title">
            <span className="block">{t.shopTitle.line1}</span>
            <span className="block home-hero-title-sub">{t.shopTitle.line2}</span>
            <span className="block text-primary">{t.shopTitle.line3}</span>
          </h1>

          <p className="home-hero-statement">
            {lang === "en" && t.home.heroStatement.includes("Chun Wang") ? (
              <>
                {t.home.heroStatement.split("Chun Wang")[0]}
                <a
                  href={SITE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  Chun Wang
                </a>
                {t.home.heroStatement.split("Chun Wang").slice(1).join("Chun Wang")}
              </>
            ) : (
              t.home.heroStatement
            )}
          </p>

          <div className="home-hero-actions">
            <a href="#products" className="home-btn home-btn-primary">
              {t.home.heroShopCta}
            </a>
            <a href="#series" className="home-btn home-btn-ghost">
              {t.home.heroSeriesCta}
            </a>
          </div>

          <dl className="home-hero-stats">
            {stats.map((stat) => (
              <div key={stat.label} className="home-hero-stat">
                <dt className="home-hero-stat-value">{stat.value}</dt>
                <dd className="home-hero-stat-label">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        {current && (
          <div className="home-hero-stage">
            <p className="home-eyebrow home-stage-eyebrow">{t.home.heroFeatured}</p>

            <div className="home-stage-frame">
              {works.map((work, i) => (
                <img
                  key={work.key}
                  src={work.image}
                  alt={work.title}
                  className={`home-stage-img ${i === index ? "is-active" : ""}`}
                  loading={i === 0 ? "eager" : "lazy"}
                  aria-hidden={i === index ? undefined : true}
                />
              ))}

              <Link to={current.path} className="home-stage-caption">
                <span className="home-stage-caption-series">{current.subtitle ?? t[current.catalog].subtitle}</span>
                <span className="home-stage-caption-title">{current.title}</span>
                <span className="home-stage-caption-cta">
                  {t.home.heroViewWork}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            </div>

            {current.award && (
              <p className="font-helvetica mt-4 border-l-2 border-primary pl-3 text-xs leading-relaxed text-white/65">
                {current.award}
              </p>
            )}

            <div className="home-stage-thumbs" role="group" aria-label={t.home.heroPickWork}>
              {works.map((work, i) => (
                <button
                  key={work.key}
                  type="button"
                  onClick={() => {
                    setActive(i);
                    setTaken(true);
                  }}
                  aria-label={work.title}
                  aria-pressed={i === index}
                  className={`home-thumb ${i === index ? "is-active" : ""}`}
                >
                  <img src={work.image} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default HomeHero;
