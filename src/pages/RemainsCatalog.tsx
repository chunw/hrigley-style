import { pickLang } from "@/lib/bilingual";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CatalogExhibitions from "@/components/CatalogExhibitions";
import { remainsWorks, catalogMeta, remainsMainImage, type RemainsWork } from "@/lib/remains";
import { useLanguage } from "@/contexts/LanguageContext";
import { products, getProductCollections } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useImageHoverExpand } from "@/hooks/useImageHoverExpand";
import { REMAINS_CLAY_FIGURE } from "@/lib/remainsClayFigure";

/* Every product in the Remains collection lives under this catalog
   too (her call, 2026-12-04): the tote, the bath mat, the print
   packet, the tee and the sticker packet. Membership is the
   product's own collections field; the order below is the order she
   pointed at in the shop grid, and any later Remains product joins
   after them in file order. None of this touches the packet's
   contents or the book. */
const REMAINS_PRODUCT_ORDER = [
  // The print packet leads: she highlighted it (2026-12-07), and a
  // highlighted entry stands first in its own series.
  "remains-fine-art-print-packet",
  "tote",
  "every-flush-bath-mat",
  "remain-tshirt",
  "remains-sticker-packet",
];
const remainsProducts = products
  .filter(
    (p) =>
      p.is_active &&
      p.showInStorefront !== false &&
      getProductCollections(p).includes("Remains"),
  )
  .sort((a, b) => {
    const ia = REMAINS_PRODUCT_ORDER.indexOf(a.id);
    const ib = REMAINS_PRODUCT_ORDER.indexOf(b.id);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

const WorkCard = ({ work }: { work: RemainsWork }) => {
  const { lang } = useLanguage();
  const padded = work.id.padStart(2, "0");
  const title = pickLang(lang, work.titleZh, work.title);
  const { imgRef, imgStyle, hoverHandlers, wrapperHoverClassName } = useImageHoverExpand("contain");

  return (
    <article>
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs">R{padded}</span>
      </div>

      <Link
        to={`/remains/${work.id}`}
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
          src={remainsMainImage(work)}
          alt={work.title}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            opacity: 0,
            ...imgStyle,
            transition: `opacity 0.2s, ${imgStyle.transition}`,
          }}
          onLoad={(e) => {
            (e.target as HTMLImageElement).style.opacity = "1";
          }}
          onError={(e) => {
            const img = e.target as HTMLImageElement;
            if (!img.src.endsWith("/thumb-wm-20261219.jpg")) {
              img.src = `/remains/${padded}/thumb-wm-20261219.jpg`;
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
        {(pickLang(lang, work.figurineZh, work.figurineEn)) && (
          <p className="text-xs text-muted-foreground mt-1">{pickLang(lang, work.figurineZh, work.figurineEn)}</p>
        )}
        {(pickLang(lang, work.descriptionZh, work.description)) && (
          <div
            className="description-html text-xs text-muted-foreground mt-1"
            dangerouslySetInnerHTML={{ __html: (pickLang(lang, work.descriptionZh, work.description)) ?? "" }}
          />
        )}
      </div>
    </article>
  );
};

// ---------------------------------------------------------------------------
// Page component
// ---------------------------------------------------------------------------

const RemainsCatalog = () => {
  const { lang, t } = useLanguage();

  usePageMeta({
    title: pickLang(lang, catalogMeta.zh, `${catalogMeta.en} - Surreal Mixed-Media Wall Art & Prints`),
    description: lang === "zh"
      ? catalogMeta.descriptionZh
      : "Remains, a humorous, surreal mixed-media series recombining ancient terracotta figures into contemporary life. Original art and fine art prints, perfect as a unique gift.",
    image: "/remains/01/main-wm-20261219.jpg",
    path: "/remains-catalog",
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
                        <p className="small-title mt-3 text-4xl">{t.remainsCatalog.subtitle}</p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              {pickLang(lang, catalogMeta.mediumZh, catalogMeta.medium)}
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              {remainsWorks.length} {t.remainsCatalog.works}
            </p>
            {(pickLang(lang, catalogMeta.descriptionZh, catalogMeta.description)) && (
              <div
                className="description-html mt-8 rounded-[1.25rem] bg-black p-7 font-helvetica text-[clamp(1.55rem,3.2vw,2.75rem)] font-bold leading-[1.04] tracking-[-0.01em] text-white ring-1 ring-white/20 md:p-12 [&_p]:m-0"
                dangerouslySetInnerHTML={{ __html: (pickLang(lang, catalogMeta.descriptionZh, catalogMeta.description)) ?? "" }}
              />
            )}
          </div>
        </header>

        {/* Background notes */}
        {(pickLang(lang, catalogMeta.backgroundZh, catalogMeta.background)) && (
          <section className="mt-16 border-t border-border pt-10 max-w-3xl">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              {pickLang(lang, "缘起", "Provenance")}
            </h2>
            <div
              className="description-html mt-6 text-base leading-relaxed text-muted-foreground [&_p]:mb-4 [&_p:last-child]:mb-0"
              dangerouslySetInnerHTML={{ __html: (pickLang(lang, catalogMeta.backgroundZh, catalogMeta.background)) ?? "" }}
            />
            {/* The clay-figure card (her direction, 2026-12-14): white
                ground, figurine over her text, Chinese first in
                bilingual mode. Same shared copy as the book page. */}
            <div className="mt-10 bg-white p-6 text-neutral-500 md:p-8">
              <img
                src={REMAINS_CLAY_FIGURE.image}
                alt="Remains clay figure"
                className="block h-auto w-full max-w-xl"
              />
              {lang !== "en" && (
                <p className="mt-6 max-w-xl text-base leading-relaxed">{REMAINS_CLAY_FIGURE.zh}</p>
              )}
              {lang !== "zh" && (
                <p className="mt-6 max-w-xl text-base leading-relaxed">{REMAINS_CLAY_FIGURE.en}</p>
              )}
            </div>
          </section>
        )}

        {/* Collection products */}
        {remainsProducts.length > 0 && (
          <section className="mt-12">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
              {remainsProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  id={p.id}
                  name={p.name}
                  title={p.title}
                  title_zh={p.title_zh}
                  description={p.description}
                  description_zh={p.description_zh}
                  price={p.price}
                  currency={p.currency}
                  image_url={p.image_url}
                  category={p.category}
                  category_zh={p.category_zh}
                  paylink={p.paylink}
                  is_active={p.is_active}
                  highlighted={!!(p as { highlight?: boolean }).highlight}
                  hideOrderButton
                />
              ))}
            </div>
          </section>
        )}

        {/* Works grid */}
        <section className="mt-12">
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {remainsWorks.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        </section>

        <CatalogExhibitions awards={catalogMeta.awards} />

      </main>

      <Footer />
    </div>
  );
};

export default RemainsCatalog;
