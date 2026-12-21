import { pickLang } from "@/lib/bilingual";
import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  watercolors,
  seriesList as watercolorSeries,
  watercolorMainImage,
} from "@/lib/watercolors";
import {
  photographyWorks,
  catalogMeta as photographyMeta,
} from "@/lib/photography";
import { remainsWorks, catalogMeta as remainsMeta } from "@/lib/remains";
import { products, getProductCollections } from "@/lib/products";
import {
  spiritWorks,
  catalogMeta as spiritMeta,
  spiritMainImage,
} from "@/lib/21spirit";

// The stream view of /index (ported from the approved streamgraph
// sample, her go-ahead 2026-12-08): a UNHCR-streamgraph-style view of
// the shop. One stream per series, thickness = cumulative number of
// works in that series up to each year. Everything (titles, prices,
// images, years) is read from the existing data files at render time.
// Works the shop itself hides (hidden works, the hidden Studio Cards
// series) and works with no recorded year are not in the river;
// products.ts carries no year field, so the Slightly Useful Objects
// flow at 2026 by her call (2026-12-09). A work with no catalog series can
// still flow in one named stream through its streamSeries field
// (Pre-iPhone Era in the 21st Century Spirit stream, 2026-12-09).

type MediumGroup = "watercolor" | "photography" | "mixed" | "objects";
type Filter = "all" | MediumGroup;

interface StreamWork {
  key: string;
  title: string;
  titleZh: string;
  year: number;
  price?: number;
  priceLabel?: string;
  image: string;
  path: string;
  seriesKey: string;
}

interface StreamSeries {
  key: string;
  nameEn: string;
  nameZh: string;
  group: MediumGroup;
  color: string;
  works: StreamWork[];
}

const yearOf = (w: { year?: string }) => {
  const y = parseInt((w.year ?? "").trim(), 10);
  return Number.isFinite(y) ? y : null;
};

const priceText = (w: StreamWork) => {
  if (w.priceLabel) return w.priceLabel;
  if (w.price === undefined) return "";
  return Number.isInteger(w.price) ? `$${w.price}` : `$${w.price.toFixed(2)}`;
};

function buildSeries(): StreamSeries[] {
  const out: StreamSeries[] = [];

  const wcColors: Record<string, string> = {
    IV: "#6baed6",
    I: "#e07a5f",
    II: "#81b29a",
  };
  for (const s of watercolorSeries) {
    if (s.hidden) continue;
    const works: StreamWork[] = watercolors
      .filter((w) => w.series === s.id && !w.hidden && yearOf(w) !== null)
      .map((w) => ({
        key: `wc-${w.id}`,
        title: w.title,
        titleZh: w.titleZh ?? "",
        year: yearOf(w)!,
        price: w.price ?? w.printPrice,
        priceLabel: w.priceLabel,
        image: watercolorMainImage(w),
        path: `/watercolors/${w.id}`,
        seriesKey: `wc-${s.id}`,
      }));
    if (works.length)
      out.push({
        key: `wc-${s.id}`,
        nameEn: s.englishName,
        nameZh: s.chineseName,
        group: "watercolor",
        color: wcColors[s.id] ?? "#999999",
        works,
      });
  }

  // Photography flows as one stream under the catalog name Inner
  // Wilderness (her call 2026-12-20); the three subseries stay as
  // catalog groupings on the photography catalog and detail pages.
  // Works assigned to another stream through streamSeries (Pre-iPhone
  // Era in the 21st Century Spirit stream) flow only there, so no
  // work is counted twice in the river.
  const phWorks: StreamWork[] = photographyWorks
    .filter((w) => !w.hidden && yearOf(w) !== null && !w.streamSeries)
    .map((w) => ({
      key: `ph-${w.id}`,
      title: w.title,
      titleZh: w.titleZh ?? "",
      year: yearOf(w)!,
      price: w.printPrice,
      image: w.coverImage ?? `/photography/${w.id.padStart(2, "0")}/main-wm-20261219.jpg`,
      path: `/photography/${w.id}`,
      seriesKey: "ph",
    }));
  if (phWorks.length)
    out.push({
      key: "ph",
      nameEn: photographyMeta.en,
      nameZh: photographyMeta.zh,
      group: "photography",
      color: "#9b7ec8",
      works: phWorks,
    });

  const remWorks: StreamWork[] = remainsWorks
    .filter((w) => yearOf(w) !== null)
    .map((w) => ({
      key: `rem-${w.id}`,
      title: w.title,
      titleZh: w.titleZh ?? "",
      year: yearOf(w)!,
      image: `/remains/${w.id.padStart(2, "0")}/main-wm-20261219.jpg`,
      path: `/remains/${w.id}`,
      seriesKey: "rem",
    }));
  if (remWorks.length)
    out.push({
      key: "rem",
      nameEn: remainsMeta.en,
      nameZh: remainsMeta.zh,
      group: "mixed",
      color: "#bc6c25",
      works: remWorks,
    });

  const spWorks: StreamWork[] = spiritWorks
    .filter((w) => !w.hidden && yearOf(w) !== null)
    .map((w) => ({
      key: `sp-${w.id}`,
      title: w.title,
      titleZh: w.titleZh ?? "",
      year: yearOf(w)!,
      price: w.price,
      image: spiritMainImage(w),
      path: `/21spirit/${w.id}`,
      seriesKey: "sp",
    }));
  // Works from other collections assigned to this stream for the river
  // only (Pre-iPhone Era, her call 2026-12-09): the photograph flows
  // with the 21st Century Spirit stream at its own year, while its
  // listing, catalog places and detail page stay photography.
  spWorks.push(
    ...photographyWorks
      .filter((w) => w.streamSeries === "spirit" && !w.hidden && yearOf(w) !== null)
      .map((w) => ({
        key: `ph-${w.id}`,
        title: w.title,
        titleZh: w.titleZh ?? "",
        year: yearOf(w)!,
        price: w.packetPrice ?? w.printPrice ?? w.price,
        image: w.coverImage ?? `/photography/${w.id.padStart(2, "0")}/main-wm-20261219.jpg`,
        path: `/photography/${w.id}`,
        seriesKey: "sp",
      })),
  );
  if (spWorks.length)
    out.push({
      key: "sp",
      nameEn: spiritMeta.en,
      nameZh: spiritMeta.zh,
      group: "mixed",
      color: "#e9c46a",
      works: spWorks,
    });

  // Slightly Useful Objects carry no year in products.ts; at her word
  // (2026-12-09) the whole collection flows at 2026, the year of the
  // series. Visibility matches the shop grid: active, not hidden, and
  // shown in the storefront.
  interface ProductLike {
    id: string;
    title: string;
    title_zh?: string | null;
    price?: number;
    image_url: string;
    is_active?: boolean;
    showInStorefront?: boolean;
    hidden?: boolean;
    collections?: string[];
  }
  const objWorks: StreamWork[] = (products as unknown as ProductLike[])
    .filter(
      (p) =>
        getProductCollections(p).includes("Slightly Useful Object") &&
        p.is_active &&
        !p.hidden &&
        p.showInStorefront !== false,
    )
    .map((p) => ({
      key: `obj-${p.id}`,
      title: p.title,
      titleZh: p.title_zh ?? "",
      year: 2026,
      price: p.price,
      image: p.image_url,
      path: `/product/${p.id}`,
      seriesKey: "suo",
    }));
  if (objWorks.length)
    out.push({
      key: "suo",
      nameEn: "Slightly Useful Objects",
      nameZh: "微用之物",
      group: "objects",
      color: "#ef8354",
      works: objWorks,
    });

  return out;
}

// Monotone cubic interpolation (Fritsch-Carlson), so cumulative curves
// stay smooth without dipping below zero or overshooting.
function monotoneInterpolator(xs: number[], ys: number[]) {
  const n = xs.length;
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const s = a * a + b * b;
      if (s > 9) {
        const tau = 3 / Math.sqrt(s);
        m[i] = tau * a * d[i];
        m[i + 1] = tau * b * d[i];
      }
    }
  }
  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

// Series labels use the site's plain body stack (Aileron, falling
// through to Zhuque Fangsong for Chinese), one small uniform size,
// in a neutral grey. No display font, no halo, no decoration.
const BODY_FONT =
  "'Aileron','Zhuque Fangsong (technical preview)','Helvetica','Arial',sans-serif";
const LABEL_FS = 14; // viewBox units, ~11-12px at desktop render scale
const LABEL_GREY = "#6b6b6b";
// Series labels on the graph read white (her call, 2026-12-08); the
// grey stays for the hover card and the outside labels' leader lines.
const LABEL_WHITE = "#ffffff";

interface PlacedLabel {
  kind: "in" | "out";
  text: string;
  lines: string[];
  x: number;
  y: number;
  w?: number;
  leaderFrom?: { x: number; y: number };
}

// Estimated rendered width of a label at a given font size, from
// per-character advance widths for the Aileron/Helvetica body stack
// (CJK glyphs in Fangsong are full width). No letter spacing.
function textWidth(text: string, fs: number) {
  let em = 0;
  for (const ch of text) {
    if (/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch)) em += 1.0;
    else if (ch === " ") em += 0.28;
    else if (/[A-Z]/.test(ch)) em += 0.62;
    else if (/[0-9]/.test(ch)) em += 0.56;
    else if (":,.".includes(ch)) em += 0.3;
    else em += 0.5;
  }
  return em * fs;
}

// Outside (leader-line) labels wrap to two lines past a comfortable
// width, breaking after a colon or at the space nearest the middle.
function wrapLabel(text: string, fs: number, zh: boolean): string[] {
  if (zh || textWidth(text, fs) <= 200) return [text];
  const colon = text.indexOf(": ");
  if (colon > 0) return [text.slice(0, colon + 1), text.slice(colon + 2)];
  let best = -1;
  for (let i = 0; i < text.length; i++)
    if (text[i] === " " && (best < 0 || Math.abs(i - text.length / 2) < Math.abs(best - text.length / 2)))
      best = i;
  if (best > 0) return [text.slice(0, best), text.slice(best + 1)];
  return [text];
}

const W = 1000;
const H = 470;
const PAD_X = 14;
const TOP = 26;
const BOTTOM = 40;

const STR = {
  medium: { en: "Filter by medium", zh: "按媒介筛选" },
  all: { en: "All", zh: "全部" },
  watercolor: { en: "Watercolor", zh: "水彩" },
  photography: { en: "Photography", zh: "摄影" },
  mixed: { en: "Mixed media", zh: "综合媒材" },
  objects: { en: "Objects", zh: "物件" },
  selectedYear: { en: "Selected year", zh: "选中的年份" },
  newInYear: { en: "new works", zh: "件新作" },
  accumulated: {
    en: (n: number) => `${n} works in the river by this year`,
    zh: (n: number) => `到这一年，河里共有 ${n} 件作品`,
  },
  worksUnit: { en: "works", zh: "件" },
  empty: { en: "No new works this year.", zh: "这一年没有新作。" },
};

// The Timeline view layout (her call, 2026-12-21): the left column
// carries the river graph with the works timeline below it, passed in
// as `belowGraph`; the right column shows the river's details, the
// selected year's products.
const StreamView = ({ belowGraph }: { belowGraph?: ReactNode }) => {
  const { lang } = useLanguage();
  const zh = lang === "zh";
  const L = (s: { en: string; zh: string }) => (pickLang(lang, s.zh, s.en));

  const allSeries = useMemo(buildSeries, []);
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedYear, setSelectedYear] = useState(2026);
  const [hover, setHover] = useState<{
    si: number;
    year: number;
    x: number;
    y: number;
  } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const dragging = useRef(false);

  const series = useMemo(
    () => (filter === "all" ? allSeries : allSeries.filter((s) => s.group === filter)),
    [allSeries, filter]
  );

  const years = useMemo(() => {
    const ys = series.flatMap((s) => s.works.map((w) => w.year));
    const min = Math.min(...ys);
    const max = Math.max(...ys);
    return Array.from({ length: max - min + 1 }, (_, i) => min + i);
  }, [series]);

  const { paths, labels, vbExtra, geom, samples } = useMemo(() => {
    const cum = series.map((s) => {
      let run = 0;
      return years.map((y) => {
        run += s.works.filter((w) => w.year === y).length;
        return run;
      });
    });
    const totals = years.map((_, i) => cum.reduce((a, c) => a + c[i], 0));
    const maxT = Math.max(...totals, 1);
    const scale = (H - TOP - BOTTOM) / maxT;
    const x = (yr: number) =>
      PAD_X + ((yr - years[0]) / (years[years.length - 1] - years[0])) * (W - 2 * PAD_X);
    const interps = cum.map((c) => monotoneInterpolator(years, c));
    const totalInterp = monotoneInterpolator(
      years,
      totals
    );
    const samples: number[] = [];
    for (let t = years[0]; t <= years[years.length - 1]; t += 0.05) samples.push(t);
    samples.push(years[years.length - 1]);

    const bandPaths: string[] = [];
    series.forEach((s, si) => {
      const topPts: string[] = [];
      const botPts: string[] = [];
      for (const t of samples) {
        let below = 0;
        for (let j = 0; j < si; j++) below += Math.max(0, interps[j](t));
        const v = Math.max(0, interps[si](t));
        const total = Math.max(0, totalInterp(t));
        const yTop = H / 2 - (total / 2) * scale + below * scale;
        const yBot = yTop + v * scale;
        topPts.push(`${x(t).toFixed(1)},${yTop.toFixed(1)}`);
        botPts.push(`${x(t).toFixed(1)},${yBot.toFixed(1)}`);
      }
      bandPaths.push(`M${topPts.join(" L")} L${botPts.reverse().join(" L")} Z`);
    });
    void maxT;

    // --- Series labels ------------------------------------------------
    // Plain body font, one small uniform size, grey. For each band,
    // the label goes at the roomiest stretch: a center sample fits
    // when the band leaves a horizontal corridor at least the text
    // height plus padding across the label's whole span (the lowest
    // bottom edge minus the highest top edge over the span), and the
    // label is centered in that corridor. Among fitting centers,
    // prefer the roomiest corridor, near the peak. A band that fits
    // nowhere gets its label outside the right edge, tied to the
    // band's end with a thin grey leader line.
    const pxPerYear =
      (W - 2 * PAD_X) / (years[years.length - 1] - years[0]);
    const geom = series.map((_, si) =>
      samples.map((t) => {
        let below = 0;
        for (let j = 0; j < si; j++) below += Math.max(0, interps[j](t));
        const total = Math.max(0, totalInterp(t));
        const v = Math.max(0, interps[si](t));
        const top = H / 2 - (total / 2) * scale + below * scale;
        return { thick: v * scale, mid: top + (v * scale) / 2, top };
      })
    );

    const inLabels: PlacedLabel[] = [];
    const outLabels: PlacedLabel[] = [];
    series.forEach((s, si) => {
      const text = pickLang(lang, s.nameZh, s.nameEn);
      const g = geom[si];
      const peak = Math.max(...g.map((p) => p.thick));
      const peakIdx = g.findIndex((p) => p.thick >= peak - 1e-9);
      const fs = LABEL_FS;
      const w = textWidth(text, fs);
      const k2 = Math.max(1, Math.round(w / 2 / pxPerYear / 0.05));
      let best: { score: number; ci: number; y: number } | null = null;
      for (let ci = k2; ci + k2 < g.length; ci++) {
        let maxTop = -Infinity;
        let minBot = Infinity;
        for (let j = ci - k2; j <= ci + k2; j++) {
          if (g[j].top > maxTop) maxTop = g[j].top;
          if (g[j].top + g[j].thick < minBot) minBot = g[j].top + g[j].thick;
        }
        const room = minBot - maxTop;
        if (room < fs * 1.2 + 5) continue;
        const score = room - Math.abs(ci - peakIdx) * 0.01;
        if (!best || score > best.score)
          best = { score, ci, y: (maxTop + minBot) / 2 };
      }
      if (best) {
        // Keep the label clear of the plot's left and right edges
        // (her call, 2026-12-09: the Notes from the Road and
        // Residuals labels ran into the right edge and were cut).
        // The corridor search above picks the roomiest stretch; the
        // chosen center is then clamped so the whole label sits at
        // least 16 units inside the plot on both sides.
        const cx = Math.min(
          Math.max(x(samples[best.ci]), PAD_X + 16 + w / 2),
          W - PAD_X - 16 - w / 2
        );
        inLabels.push({
          kind: "in",
          text,
          lines: [text],
          x: cx,
          y: best.y,
        });
      } else {
        const end = g[g.length - 1];
        const lines = wrapLabel(text, fs, zh);
        const lw = Math.max(...lines.map((ln) => textWidth(ln, fs)));
        outLabels.push({
          kind: "out",
          text,
          lines,
          x: W + 14,
          y: end.mid,
          w: lw,
          leaderFrom: { x: W - PAD_X + 2, y: end.mid },
        });
      }
    });

    // Outside labels: keep them clear of each other and on canvas.
    const blockHalf = (l: PlacedLabel) =>
      (l.lines.length * LABEL_FS * 1.18) / 2;
    outLabels.sort((a, b) => a.y - b.y);
    for (let i = 1; i < outLabels.length; i++) {
      const minY =
        outLabels[i - 1].y + blockHalf(outLabels[i - 1]) + blockHalf(outLabels[i]) + 8;
      if (outLabels[i].y < minY) outLabels[i].y = minY;
    }
    if (outLabels.length) {
      const lastL = outLabels[outLabels.length - 1];
      const overflow = lastL.y + blockHalf(lastL) - (H - BOTTOM);
      if (overflow > 0) outLabels.forEach((l) => (l.y -= overflow));
      const firstL = outLabels[0];
      const underflow = TOP - (firstL.y - blockHalf(firstL));
      if (underflow > 0) outLabels.forEach((l) => (l.y += underflow));
    }

    const allLabels = [...inLabels, ...outLabels];
    const vbExtra = outLabels.length
      ? Math.max(...outLabels.map((l) => l.x + (l.w ?? 0))) - W + 10
      : 0;
    return { paths: bandPaths, labels: allLabels, vbExtra, geom, samples };
  }, [series, years, zh]);

  const xForYear = (yr: number) =>
    PAD_X +
    ((yr - years[0]) / (years[years.length - 1] - years[0])) * (W - 2 * PAD_X);

  const yearFromEvent = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return selectedYear;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * (W + vbExtra);
    const ratio = (px - PAD_X) / (W - 2 * PAD_X);
    const yr = years[0] + ratio * (years[years.length - 1] - years[0]);
    return Math.min(years[years.length - 1], Math.max(years[0], Math.round(yr)));
  };

  // Hover tip: find which band is under the cursor (using the same
  // sampled geometry the bands are drawn from) and where, in wrapper
  // pixels, the tip should sit.
  const hoverFromEvent = (e: ReactPointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    const wrap = wrapRef.current;
    if (!svg || !wrap) return;
    const rect = svg.getBoundingClientRect();
    const vx = ((e.clientX - rect.left) / rect.width) * (W + vbExtra);
    const vy = ((e.clientY - rect.top) / rect.height) * H;
    const span = years[years.length - 1] - years[0];
    const t = years[0] + ((vx - PAD_X) / (W - 2 * PAD_X)) * span;
    const idx = Math.max(
      0,
      Math.min(samples.length - 1, Math.round((t - years[0]) / 0.05))
    );
    let si = -1;
    for (let i = 0; i < series.length; i++) {
      const g = geom[i]?.[idx];
      if (g && g.thick > 0.6 && vy >= g.top - 1 && vy <= g.top + g.thick + 1) {
        si = i;
        break;
      }
    }
    if (si < 0) {
      setHover(null);
      return;
    }
    const wrect = wrap.getBoundingClientRect();
    setHover({
      si,
      year: Math.min(years[years.length - 1], Math.max(years[0], Math.round(t))),
      x: e.clientX - wrect.left,
      y: e.clientY - wrect.top,
    });
  };

  const hoverSeries = hover ? series[hover.si] : null;
  const hoverNew = hoverSeries
    ? hoverSeries.works.filter((w) => w.year === hover!.year).length
    : 0;
  const hoverCum = hoverSeries
    ? hoverSeries.works.filter((w) => w.year <= hover!.year).length
    : 0;
  // Keep the tip on the graph: flip it to the other side of the
  // cursor near the right and bottom edges.
  const tipPos = (() => {
    if (!hover) return { left: 0, top: 0 };
    const wrap = wrapRef.current;
    const cw = wrap?.clientWidth ?? 0;
    const ch = wrap?.clientHeight ?? 0;
    const TW = 210;
    const TH = 58;
    let left = hover.x + 14;
    if (left + TW > cw) left = hover.x - TW - 10;
    let top = hover.y + 14;
    if (top + TH > ch) top = hover.y - TH - 10;
    return { left: Math.max(2, left), top: Math.max(2, top) };
  })();

  const newWorks = useMemo(
    () =>
      series
        .flatMap((s) => s.works)
        .filter((w) => w.year === selectedYear)
        .sort((a, b) => a.key.localeCompare(b.key)),
    [series, selectedYear]
  );
  const cumTotal = useMemo(
    () => series.flatMap((s) => s.works).filter((w) => w.year <= selectedYear).length,
    [series, selectedYear]
  );
  const seriesName = (key: string) => {
    const s = allSeries.find((x) => x.key === key);
    return s ? (pickLang(lang, s.nameZh, s.nameEn)) : "";
  };

  const filters: { id: Filter; label: { en: string; zh: string } }[] = [
    { id: "all", label: STR.all },
    { id: "watercolor", label: STR.watercolor },
    { id: "photography", label: STR.photography },
    { id: "mixed", label: STR.mixed },
    { id: "objects", label: STR.objects },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-10">
          <div className="flex-1 min-w-0">
            <div
              className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4"
              role="radiogroup"
              aria-label={L(STR.medium)}
            >
              <span className="font-helvetica text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
                {L(STR.medium)}
              </span>
              {filters.map((f) => (
                <label
                  key={f.id}
                  className="flex items-center gap-2 font-helvetica text-sm cursor-pointer"
                >
                  <input
                    type="radio"
                    name="stream-medium"
                    checked={filter === f.id}
                    onChange={() => setFilter(f.id)}
                    className="accent-foreground"
                  />
                  {L(f.label)}
                </label>
              ))}
            </div>

            <div ref={wrapRef} className="relative">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W + vbExtra} ${H}`}
              className="w-full h-auto block select-none touch-none cursor-crosshair"
              onPointerDown={(e) => {
                dragging.current = true;
                (e.target as Element).setPointerCapture?.(e.pointerId);
                setSelectedYear(yearFromEvent(e));
                hoverFromEvent(e);
              }}
              onPointerMove={(e) => {
                if (dragging.current) setSelectedYear(yearFromEvent(e));
                hoverFromEvent(e);
              }}
              onPointerUp={() => (dragging.current = false)}
              onPointerLeave={() => {
                dragging.current = false;
                setHover(null);
              }}
            >
              {paths.map((d, i) => (
                <path key={series[i].key} d={d} fill={series[i].color} opacity={0.88} />
              ))}
              {labels.map((lb) =>
                lb.kind === "in" ? (
                  <text
                    key={lb.text}
                    x={lb.x}
                    y={lb.y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="pointer-events-none"
                    style={{
                      fontSize: LABEL_FS,
                      fontFamily: BODY_FONT,
                      fill: LABEL_WHITE,
                    }}
                  >
                    {lb.text}
                  </text>
                ) : (
                  <g key={lb.text} className="pointer-events-none">
                    <line
                      x1={lb.leaderFrom!.x}
                      y1={lb.leaderFrom!.y}
                      x2={lb.x - 7}
                      y2={lb.y}
                      stroke={LABEL_GREY}
                      strokeWidth={1}
                      opacity={0.7}
                    />
                    <text
                      x={lb.x}
                      y={lb.y - ((lb.lines.length - 1) * LABEL_FS * 1.18) / 2}
                      textAnchor="start"
                      dominantBaseline="middle"
                      style={{
                        fontSize: LABEL_FS,
                        fontFamily: BODY_FONT,
                        fill: LABEL_WHITE,
                      }}
                    >
                      {lb.lines.map((ln, i) => (
                        <tspan
                          key={i}
                          x={lb.x}
                          dy={i === 0 ? 0 : LABEL_FS * 1.18}
                        >
                          {ln}
                        </tspan>
                      ))}
                    </text>
                  </g>
                )
              )}
              <line
                x1={xForYear(selectedYear)}
                x2={xForYear(selectedYear)}
                y1={8}
                y2={H - BOTTOM + 12}
                stroke="currentColor"
                strokeWidth={1.6}
              />
              {years.map((y) => (
                <text
                  key={y}
                  x={xForYear(y)}
                  y={H - 12}
                  textAnchor="middle"
                  style={{ fontSize: 13 }}
                  className={`pointer-events-none ${y === selectedYear ? "fill-foreground font-bold" : "fill-muted-foreground"}`}
                >
                  {y}
                </text>
              ))}
            </svg>
            {hover && hoverSeries && (
              <div
                className="pointer-events-none absolute z-10 border border-neutral-300 bg-white px-2.5 py-1.5"
                style={{ left: tipPos.left, top: tipPos.top }}
              >
                <p className="font-helvetica text-xs font-semibold text-neutral-900 whitespace-nowrap">
                  {pickLang(lang, hoverSeries.nameZh, hoverSeries.nameEn)}
                </p>
                <p className="font-helvetica text-xs whitespace-nowrap" style={{ color: LABEL_GREY }}>
                  {zh
                    ? `${hover.year} 年 · 新增 ${hoverNew} 件 · 累计 ${hoverCum} 件`
                    : `${hover.year} · ${hoverNew} new · ${hoverCum} cumulative`}
                </p>
              </div>
            )}
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
              {series.map((s) => (
                <span key={s.key} className="flex items-center gap-1.5 font-helvetica text-xs text-muted-foreground">
                  <span
                    className="inline-block w-3 h-3 rounded-sm"
                    style={{ background: s.color }}
                  />
                  {pickLang(lang, `${s.nameZh}（${s.works.length} 件）`, `${s.nameEn} (${s.works.length} works)`)}
                </span>
              ))}
            </div>

            {belowGraph}
          </div>

          <aside className="w-full lg:w-80 shrink-0">
            <p className="font-helvetica text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
              {L(STR.selectedYear)}
            </p>
            <p className="small-title text-6xl mt-1">{selectedYear}</p>
            <p className="font-helvetica text-sm mt-3">
              <span className="text-2xl font-bold">{newWorks.length}</span>{" "}
              {L(STR.newInYear)}
            </p>
            <p className="font-helvetica text-xs text-muted-foreground mt-1">
              {pickLang(
                lang,
                STR.accumulated.zh(cumTotal),
                STR.accumulated.en(cumTotal)
              )}
            </p>

            <div className="mt-6 space-y-4">
              {newWorks.length === 0 && (
                <p className="font-helvetica text-sm text-muted-foreground">{L(STR.empty)}</p>
              )}
              {newWorks.map((w) => (
                <Link key={w.key} to={w.path} className="flex gap-3 group">
                  <span className="block w-14 h-14 shrink-0 overflow-hidden border border-border bg-muted">
                    <img
                      src={w.image}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="product-title block text-sm leading-snug group-hover:underline">
                      {pickLang(lang, w.titleZh, w.title)}
                    </span>
                    <span className="block font-helvetica text-xs text-muted-foreground mt-0.5">
                      {seriesName(w.seriesKey)}
                      {priceText(w) ? ` · ${priceText(w)}` : ""}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </aside>
    </div>
  );
};

export default StreamView;
