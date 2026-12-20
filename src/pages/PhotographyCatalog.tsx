import { pickLang } from "@/lib/bilingual";
import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import CatalogExhibitions from "@/components/CatalogExhibitions";
import Footer from "@/components/Footer";
import { CatalogCardHeader } from "@/components/CatalogCardHeader";
import { photographyWorks, seriesList, catalogMeta, type PhotographyWork } from "@/lib/photography";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useImageHoverExpand } from "@/hooks/useImageHoverExpand";


const WorkCard = ({ work, uniformHeight }: { work: PhotographyWork; uniformHeight: boolean }) => {
  const { lang, t } = useLanguage();
  const navigate = useNavigate();
  const padded = work.id.padStart(2, "0");
  const title = pickLang(lang, work.titleZh, work.title);
  const series = seriesList.find((s) => s.id === work.series);

  const [objPos, setObjPos] = useState(work.cropPosition ?? { x: 50, y: 50 });
  const containerRef = useRef<HTMLDivElement>(null);
  const { imgRef, imgStyle, hoverHandlers, wrapperHoverClassName } = useImageHoverExpand(uniformHeight ? "cover" : "contain");
  const drag = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startObjX: number;
    startObjY: number;
    containerW: number;
    containerH: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    if (!uniformHeight) {
      setObjPos(work.cropPosition ?? { x: 50, y: 50 });
      return;
    }
    const onMouseMove = (e: MouseEvent) => {
      if (!drag.current?.active) return;
      const dx = e.clientX - drag.current.startX;
      const dy = e.clientY - drag.current.startY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) drag.current.moved = true;
      const x = Math.max(0, Math.min(100, drag.current.startObjX - (dx / drag.current.containerW) * 100));
      const y = Math.max(0, Math.min(100, drag.current.startObjY - (dy / drag.current.containerH) * 100));
      setObjPos({ x, y });
    };
    const onMouseUp = () => {
      if (drag.current) drag.current.active = false;
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [uniformHeight]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!uniformHeight) return;
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    drag.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startObjX: objPos.x,
      startObjY: objPos.y,
      containerW: rect.width,
      containerH: rect.height,
      moved: false,
    };
  };

  const handleClick = (e: React.MouseEvent) => {
    if (drag.current?.moved) {
      e.preventDefault();
      return;
    }
    navigate(`/photography/${work.id}`, { state: { navFrom: "catalog" } });
  };

  return (
    <article>
      <CatalogCardHeader
        code={`PH${padded}`}
        highlighted={!!work.highlight}
        seriesName={series ? (pickLang(lang, series.chineseName, series.englishName)) : undefined}
      />

      <div
        ref={containerRef}
        className={`block relative border border-border overflow-hidden ${wrapperHoverClassName}`}
        style={{
          backgroundColor: "#111",
          minHeight: "2rem",
          ...(uniformHeight ? { height: 280, cursor: "grab" } : {}),
        }}
        onMouseDown={handleMouseDown}
        onClick={handleClick}
        {...hoverHandlers}
      >
        <img
          ref={imgRef}
          src={work.coverImage ?? `/photography/${padded}/thumb-wm-20261219.jpg`}
          alt={work.title}
          draggable={false}
          style={{
            display: "block",
            width: "100%",
            height: uniformHeight ? "100%" : "auto",
            objectFit: uniformHeight ? "cover" : undefined,
            objectPosition: uniformHeight ? `${objPos.x}% ${objPos.y}%` : undefined,
            opacity: 0,
            userSelect: "none",
            ...imgStyle,
            transition: `opacity 0.2s, ${imgStyle.transition}`,
          }}
          onLoad={(e) => {
            (e.target as HTMLImageElement).style.opacity = "1";
          }}
          onError={(e) => {
            const img = e.target as HTMLImageElement;
            if (!img.src.endsWith("/main-wm-20261219.jpg")) {
              img.src = `/photography/${padded}/main-wm-20261219.jpg`;
            } else {
              img.style.display = "none";
            }
          }}
        />
        {uniformHeight && (Math.round(objPos.x) !== 50 || Math.round(objPos.y) !== 50) && (
          <div style={{
            position: "absolute", bottom: 6, right: 6,
            fontFamily: "monospace", fontSize: 9, letterSpacing: "0.08em",
            color: "#fff", background: "rgba(0,0,0,0.55)",
            padding: "2px 6px", pointerEvents: "none",
          }}>
            {Math.round(objPos.x)}% {Math.round(objPos.y)}%
          </div>
        )}
      </div>

      <div className="mt-3">
        <h3 className="text-sm leading-snug product-title">{title}</h3>
        {work.year && (
          <p className="text-xs text-muted-foreground mt-1">{work.year}</p>
        )}
        {work.notForSale && (
          <p className="mt-2">
            <span className="inline-block border border-foreground/40 px-2 py-0.5 font-helvetica text-[10px] uppercase tracking-[0.15em] text-foreground">
              {t.productDetails.notForSale}
            </span>
          </p>
        )}
      </div>
    </article>
  );
};

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------

const PhotographyCatalog = () => {
  const { lang, t } = useLanguage();
  const [uniformHeight, setUniformHeight] = useState(true);

  usePageMeta({
    title: pickLang(lang, catalogMeta.zh, `${catalogMeta.en} - Fine Art Photography Prints`),
    description: lang === "zh"
      ? catalogMeta.descriptionZh
      : "Inner Wilderness, fine art photography prints exploring solitude, time, and landscape. Original wall art and limited-edition prints by Chun Wang.",
    image: "/photography/01/main-wm-20261219.jpg",
    path: "/photography-catalog",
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

        <header className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
                        <p className="small-title mt-3 text-4xl">{t.photographyCatalog.subtitle}</p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              {pickLang(lang, catalogMeta.mediumZh, catalogMeta.medium)}
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              {photographyWorks.filter((w) => !w.hidden).length} {t.photographyCatalog.works}
            </p>
            {(pickLang(lang, catalogMeta.descriptionZh, catalogMeta.description)) && (
              <div className="mt-8 space-y-6 rounded-[1.25rem] bg-black p-7 font-helvetica text-[clamp(1.55rem,3.2vw,2.75rem)] font-bold leading-[1.04] tracking-[-0.01em] text-white ring-1 ring-white/20 md:p-12">
                {(pickLang(lang, catalogMeta.descriptionZh, catalogMeta.description))
                  .split("\n\n")
                  .map((para, i) => (
                    <p key={i} className="description-html" dangerouslySetInnerHTML={{ __html: para }} />
                  ))}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2 self-start">
            {/* <Link
              to="/photography-photobook"
              className="flex items-center gap-2 px-4 py-2 border border-border text-[10px] uppercase tracking-widest text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors"
            >
              <BookOpen className="h-3 w-3 shrink-0" />
              Print Photobook
            </Link> */}
            {/* <a
              href="/cargo-print.html"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 border border-border text-[10px] uppercase tracking-widest text-muted-foreground hover:text-primary hover:bg-primary/5 transition-colors"
            >
              <Printer className="h-3 w-3 shrink-0" />
              Print Cargo
            </a> */}
          </div>
        </header>

        <CatalogExhibitions lines={catalogMeta.exhibitions} awards={catalogMeta.awards} />

        {/* Series list */}
        <section className="mt-10 border-y border-border">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
            {seriesList.map((s) => {
              const count = photographyWorks.filter((w) => w.series === s.id && !w.hidden).length;
              return (
                <div key={s.id} className="py-6 px-1 md:px-6">
                  <span className="text-2xl leading-none">{pickLang(lang, s.chineseName, s.englishName)}</span>
                  <p className="text-xs mt-2 text-muted-foreground">{count} {t.photographyCatalog.works}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Works in array order */}
        <section className="mt-12">
          <div className="flex justify-end mb-6">
            <button
              onClick={() => setUniformHeight((v) => !v)}
              className={`text-[10px] uppercase tracking-widest px-3 py-1.5 transition-colors ${
                uniformHeight
                  ? "text-primary bg-primary/10"
                  : "text-muted-foreground hover:text-primary"
              }`}
            >
              {uniformHeight ? (pickLang(lang, "查看原图高度", "View Original Image Height")) : (pickLang(lang, "统一高度", "Uniform Height"))}
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {[...photographyWorks]
              .filter((w) => !w.hidden)
              .sort((a, b) => Number(b.highlight ?? false) - Number(a.highlight ?? false))
              .map((work) => (
                <WorkCard key={work.id} work={work} uniformHeight={uniformHeight} />
              ))}
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
};

export default PhotographyCatalog;
