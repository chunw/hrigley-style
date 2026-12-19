import { Fragment } from "react";
import { pickLang } from "@/lib/bilingual";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { spiritWorks, catalogMeta, spiritMainImage, spiritCatalogOrder, spiritCoverImage, type SpiritWork } from "@/lib/21spirit";
import { useLanguage } from "@/contexts/LanguageContext";
import { products } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import { isHighlightedGridItem } from "@/lib/highlighted";
import { CatalogCardHeader } from "@/components/CatalogCardHeader";
import { usePageMeta } from "@/hooks/usePageMeta";
import CatalogExhibitions from "@/components/CatalogExhibitions";
import { useImageHoverExpand } from "@/hooks/useImageHoverExpand";

const printPacket = products.find((p) => p.id === "spirit-21-fine-art-print-packet");
// The Black Mirrors oil painting set belongs to this series (owner call,
// 2026-12-14) and shows in this catalog beside the Black Mirror work
// itself. It is added here, on the catalog page only, not to spiritWorks:
// that data file is shared with the book, and the book chapter stays as
// it is.
const blackMirrors = products.find((p) => p.id === "black-mirrors");

const WorkCard = ({ work }: { work: SpiritWork }) => {
  const { lang } = useLanguage();
  const padded = work.id.padStart(2, "0");
  const title = pickLang(lang, work.titleZh, work.title);
  const { imgRef, imgStyle, hoverHandlers, wrapperHoverClassName } = useImageHoverExpand("cover");

  return (
    <article>
      <CatalogCardHeader code={`S${padded}`} highlighted={!!work.highlight} />

      <Link
        to={`/21spirit/${work.id}`}
        state={{ navFrom: "catalog" }}
        className={`block relative overflow-hidden border border-border ${wrapperHoverClassName}`}
        style={{
          aspectRatio: "8.5/11",
          backgroundColor: "#111",
        }}
        {...hoverHandlers}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground/40">
            {padded}
          </span>
        </div>

        <img
          ref={imgRef}
          src={spiritCoverImage(work)}
          alt={work.title}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0,
            ...imgStyle,
            transition: `opacity 0.2s, ${imgStyle.transition}`,
          }}
          onLoad={(e) => {
            (e.target as HTMLImageElement).style.opacity = "1";
          }}
          onError={(e) => {
            const img = e.target as HTMLImageElement;
            if (!img.src.endsWith("/main-wm-20261219.jpg")) {
              img.src = spiritMainImage(work);
            } else {
              img.style.display = "none";
            }
          }}
        />
      </Link>

      <div className="mt-3">
        <h3 className="text-sm leading-snug product-title">{title}</h3>
        {work.year && (
          <p className="text-xs text-muted-foreground mt-1">{work.year}</p>
        )}
      </div>
    </article>
  );
};

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------

const Spirit21Catalog = () => {
  const { lang, t } = useLanguage();

  usePageMeta({
    title: pickLang(lang, catalogMeta.zh, `${catalogMeta.en} - Mixed-Media Art Prints`),
    description: lang === "zh"
      ? catalogMeta.descriptionZh
      : "In the Spirit of the 21st Century, mixed-media paintings translating research into striking, thought-provoking images. Original art and fine art prints by Chun Wang.",
    image: "/21spirit/01/cover-card-wm-20261219.jpg",
    path: "/21spirit-catalog",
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

        {/* Catalog header */}
        <header className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div>
                        <p className="small-title mt-3 text-4xl">{t.spirit21Catalog.subtitle}</p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              {pickLang(lang, catalogMeta.mediumZh, catalogMeta.medium)}
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              {spiritWorks.filter((w) => !w.hidden).length + (blackMirrors ? 1 : 0)} {t.spirit21Catalog.works}
            </p>
            {(pickLang(lang, catalogMeta.descriptionZh, catalogMeta.description)) && (
              <div
                className="description-html mt-8 rounded-[1.25rem] bg-black p-7 font-helvetica text-[clamp(1.55rem,3.2vw,2.75rem)] font-bold leading-[1.04] tracking-[-0.01em] text-white ring-1 ring-white/20 md:p-12 [&_p]:m-0"
                dangerouslySetInnerHTML={{ __html: (pickLang(lang, catalogMeta.descriptionZh, catalogMeta.description)) ?? "" }}
              />
            )}
          </div>
        </header>

        <CatalogExhibitions lines={catalogMeta.exhibitions} awards={catalogMeta.awards} />

        {/* Print packet */}
        {printPacket && (
          <section className="mt-12 max-w-xs">
            <ProductCard
              id={printPacket.id}
              name={printPacket.name}
              title={printPacket.title}
              title_zh={printPacket.title_zh}
              description={printPacket.description}
              description_zh={printPacket.description_zh}
              price={printPacket.price}
              currency={printPacket.currency}
              image_url={printPacket.image_url}
              category={printPacket.category}
              category_zh={printPacket.category_zh}
              paylink={printPacket.paylink}
              is_active={printPacket.is_active}
              highlighted={isHighlightedGridItem(printPacket.id)}
              hideOrderButton
            />
          </section>
        )}

        {/* Works grid */}
        <section className="mt-12">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {[...spiritWorks]
              .filter((w) => !w.hidden)
              .sort(spiritCatalogOrder)
              .map((work) => (
                <Fragment key={work.id}>
                  <WorkCard work={work} />
                  {work.id === "6" && blackMirrors && (
                    <ProductCard
                      id={blackMirrors.id}
                      name={blackMirrors.name}
                      title={blackMirrors.title}
                      title_zh={blackMirrors.title_zh}
                      description={blackMirrors.description}
                      description_zh={blackMirrors.description_zh}
                      price={blackMirrors.price}
                      currency={blackMirrors.currency}
                      image_url={blackMirrors.image_url}
                      category={blackMirrors.category}
                      category_zh={blackMirrors.category_zh}
                      paylink={blackMirrors.paylink}
                      is_active={blackMirrors.is_active}
                      optionSummary="Original"
                      optionSummary_zh="原作"
                      hideOrderButton
                    />
                  )}
                </Fragment>
              ))}
          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
};

export default Spirit21Catalog;
