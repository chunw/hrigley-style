/**
 * Approved product reviews, stored as data in the repo.
 *
 * How a review gets here (her call, 2026-12-09): there is no form
 * on this site. The follow-up email links to a Google Form (star
 * links pre-fill the rating); submissions land with the artist, who
 * approves or declines. Approved reviews are added to this file
 * through a PR, and only then render on the page and in the
 * product's JSON-LD.
 *
 * The two tote entries below are layout samples for her approval of
 * the design (2026-12-09). Replace them with real approved reviews
 * before this ships beyond the sample page.
 */
export interface ProductReview {
  author: string;
  rating: number; // 1-5
  date: string; // YYYY-MM-DD
  textEn: string;
  textZh?: string;
}

export const productReviews: Record<string, ProductReview[]> = {
  tote: [
    {
      author: "Maya R.",
      rating: 5,
      date: "2026-11-30",
      textEn:
        "Carries my sketchbook, laptop and a farmers market haul without complaining. The print still makes strangers stop me to ask about it.",
      textZh: "能装下我的速写本、电脑和一兜子菜市场采购，还毫无怨言。上面的画还是会让陌生人拦住我问。",
    },
    {
      author: "Daniel K.",
      rating: 4,
      date: "2026-12-02",
      textEn:
        "Bought it for my partner, ended up borrowing it most days. Sturdy stitching, and the image is even better in person.",
      textZh: "本来是买给伴侣的，结果大部分日子都是我在借用。缝线结实，实物比图片还好看。",
    },
  ],
};

export function approvedReviews(productId: string): ProductReview[] {
  return productReviews[productId] ?? [];
}

export function aggregateRating(productId: string) {
  const list = approvedReviews(productId);
  if (list.length === 0) return undefined;
  const avg = list.reduce((sum, r) => sum + r.rating, 0) / list.length;
  return {
    "@type": "AggregateRating" as const,
    ratingValue: Math.round(avg * 10) / 10,
    reviewCount: list.length,
  };
}
