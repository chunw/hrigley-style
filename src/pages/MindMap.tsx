import { pickLang, mergeBilingual, type Lang } from "@/lib/bilingual";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductGrid from "@/components/ProductGrid";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useProducts } from "@/hooks/useProducts";
import { featuredBySfmomaItems } from "@/lib/motifIndex";
import { watercolors, seriesList as watercolorSeriesList } from "@/lib/watercolors";
import { catalogMeta as photographyMeta } from "@/lib/photography";
import { catalogMeta as remainsMeta } from "@/lib/remains";
import { catalogMeta as spiritMeta } from "@/lib/21spirit";
import {
  getProductCategories,
  getProductCategoriesZh,
  getProductCollections,
  getProductCollectionsZh,
} from "@/lib/products";

// The whole shop as one explorable mind map. Every card, label and price
// below is read at render time from the same data layer the product grid
// uses (useProducts); nothing about a work is copied into this file.

type ShopItem = {
  id: string;
  name?: string | null;
  title?: string | null;
  title_zh?: string | null;
  description?: string | null;
  price?: number;
  priceLabel?: string;
  currency?: string;
  image_url?: string | null;
  detailPath?: string;
  category?: string | null;
  category_zh?: string | null;
  categories?: string[];
  categories_zh?: string[];
  collections?: string[];
  collections_zh?: string[];
  soldOut?: boolean;
  notForSale?: boolean;
  showInStorefront?: boolean;
};

const STRINGS = {
  en: {
    pageTitle: "Mind map",
    pageIntro:
      "The whole shop as one map — the artist at the centre, each series a branch, every work on its own branch. Click a series to focus it, a card to open the work.",
    works: "works",
    branchWord: "branches",
    viewMap: "Map",
    viewGrid: "Grid",
    fit: "Fit whole map",
    actual: "Actual size",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    showWholeMap: "Show the whole map",
    loading: "LOADING REALLY GOOD STUFF...",
    resetLayout: "Reset layout",
    hideDetails: "Hide details",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen",
    centreLabel: "Centre, Chun Wang. Drag to move.",
  },
  zh: {
    pageTitle: "思维导图",
    pageIntro:
      "全店作品在一张导图上：艺术家在中心，每个系列是分支，每件作品挂在自己的分支。点系列名聚焦，点卡片进入作品页。",
    works: "件作品",
    branchWord: "个分支",
    viewMap: "导图",
    viewGrid: "网格",
    fit: "全图",
    actual: "原尺寸",
    zoomIn: "放大",
    zoomOut: "缩小",
    showWholeMap: "回到整图",
    loading: "好东西加载中……",
    resetLayout: "重置布局",
    hideDetails: "隐藏细节",
    fullscreen: "全屏",
    exitFullscreen: "退出全屏",
    centreLabel: "中心：王淳。拖动可移动。",
  },
} as const;

type Lang = "en" | "zh";

// Shop listings that belong to a series, in the shop's own records, but
// carry no `collections` entry of their own. SOURCE: the product records
// themselves (WatercolorSeriesCatalog's series products for the Residuals
// and Notes packet; the Spirit packet's series images in
// PRINT_PACKET_SERIES_IMAGES in lib/products; the mini box's title and
// description name Notes from the Road as the whole-series box).
const SHOP_PRODUCT_SERIES: Record<string, string> = {
  "notes-from-the-road-postcard-packet": "watercolor-IV",
  "notes-from-the-road-mini-artbox": "watercolor-IV",
  "spirit-21-fine-art-print-packet": "spirit",
  "residuals-25-original": "watercolor-I",
  "breakfast-residuals-no-1-print": "watercolor-I",
  // The Hand-Painted Watercolor Bookmark Set belongs to no
  // collection (her call, 2026-12-20), so it gets no entry here and
  // no branch in this view. The Meaningless Work postcard joined
  // Still Things the same day by collection, so it needs no entry
  // here either.
};

// Product collections that are the same series as a catalog branch, by the
// names the site's own records use for them.
function collectionBranchKey(collection: string): string {
  const match: Record<string, string> = {
    Remains: "remains",
    "Still Things": "watercolor-II",
    Residuals: "watercolor-I",
    "Notes from the Road": "watercolor-IV",
    "Inner Wilderness": "inner-wilderness",
    "In the Spirit of the 21st Century": "spirit",
    "21 Spirit": "spirit",
  };
  return match[collection] ?? `collection-${collection}`;
}

// The branch order follows the grid filter order: Remains, Notes from the
// Road, Residuals, Still Things, In the Spirit of the 21st Century, Inner
// Wilderness, Slightly Useful Object, Featured by SFMOMA, then any
// category branches. No Stationery branch (her call, 2026-12-20).
function branchRank(key: string): number {
  const order: Record<string, number> = {
    remains: 0,
    "watercolor-IV": 1,
    "watercolor-I": 2,
    "watercolor-II": 3,
    spirit: 4,
    "inner-wilderness": 5,
    "collection-Slightly Useful Object": 6,
    "featured-by-sfmoma": 7,
  };
  if (key.startsWith("category-")) return 8;
  return order[key] ?? 99;
}

type BranchDef = { key: string; labelEn: string; labelZh: string };

function canonicalBranchDefs(): BranchDef[] {
  const defs: BranchDef[] = [
    { key: "remains", labelEn: remainsMeta.en, labelZh: remainsMeta.zh },
    { key: "spirit", labelEn: spiritMeta.en, labelZh: spiritMeta.zh },
    { key: "inner-wilderness", labelEn: photographyMeta.en, labelZh: photographyMeta.zh },
    // Label as she named it, 2026-12-20; Chinese follows the shop
    // sidebar wording without the parenthetical abbreviation.
    { key: "featured-by-sfmoma", labelEn: "Featured by SFMOMA", labelZh: "旧金山现代艺术博物馆精选" },
  ];
  for (const series of watercolorSeriesList) {
    defs.push({
      key: `watercolor-${series.id}`,
      labelEn: series.englishName,
      labelZh: series.chineseName,
    });
  }
  return defs;
}

function branchKeyForItem(item: ShopItem): string | null {
  // The Featured by SFMOMA set (read from lib/motifIndex, the same set
  // the homepage filter holds) belongs to its own branch here, ahead
  // of the series branches (her call, 2026-12-20).
  if (featuredBySfmomaItems.has(item.id)) return "featured-by-sfmoma";
  if (item.id.startsWith("photography-")) return "inner-wilderness";
  if (item.id.startsWith("spirit-")) return "spirit";
  if (item.id.startsWith("remains-")) return "remains";
  if (item.id.startsWith("watercolor-")) {
    const rawId = item.id.slice("watercolor-".length);
    const work = watercolors.find((w) => w.id === rawId);
    return work ? `watercolor-${work.series}` : null;
  }
  const collections = getProductCollections(item);
  if (collections.length > 0) return collectionBranchKey(collections[0]);
  const shopSeries = SHOP_PRODUCT_SERIES[item.id];
  if (shopSeries) return shopSeries;
  const categories = getProductCategories(item).filter((c) => c !== "Stationery");
  if (categories.length > 0) return `category-${categories[0]}`;
  return null;
}

// The same set the default shop grid shows, plus not-for-sale Slightly
// Useful Objects: the SUO page keeps those works in the series, last and
// badged NOT FOR SALE, and the map follows it (her call, 2026-12-20).
// Other not-for-sale works stay out, as in the default grid. Order follows
// the grid, so branches never reorder a work relative to it.
function visibleGridItems(data: ShopItem[] | undefined): ShopItem[] {
  const byId = new Map<string, ShopItem>();
  for (const item of data ?? []) {
    const suoNotForSale =
      item.notForSale === true &&
      getProductCollections(item).includes("Slightly Useful Object");
    if (item.showInStorefront !== false && (item.notForSale !== true || suoNotForSale)) {
      byId.set(item.id, item);
    }
  }
  return [...byId.values()];
}

type Branch = BranchDef & { items: ShopItem[] };

function buildBranches(data: ShopItem[] | undefined): Branch[] {
  const items = visibleGridItems(data);
  const defs = new Map<string, BranchDef>(canonicalBranchDefs().map((d) => [d.key, d]));
  const byKey = new Map<string, ShopItem[]>();
  for (const item of items) {
    const key = branchKeyForItem(item);
    if (!key) continue;
    if (!defs.has(key)) {
      const collections = getProductCollections(item);
      const collectionsZh = getProductCollectionsZh(item);
      const categories = getProductCategories(item);
      const categoriesZh = getProductCategoriesZh(item);
      if (collections.length > 0) {
        defs.set(key, {
          key,
          labelEn: collections[0],
          labelZh: collectionsZh[0] ?? collections[0],
        });
      } else if (categories.length > 0) {
        defs.set(key, {
          key,
          labelEn: categories[0],
          labelZh: categoriesZh[0] ?? categories[0],
        });
      }
    }
    const list = byKey.get(key) ?? [];
    list.push(item);
    byKey.set(key, list);
  }
  return [...byKey.entries()]
    .sort((a, b) => branchRank(a[0]) - branchRank(b[0]))
    .map(([key, branchItems]) => ({
      ...(defs.get(key) as BranchDef),
      // Not-for-sale works sit last in their branch, as on the SUO page.
      items: [...branchItems].sort(
        (a, b) => Number(a.notForSale === true) - Number(b.notForSale === true),
      ),
    }));
}

// Price text, exactly as the grid card shows it: a work's own price label
// for multi-price works, otherwise the currency symbol and its price.
function priceText(item: ShopItem): string {
  if (item.priceLabel) return item.priceLabel;
  const symbol = item.currency === "gbp" ? "£" : "$";
  return `${symbol}${(item.price ?? 0).toFixed(2)}`;
}

// Grid-card title, with no fallback across languages: in Chinese mode the
// title is the item's own title_zh, and when it is missing the card shows
// no title, just as the grid handles it.
function displayTitle(item: ShopItem, lang: Lang): string {
  return pickLang(lang, (item.title_zh ?? ""), (item.title || item.name || ""));
}

export const MAP_CARD_W = 152;
export const MAP_CARD_H = 192;
export const MAP_CARD_GAP = 11;
export const MAP_NODE_W = 184;
export const MAP_NODE_H = 76;
export const MAP_CENTRE_SIZE = 220;
// Series-node labels wrap by whole words into balanced lines, never
// splitting a word or stranding a letter, and the node box is sized
// from those lines plus fixed padding, so a label of any length
// grows its node instead of touching or crossing the border.
// Chinese labels have no spaces, so they wrap by character count.
const NODE_PAD_X = 18;
const NODE_PAD_Y = 12;
const NODE_LINE_TARGET_W = 150;

function labelCharWidth(ch: string): number {
  if (/[\u3400-\u9fff]/.test(ch)) return 17;
  if (ch === " ") return 6;
  if (/[A-Z0-9]/.test(ch)) return 11;
  if (/[a-z]/.test(ch)) return 9;
  return 7;
}

function labelTextWidth(text: string): number {
  // The label renders uppercase (shop-title), so measure it that way.
  return [...text.toUpperCase()].reduce((sum, ch) => sum + labelCharWidth(ch), 0);
}

export function wrapNodeLabel(label: string): string[] {
  const units = label.includes(" ") ? label.split(/\s+/).filter(Boolean) : [...label];
  if (units.length <= 1) return [label];
  const joiner = label.includes(" ") ? " " : "";
  const total = labelTextWidth(label);
  const lineCount = Math.max(1, Math.ceil(total / NODE_LINE_TARGET_W));
  if (lineCount === 1) return [label];
  // Partition the units into lineCount lines minimising the widest
  // line, so the lines come out balanced rather than greedy.
  let best: string[] | null = null;
  let bestWidest = Infinity;
  const walk = (start: number, linesLeft: number, acc: string[]) => {
    if (linesLeft === 1) {
      const lines = [...acc, units.slice(start).join(joiner)];
      const widths = lines.map(labelTextWidth);
      const widest = Math.max(...widths);
      const mean = widths.reduce((a, b) => a + b, 0) / widths.length;
      const spread = widths.reduce((a, w) => a + (w - mean) ** 2, 0);
      const score = widest * 10000 + spread;
      if (score < bestWidest) {
        bestWidest = score;
        best = lines;
      }
      return;
    }
    for (let end = start + 1; end <= units.length - linesLeft + 1; end += 1) {
      walk(end, linesLeft - 1, [...acc, units.slice(start, end).join(joiner)]);
    }
  };
  walk(0, lineCount, []);
  return best ?? [label];
}

// Node size from both language labels, so switching language never
// shrinks the box under the longer label. Height covers the wrapped
// lines, the works-count line, and padding top and bottom.
export function nodeSizeForBranch(branch: Branch): { w: number; h: number } {
  const lineSets = [wrapNodeLabel(branch.labelEn), wrapNodeLabel(branch.labelZh)];
  const widest = Math.max(...lineSets.flat().map(labelTextWidth));
  const mostLines = Math.max(...lineSets.map((lines) => lines.length));
  return {
    w: Math.max(MAP_NODE_W, Math.ceil(widest) + NODE_PAD_X * 2),
    h: Math.max(MAP_NODE_H, Math.ceil(mostLines * 19.2) + 16 + NODE_PAD_Y * 2),
  };
}


type Rect = { x: number; y: number; w: number; h: number; key: string };

export type MindMapLayout = {
  centre: Rect;
  nodes: Rect[];
  cards: { key: string; branchKey: string; x: number; y: number; w: number; h: number; item: ShopItem }[];
  canvas: { x: number; y: number; w: number; h: number };
  nodeCentres: Record<string, { x: number; y: number }>;
};

// One ellipse for the series nodes, a larger ellipse for the work clusters.
// Clusters are axis-aligned rectangles (cards never rotate), sized from the
// branch's own item count, so a large branch gets more columns, a small
// branch fewer, and the clusters never overlap. The constants were tuned
// against the shop's current items and checked by a layout probe: no card,
// node or branch rectangle overlaps any other.
export function buildMapLayout(branches: Branch[]): MindMapLayout {
  const centre = { x: 0, y: 0 };
  const nodes: Rect[] = [];
  const cards: MindMapLayout["cards"] = [];
  const nodeCentres: Record<string, { x: number; y: number }> = {};
  const rects: Rect[] = [{ x: -MAP_CENTRE_SIZE / 2, y: -MAP_CENTRE_SIZE / 2, w: MAP_CENTRE_SIZE, h: MAP_CENTRE_SIZE, key: "centre" }];
  branches.forEach((branch, idx) => {
    const theta = ((-90 + idx * 40) * Math.PI) / 180;
    const ux = Math.cos(theta);
    const uy = Math.sin(theta);
    const cols = Math.max(1, Math.min(branch.items.length, Math.min(4, Math.ceil(Math.sqrt(branch.items.length * (MAP_CARD_H / MAP_CARD_W) * 1.35)))));
    const rows = Math.ceil(branch.items.length / cols);
    const clusterW = cols * MAP_CARD_W + (cols - 1) * MAP_CARD_GAP;
    const clusterH = rows * MAP_CARD_H + (rows - 1) * MAP_CARD_GAP;
    const nodeCentre = { x: centre.x + 575 * ux, y: centre.y + 390 * uy };
    nodeCentres[branch.key] = nodeCentre;
    const nodeSize = nodeSizeForBranch(branch);
    const nodeRect = { x: nodeCentre.x - nodeSize.w / 2, y: nodeCentre.y - nodeSize.h / 2, w: nodeSize.w, h: nodeSize.h, key: `node-${branch.key}` };
    nodes.push(nodeRect);
    rects.push(nodeRect);
    const clusterCentre = { x: centre.x + 1240 * ux, y: centre.y + 840 * uy };
    branch.items.forEach((item, i) => {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const x = clusterCentre.x - clusterW / 2 + col * (MAP_CARD_W + MAP_CARD_GAP);
      const y = clusterCentre.y - clusterH / 2 + row * (MAP_CARD_H + MAP_CARD_GAP);
      const rect = { key: item.id, branchKey: branch.key, x, y, w: MAP_CARD_W, h: MAP_CARD_H, item };
      cards.push(rect);
      rects.push(rect);
    });
  });
  const minX = Math.min(...rects.map((r) => r.x));
  const minY = Math.min(...rects.map((r) => r.y));
  const maxX = Math.max(...rects.map((r) => r.x + r.w));
  const maxY = Math.max(...rects.map((r) => r.y + r.h));
  const pad = 24;
  const canvas = { x: minX - pad, y: minY - pad, w: maxX - minX + pad * 2, h: maxY - minY + pad * 2 };
  const shift = (x: number) => x - canvas.x;
  const shiftY = (y: number) => y - canvas.y;
  return {
    centre: { x: shift(centre.x - MAP_CENTRE_SIZE / 2), y: shiftY(centre.y - MAP_CENTRE_SIZE / 2), w: MAP_CENTRE_SIZE, h: MAP_CENTRE_SIZE, key: "centre" },
    nodes: nodes.map((n) => ({ ...n, x: shift(n.x), y: shiftY(n.y) })),
    cards: cards.map((c) => ({ ...c, x: shift(c.x), y: shiftY(c.y) })),
    canvas: { x: 0, y: 0, w: canvas.w, h: canvas.h },
    nodeCentres: Object.fromEntries(
      Object.entries(nodeCentres).map(([k, v]) => [k, { x: shift(v.x), y: shiftY(v.y) }])
    ),
  };
}

// The mobile mode is the same graph in one column: a centre node, then one
// branch after another, each branch's cards below its own node. It never
// becomes an unrelated list or grid, only a stacked form of the same map.
const MIND_MAP_STYLE = `
.mm-scroll { touch-action: pan-y; }
@media (max-width: 767px) {
  .mm-scroll { height: auto !important; overflow: visible !important; }
  .mm-zoom { transform: none !important; width: auto !important; height: auto !important; }
  .mm-canvas { width: 100% !important; height: auto !important; }
  .mm-canvas-svg { display: none; }
  .mm-hud { display: none !important; }
  .mm-item { position: static !important; top: auto !important; left: auto !important; width: auto !important; height: auto !important; }
  .mm-centre { width: 220px !important; height: 220px !important; margin: 0 auto 14px; }
  .mm-branch { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
  .mm-card .mm-thumb { height: 132px !important; }
  .mm-branch .mm-node { grid-column: 1 / -1; margin: 0 auto; width: min(340px, 92vw) !important; }
  .mm-card.mm-isolated { display: none !important; }
}
@media (min-width: 768px) {
  .mm-branch { display: contents; }
  .mm-item { touch-action: none; cursor: grab; }
  .mm-item:active { cursor: grabbing; }
}
.mm-item { user-select: none; }
.mm-item.mm-dragging { cursor: grabbing; opacity: 0.9; }
.mm-card.mm-isolated { opacity: 0.16; pointer-events: none; user-select: none; }
.mm-node.mm-isolated { opacity: 0.45; }
.mm-shell:fullscreen { background: #000; padding: 16px; overflow: hidden; }
.mm-shell:fullscreen .mm-scroll { height: calc(100dvh - 96px) !important; min-height: 0 !important; }
.mm-shell:-webkit-full-screen { background: #000; padding: 16px; overflow: hidden; }
.mm-shell:-webkit-full-screen .mm-scroll { height: calc(100dvh - 96px) !important; min-height: 0 !important; }
`;

// Positions dragged (freely placed) nodes — stored as offsets from the
// computed layout, keyed by node id, persisted per browser so a reload does
// not silently lose the arrangement. Screen width <768 stays in the stacked
// flow layout and never uses offsets.
const DRAG_POSITIONS_KEY = "cw-mind-map-node-positions-v1";
const loadDragOffsets = (): Record<string, { dx: number; dy: number }> => {
  try {
    const raw = window.localStorage.getItem(DRAG_POSITIONS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, { dx: number; dy: number }> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (value && typeof value === "object") {
        const dx = (value as { dx?: unknown }).dx;
        const dy = (value as { dy?: unknown }).dy;
        if (typeof dx === "number" && Number.isFinite(dx) && typeof dy === "number" && Number.isFinite(dy)) {
          out[key] = { dx, dy };
        }
      }
    }
    return out;
  } catch {
    return {};
  }
};

type Camera = { scale: number; dx: number; dy: number };

const MindMap = () => {
  const { lang, t } = useLanguage();
  const zh = lang === "zh";
  const strings = lang === "bi" ? mergeBilingual(STRINGS.zh, STRINGS.en) : STRINGS[lang];
  const { data, isLoading } = useProducts(true);
  const [view, setView] = useState<"map" | "grid">("map");
  const [activeBranch, setActiveBranch] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const shellRef = useRef<HTMLElement | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [matchedCount, setMatchedCount] = useState(0);
  const branches = useMemo(() => buildBranches((data as ShopItem[] | undefined) ?? undefined), [data]);
  const layout = useMemo(() => buildMapLayout(branches), [branches]);
  const itemCount = branches.reduce((sum, b) => sum + b.items.length, 0);
  const viewRef = useRef<HTMLDivElement | null>(null);
  const [camera, setCamera] = useState<Camera>({ scale: 0.5, dx: 0, dy: 0 });
  const cameraRef = useRef(camera);
  cameraRef.current = camera;

  // Drag offsets per node, applied on top of buildMapLayout positions.
  const [dragOffsets, setDragOffsets] = useState<Record<string, { dx: number; dy: number }>>(() =>
    typeof window === "undefined" ? {} : loadDragOffsets()
  );
  const dragOffsetsRef = useRef(dragOffsets);
  dragOffsetsRef.current = dragOffsets;
  const persistOffsets = useCallback((next: Record<string, { dx: number; dy: number }>) => {
    try {
      window.localStorage.setItem(DRAG_POSITIONS_KEY, JSON.stringify(next));
    } catch {
      // localStorage may be disabled; layout still works in-memory.
    }
  }, []);

  const offsetFor = useCallback(
    (key: string) => dragOffsets[key] ?? { dx: 0, dy: 0 },
    [dragOffsets]
  );
  const applyOffset = useCallback(
    (rect: { x: number; y: number; w: number; h: number; key?: string }) => {
      const o = offsetFor(rect.key ?? "");
      return { ...rect, x: rect.x + o.dx, y: rect.y + o.dy };
    },
    [offsetFor]
  );

  // A drag is distinguished from a click by a >4px screen move. When that
  // happens the click that follows a pointer-up is suppressed by key so a
  // dragged work card never navigates and a dragged branch name never
  // toggles its focus.
  type NodeDrag = {
    key: string;
    rect: { x: number; y: number; w: number; h: number };
    startOffset: { dx: number; dy: number };
    startX: number;
    startY: number;
    moved: boolean;
  };
  const nodeDragRef = useRef<NodeDrag | null>(null);
  const suppressClickRef = useRef<{ key: string; until: number } | null>(null);
  const [draggingKey, setDraggingKey] = useState<string | null>(null);

  const findNodeRect = useCallback(
    (key: string) => {
      if (key === "centre") return layout.centre;
      const node = layout.nodes.find((n) => n.key === key);
      if (node) return node;
      const card = layout.cards.find((c) => c.key === key);
      return card ?? null;
    },
    [layout]
  );

  const clampOffset = useCallback(
    (key: string, rect: { x: number; y: number; w: number; h: number }, dx: number, dy: number) => ({
      dx: Math.min(Math.max(dx, -rect.x), layout.canvas.w - rect.w - rect.x),
      dy: Math.min(Math.max(dy, -rect.y), layout.canvas.h - rect.h - rect.y),
    }),
    [layout.canvas]
  );

  const setOffset = useCallback(
    (key: string, rect: { x: number; y: number; w: number; h: number }, dx: number, dy: number, persist = false) => {
      const clamped = clampOffset(key, rect, dx, dy);
      setDragOffsets((prev) => {
        const next = { ...prev, [key]: clamped };
        if (persist) persistOffsets(next);
        return next;
      });
    },
    [clampOffset, persistOffsets]
  );

  const handleNodePointerDown = useCallback(
    (e: React.PointerEvent, key: string) => {
      if (window.innerWidth < 768) return;
      const rect = findNodeRect(key);
      if (!rect) return;
      nodeDragRef.current = {
        key,
        rect,
        startOffset: offsetFor(key),
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
      };
      setDraggingKey(key);
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // Pointer capture is stateful; not having it does not block dragging.
      }
    },
    [findNodeRect, offsetFor]
  );

  const handleNodePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const drag = nodeDragRef.current;
      if (!drag) return;
      const movedDist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
      if (movedDist > 4) drag.moved = true;
      if (!drag.moved) return;
      const scale = cameraRef.current.scale || 1;
      const dx = drag.startOffset.dx + (e.clientX - drag.startX) / scale;
      const dy = drag.startOffset.dy + (e.clientY - drag.startY) / scale;
      setOffset(drag.key, drag.rect, dx, dy, false);
    },
    [setOffset]
  );

  const handleNodePointerUp = useCallback(
    (e: React.PointerEvent) => {
      const drag = nodeDragRef.current;
      if (!drag) return;
      nodeDragRef.current = null;
      setDraggingKey(null);
      if (!drag.moved) return;
      setOffset(drag.key, drag.rect, offsetFor(drag.key).dx, offsetFor(drag.key).dy, true);
      suppressClickRef.current = { key: drag.key, until: Date.now() + 250 };
    },
    [offsetFor, setOffset]
  );

  const isClickSuppressed = useCallback((key: string) => {
    const suppressed = suppressClickRef.current;
    return !!suppressed && suppressed.key === key && Date.now() < suppressed.until;
  }, []);

  const handleNodeKeyDown = useCallback(
    (e: React.KeyboardEvent, key: string) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
      if (window.innerWidth < 768) return;
      const rect = findNodeRect(key);
      if (!rect) return;
      e.preventDefault();
      const step = e.shiftKey ? 20 : 6;
      const cur = offsetFor(key);
      const dx = cur.dx + (e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0);
      const dy = cur.dy + (e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0);
      setOffset(key, rect, dx, dy, true);
    },
    [findNodeRect, offsetFor, setOffset]
  );



  usePageMeta({
    title: pickLang(lang, "思维导图 - Chun Wang Studio Shop", "Mind Map - Chun Wang Studio Shop"),
    description: zh
      ? "全店作品在一张导图上呈现：艺术家在中心，系列是分支，每一件作品挂在自己的分支上。"
      : "The whole shop as one mind map: the artist at the centre, each series a branch, every work hanging on its own branch.",
    path: "/mind-map",
  });

  const fitRect = useCallback((rect: { x: number; y: number; w: number; h: number }) => {
    const el = viewRef.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const pad = 16;
    const scale = Math.min((box.width - pad * 2) / rect.w, (box.height - pad * 2) / rect.h);
    setCamera({
      scale,
      dx: (box.width - scale * rect.w) / 2 - scale * rect.x,
      dy: (box.height - scale * rect.h) / 2 - scale * rect.y,
    });
  }, []);

  const fitWhole = useCallback(() => fitRect(layout.canvas), [fitRect, layout.canvas]);

  const resetLayout = useCallback(() => {
    setDragOffsets({});
    try {
      window.localStorage.removeItem(DRAG_POSITIONS_KEY);
    } catch {
      // storage unavailable; the offsets are cleared above regardless.
    }
    setActiveBranch(null);
    fitWhole();
  }, [fitWhole]);

  const fitBranch = useCallback(
    (branchKey: string) => {
      const branch = branches.find((b) => b.key === branchKey);
      if (!branch) return;
      const nodeRect = layout.nodes.find((n) => n.key === `node-${branchKey}`);
      const node = nodeRect ? applyOffset(nodeRect) : undefined;
      const cards = layout.cards.filter((c) => c.branchKey === branchKey).map((c) => applyOffset(c));
      const rects = [ ...(node ? [node] : []), ...cards ];
      if (rects.length === 0) return;
      const x = Math.min(...rects.map((r) => r.x));
      const y = Math.min(...rects.map((r) => r.y));
      const w = Math.max(...rects.map((r) => r.x + r.w)) - x;
      const h = Math.max(...rects.map((r) => r.y + r.h)) - y;
      const el = viewRef.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const pad = 24;
      const scale = Math.min(1.05, Math.min((box.width - pad * 2) / w, (box.height - pad * 2) / h));
      setCamera({
        scale,
        dx: (box.width - scale * w) / 2 - scale * x,
        dy: (box.height - scale * h) / 2 - scale * y,
      });
    },
    [branches, layout, applyOffset]
  );

  // The opening view always fits the whole map; re-fit on resize, and on
  // entering the map, changing the focused branch, or loading the items.
  useEffect(() => {
    if (view !== "map") return;
    if (activeBranch) fitBranch(activeBranch);
    else fitWhole();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, activeBranch, itemCount, layout.canvas]);

  // Keep the last observed viewport size: re-attaching the observer after
  // a drag offset changes (fitBranch gains a new identity because it reads
  // the dragged positions) would otherwise make its initial observation
  // report look like a resize and re-fit the whole map mid-drag — which is
  // what made wheel zoom jump back to fit while dragging a node.
  const lastViewportSizeRef = useRef<{ width: number; height: number } | null>(null);
  useEffect(() => {
    if (view !== "map") return;
    const el = viewRef.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    lastViewportSizeRef.current = { width: box.width, height: box.height };
    const observer = new ResizeObserver(() => {
      const next = el.getBoundingClientRect();
      const prev = lastViewportSizeRef.current;
      if (prev && Math.abs(prev.width - next.width) < 1 && Math.abs(prev.height - next.height) < 1) return;
      lastViewportSizeRef.current = { width: next.width, height: next.height };
      if (activeBranch) fitBranch(activeBranch);
      else fitWhole();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [view, activeBranch, fitBranch, fitWhole, itemCount]);

  // Drag-to-pan for the desktop map: only when the press starts on the
  // map background itself, never on a branch name or a work card.
  const dragRef = useRef<{ x: number; y: number; startDx: number; startDy: number; moved: boolean } | null>(null);
  const handlePointerDown = (e: React.PointerEvent) => {
    if (window.innerWidth < 768) return;
    if ((e.target as HTMLElement).closest("a, button, [data-draggable]")) return;
    dragRef.current = { x: e.clientX, y: e.clientY, startDx: cameraRef.current.dx, startDy: cameraRef.current.dy, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) drag.moved = true;
    if (!drag.moved) return;
    setCamera((prev) => ({ ...prev, dx: drag.startDx + (e.clientX - drag.x), dy: drag.startDy + (e.clientY - drag.y) }));
  };
  const handlePointerUp = () => {
    dragRef.current = null;
  };

  // Wheel zoom around the pointer, with a non-passive listener so the
  // page does not scroll while the map zooms. Attached via a callback ref,
  // not a one-shot effect: the map container is only rendered after the
  // 300ms product query resolves (it shows the loading placeholder first),
  // so an effect with [] deps would have run while viewRef was still null
  // and the listener would never be attached — that is exactly the bug
  // that broke wheel zoom. A callback ref re-runs when the node mounts.
  const wheelCleanupRef = useRef<(() => void) | null>(null);
  const attachWheelListener = useCallback((el: HTMLDivElement | null) => {
    if (wheelCleanupRef.current) {
      wheelCleanupRef.current();
      wheelCleanupRef.current = null;
    }
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (window.innerWidth < 768) return;
      e.preventDefault();
      const box = (el as HTMLDivElement).getBoundingClientRect();
      const pointerX = e.clientX - box.left;
      const pointerY = e.clientY - box.top;
      const prev = cameraRef.current;
      const factor = Math.exp(-e.deltaY * 0.0012);
      const scale = Math.max(0.2, Math.min(2.5, prev.scale * factor));
      const worldX = (pointerX - prev.dx) / prev.scale;
      const worldY = (pointerY - prev.dy) / prev.scale;
      setCamera({ scale, dx: pointerX - worldX * scale, dy: pointerY - worldY * scale });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    wheelCleanupRef.current = () => el.removeEventListener("wheel", onWheel);
  }, []);
  const setScrollRef = useCallback(
    (el: HTMLDivElement | null) => {
      viewRef.current = el;
      attachWheelListener(el);
    },
    [attachWheelListener]
  );

  const zoomAtCentre = useCallback((factor: number) => {
    const el = viewRef.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const prev = cameraRef.current;
    const scale = Math.max(0.2, Math.min(2.5, prev.scale * factor));
    const worldX = (box.width / 2 - prev.dx) / prev.scale;
    const worldY = (box.height / 2 - prev.dy) / prev.scale;
    setCamera({ scale, dx: box.width / 2 - worldX * scale, dy: box.height / 2 - worldY * scale });
  }, []);

  const setActualSize = useCallback(() => {
    const el = viewRef.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    setCamera({ scale: 1, dx: (box.width - layout.canvas.w) / 2, dy: (box.height - layout.canvas.h) / 2 });
  }, [layout.canvas]);

  const toggleBranch = (key: string) => {
    if (activeBranch === key) setActiveBranch(null);
    else setActiveBranch(key);
  };

  // Fullscreen mode for taking a clean screenshot of the whole map:
  // the toolbar stays inside the fullscreen shell so Hide details and
  // Exit fullscreen remain reachable, and the map refits to the screen
  // through the ResizeObserver above.
  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await shellRef.current?.requestFullscreen();
    } catch {
      // Fullscreen can be refused (for example in an embedded frame);
      // the map itself keeps working either way.
    }
  }, []);

  const toggleButton = (mode: "map" | "grid", label: string) => (
    <button
      type="button"
      onClick={() => setView(mode)}
      aria-pressed={view === mode}
      className={`border border-border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors ${
        view === mode ? "bg-foreground text-background" : "hover:bg-foreground hover:text-background"
      }`}
    >
      {label}
    </button>
  );

  const centreRect = applyOffset(layout.centre);
  const centre = { x: centreRect.x + centreRect.w / 2, y: centreRect.y + centreRect.h / 2 };
  const nodeCentreFor = (branchKey: string) => {
    const p = layout.nodeCentres[branchKey];
    const o = offsetFor(`node-${branchKey}`);
    return { x: p.x + o.dx, y: p.y + o.dy };
  };
  const branchLabel = (b: Branch) => (pickLang(lang, b.labelZh, b.labelEn));

  return (
    <div className="relative min-h-screen bg-background">
      <style>{MIND_MAP_STYLE}</style>
      <Header />
      <main>
        <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="shop-title text-3xl leading-none md:text-4xl">{strings.pageTitle}</h1>
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{strings.pageIntro}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {itemCount} {strings.works} · {branches.length} {strings.branchWord}
              </p>
            </div>
            <div className="flex gap-2">
              {toggleButton("map", strings.viewMap)}
              {toggleButton("grid", strings.viewGrid)}
            </div>
          </div>
        </section>

        {view === "grid" ? (
          <div className="mt-6">
            <ProductGrid
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onMatchCountChange={setMatchedCount}
              matchedCount={matchedCount}
              hideOrderButton
              hideShippingLabel
              compactTop
              mobileTwoColumns
            />
          </div>
        ) : isLoading ? (
          <p className="handwritten py-20 text-center text-lg">{strings.loading}</p>
        ) : (
          <section ref={shellRef} className="mm-shell mx-auto max-w-7xl px-4 pb-10 pt-4 sm:px-6 lg:px-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-h-6 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={fitWhole}
                  className={`mm-hud border border-border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background ${
                    !activeBranch ? "bg-foreground text-background" : ""
                  }`}
                >
                  {activeBranch ? strings.showWholeMap : strings.fit}
                </button>
                <button type="button" onClick={() => zoomAtCentre(1.3)} className="mm-hud border border-border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background">
                  {strings.zoomIn}
                </button>
                <button type="button" onClick={() => zoomAtCentre(1 / 1.3)} className="mm-hud border border-border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background">
                  {strings.zoomOut}
                </button>
                <button type="button" onClick={setActualSize} className="mm-hud border border-border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background">
                  {strings.actual}
                </button>
                <button type="button" onClick={resetLayout} className="mm-hud border border-border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background">
                  {strings.resetLayout}
                </button>
                <button type="button" onClick={() => setShowDetails((v) => !v)} aria-pressed={!showDetails} className={`border border-border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background ${!showDetails ? "bg-foreground text-background" : ""}`}>
                  {strings.hideDetails}
                </button>
                <button type="button" onClick={toggleFullscreen} aria-pressed={isFullscreen} className={`border border-border px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition-colors hover:bg-foreground hover:text-background ${isFullscreen ? "bg-foreground text-background" : ""}`}>
                  {isFullscreen ? strings.exitFullscreen : strings.fullscreen}
                </button>
              </div>
            </div>

            <div
              ref={setScrollRef}
              className="mm-scroll relative overflow-hidden border border-border bg-black text-white"
              style={{ height: "min(calc(100dvh - 310px), 900px)", minHeight: 500 }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <div
                className="mm-zoom relative"
                style={{
                  transform: `translate(${camera.dx}px, ${camera.dy}px) scale(${camera.scale})`,
                  transformOrigin: "0 0",
                  width: layout.canvas.w,
                  height: layout.canvas.h,
                }}
              >
                <div className="mm-canvas relative" style={{ width: layout.canvas.w, height: layout.canvas.h }}>
                  <svg className="mm-canvas-svg absolute inset-0 pointer-events-none" width={layout.canvas.w} height={layout.canvas.h} aria-hidden="true">
                    {branches.map((branch) => {
                      const nodeCentre = nodeCentreFor(branch.key);
                      const isolated = activeBranch !== null && activeBranch !== branch.key;
                      return (
                        <g key={branch.key} opacity={isolated ? 0.12 : 1}>
                          <line x1={centre.x} y1={centre.y} x2={nodeCentre.x} y2={nodeCentre.y} stroke="rgba(255,255,255,0.7)" strokeWidth="1" strokeDasharray="7 6" />
                          {layout.cards
                            .filter((c) => c.branchKey === branch.key)
                            .map((c) => {
                              const off = offsetFor(c.key);
                              return (
                                <line key={c.key} x1={nodeCentre.x} y1={nodeCentre.y} x2={c.x + off.dx + c.w / 2} y2={c.y + off.dy + c.h / 2} stroke="rgba(255,255,255,0.4)" strokeWidth="0.7" />
                              );
                            })}
                        </g>
                      );
                    })}
                  </svg>

                  <div
                    className={`mm-item mm-centre absolute ${draggingKey === "centre" ? "mm-dragging" : ""}`}
                    data-draggable="true"
                    tabIndex={0}
                    role="button"
                    aria-label={strings.centreLabel}
                    aria-grabbed={draggingKey === "centre"}
                    onPointerDown={(e) => handleNodePointerDown(e, "centre")}
                    onPointerMove={handleNodePointerMove}
                    onPointerUp={handleNodePointerUp}
                    onPointerCancel={handleNodePointerUp}
                    onKeyDown={(e) => handleNodeKeyDown(e, "centre")}
                    onDragStart={(e) => e.preventDefault()}
                    style={{ left: centreRect.x, top: centreRect.y, width: centreRect.w, height: centreRect.h }}
                  >
                    <div className="flex h-full w-full flex-col items-center justify-center rounded-full border-2 border-dashed border-white/80 bg-[#111111] p-5 text-center">
                      <img src="/about/meet-artist-circle-20261204-wm-20261219.jpg" alt="" aria-hidden="true" draggable={false} onDragStart={(e) => e.preventDefault()} className="h-[92px] w-[92px] rounded-full border border-white/50 object-cover" />
                      <p className="gloria-title mt-2 text-[22px] leading-none"><a href="https://www.chunwang.art" target="_blank" rel="noreferrer" className="text-inherit no-underline hover:text-inherit">Chun Wang</a></p>
                      <p className="font-helvetica mt-1 text-[11px] tracking-[0.18em] text-white/80">chunwangshop.com</p>
                    </div>
                  </div>

                  {branches.map((branch) => {
                    const node = layout.nodes.find((n) => n.key === `node-${branch.key}`);
                    if (!node) return null;
                    const isolated = activeBranch !== null && activeBranch !== branch.key;
                    const branchCards = layout.cards.filter((c) => c.branchKey === branch.key);
                    const nodeRect = applyOffset(node);
                    return (
                      <div key={branch.key} className="mm-branch" data-branch={branch.key}>
                        <button
                          type="button"
                          onClick={() => {
                            if (!isClickSuppressed(`node-${branch.key}`)) toggleBranch(branch.key);
                          }}
                          aria-pressed={activeBranch === branch.key}
                          aria-grabbed={draggingKey === `node-${branch.key}`}
                          data-draggable="true"
                          onPointerDown={(e) => handleNodePointerDown(e, `node-${branch.key}`)}
                          onPointerMove={handleNodePointerMove}
                          onPointerUp={handleNodePointerUp}
                          onPointerCancel={handleNodePointerUp}
                          onKeyDown={(e) => handleNodeKeyDown(e, `node-${branch.key}`)}
                          onDragStart={(e) => e.preventDefault()}
                          className={`mm-item mm-node absolute ${isolated ? "mm-isolated" : ""} ${draggingKey === `node-${branch.key}` ? "mm-dragging" : ""} ${activeBranch === branch.key ? "outline outline-2 outline-primary" : ""}`}
                          style={{ left: nodeRect.x, top: nodeRect.y, width: nodeRect.w, height: nodeRect.h }}
                        >
                          <span
                            className={`flex h-full w-full flex-col items-center justify-center border px-[18px] py-3 text-center ${
                              activeBranch === branch.key ? "border-primary bg-[#220014]" : "border-white/70 bg-[#0d0d0d]"
                            }`}
                          >
                            <span className="shop-title gloria-title text-[16px] leading-[1.2] text-white">{wrapNodeLabel(branchLabel(branch)).map((line) => (<span key={line} className="block whitespace-nowrap">{line}</span>))}</span>
                            <span className="font-helvetica mt-1 text-[10px] uppercase tracking-[0.14em] text-white/70">
                              {branch.items.length} {strings.works}
                            </span>
                          </span>
                        </button>
                        {branchCards.map((card) => {
                          const item = card.item;
                          const title = displayTitle(item, lang);
                          const detailTo = item.detailPath ?? `/product/${item.id}`;
                          // The longest titles wrap to five lines in the
                          // display face; they get a shorter image area and
                          // smaller type so nothing overflows the fixed card.
                          const longTitle = title.length > 60;
                          const cardRect = applyOffset(card);
                          return (
                            <Link
                              key={item.id}
                              to={detailTo}
                              data-work-id={item.id}
                              data-draggable="true"
                              aria-grabbed={draggingKey === item.id}
                              onPointerDown={(e) => handleNodePointerDown(e, item.id)}
                              onPointerMove={handleNodePointerMove}
                              onPointerUp={handleNodePointerUp}
                              onPointerCancel={handleNodePointerUp}
                              onKeyDown={(e) => handleNodeKeyDown(e, item.id)}
                              onDragStart={(e) => e.preventDefault()}
                              onClick={(e) => {
                                if (isClickSuppressed(item.id)) e.preventDefault();
                              }}
                              className={`mm-item mm-card absolute ${isolated ? "mm-isolated" : ""} ${draggingKey === item.id ? "mm-dragging" : ""}`}
                              style={{ left: cardRect.x, top: cardRect.y, width: cardRect.w, height: cardRect.h }}
                            >
                              <span className="flex h-full w-full flex-col border border-white/20 bg-black p-2 text-left text-white">
                                <span className={`mm-thumb relative flex ${longTitle ? "h-[88px]" : "h-[124px]"} shrink-0 items-center justify-center overflow-hidden bg-white`}>
                                  <img
                                    src={item.image_url ?? "/placeholder.svg"}
                                    alt={title}
                                    loading="lazy"
                                    draggable={false}
                                    onDragStart={(e) => e.preventDefault()}
                                    className="h-full w-full object-cover"
                                    onError={(e) => {
                                      e.currentTarget.src = "/placeholder.svg";
                                    }}
                                  />
                                  {showDetails && item.soldOut && (
                                    <span className="absolute left-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-full bg-red-600 p-1 text-center shadow-lg">
                                      <span className={`font-helvetica uppercase leading-tight text-white ${pickLang(lang, "text-[13px] tracking-[0.08em]", "text-[8px] tracking-[0.1em]")}`}>
                                        {t.productDetails.soldOut}
                                      </span>
                                    </span>
                                  )}
                                </span>
                                <span className="flex flex-1 flex-col px-1.5 pb-1 pt-2">
                                  <span className="product-title leading-[1.15] text-white" style={{ fontSize: longTitle ? "10.5px" : "12px" }}>
                                    {title || "\u00a0"}
                                  </span>
                                  {showDetails && (<span className="font-helvetica mt-auto pt-1 text-right text-[11px] tracking-wide text-white/80">{item.notForSale ? t.productDetails.notForSale : priceText(item)}</span>)}
                                </span>
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default MindMap;

