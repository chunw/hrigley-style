import { pickLang } from "@/lib/bilingual";
import { Star } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { approvedReviews } from "@/lib/productReviews";

/**
 * Product reviews, display only (her call, 2026-12-09). There is no
 * form on this site: buyers review through a Google Form linked from
 * the follow-up email, submissions land with the artist, and the ones
 * she approves are added to src/lib/productReviews.ts by PR and only
 * then render here and in the product's JSON-LD.
 * Currently mounted on the Remains Tote Bag page only, as the sample.
 */
const Stars = ({ value, className = "h-4 w-4" }: { value: number; className?: string }) => (
  <span className="inline-flex items-center gap-0.5" aria-label={`${value} / 5`}>
    {[1, 2, 3, 4, 5].map((n) => (
      <Star
        key={n}
        className={className}
        fill={n <= value ? "currentColor" : "none"}
        strokeWidth={1.5}
      />
    ))}
  </span>
);

const ProductReviews = ({ productId }: { productId: string }) => {
  const { t, lang } = useLanguage();
  const zh = lang === "zh";
  const r = t.reviews;
  const list = approvedReviews(productId);
  const avg = list.length ? list.reduce((sum, x) => sum + x.rating, 0) / list.length : 0;

  return (
    <section className="mt-20 border-t border-border pt-10">
      <div className="max-w-3xl">
        <h3 className="font-helvetica text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
          {r.title}
        </h3>

        {list.length > 0 ? (
          <>
            <div className="mt-4 flex items-center gap-3 font-helvetica text-sm">
              <Stars value={Math.round(avg)} />
              <span>
                {avg.toFixed(1)} · {list.length} {list.length === 1 ? r.reviewOne : r.reviewMany}
              </span>
            </div>
            <div className="mt-6 space-y-8">
              {list.map((review, i) => (
                <article key={i}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <Stars value={review.rating} />
                    <span className="font-helvetica text-sm font-medium">{review.author}</span>
                    <span className="font-helvetica text-xs text-muted-foreground">{review.date}</span>
                  </div>
                  <p className="mt-2 font-helvetica text-base leading-relaxed text-muted-foreground">
                    {pickLang(lang, review.textZh, review.textEn)}
                  </p>
                </article>
              ))}
            </div>
          </>
        ) : (
          <p className="mt-4 font-helvetica text-sm text-muted-foreground">{r.emptyNote}</p>
        )}
      </div>
    </section>
  );
};

export default ProductReviews;
