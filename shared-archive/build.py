#!/usr/bin/env python3
"""Shared archive generator: one source for chunwangshop.com + chunwang.art.

Source of truth (edit here / in the shop, never in generated copies):
  - Work data: shop repo src/lib/{remains,21spirit,photography}.ts +
    personal watercolor captions (31 works, watermarked images already
    on chunwang.art).
  - Styles: shop repo src/index.css. The token block, .theme-dark,
    home-section / home-tile rules are extracted verbatim below, so a
    shop style change flows into the archive on the next run.
Outputs (identical copies pushed to both repos):
  - shared-archive/archive.css, archive.js, archive-data.json, README.md
  - personal site: portfolio.html + portfolio-<series>.html catalog pages
Archive rules: no prices, no sold labels, no purchase buttons, no shop links.
Shop keeps prices; it renders the same data/CSS through React.
"""
import html, json, math, os, re, shutil

HOME = os.path.expanduser("~")
SHOP_LIB = f"{HOME}/workspace/shop-build/src/lib"
SHOP_CSS = f"{HOME}/workspace/shop-build/src/index.css"
WC_PAGE = f"{HOME}/workspace/portfolio-route-20261227/watercolor-portfolio.html"
HERE = os.path.dirname(os.path.abspath(__file__))
OUT_P = os.path.join(HERE, "out/personal")
OUT_S = os.path.join(HERE, "out/shop")

# ---------- data (same extraction as the 2026-12-27 portfolio build) ----------
def parse_ts(path, array_name):
    src = open(os.path.join(SHOP_LIB, path)).read()
    src = src[src.index(array_name):]
    works = []
    for part in re.split(r'\{\n    id: "', src)[1:]:
        wid = part.split('"', 1)[0]
        def field(n):
            m = re.search(r'\b' + n + r': "([^"]*)"', part)
            return m.group(1) if m else ""
        img = field("image")
        if not img:
            m = re.search(r'galleryImages: \[\s*"([^"]+)"', part)
            img = m.group(1) if m else None
        works.append(dict(id=wid, title=field("title"), titleZh=field("titleZh"),
                          year=field("year"), medium=field("medium"), mediumZh=field("mediumZh"),
                          dim=field("dimensions"), dimZh=field("dimensionsZh"), image=img,
                          hidden=bool(re.search(r'\bhidden: true', part))))
    return works

def meta(y, m, d=""): return ", ".join(x for x in [y, m, d] if x)

works = []
for w in parse_ts("remains.ts", "remainsWorks"):
    if w["hidden"]: continue
    works.append(dict(key=f"remains-{w['id']}", series="remains", en=w["title"], zh=w["titleZh"] or w["title"],
                      metaEn=meta(w["year"], w["medium"], w["dim"]),
                      metaZh=meta(w["year"], w["mediumZh"], w["dimZh"]),
                      img=f"assets/portfolio/remains-{int(w['id']):02d}.jpg", year=w["year"]))
wc = open(WC_PAGE).read()
caps = re.findall(r'data-cap-en="([^"]+)" data-cap-zh="([^"]+)"[^>]*><img src="([^"]+)"', wc)
assert len(caps) == 31, len(caps)
# Watercolor shop ids (motifIndex keys works as watercolor-<id>): match
# caption title + series in watercolors.ts, image filename number breaks
# same-title ties (three San Cristobal, etc.), hidden duplicates lose.
_wc_src = open(os.path.join(SHOP_LIB, "watercolors.ts")).read()
_wc_src = _wc_src[_wc_src.index("export const watercolors"):]
_wc_entries = []
for _part in re.split(r'\{\s+(?://[^\n]*\n\s+)*id: "', _wc_src)[1:]:
    def _f(n, _p=_part):
        m = re.search(r'\n\s+' + n + r': "([^"]*)"', _p); return m.group(1) if m else ""
    _wc_entries.append(dict(id=_part.split('"', 1)[0], title=_f("title"),
                            series=_f("series"), card=_f("cardImage"),
                            hidden=bool(re.search(r'\n\s+hidden: true', _part[:600]))))
_WC_SERIES = {"residuals": "I", "notes-from-the-road": "IV", "still-things": "II"}
def wc_key(title, series, img):
    cands = [e for e in _wc_entries if e["title"] == title and e["series"] == _WC_SERIES[series]]
    num = re.search(r'-(\d+)\.jpg$', img)
    if num and any(e["id"] == num.group(1) for e in cands):
        cands = [e for e in cands if e["id"] == num.group(1)]
    live = [e for e in cands if not e["hidden"]]
    assert len(live) == 1, (title, series, img, cands)
    return f"watercolor-{live[0]['id']}"
for (en, zh, img), s in zip(caps, ["residuals"]*10 + ["notes-from-the-road"]*17 + ["still-things"]*4):
    t_en, m_en = en.split("|", 1); t_zh, m_zh = zh.split("|", 1)
    yr = re.match(r"(\d{4})", m_en)
    works.append(dict(key=wc_key(t_en, s, img), series=s, en=t_en, zh=t_zh, metaEn=m_en, metaZh=m_zh,
                      img=img, year=yr.group(1) if yr else ""))
for w in parse_ts("21spirit.ts", "spiritWorks"):
    if w["hidden"] or w["id"] == "11": continue
    works.append(dict(key=f"spirit-{w['id']}", series="spirit-21", en=w["title"], zh=w["titleZh"] or w["title"],
                      metaEn=meta(w["year"], w["medium"], w["dim"]),
                      metaZh=meta(w["year"], w["mediumZh"], w["dimZh"]),
                      img=f"assets/portfolio/spirit-{int(w['id']):02d}.jpg", year=w["year"]))
for w in parse_ts("photography.ts", "photographyWorks"):
    if w["hidden"]: continue
    works.append(dict(key=f"photography-{w['id']}", series="inner-wilderness", en=w["title"], zh=w["titleZh"] or w["title"],
                      metaEn=meta(w["year"], w["medium"], w["dim"]),
                      metaZh=meta(w["year"], w["mediumZh"], w["dimZh"]),
                      img=f"assets/portfolio/photography-{int(w['id']):02d}.jpg", year=w["year"]))

# Slightly Useful Objects + artwork-level products: shop products.ts.
# Her call 2026-12-30: SUO is a series in the archive like the others.
# Whole collection at 2026 (her word 2026-12-09, shop StreamView);
# hidden products stay out. Her call 2026-12-30: only on-shelf works
# (showInStorefront not false) enter the archive series; notForSale
# works that are on the shelf stay in.
def parse_products():
    src = open(os.path.join(SHOP_LIB, "products.ts")).read()
    src = src[src.index("const rawProducts"):]
    starts = [m.start() for m in re.finditer(r'\n  \{\n(?:    //.*\n)*    id: "', src)]
    out = []
    for a, b in zip(starts, starts[1:] + [len(src)]):
        seg = src[a:b]
        def f(n, seg=seg):
            m = re.search(r'\n    ' + n + r': "([^"]*)"', seg)
            return m.group(1) if m else ""
        img = re.search(r'image_url: new URL\("([^"]+)"', seg)
        out.append(dict(id=f("id"), title=f("title"), titleZh=f("title_zh"),
                        folder=f("imageFolder"), cat=f("category"), catZh=f("category_zh"),
                        dim=f("dimensions"), dimZh=f("dimensions_zh"),
                        desc=f("description"), descZh=f("description_zh"),
                        image=img.group(1) if img else f("image_url"),
                        hidden=bool(re.search(r'\n    hidden: true', seg)),
                        on_shelf=not re.search(r'\n    showInStorefront: false', seg),
                        collections=re.findall(r'"([^"]+)"',
                            (re.search(r'collections: \[([^\]]*)\]', seg) or [None, ""])[1])))
    return out
_products = {p["id"]: p for p in parse_products()}
for p in _products.values():
    if "Slightly Useful Object" not in p["collections"] or p["hidden"] or not p["on_shelf"]: continue
    works.append(dict(key=p["id"], series="slightly-useful-objects",
                      en=p["title"], zh=p["titleZh"] or p["title"],
                      metaEn=meta("2026", p["dim"] or p["cat"]),
                      metaZh=meta("2026", p["dimZh"] or p["catZh"]),
                      img=f"assets/portfolio/suo-{p['id']}.jpg", year="2026"))
# Archive-only supplement: artwork-level pieces whose shop record is a
# product, so motifs can show them. Not in works: Grid/Timeline/series
# counts unchanged. Titles/years/mediums from shop records verbatim;
# Decay/Boxes drop the shop "Postcard" suffix (the work, not the card).
SUPPLEMENT = [
    dict(key="self-portrait-card", series="", en="Decay (Self Portrait)", zh="自画像",
         metaEn="2017, Watercolor on paper", metaZh="2017, 纸本水彩",
         img="assets/decay-self-portrait-2017.webp", year="2017"),
    dict(key="residuals-25-original", series="residuals",
         en=_products["residuals-25-original"]["title"],
         zh=_products["residuals-25-original"]["titleZh"],
         metaEn=meta("2026", "Watercolor on paper", _products["residuals-25-original"]["dim"]),
         metaZh=meta("2026", "纸本水彩", _products["residuals-25-original"]["dimZh"]),
         img="assets/portfolio/residuals-25.jpg", year="2026"),
    dict(key="black-mirrors", series="spirit-21",
         en=_products["black-mirrors"]["title"], zh=_products["black-mirrors"]["titleZh"],
         metaEn="Oil and used smartphone on canvas", metaZh="油彩与智能手机，布面",
         img="assets/portfolio/black-mirrors.jpg", year=""),
    dict(key="boxes-for-meaningless-work-postcard", series="still-things",
         en="Boxes for Meaningless Work", zh="无意义工作之盒",
         metaEn="Watercolor on paper", metaZh="水彩",
         img="assets/portfolio/boxes-for-meaningless-work.jpg", year=""),
]

SERIES = [("remains","Remains","遗迹"),("residuals","Residuals","残留"),
          ("notes-from-the-road","Notes from the Road","行旅拾记"),
          ("still-things","Still Things","静物"),
          ("spirit-21","In the Spirit of the 21st Century","21世纪精神"),
          ("inner-wilderness","Inner Wilderness","内在荒原"),
          ("slightly-useful-objects","Slightly Useful Objects","微用之物")]
# Featured by SFMOMA: a selection series, like the shop homepage tile
# and /featured-by-sfmoma catalog (her calls 2026-12-08/09 there, and
# 2026-12-31: portfolio.html was missing it). Works and names come from
# the shop motifIndex entry, the same list the shop catalog and the
# Motifs view show, so the three surfaces cannot drift. Its works also
# belong to their own series (Decay is supplement-only), so it joins
# the tiles, catalogs and Map, not the Grid filter or stream counts.
_motif_src0 = open(os.path.join(SHOP_LIB, "motifIndex.ts")).read()
_sfm = re.search(r'\{\s+id: "featured-by-sfmoma",\s+nameEn: "([^"]+)",\s+nameZh: "([^"]+)",\s+seeAlso: \[[^\]]*\],\s+items: \[([^\]]*)\]', _motif_src0, re.S)
assert _sfm, "featured-by-sfmoma motif entry"
SFMOMA = ("featured-by-sfmoma", _sfm.group(1), _sfm.group(2))
_by_key0 = {w["key"]: w for w in works + SUPPLEMENT}
SFMOMA_WORKS = [_by_key0[i] for i in re.findall(r'"([^"]+)"', _sfm.group(3))]
assert len(SFMOMA_WORKS) == 3, SFMOMA_WORKS
# Tile order: read the shop homepage seriesTiles order (her call
# 2026-12-31: tile order consistent too), never hardcode it here.
# Remains, then the watercolour series in seriesList order, then
# spirit, photography, SUO, SFMOMA, exactly as homeFeatured.ts
# assembles seriesTiles.
_hf0 = open(os.path.join(SHOP_LIB, "homeFeatured.ts")).read()
_tiles_src = _hf0[_hf0.index("export const seriesTiles"):]
_to_slug = {"/remains-catalog": "remains",
            "/21spirit-catalog": "spirit-21",
            "/photography-catalog": "inner-wilderness",
            "/slightlyusefulobject": "slightly-useful-objects",
            "/featured-by-sfmoma": "featured-by-sfmoma"}
_wc_full = open(os.path.join(SHOP_LIB, "watercolors.ts")).read()
_wc_list_src = _wc_full[_wc_full.index("export const seriesList"):_wc_full.index("export interface Watercolor {")]
_wc_order = [slug for slug, hidden in re.findall(
    r'slug: "([^"]+)",(\s+hidden: true,)?\s+englishName:', _wc_list_src)
    if not hidden]
_tile_order = []
for _tok in re.findall(r'to: "([^"]+)"|\.\.\.watercolorSeriesTiles', _tiles_src):
    if _tok:
        _tile_order.append(_to_slug[_tok])
    else:
        _tile_order.extend(_wc_order)
_names = {s: (s, en, zh) for s, en, zh in SERIES + [SFMOMA]}
assert sorted(_tile_order) == sorted(_names), _tile_order
TILE_SERIES = [_names[s] for s in _tile_order]
counts = {s: sum(1 for w in works if w["series"] == s) for s,_,_ in SERIES}
counts[SFMOMA[0]] = len(SFMOMA_WORKS)
# Tile covers/hovers: read the shop homepage tile settings
# (homeFeatured.ts seriesTiles) for every series, never hardcode a
# cover here. Her catch 2026-12-31: the archive covers had drifted
# from the shop (Residuals fronted Breakfast No. 1, Notes and Still
# Things had no hover swap). A shop work main image resolves to that
# work's archive image; any other shop tile file (SUO and SFMOMA
# covers, the Notes car, the Residuals wall shot, spirit-11) is
# copied into the personal repo assets/portfolio/ under the name
# this resolver returns.
_hf = open(os.path.join(SHOP_LIB, "homeFeatured.ts")).read()
def _shop_tile(to):
    seg = _hf[_hf.index(f'to: "{to}"'):]
    return seg[:seg.index("},")]
def _tile_field(seg, field):
    m = re.search(field + r': (?:new URL\("([^"]+)"|"([^"]+)")', seg)
    assert m, field
    return m.group(1) or m.group(2)
def _resolve_tile(slug, shop_path):
    m = re.match(r'/(remains|21spirit|photography)/(\d+)/main', shop_path)
    if m:
        prefix = {"remains": "remains", "21spirit": "spirit",
                  "photography": "photography"}[m.group(1)]
        return f"assets/portfolio/{prefix}-{int(m.group(2)):02d}.jpg"
    m = re.match(r'/watercolors/(\d+)/main', shop_path)
    if m:
        return _by_key0[f"watercolor-{int(m.group(1))}"]["img"]
    base = os.path.basename(shop_path)
    if slug == "slightly-useful-objects" or base.startswith("notes-"):
        return f"assets/portfolio/{base}"
    alias = {"featured-by-sfmoma": "sfmoma"}.get(slug, slug)
    return f"assets/portfolio/{alias}-{base}"
covers, hovers = {}, {}
for slug, to in [("remains", "/remains-catalog"),
                 ("spirit-21", "/21spirit-catalog"),
                 ("inner-wilderness", "/photography-catalog"),
                 ("slightly-useful-objects", "/slightlyusefulobject"),
                 (SFMOMA[0], "/featured-by-sfmoma")]:
    seg = _shop_tile(to)
    covers[slug] = _resolve_tile(slug, _tile_field(seg, "image"))
    hovers[slug] = _resolve_tile(slug, _tile_field(seg, "hoverImage"))
# Watercolour tiles: replicate the shop derivation in homeFeatured.ts
# (cover/hover overrides, swapped set, first/second visible work,
# watercolorMainImage = cardImage or main.jpg).
def _override_dict(name):
    seg = _hf[_hf.index(name):]
    seg = seg[seg.index("{"):seg.index("};")]
    return dict(re.findall(r'"([^"]+)":\s*(?:new URL\("([^"]+)"|"([^"]+)")', seg)
                and [(k, v1 or v2) for k, v1, v2 in
                     re.findall(r'"([^"]+)":\s*(?:new URL\("([^"]+)"|"([^"]+)")', seg)])
_cover_ov = _override_dict("WATERCOLOR_TILE_COVER_OVERRIDES")
_hover_ov = _override_dict("WATERCOLOR_TILE_HOVER_OVERRIDES")
_swapped = set(re.findall(r'"([^"]+)"', _hf[_hf.index("WATERCOLOR_TILE_SWAPPED"):
                                            _hf.index("]);", _hf.index("WATERCOLOR_TILE_SWAPPED"))]))
_wc_series_id = {slug: sid for sid, slug in
                 re.findall(r'id: "([IV]+)",\s+slug: "([^"]+)"',
                            open(os.path.join(SHOP_LIB, "watercolors.ts")).read())}
def _wc_main(e):
    return e["card"] or f"/watercolors/{int(e['id']):02d}/main.jpg"
for slug in ["notes-from-the-road", "residuals", "still-things"]:
    vis = [e for e in _wc_entries
           if e["series"] == _wc_series_id[slug] and not e["hidden"]]
    cover = _cover_ov.get(slug) or _wc_main(vis[0])
    hover_e = next((e for e in _wc_entries if e["id"] == _hover_ov[slug]), None) \
        if slug in _hover_ov else (vis[1] if len(vis) > 1 else vis[0])
    hover = _wc_main(hover_e)
    if slug in _swapped: cover, hover = hover, cover
    covers[slug] = _resolve_tile(slug, cover)
    hovers[slug] = _resolve_tile(slug, hover)
assert set(covers) == set(hovers) == {s for s, _, _ in TILE_SERIES}, (covers, hovers)

# Series intros from shop watercolors.ts (notes bilingual zh-first, residuals quote)
wsrc = open(os.path.join(SHOP_LIB, "watercolors.ts")).read()
def series_intro(slug):
    i = wsrc.index(f'slug: "{slug}"'); seg = wsrc[i:i+6000]
    def bt(n):
        m = re.search(r'\b'+n+r': `([^`]*)`', seg); return m.group(1) if m else ""
    def q(n):
        m = re.search(r'\b'+n+r': "([^"]*)"', seg); return m.group(1) if m else ""
    return dict(en=bt("intro"), zh=bt("introZh"), attr=q("introAttribution"),
                attrZh=q("introAttributionZh"), attrUrl=q("introAttributionUrl"))
intros = {s: series_intro(s) for s in ["notes-from-the-road", "residuals"]}

data = dict(series=[dict(slug=s, en=en, zh=zh, count=counts[s], cover=covers[s], hover=hovers[s]) for s,en,zh in TILE_SERIES],
            works=works)
assert len(works) == 67, len(works)
for w in works: assert "$" not in w["en"] + w["metaEn"]

# ---------- CSS: extract shop blocks verbatim ----------
css_src = open(SHOP_CSS).read()
def block(start_marker, end_marker=None):
    i = css_src.index(start_marker)
    if end_marker:
        j = css_src.index(end_marker, i); return css_src[i:j]
    # brace-matched single rule
    j = css_src.index("{", i); depth = 0
    for k in range(j, len(css_src)):
        depth += {"{":1,"}":-1}.get(css_src[k], 0)
        if depth == 0: return css_src[i:k+1] + "\n"
    raise ValueError(start_marker)

tokens = block("  :root {") + block("  .theme-dark {")
home_css = block(".home-container {", ".home-hero-stage {")
tile_css = block(".home-tile-grid {", ".home-tile-media-plain {")
# strip the @layer indentation from token blocks
tokens = "\n".join(l[2:] if l.startswith("  ") else l for l in tokens.splitlines())

archive_css = """/* GENERATED by shared-archive/build.py from shop src/index.css. Do not edit copies. */
@import url('https://fonts.googleapis.com/css2?family=Gloria+Hallelujah&display=swap');
""" + tokens + """
*{box-sizing:border-box}
body{margin:0;background:hsl(var(--background));color:hsl(var(--foreground));
font-family:'Aileron','Zhuque Fangsong (technical preview)','Helvetica Neue',Helvetica,Arial,sans-serif;
-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
button{font-family:inherit;cursor:pointer}
.small-title,.shop-title{font-family:'Gloria Hallelujah','Zhuque Fangsong (technical preview)','Comic Sans MS',cursive}
.product-title{font-family:'Gloria Hallelujah','Zhuque Fangsong (technical preview)','Comic Sans MS',cursive;text-transform:none}
.font-helvetica{font-family:'Aileron','Zhuque Fangsong (technical preview)','Helvetica Neue',Helvetica,Arial,sans-serif}
/* language modes, same contract as shop: en / zh / bi (zh first in bi) */
html[data-lang="en"] .lz{display:none}
html[data-lang="zh"] .le{display:none}
html[data-lang="bi"] .lz{display:block}
html[data-lang="bi"] .le{display:block}
html[data-lang="bi"] span.lz,html[data-lang="bi"] span.le{display:block}
.arch-header{display:flex;align-items:center;justify-content:space-between;gap:1.5rem;flex-wrap:wrap;
max-width:80rem;margin:0 auto;padding:1.25rem 1.5rem}
@media(min-width:640px){.arch-header{padding-inline:2rem}}
@media(min-width:1024px){.arch-header{padding-inline:3rem}}
.arch-brand{font-family:'Gloria Hallelujah','Zhuque Fangsong (technical preview)',cursive;font-size:1.25rem}
.arch-nav{display:flex;gap:1.5rem;align-items:center;flex-wrap:wrap;font-size:.8125rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.arch-nav a:hover{color:hsl(var(--primary))}
.lang-switch{display:flex;gap:.75rem}
.lang-switch button{background:none;border:none;padding:0;font-size:.8125rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:hsl(var(--muted-foreground))}
.lang-switch button.on{color:hsl(var(--foreground));text-decoration:underline;text-underline-offset:4px}
.theme-toggle{background:none;border:none;padding:.25rem;color:hsl(var(--foreground));font-size:1rem;line-height:1}
""" + home_css + tile_css + """
/* Catalog page: shop WatercolorSeriesCatalog + WorkCard, minus price/sold */
.catalog-main{flex:1;max-width:80rem;margin:0 auto;width:100%;padding:2.5rem 1.5rem}
@media(min-width:768px){.catalog-main{padding:3.5rem 2.5rem}}
.catalog-title{font-size:2.25rem;margin:.75rem 0 0;line-height:1.1}
.catalog-count{font-size:.75rem;color:hsl(var(--muted-foreground)/.6);margin:.25rem 0 0}
.intro-block{margin-top:2rem;border-radius:1.25rem;background:#000;color:#fff;padding:1.75rem;
font-size:clamp(1.55rem,3.2vw,2.75rem);font-weight:700;line-height:1.04;letter-spacing:-.01em;
box-shadow:inset 0 0 0 1px rgb(255 255 255/.2)}
@media(min-width:768px){.intro-block{padding:3rem}}
.intro-block p{white-space:pre-line;margin:0 0 1.25rem}
.intro-block p:last-child{margin-bottom:0}
.intro-attr{margin-top:1.75rem!important;font-size:.875rem;font-weight:400;line-height:1.6;letter-spacing:0;color:rgb(255 255 255/.7)}
@media(min-width:768px){.intro-attr{font-size:1rem}}
.catalog-grid{margin-top:3rem;display:grid;grid-template-columns:repeat(2,1fr);gap:3.5rem 2rem}
@media(min-width:1024px){.catalog-grid{grid-template-columns:repeat(3,1fr)}}
.card-head{display:flex;align-items:flex-start;gap:.75rem;margin-bottom:.5rem}
.card-code{flex-shrink:0;white-space:nowrap;font-size:.75rem;line-height:1.25rem}
.card-series{flex:1;min-width:0;text-align:right;font-size:10px;text-transform:uppercase;letter-spacing:.1em;line-height:1.25rem;color:hsl(var(--muted-foreground))}
.card-media{display:block;position:relative;overflow:hidden;border:1px solid hsl(var(--border));aspect-ratio:8.5/11;background:#111;width:100%;padding:0}
.card-media img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.card-title{margin:.75rem 0 0;font-size:.875rem;line-height:1.35}
.card-meta{margin:.25rem 0 0;font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:hsl(var(--muted-foreground))}
/* Browse by series is the first section here (shop has hero above it),
   so its top padding is small, not the shop home-section 4.5-7rem. */
#series{padding-top:2.5rem}
@media(min-width:640px){#series{padding-top:3.5rem}}
#series .home-tile-grid{gap:1.5rem}
@media(min-width:640px){#series .home-tile-grid{gap:2rem}}
/* Index below Browse by series: shop home section + IndexViews toggle/panels */
.index-section{border-top:1px solid hsl(var(--border))}
.view-switch{display:flex;flex-wrap:wrap;align-items:center;gap:.625rem}
.view-switch .vs-label{margin-right:.25rem;font-size:.875rem;font-weight:600;text-transform:uppercase;letter-spacing:.14em}
.view-switch button{border:1px solid hsl(var(--foreground)/.6);background:none;color:hsl(var(--foreground));
padding:.625rem 1.25rem;font-size:.875rem;font-weight:600;text-transform:uppercase;letter-spacing:.14em;transition:background .15s,color .15s}
.view-switch button:hover,.view-switch button.on{background:hsl(var(--foreground));color:hsl(var(--background))}
.view-panel[hidden]{display:none}
.index-panel{padding-top:2.5rem;padding-bottom:5rem}
.index-group{border-top:1px solid hsl(var(--border));padding:2.5rem 0}
.index-group:first-child{border-top:none;padding-top:0}
.index-group-head{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:1rem;row-gap:.25rem}
.index-group-title{font-size:1.5rem;line-height:1;margin:0}
@media(min-width:768px){.index-group-title{font-size:1.875rem}}
.index-group-count{font-size:.875rem;color:hsl(var(--muted-foreground));margin:0}
.index-group .catalog-grid{margin-top:1.5rem}

/* Map view: shop MindMapView, minus price/sold. Black canvas in both themes. */
.mm-shell{padding:1rem 0 0}
.mm-toolbar{display:flex;flex-wrap:wrap;gap:.375rem;margin-bottom:.5rem}
.mm-toolbar button{border:1px solid hsl(var(--border));background:none;color:hsl(var(--foreground));
padding:.25rem .625rem;font-size:11px;text-transform:uppercase;letter-spacing:.14em;transition:background .15s,color .15s}
.mm-toolbar button:hover,.mm-toolbar button.on{background:hsl(var(--foreground));color:hsl(var(--background))}
.mm-hint{margin:0 0 .5rem;font-size:.75rem;color:hsl(var(--muted-foreground))}
.mm-scroll{position:relative;overflow:hidden;border:1px solid hsl(var(--border));background:#000;color:#fff;
height:min(calc(100dvh - 310px),900px);min-height:500px;touch-action:pan-y}
.mm-zoom{position:relative;transform-origin:0 0}
.mm-canvas{position:relative}
.mm-canvas-svg{position:absolute;inset:0;pointer-events:none}
.mm-item{position:absolute;user-select:none}
.mm-centre-inner{display:flex;height:100%;width:100%;flex-direction:column;align-items:center;justify-content:center;
border-radius:9999px;border:2px dashed rgb(255 255 255/.8);background:#111;padding:1.25rem;text-align:center}
.mm-centre img{width:92px;height:92px;border-radius:9999px;border:1px solid rgb(255 255 255/.5);object-fit:cover}
.mm-centre-name{margin:.5rem 0 0;font-size:22px;line-height:1}
.mm-centre-sub{margin:.25rem 0 0;font-size:11px;letter-spacing:.18em;color:rgb(255 255 255/.8)}
.mm-node{background:none;border:none;padding:0;color:#fff}
.mm-node-inner{display:flex;height:100%;width:100%;flex-direction:column;align-items:center;justify-content:center;
border:1px solid rgb(255 255 255/.7);background:#0d0d0d;padding:.75rem 18px;text-align:center}
.mm-node.on{outline:2px solid hsl(var(--primary))}
.mm-node.on .mm-node-inner{border-color:hsl(var(--primary));background:#220014}
.mm-node-title{font-size:16px;line-height:1.2;color:#fff}
.mm-node-title span{display:block;white-space:nowrap}
.mm-node-count{margin-top:.25rem;font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:rgb(255 255 255/.7)}
.mm-card{background:none;border:none;padding:0;text-align:left;color:#fff}
.mm-card-inner{display:flex;height:100%;width:100%;flex-direction:column;border:1px solid rgb(255 255 255/.2);background:#000;padding:.5rem}
.mm-thumb{position:relative;display:flex;height:124px;flex-shrink:0;align-items:center;justify-content:center;overflow:hidden;background:#fff}
.mm-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.mm-card-title{padding:.5rem .375rem .25rem;font-size:12px;line-height:1.15;color:#fff}
.mm-hide-details .mm-card-title{visibility:hidden}
.mm-isolated{opacity:.16;pointer-events:none}
.mm-node.mm-isolated{opacity:.45;pointer-events:auto}
.mm-shell:fullscreen{background:#000;padding:16px;overflow:hidden}
.mm-shell:fullscreen .mm-scroll{height:calc(100dvh - 64px);min-height:0}
@media(max-width:767px){
.mm-scroll{height:auto;min-height:0;overflow:visible}
.mm-zoom{transform:none!important;width:auto!important;height:auto!important}
.mm-canvas{width:100%!important;height:auto!important}
.mm-canvas-svg{display:none}.mm-hud{display:none!important}
.mm-item{position:static;width:auto!important;height:auto!important}
.mm-centre{width:220px!important;height:220px!important;margin:0 auto 14px}
.mm-branch{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:44px}
.mm-branch .mm-node{grid-column:1/-1;margin:0 auto 10px;width:min(340px,92vw)!important}
.mm-thumb{height:132px}
.mm-card.mm-isolated{display:none}
}
@media(min-width:768px){.mm-branch{display:contents}.mm-scroll{cursor:grab}.mm-scroll:active{cursor:grabbing}}

/* Exhibitions Map inside Index view: moved from timeline.html, theme tokens */
.exh-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.exh-title{font-size:20px;margin:0}
.exh-btns button{width:30px;height:30px;font-size:15px;line-height:1;background:none;
border:1px solid hsl(var(--foreground)/.35);border-radius:8px;color:hsl(var(--foreground));margin-left:4px}
.exh-btns button.exh-reset{width:auto;padding:0 10px;font-size:12.5px}
.exh-btns button:hover{background:hsl(var(--foreground));color:hsl(var(--background))}
.exh-wrap{position:relative;width:100%}
#exh-map{display:block;width:100%;cursor:grab;touch-action:none}
#exh-map:active{cursor:grabbing}
.exh-note{color:hsl(var(--muted-foreground));font-size:12px;margin-top:10px}
.exh-block{padding-top:36px}
.exh-sech{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:hsl(var(--muted-foreground));margin-bottom:12px}
.exh-detail{font-size:15.5px;line-height:1.5;max-width:860px}
.exh-dtitle{font-size:19px;margin-bottom:2px}
.exh-meta{color:hsl(var(--muted-foreground));font-size:13.5px}
.exh-dh{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:hsl(var(--muted-foreground));margin:14px 0 6px}
.exh-detail ul,.exh-online{list-style:none;margin:0;padding:0}
.exh-detail li{margin-bottom:10px}
.exh-online li{margin-bottom:10px;font-size:13.5px;line-height:1.5}
.exh-wk{color:hsl(var(--primary))}
.exh-wk a:hover,.exh-online a:hover{text-decoration:underline}
/* Grid view: shop ProductGrid, minus price/sold/order. Search + series
   filter sidebar + flat square-card grid. */
.grid-search-row{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:flex-end;gap:1rem 2rem;margin-top:1.25rem}
.grid-search{width:100%;max-width:24rem;margin-left:auto}
.grid-search input{width:100%;background:transparent;border:none;border-bottom:1px solid hsl(var(--border));
padding:.5rem .25rem .5rem 1.5rem;font-size:.875rem;color:hsl(var(--foreground));outline:none}
.grid-search input:focus{border-bottom-color:hsl(var(--foreground))}
.grid-matched{margin:.5rem 0 0;font-size:.75rem;color:hsl(var(--muted-foreground));text-align:right}
.grid-layout{display:flex;flex-direction:column;gap:1.5rem;padding-bottom:5rem}
@media(min-width:1024px){.grid-layout{flex-direction:row;gap:3.5rem}}
.grid-filters{display:flex;flex-direction:column;align-items:flex-start;gap:.75rem}
@media(min-width:1024px){.grid-filters{width:14rem;flex-shrink:0;position:sticky;top:6rem;align-self:flex-start}}
.grid-filters .gf-head{font-size:11px;text-transform:uppercase;letter-spacing:.15em;color:hsl(var(--muted-foreground));margin:0}
.grid-filters button{background:none;border:none;padding:0;font-size:.875rem;color:hsl(var(--muted-foreground));text-align:left}
.grid-filters button:hover{color:hsl(var(--foreground))}
.grid-filters button.on{color:hsl(var(--foreground));font-weight:700;text-decoration:underline;text-underline-offset:4px}
.shop-grid{flex:1;min-width:0;display:grid;grid-template-columns:repeat(2,1fr);gap:2.5rem 1rem}
@media(min-width:640px){.shop-grid{grid-template-columns:repeat(2,1fr);gap:4rem 2.5rem}}
@media(min-width:1280px){.shop-grid{grid-template-columns:repeat(3,1fr);gap:5rem 3rem}}
.sg-card[hidden]{display:none}
.sg-media{display:block;position:relative;aspect-ratio:1;overflow:hidden;background:hsl(var(--background));
padding:.75rem;margin-bottom:1rem;width:100%;border:none}
@media(min-width:640px){.sg-media{padding:1.5rem;margin-bottom:1.5rem}}
.sg-media img{width:100%;height:100%;object-fit:contain;display:block;transition:transform .3s}
.sg-card:hover .sg-media img{transform:scale(1.03)}
.sg-cat{font-size:11px;text-transform:uppercase;letter-spacing:.15em;color:hsl(var(--muted-foreground));margin:0}
.sg-title{font-size:1rem;line-height:1.25;margin:.375rem 0 0}
.sg-meta{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:hsl(var(--muted-foreground));margin:.375rem 0 0}
.grid-empty{border:1px solid hsl(var(--border));padding:2.5rem 1.5rem;text-align:center;color:hsl(var(--muted-foreground))}
/* Motifs view: shop IndexViews renderMotif, minus price/sale facts.
   Square cover cards, See also chips jump + highlight. */
.motif-section{border-top:1px solid hsl(var(--border));padding:2.5rem 0;scroll-margin-top:7rem;transition:background .7s}
.motif-section.highlight{background:hsl(var(--foreground)/.05)}
.motif-head{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:1rem;row-gap:.25rem}
.motif-title{font-size:1.5rem;line-height:1;margin:0}
@media(min-width:768px){.motif-title{font-size:1.875rem}}
.motif-facts{font-size:.875rem;color:hsl(var(--muted-foreground));margin:0}
.motif-seealso{margin-top:.75rem;display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}
.motif-seealso .ms-label{font-size:.75rem;text-transform:uppercase;letter-spacing:.14em;color:hsl(var(--muted-foreground))}
.motif-seealso button{border:1px solid hsl(var(--border));background:none;color:hsl(var(--foreground));
padding:.25rem .625rem;font-size:.75rem;text-transform:uppercase;letter-spacing:.14em;transition:background .15s,color .15s}
.motif-seealso button:hover{background:hsl(var(--foreground));color:hsl(var(--background))}
.motif-grid{margin-top:1.5rem;display:grid;grid-template-columns:repeat(2,1fr);gap:2rem 1rem}
@media(min-width:640px){.motif-grid{grid-template-columns:repeat(3,1fr)}}
@media(min-width:1024px){.motif-grid{grid-template-columns:repeat(5,1fr)}}
.motif-card{display:block;text-align:left;background:none;border:none;padding:0;color:inherit;width:100%}
.motif-thumb{position:relative;aspect-ratio:1;overflow:hidden;background:hsl(var(--muted));display:block}
.motif-thumb img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .3s}
.motif-card:hover .motif-thumb img{transform:scale(1.03)}
.motif-card-title{margin:.5rem 0 0;font-size:.875rem;line-height:1.35}
.motif-card-meta{margin:.125rem 0 0;font-size:.875rem;color:hsl(var(--muted-foreground))}
/* Timeline view: Works Timeline sheet first (her call 2026-12-27),
   shop StreamView below it (stream graph left, selected-year details
   right), minus prices. Background follows dark/light mode. */
.tl-layout{display:flex;flex-direction:column;gap:2.5rem}
@media(min-width:1024px){.tl-layout{flex-direction:row}}
.tl-main{flex:1;min-width:0}
.tl-aside{width:100%;flex-shrink:0}
@media(min-width:1024px){.tl-aside{width:20rem}}
.stream-filter{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem 1.25rem;margin-bottom:1rem}
.stream-filter .sf-label{font-size:11px;text-transform:uppercase;letter-spacing:.15em;color:hsl(var(--muted-foreground))}
.stream-filter label{display:flex;align-items:center;gap:.5rem;font-size:.875rem;cursor:pointer}
.stream-wrap{position:relative}
.stream-wrap svg{width:100%;height:auto;display:block;user-select:none;touch-action:none;cursor:crosshair}
.stream-tip{pointer-events:none;position:absolute;z-index:10;border:1px solid hsl(var(--border));background:hsl(var(--background));color:hsl(var(--foreground));padding:.375rem .625rem}
.stream-tip p{margin:0;font-size:.75rem;white-space:nowrap;color:#171717}
.stream-tip .st-name{font-weight:600}
.stream-tip .st-sub{color:hsl(var(--muted-foreground))}
.stream-year{fill:hsl(var(--muted-foreground))}
.stream-year-on{fill:hsl(var(--foreground));font-weight:700}
.stream-legend{display:flex;flex-wrap:wrap;gap:.25rem 1rem;margin-top:.75rem}
.stream-legend span{display:flex;align-items:center;gap:.375rem;font-size:.75rem;color:hsl(var(--muted-foreground))}
.stream-legend i{display:inline-block;width:.75rem;height:.75rem;border-radius:2px}
.tl-below{margin-top:1rem;background:#0a0a0a;color:#fff;padding:.5rem 1rem}
@media(min-width:640px){.tl-below{padding:.5rem 2rem}}
.tl-aside .ta-label{font-size:11px;text-transform:uppercase;letter-spacing:.15em;color:hsl(var(--muted-foreground));margin:0}
.tl-aside .ta-year{font-size:3.75rem;line-height:1;margin:.25rem 0 0}
.tl-aside .ta-new{font-size:.875rem;margin:.75rem 0 0}
.tl-aside .ta-new b{font-size:1.5rem}
.tl-aside .ta-cum{font-size:.75rem;color:hsl(var(--muted-foreground));margin:.25rem 0 0}
.ta-list{margin-top:1.5rem;display:flex;flex-direction:column;gap:1rem}
.ta-item{display:flex;gap:.75rem;align-items:flex-start}
.ta-item:hover .ta-item-title{text-decoration:underline}
.ta-thumb{display:block;width:3.5rem;height:3.5rem;flex-shrink:0;overflow:hidden;border:1px solid hsl(var(--border));background:hsl(var(--muted))}
.ta-thumb img{width:100%;height:100%;object-fit:cover;display:block}
.ta-item-title{display:block;font-size:.875rem;line-height:1.35}
.ta-item-sub{display:block;font-size:.75rem;color:hsl(var(--muted-foreground));margin-top:.125rem}
.tl-below .index-group{border-top-color:rgb(255 255 255/.2)}
.tl-below .index-group-count,.tl-below .card-meta,.tl-below .card-series{color:rgb(255 255 255/.6)}
.tl-stream-wrap{margin-top:5rem;border-top:1px solid hsl(var(--border));padding-top:4rem}
/* Works Timeline sheet in the Timeline tab follows dark/light mode
   (her call 2026-12-27). Scoped to #arch-sheet: about.html keeps its
   always-white sheet from assets/timeline-sheet.css. */
#arch-sheet{background:transparent}
.theme-dark #arch-sheet{color:hsl(var(--foreground))}
.theme-dark #arch-sheet .tl-kicker,.theme-dark #arch-sheet .tl-axis-years span,
.theme-dark #arch-sheet .tl-zh,.theme-dark #arch-sheet .tl-legend,
.theme-dark #arch-sheet .tl-credit{color:#a8a094}
.theme-dark #arch-sheet .tl-zh-main{color:hsl(var(--foreground))}
.theme-dark #arch-sheet .tl-num,.theme-dark #arch-sheet .tl-years{color:#d98a4b}
.theme-dark #arch-sheet .tl-dot{background:#d98a4b}
.theme-dark #arch-sheet .tl-bar{background-image:linear-gradient(to right,#d98a4b 62%,transparent 38%)}
.theme-dark #arch-sheet .tl-shop:hover .tl-en,.theme-dark #arch-sheet .tl-shop:hover .tl-zh-main,
.theme-dark #arch-sheet .tl-shop:hover .tl-zh{color:#d98a4b}
/* Timeline sheet styles live in assets/timeline-sheet.css (shared
   with about.html + timeline.html, one definition). */
.map-exhibitions{margin-top:4rem;border-top:1px solid hsl(var(--border));padding-top:2.5rem}
.arch-footer{max-width:80rem;margin:0 auto;padding:3rem 1.5rem;font-size:.8125rem;color:hsl(var(--muted-foreground));display:flex;gap:2rem;flex-wrap:wrap}
.lightbox{position:fixed;inset:0;background:hsl(var(--background));z-index:50;display:none;flex-direction:column;align-items:center;justify-content:center;padding:3.5rem 5rem 2rem}
.lightbox.open{display:flex}
.lightbox img{max-width:100%;max-height:78vh;object-fit:contain}
.lb-caption{margin-top:1.2rem;text-align:center;font-size:.92rem;max-width:760px}
.lb-btn{position:absolute;background:none;border:none;font-size:1.6rem;color:hsl(var(--foreground));padding:.6rem 1rem;line-height:1}
.lb-close{top:1rem;right:1.2rem;font-size:1.3rem}.lb-prev{left:.6rem;top:50%;transform:translateY(-50%)}.lb-next{right:.6rem;top:50%;transform:translateY(-50%)}
@media(max-width:760px){.lightbox{padding:3rem 1rem 1.5rem}}
"""

archive_js = """/* GENERATED shared archive behaviour: theme + language, same keys as shop
   (cw-theme default dark, cw-lang en/zh/bi), view switch, lightbox. */
(function(){
var root=document.documentElement;
function theme(){try{var s=localStorage.getItem('cw-theme');if(s==='light'||s==='dark')return s;}catch(e){}return 'dark';}
function applyTheme(t){root.classList.toggle('theme-dark',t==='dark');
 document.querySelectorAll('.theme-toggle').forEach(function(b){b.textContent=t==='dark'?'\\u2600':'\\u263E';b.setAttribute('aria-label',t==='dark'?'Light mode':'Dark mode');});}
applyTheme(theme());
/* theme-toggle click is owned by the shared site nav (portfolio-nav.js) */
function lang(){var q=new URLSearchParams(location.search).get('lang');
 if(q==='en'||q==='zh'||q==='bi')return q;
 try{var s=localStorage.getItem('cw-lang');if(s==='zh'||s==='bi')return s;}catch(e){}return 'en';}
var cur=lang();
function labels(){document.querySelectorAll('.lang-switch button').forEach(function(b){
 var l=b.getAttribute('data-lang');b.classList.toggle('on',l===cur);});}
function applyLang(){root.setAttribute('data-lang',cur);root.lang=cur==='zh'?'zh':'en';labels();
 if(window.__lbRefresh)window.__lbRefresh();if(window.__exhRefresh)window.__exhRefresh();
 if(window.__tlRefresh)window.__tlRefresh();if(window.__streamRefresh)window.__streamRefresh();if(window.__gridRefresh)window.__gridRefresh();}
document.querySelectorAll('.lang-switch button').forEach(function(b){b.addEventListener('click',function(){
 cur=b.getAttribute('data-lang');try{localStorage.setItem('cw-lang',cur);}catch(e){}
 var q=new URLSearchParams(location.search);q.set('lang',cur);
 history.replaceState(null,'',location.pathname+'?'+q.toString()+location.hash);applyLang();});});
applyLang();
var vbtns=document.querySelectorAll('.view-switch button[data-view]');
if(vbtns.length){var panels=document.querySelectorAll('.view-panel');
 function setView(v,push){if(v==='index')v='motifs';
  if(v==='stream')v='timeline';
  if(v==='exhibitions')v='map';
  if(v!=='grid'&&v!=='map'&&v!=='timeline'&&v!=='motifs')v='timeline';
  if(v==='map'&&window.__mmFit)window.__mmFit();
  if(v==='map'&&window.__exhDraw)requestAnimationFrame(window.__exhDraw);
  panels.forEach(function(p){p.hidden=p.getAttribute('data-panel')!==v;});
  vbtns.forEach(function(b){b.classList.toggle('on',b.getAttribute('data-view')===v);});
  if(push){var q=new URLSearchParams(location.search);q.set('view',v);
   history.pushState(null,'',location.pathname+'?'+q.toString()+location.hash);}}
 vbtns.forEach(function(b){b.addEventListener('click',function(){setView(b.getAttribute('data-view'),true);});});
 window.addEventListener('popstate',function(){setView(new URLSearchParams(location.search).get('view'),false);});
 setView(new URLSearchParams(location.search).get('view'),false);}

var mm=document.querySelector('.mm-scroll');
if(mm){var zoomEl=mm.querySelector('.mm-zoom'),shell=mm.closest('.mm-shell'),
 cam={scale:.5,dx:0,dy:0},active=null;
 var CW=parseFloat(zoomEl.getAttribute('data-canvas-w')),CH=parseFloat(zoomEl.getAttribute('data-canvas-h'));
 function apply(){zoomEl.style.transform='translate('+cam.dx+'px,'+cam.dy+'px) scale('+cam.scale+')';}
 function fitRect(x,y,w,h,pad,maxScale){if(window.innerWidth<768)return;
  var box=mm.getBoundingClientRect();if(!box.width||!box.height)return;
  var sc=Math.min((box.width-pad*2)/w,(box.height-pad*2)/h);if(maxScale)sc=Math.min(maxScale,sc);
  cam={scale:sc,dx:(box.width-sc*w)/2-sc*x,dy:(box.height-sc*h)/2-sc*y};apply();}
 function fitWhole(){fitRect(0,0,CW,CH,8);}
 window.__mmFit=function(){requestAnimationFrame(fitWhole);};
 function fitBranch(key){var els=[].slice.call(mm.querySelectorAll('[data-branch="'+key+'"] .mm-item'));
  var xs=els.map(function(e){return parseFloat(e.style.left);}),ys=els.map(function(e){return parseFloat(e.style.top);});
  var xe=els.map(function(e,i){return xs[i]+parseFloat(e.style.width);}),ye=els.map(function(e,i){return ys[i]+parseFloat(e.style.height);});
  var x=Math.min.apply(null,xs),y=Math.min.apply(null,ys);
  fitRect(x,y,Math.max.apply(null,xe)-x,Math.max.apply(null,ye)-y,24,1.05);}
 function setActive(key){active=key;
  mm.querySelectorAll('.mm-node').forEach(function(n){var k=n.getAttribute('data-node');
   n.classList.toggle('on',k===key);n.classList.toggle('mm-isolated',!!key&&k!==key);
   n.setAttribute('aria-pressed',k===key?'true':'false');});
  mm.querySelectorAll('.mm-card').forEach(function(c){
   c.classList.toggle('mm-isolated',!!key&&c.getAttribute('data-branch')!==key);});
  mm.querySelectorAll('.mm-lines').forEach(function(g){
   g.setAttribute('opacity',key&&g.getAttribute('data-branch')!==key?'0.12':'1');});
  var fitBtn=shell.querySelector('[data-mm="fit"]');
  if(fitBtn){fitBtn.classList.toggle('on',!key);
   fitBtn.querySelector('.le').textContent=key?'Show the whole map':'Fit whole map';
   fitBtn.querySelector('.lz').textContent=key?'\\u56DE\\u5230\\u6574\\u56FE':'\\u5168\\u56FE';}
  if(key)fitBranch(key);else fitWhole();}
 mm.querySelectorAll('.mm-node').forEach(function(n){n.addEventListener('click',function(){
  var k=n.getAttribute('data-node');setActive(active===k?null:k);});});
 shell.querySelector('[data-mm="fit"]').addEventListener('click',function(){setActive(null);});
 function zoomCentre(f){var box=mm.getBoundingClientRect();
  var sc=Math.max(.2,Math.min(2.5,cam.scale*f));
  var wx=(box.width/2-cam.dx)/cam.scale,wy=(box.height/2-cam.dy)/cam.scale;
  cam={scale:sc,dx:box.width/2-wx*sc,dy:box.height/2-wy*sc};apply();}
 shell.querySelector('[data-mm="zoom-in"]').addEventListener('click',function(){zoomCentre(1.3);});
 shell.querySelector('[data-mm="zoom-out"]').addEventListener('click',function(){zoomCentre(1/1.3);});
 var detBtn=shell.querySelector('[data-mm="details"]');
 detBtn.addEventListener('click',function(){var off=mm.classList.toggle('mm-hide-details');
  detBtn.classList.toggle('on',off);detBtn.setAttribute('aria-pressed',off?'true':'false');});
 var fsBtn=shell.querySelector('[data-mm="fullscreen"]');
 fsBtn.addEventListener('click',function(){
  if(document.fullscreenElement)document.exitFullscreen();
  else if(shell.requestFullscreen)shell.requestFullscreen();});
 document.addEventListener('fullscreenchange',function(){
  var on=!!document.fullscreenElement;fsBtn.classList.toggle('on',on);
  fsBtn.querySelector('.le').textContent=on?'Exit fullscreen':'Fullscreen';
  fsBtn.querySelector('.lz').textContent=on?'\\u9000\\u51FA\\u5168\\u5C4F':'\\u5168\\u5C4F';
  setTimeout(function(){if(active)fitBranch(active);else fitWhole();},50);});
 shell.querySelector('[data-mm="reset"]').addEventListener('click',function(){setActive(null);});
 var pan=null;
 mm.addEventListener('pointerdown',function(e){if(window.innerWidth<768)return;
  if(e.target.closest('a,button'))return;
  pan={x:e.clientX,y:e.clientY,dx:cam.dx,dy:cam.dy};
  try{mm.setPointerCapture(e.pointerId);}catch(err){}});
 mm.addEventListener('pointermove',function(e){if(!pan)return;
  cam.dx=pan.dx+(e.clientX-pan.x);cam.dy=pan.dy+(e.clientY-pan.y);apply();});
 mm.addEventListener('pointerup',function(){pan=null;});
 mm.addEventListener('pointercancel',function(){pan=null;});
 mm.addEventListener('wheel',function(e){if(window.innerWidth<768)return;e.preventDefault();
  var box=mm.getBoundingClientRect(),px=e.clientX-box.left,py=e.clientY-box.top;
  var sc=Math.max(.2,Math.min(2.5,cam.scale*Math.exp(-e.deltaY*.0012)));
  var wx=(px-cam.dx)/cam.scale,wy=(py-cam.dy)/cam.scale;
  cam={scale:sc,dx:px-wx*sc,dy:py-wy*sc};apply();},{passive:false});
 var lastW=0,lastH=0;
 if(window.ResizeObserver)new ResizeObserver(function(){var b=mm.getBoundingClientRect();
  if(Math.abs(b.width-lastW)<1&&Math.abs(b.height-lastH)<1)return;lastW=b.width;lastH=b.height;
  if(!mm.closest('.view-panel').hidden){if(active)fitBranch(active);else fitWhole();}}).observe(mm);
}
/* Grid view: search + series filter, shop ProductGrid behaviour minus
   price/sold/order. */
var gridSearch=document.getElementById('grid-search');
if(gridSearch){var gridCards=[].slice.call(document.querySelectorAll('.sg-card')),
 gridBtns=[].slice.call(document.querySelectorAll('.grid-filters button[data-series]')),
 gridEmpty=document.getElementById('grid-empty'),
 gridMatched=document.getElementById('grid-matched'),gridSeries='all';
 function gridApply(){var q=gridSearch.value.trim().toLowerCase(),shown=0;
  gridCards.forEach(function(c){
   var ok=(gridSeries==='all'||c.getAttribute('data-series')===gridSeries)
    &&(!q||c.getAttribute('data-search').indexOf(q)>=0);
   c.hidden=!ok;if(ok)shown++;});
  gridEmpty.hidden=shown>0;
  gridMatched.textContent=q?shown+' '+(cur==='zh'?'件符合':'matched'):'';}
 gridSearch.addEventListener('input',gridApply);
 gridBtns.forEach(function(b){b.addEventListener('click',function(){
  gridSeries=b.getAttribute('data-series');
  gridBtns.forEach(function(x){x.classList.toggle('on',x===b);});gridApply();});});
 window.__gridRefresh=gridApply;}

/* Motifs view: See also chips jump + highlight, shop IndexViews. */
document.querySelectorAll('[data-motif-jump]').forEach(function(b){
 b.addEventListener('click',function(){
  var el=document.getElementById('motif-'+b.getAttribute('data-motif-jump'));
  if(!el)return;el.scrollIntoView({behavior:'smooth',block:'start'});
  el.classList.add('highlight');
  setTimeout(function(){el.classList.remove('highlight');},2600);});});

/* Stream view: shop StreamView ported. One stream per series, thickness
   = cumulative works up to each year; monotone cubic bands, in/out
   labels, medium filter, drag/click year, hover tip, selected-year
   aside. Prices and shop links dropped (archive rule); aside items
   link to the series catalog page. */
var streamDataEl=document.getElementById('stream-data');
if(streamDataEl){
var STREAM=JSON.parse(streamDataEl.textContent);
var SW=1000,SH=470,SPAD=14,STOP=26,SBOT=40,SLFS=14;
var SBODY="'Aileron','Zhuque Fangsong (technical preview)','Helvetica','Arial',sans-serif";
var sFilter='all',sYear=2026,sHover=null,sDrag=false,sGeom=[],sSamples=[],sVbExtra=0,sYears=[],sSeries=[];
var sWrap=document.getElementById('stream-wrap'),sSvg=document.getElementById('stream-svg'),
 sTip=document.getElementById('stream-tip'),sLegend=document.getElementById('stream-legend');
function sName(s){return cur==='zh'?s.zh:(cur==='bi'?s.zh+' / '+s.en:s.en);}
function sTitle(w){return cur==='zh'?w.zh:(cur==='bi'?w.zh+' / '+w.en:w.en);}
function sInterp(xs,ys){var n=xs.length,d=[],m=new Array(n).fill(0),i;
 for(i=0;i<n-1;i++)d.push((ys[i+1]-ys[i])/(xs[i+1]-xs[i]));
 m[0]=d[0];m[n-1]=d[n-2];
 for(i=1;i<n-1;i++)m[i]=(d[i-1]+d[i])/2;
 for(i=0;i<n-1;i++){if(d[i]===0){m[i]=0;m[i+1]=0;}
  else{var a=m[i]/d[i],b=m[i+1]/d[i],s=a*a+b*b;
   if(s>9){var tau=3/Math.sqrt(s);m[i]=tau*a*d[i];m[i+1]=tau*b*d[i];}}}
 return function(x){if(x<=xs[0])return ys[0];if(x>=xs[n-1])return ys[n-1];
  var i=0;while(x>xs[i+1])i++;
  var h=xs[i+1]-xs[i],t=(x-xs[i])/h,t2=t*t,t3=t2*t;
  return (2*t3-3*t2+1)*ys[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*ys[i+1]+(t3-t2)*h*m[i+1];};}
function sTextW(text,fs){var em=0;
 for(var i=0;i<text.length;i++){var ch=text[i];
  if(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch))em+=1.0;
  else if(ch===' ')em+=0.28;else if(/[A-Z]/.test(ch))em+=0.62;
  else if(/[0-9]/.test(ch))em+=0.56;else if(':,.'.indexOf(ch)>=0)em+=0.3;else em+=0.5;}
 return em*fs;}
function sWrapLabel(text,fs){if(cur==='zh'||sTextW(text,fs)<=200)return[text];
 var colon=text.indexOf(': ');
 if(colon>0)return[text.slice(0,colon+1),text.slice(colon+2)];
 var best=-1;
 for(var i=0;i<text.length;i++)
  if(text[i]===' '&&(best<0||Math.abs(i-text.length/2)<Math.abs(best-text.length/2)))best=i;
 if(best>0)return[text.slice(0,best),text.slice(best+1)];
 return[text];}
function sEsc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
function sX(yr){return SPAD+((yr-sYears[0])/(sYears[sYears.length-1]-sYears[0]))*(SW-2*SPAD);}
function streamRender(){
 sSeries=STREAM.filter(function(s){return sFilter==='all'||s.group===sFilter;});
 var ys=[];sSeries.forEach(function(s){s.works.forEach(function(w){ys.push(w.year);});});
 var mn=Math.min.apply(null,ys),mx=Math.max.apply(null,ys);sYears=[];
 for(var y=mn;y<=mx;y++)sYears.push(y);
 if(sYear<mn)sYear=mn;if(sYear>mx)sYear=mx;
 var cum=sSeries.map(function(s){var run=0;
  return sYears.map(function(y){run+=s.works.filter(function(w){return w.year===y;}).length;return run;});});
 var totals=sYears.map(function(_,i){return cum.reduce(function(a,c){return a+c[i];},0);});
 var scale=(SH-STOP-SBOT)/Math.max.apply(null,totals.concat([1]));
 var interps=cum.map(function(c){return sInterp(sYears,c);});
 var totalInterp=sInterp(sYears,totals);
 sSamples=[];for(var t=sYears[0];t<=sYears[sYears.length-1];t+=0.05)sSamples.push(t);
 sSamples.push(sYears[sYears.length-1]);
 var paths=sSeries.map(function(s,si){var top=[],bot=[];
  sSamples.forEach(function(t){var below=0;
   for(var j=0;j<si;j++)below+=Math.max(0,interps[j](t));
   var v=Math.max(0,interps[si](t)),total=Math.max(0,totalInterp(t));
   var yTop=SH/2-(total/2)*scale+below*scale;
   top.push(sX(t).toFixed(1)+','+yTop.toFixed(1));
   bot.push(sX(t).toFixed(1)+','+(yTop+v*scale).toFixed(1));});
  return 'M'+top.join(' L')+' L'+bot.reverse().join(' L')+' Z';});
 sGeom=sSeries.map(function(_,si){return sSamples.map(function(t){var below=0;
   for(var j=0;j<si;j++)below+=Math.max(0,interps[j](t));
   var total=Math.max(0,totalInterp(t)),v=Math.max(0,interps[si](t));
   var top=SH/2-(total/2)*scale+below*scale;
   return{thick:v*scale,mid:top+(v*scale)/2,top:top};});});
 var pxPerYear=(SW-2*SPAD)/(sYears[sYears.length-1]-sYears[0]);
 var inL=[],outL=[];
 sSeries.forEach(function(s,si){var text=sName(s),g=sGeom[si];
  var peak=Math.max.apply(null,g.map(function(p){return p.thick;}));
  var peakIdx=g.findIndex(function(p){return p.thick>=peak-1e-9;});
  var w=sTextW(text,SLFS),k2=Math.max(1,Math.round(w/2/pxPerYear/0.05)),best=null;
  for(var ci=k2;ci+k2<g.length;ci++){var maxTop=-Infinity,minBot=Infinity;
   for(var j=ci-k2;j<=ci+k2;j++){
    if(g[j].top>maxTop)maxTop=g[j].top;
    if(g[j].top+g[j].thick<minBot)minBot=g[j].top+g[j].thick;}
   var room=minBot-maxTop;if(room<SLFS*1.2+5)continue;
   var score=room-Math.abs(ci-peakIdx)*0.01;
   if(!best||score>best.score)best={score:score,ci:ci,y:(maxTop+minBot)/2};}
  if(best){var cx=Math.min(Math.max(sX(sSamples[best.ci]),SPAD+16+w/2),SW-SPAD-16-w/2);
   inL.push({kind:'in',text:text,lines:[text],x:cx,y:best.y});}
  else{var end=g[g.length-1],lines=sWrapLabel(text,SLFS);
   var lw=Math.max.apply(null,lines.map(function(ln){return sTextW(ln,SLFS);}));
   outL.push({kind:'out',text:text,lines:lines,x:SW+14,y:end.mid,w:lw,
    leaderFrom:{x:SW-SPAD+2,y:end.mid}});}});
 function blockHalf(l){return(l.lines.length*SLFS*1.18)/2;}
 outL.sort(function(a,b){return a.y-b.y;});
 for(var i=1;i<outL.length;i++){var minY=outL[i-1].y+blockHalf(outL[i-1])+blockHalf(outL[i])+8;
  if(outL[i].y<minY)outL[i].y=minY;}
 if(outL.length){var lastL=outL[outL.length-1];
  var overflow=lastL.y+blockHalf(lastL)-(SH-SBOT);
  if(overflow>0)outL.forEach(function(l){l.y-=overflow;});
  var firstL=outL[0],underflow=STOP-(firstL.y-blockHalf(firstL));
  if(underflow>0)outL.forEach(function(l){l.y+=underflow;});}
 sVbExtra=outL.length?Math.max.apply(null,outL.map(function(l){return l.x+(l.w||0);}))-SW+10:0;
 var h='';
 paths.forEach(function(d,i){h+='<path d="'+d+'" fill="'+sSeries[i].color+'" opacity="0.88"/>';});
 inL.concat(outL).forEach(function(lb){
  if(lb.kind==='in'){h+='<text x="'+lb.x+'" y="'+lb.y+'" text-anchor="middle" dominant-baseline="middle"'
   +' style="font-size:'+SLFS+'px;font-family:'+SBODY+';fill:#ffffff;pointer-events:none">'+sEsc(lb.text)+'</text>';}
  else{h+='<g style="pointer-events:none"><line x1="'+lb.leaderFrom.x+'" y1="'+lb.leaderFrom.y
   +'" x2="'+(lb.x-7)+'" y2="'+lb.y+'" stroke="#6b6b6b" stroke-width="1" opacity="0.7"/>'
   +'<text x="'+lb.x+'" y="'+(lb.y-((lb.lines.length-1)*SLFS*1.18)/2)+'" text-anchor="start" dominant-baseline="middle"'
   +' style="font-size:'+SLFS+'px;font-family:'+SBODY+';fill:#ffffff">'
   +lb.lines.map(function(ln,i){return '<tspan x="'+lb.x+'" dy="'+(i===0?0:SLFS*1.18)+'">'+sEsc(ln)+'</tspan>';}).join('')
   +'</text></g>';}});
 h+='<line x1="'+sX(sYear)+'" x2="'+sX(sYear)+'" y1="8" y2="'+(SH-SBOT+12)
  +'" stroke="currentColor" stroke-width="1.6"/>';
 sYears.forEach(function(y){h+='<text x="'+sX(y)+'" y="'+(SH-12)+'" text-anchor="middle"'
  +' style="font-size:13px;pointer-events:none" class="'+(y===sYear?'stream-year-on':'stream-year')+'">'+y+'</text>';});
 sSvg.setAttribute('viewBox','0 0 '+(SW+sVbExtra)+' '+SH);
 sSvg.innerHTML=h;
 sLegend.innerHTML=sSeries.map(function(s){
  return '<span><i style="background:'+s.color+'"></i>'+sEsc(sName(s))
   +(cur==='zh'?'（'+s.works.length+' 件）':' ('+s.works.length+' works)')+'</span>';}).join('');
 streamAside();}
function streamAside(){
 var newWorks=[];sSeries.forEach(function(s){s.works.forEach(function(w){
  if(w.year===sYear)newWorks.push({w:w,s:s});});});
 newWorks.sort(function(a,b){return a.w.key<b.w.key?-1:1;});
 var cumTotal=0;sSeries.forEach(function(s){s.works.forEach(function(w){
  if(w.year<=sYear)cumTotal++;});});
 document.getElementById('ta-year').textContent=sYear;
 document.getElementById('ta-count').textContent=newWorks.length;
 document.getElementById('ta-cum').textContent=cur==='zh'
  ?'到这一年，河里共有 '+cumTotal+' 件作品'
  :cumTotal+' works in the river by this year';
 document.getElementById('ta-list').innerHTML=newWorks.length?newWorks.map(function(x){
  return '<a class="ta-item" href="portfolio-'+x.s.slug+'.html">'
   +'<span class="ta-thumb"><img src="'+sEsc(x.w.img)+'" alt="" loading="lazy"></span>'
   +'<span><span class="ta-item-title product-title">'+sEsc(sTitle(x.w))+'</span>'
   +'<span class="ta-item-sub">'+sEsc(sName(x.s))+'</span></span></a>';}).join('')
  :'<p class="ta-item-sub">'+(cur==='zh'?'这一年没有新作。':'No new works this year.')+'</p>';}
function sYearFromEvent(e){var rect=sSvg.getBoundingClientRect();
 var px=((e.clientX-rect.left)/rect.width)*(SW+sVbExtra);
 var ratio=(px-SPAD)/(SW-2*SPAD);
 var yr=sYears[0]+ratio*(sYears[sYears.length-1]-sYears[0]);
 return Math.min(sYears[sYears.length-1],Math.max(sYears[0],Math.round(yr)));}
function sHoverFromEvent(e){var rect=sSvg.getBoundingClientRect();
 var vx=((e.clientX-rect.left)/rect.width)*(SW+sVbExtra);
 var vy=((e.clientY-rect.top)/rect.height)*SH;
 var span=sYears[sYears.length-1]-sYears[0];
 var t=sYears[0]+((vx-SPAD)/(SW-2*SPAD))*span;
 var idx=Math.max(0,Math.min(sSamples.length-1,Math.round((t-sYears[0])/0.05)));
 var si=-1;
 for(var i=0;i<sSeries.length;i++){var g=sGeom[i]&&sGeom[i][idx];
  if(g&&g.thick>0.6&&vy>=g.top-1&&vy<=g.top+g.thick+1){si=i;break;}}
 if(si<0){sHover=null;sTip.hidden=true;return;}
 var year=Math.min(sYears[sYears.length-1],Math.max(sYears[0],Math.round(t)));
 var s=sSeries[si];
 var nw=s.works.filter(function(w){return w.year===year;}).length;
 var cw=s.works.filter(function(w){return w.year<=year;}).length;
 var wrect=sWrap.getBoundingClientRect();
 var hx=e.clientX-wrect.left,hy=e.clientY-wrect.top,TW=210,TH=58;
 var left=hx+14;if(left+TW>wrect.width)left=hx-TW-10;
 var top=hy+14;if(top+TH>wrect.height)top=hy-TH-10;
 sTip.style.left=Math.max(2,left)+'px';sTip.style.top=Math.max(2,top)+'px';
 sTip.innerHTML='<p class="st-name">'+sEsc(sName(s))+'</p><p class="st-sub">'
  +(cur==='zh'?year+' 年 · 新增 '+nw+' 件 · 累计 '+cw+' 件'
             :year+' · '+nw+' new · '+cw+' cumulative')+'</p>';
 sTip.hidden=false;}
sSvg.addEventListener('pointerdown',function(e){sDrag=true;
 try{sSvg.setPointerCapture(e.pointerId);}catch(err){}
 sYear=sYearFromEvent(e);streamRender();sHoverFromEvent(e);});
sSvg.addEventListener('pointermove',function(e){
 if(sDrag){var y=sYearFromEvent(e);if(y!==sYear){sYear=y;streamRender();}}
 sHoverFromEvent(e);});
sSvg.addEventListener('pointerup',function(){sDrag=false;});
sSvg.addEventListener('pointerleave',function(){sDrag=false;sTip.hidden=true;});
document.querySelectorAll('input[name="stream-medium"]').forEach(function(r){
 r.addEventListener('change',function(){sFilter=r.value;streamRender();});});
window.__streamRefresh=streamRender;
streamRender();
}


var lb=document.getElementById('lightbox');
if(lb){var img=document.getElementById('lb-img'),cap=document.getElementById('lb-caption'),current=null;
 function stages(){var p=document.querySelector('.view-panel:not([hidden])')||document;
  return [].slice.call(p.querySelectorAll('[data-lb]'));}
 function fmt(s){var x=s.split('|');return '<span class="product-title">'+x[0]+'</span><br><span class="card-meta">'+x[1]+'</span>';}
 function caption(b){if(cur==='zh')return fmt(b.getAttribute('data-cap-zh'));
  if(cur==='bi')return fmt(b.getAttribute('data-cap-zh'))+'<br>'+fmt(b.getAttribute('data-cap-en'));
  return fmt(b.getAttribute('data-cap-en'));}
 function show(b){current=b;img.src=b.getAttribute('data-img');img.alt=b.getAttribute('aria-label')||'';
  cap.innerHTML=caption(b);lb.classList.add('open');document.body.style.overflow='hidden';}
 function hide(){lb.classList.remove('open');document.body.style.overflow='';img.removeAttribute('src');current=null;}
 function step(d){if(!current)return;var l=stages(),i=l.indexOf(current);if(i<0)return;show(l[(i+d+l.length)%l.length]);}
 document.querySelectorAll('[data-lb]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();show(b);});});
 document.getElementById('lb-close').addEventListener('click',hide);
 document.getElementById('lb-prev').addEventListener('click',function(){step(-1);});
 document.getElementById('lb-next').addEventListener('click',function(){step(1);});
 lb.addEventListener('click',function(e){if(e.target===lb)hide();});
 document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;
  if(e.key==='Escape')hide();if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);});
 window.__lbRefresh=function(){if(current)cap.innerHTML=caption(current);};}

/* Exhibitions Map: moved from timeline.html into the Index view
   (her call 2026-12-27). Same data/content; archive rule: no shop links,
   series names link only to their own site when one exists. */
var exhCanvas=document.getElementById('exh-map');
if(exhCanvas){
var EXH_LANES=[{"id": "remains", "en": "Remains", "zh": "遗迹", "color": "#ef476f"}, {"id": "residuals", "en": "Residuals", "zh": "残留", "color": "#06d6a0"}, {"id": "stillthings", "en": "Still Things", "zh": "静物", "color": "#118ab2"}, {"id": "road", "en": "Notes from the Road", "zh": "行旅拾记", "color": "#73d2de"}, {"id": "spirit", "en": "In the Spirit of the 21st Century", "zh": "21世纪精神", "color": "#b565d8"}, {"id": "innerwilderness", "en": "Inner Wilderness", "zh": "内在荒原", "color": "#e8b04b"}, {"id": "deathvalley", "en": "Reflections in the Death Valley", "zh": "死亡谷倒影", "color": "#d9c27a"}, {"id": "sahara", "en": "Sahara from 6 to 10: An Archive", "zh": "撒哈拉晚六时至早十时", "color": "#e0a458"}, {"id": "highlands", "en": "Scottish Highlands: Heroism of the Vista", "zh": "苏格兰高地：视域的英雄主义", "color": "#7fb069"}, {"id": "theater", "en": "Theater", "zh": "剧院", "color": "#c97b4a"}, {"id": "unfinished", "en": "Unfinished Archive", "zh": "未完成的档案", "color": "#ffd166"}, {"id": "google", "en": "Google Searches", "zh": "谷歌搜索", "color": "#84a98c"}, {"id": "feedscanner", "en": "Feed Scanner", "zh": "信息流扫描仪", "color": "#f4845f", "site": "https://chunw.github.io/feedscanner"}, {"id": "artempath", "en": "Art.empath.io", "zh": "Art.empath.io", "color": "#f07167", "site": "https://chunweb.wordpress.com/2018/12/10/art-empath-io/"}, {"id": "immemory", "en": "IMMEMORY", "zh": "IMMEMORY", "color": "#4cc9f0", "site": "https://covid-immemory.com"}, {"id": "cavedance", "en": "Cave Dance", "zh": "窟舞", "color": "#90e0a8", "site": "https://cavedance.art"}, {"id": "negotiated", "en": "Negotiated Intelligence", "zh": "协商智能", "color": "#ff5d8f", "site": "https://negotiated-intelligence.org"}, {"id": "suo", "en": "Slightly Useful Objects", "zh": "微用之物", "color": "#ffa62b"}];
var EXH=[{"n": "Forms Before Dissolving", "v": "Apsara Studio Gallery", "c": "London", "y0": 2026, "y1": 2026, "lane": "residuals"}, {"n": "Leaky Boundaries, LIC Arts Open 13th Edition", "v": "Metropolitan Building", "c": "Long Island City", "y0": 2026, "y1": 2026, "lane": "suo"}, {"n": "Fun In Progress", "v": "HMVC Gallery, publicly screened in Times Square", "c": "New York", "y0": 2026, "y1": 2026, "lane": "remains"}, {"n": "Significant Colour", "v": "PH21 Gallery", "c": "Budapest", "y0": 2025, "y1": 2025, "lane": "photography"}, {"n": "Personality: Contemporary Portraiture", "v": "PH21 Gallery", "c": "Budapest", "y0": 2024, "y1": 2024, "lane": "photography", "work": "Hours, Minutes", "workZh": "时，分"}, {"n": "Creating Beyond Words: Generative AI As An Artist Tool", "v": ":iidrr Gallery", "c": "New York", "y0": 2023, "y1": 2023, "lane": "unfinished", "work": "Unfinished Archive", "workZh": "未完成的档案"}, {"n": "Cave Dance", "v": "CAMLab Cave at Harvard University", "c": "Cambridge", "y0": 2022, "y1": 2022, "lane": "cavedance", "note": "& Online", "work": "Cave Dance", "workZh": "窟舞"}, {"n": "İz Dünyası: The Waste Land", "v": "Akbank Sanat and Open Dialogue İstanbul", "c": "Istanbul", "y0": 2022, "y1": 2022, "lane": "google", "work": "The Waste Land", "workZh": "荒原"}, {"n": "We Are Sorry to Inform That", "v": "LAPSUS", "c": "Timisoara", "y0": 2022, "y1": 2022, "lane": "spirit"}, {"n": "Monochrome", "v": "PH21 Gallery", "c": "Budapest", "y0": 2022, "y1": 2022, "lane": "photography"}, {"n": "Personality: Contemporary Portraiture", "v": "PH21 Gallery", "c": "Budapest", "y0": 2022, "y1": 2022, "lane": "photography"}, {"n": "LIC-A@Atlantic 2020", "v": "Atlantic Gallery", "c": "New York", "y0": 2020, "y1": 2020, "lane": "spirit"}, {"n": "Drawings In A Time of Social Distancing", "v": "Culture Lab LIC at The Plaxall Gallery", "c": "New York", "y0": 2020, "y1": 2020, "lane": "spirit"}, {"n": "art.empath.io", "v": "SFMOMA (San Francisco Museum of Modern Art)", "c": "San Francisco", "y0": 2018, "y1": 2018, "lane": "artempath", "work": "Art.empath.io"}, {"n": "art.empath.io", "v": "Anderson Collection at Stanford University", "c": "Stanford", "y0": 2018, "y1": 2018, "lane": "artempath", "work": "Art.empath.io"}, {"n": "Stanford Arts Departmental Show", "v": "Stanford Art Gallery", "c": "Stanford", "y0": 2018, "y1": 2018, "lane": "feedscanner", "work": "Feed Scanner", "workZh": "信息流扫描仪"}, {"n": "Kaimu Theater: Form, Shadow, Mind", "v": "Cheng's Ancestral Hall, Panlong Tiandi", "c": "Shanghai", "y0": 2023, "y1": 2024, "lane": "cavedance", "work": "Cave Dance", "workZh": "窟舞"}, {"n": "Civilizations in Fusion: The Sound of Camel Bells, Silk Road Art Exhibition", "v": "Beijing Minsheng Art Museum", "c": "Beijing", "y0": 2024, "y1": 2024, "lane": "cavedance", "work": "Cave Dance", "workZh": "窟舞"},{"n":"Submission Friday (7-time Featured Artist)","v":"SFMOMA (San Francisco Museum of Modern Art)","c":"San Francisco","y0":2016,"y1":2019,"lane":"photography"},{"n":"Feminist Narratives (Featured Artist)","v":"Stanford Women's Community Center","c":"Stanford","y0":2017,"y1":2018,"lane":"photography"},{"n":"Stanford Arts Open Studios","v":"Stanford Art Gallery","c":"Stanford","y0":2017,"y1":2017,"lane":"photography"},{"n":"Stanford Arts Experimental Media Lab Winter Exhibition","v":"Stanford Art Gallery","c":"Stanford","y0":2019,"y1":2019,"lane":"photography"},{"n":"Stories From The Room","v":"Center for Contemporary Art Kitakyushu","c":"Kitakyushu","y0":2020,"y1":2020,"lane":"photography"},{"n":"Stories From The Room","v":"Rockbund Art Museum","c":"Shanghai","y0":2020,"y1":2020,"lane":"photography"},{"n":"Stories From The Room","v":"TarraWarra Museum of Art","c":"Healesville","y0":2020,"y1":2020,"lane":"photography"},{"n":"COVIDEO-19 NOTES","v":"Undercurrent","c":"New York","y0":2020,"y1":2020,"lane":"photography"},{"n":"Global Auspicious Zodiac Design Competition Exhibition","v":"United Nations Headquarters","c":"New York","y0":2026,"y1":2026,"lane":"suo"}];
var EXH_ONLINE=[{"n": "Negotiated Intelligence Pavilion, The Wrong Biennale 7th Edition", "v": "The Wrong Biennale", "y0": 2025, "y1": 2026, "lane": "negotiated", "curated": true, "work": "Negotiated Intelligence", "workZh": "协商智能"}, {"n": "We Are Sorry to Inform That, Net Art died but is doing well Pavilion, The Wrong Biennale 6th Edition", "v": "The Wrong Biennale", "y0": 2023, "y1": 2024, "lane": "negotiated", "curated": false}, {"n": "Light of Day: Rejects Reconsidered", "v": "Lodger Gallery, Kansas City, USA (Online)", "y0": 2022, "y1": 2022, "lane": "spirit", "curated": false}, {"n": "Online Flat File", "v": "Deanna Evans Projects (Online)", "y0": 2021, "y1": 2021, "lane": "spirit", "curated": false}, {"n": "Imprints: Past & Present", "v": "Vacant Museum (Online)", "y0": 2020, "y1": 2020, "lane": "spirit", "curated": false}, {"n": "Infected Instructions", "v": "(Online)", "y0": 2020, "y1": 2020, "lane": "google", "curated": false}, {"n": "Global Horizons 2026", "v": "online", "y0": 2026, "y1": 2026, "lane": "residuals", "curated": false}, {"n": "IMMEMORY: On COVID-19", "v": "online", "y0": 2021, "y1": 2026, "lane": "immemory", "curated": true, "work": "IMMEMORY"},{"n":"Solo Exhibition: Chun Wang — Visions in Watercolor","v":"Yatou Green Art (Online)","y0":2026,"y1":2026},{"n":"Artist Residency Exhibition Vol.9","v":"World of Co, Sofia (Online)","y0":2021,"y1":2021},{"n":"Artist-in-Residence Exhibition","v":"Dear Artists (Online)","y0":2021,"y1":2021}];
var EXH_ARTLOC=[{"c": "Wuhan", "project": "immemory", "y0": 2020, "y1": 2022}, {"c": "Rotterdam", "project": "immemory", "y0": 2020, "y1": 2022}, {"c": "New York", "project": "immemory", "y0": 2020, "y1": 2022}, {"c": "Berlin", "project": "immemory", "y0": 2020, "y1": 2022}, {"c": "Durban", "project": "immemory", "y0": 2020, "y1": 2022}, {"c": "Bali", "project": "immemory", "y0": 2020, "y1": 2022}, {"c": "Kerala", "project": "immemory", "y0": 2020, "y1": 2022}, {"c": "Santiago", "project": "immemory", "y0": 2020, "y1": 2022}];
var EXH_CITIES={"London": {"en": "London", "zh": "伦敦", "country": {"en": "UK", "zh": "英国"}, "lat": 51.507, "lon": -0.128}, "New York": {"en": "New York", "zh": "纽约", "country": {"en": "USA", "zh": "美国"}, "lat": 40.713, "lon": -74.006}, "Budapest": {"en": "Budapest", "zh": "布达佩斯", "country": {"en": "Hungary", "zh": "匈牙利"}, "lat": 47.498, "lon": 19.04}, "Cambridge": {"en": "Cambridge", "zh": "剑桥", "country": {"en": "USA", "zh": "美国"}, "lat": 42.373, "lon": -71.11}, "Istanbul": {"en": "Istanbul", "zh": "伊斯坦布尔", "country": {"en": "Turkey", "zh": "土耳其"}, "lat": 41.008, "lon": 28.978}, "Timisoara": {"en": "Timișoara", "zh": "蒂米什瓦拉", "country": {"en": "Romania", "zh": "罗马尼亚"}, "lat": 45.748, "lon": 21.209}, "Kitakyushu": {"en": "Kitakyushu", "zh": "Kitakyushu", "country": {"en": "Japan", "zh": "日本"}, "lat": 33.883, "lon": 130.873}, "Shanghai": {"en": "Shanghai", "zh": "上海", "country": {"en": "China", "zh": "中国"}, "lat": 31.23, "lon": 121.474}, "Healesville": {"en": "Healesville", "zh": "Healesville", "country": {"en": "Australia", "zh": "澳大利亚"}, "lat": -37.656, "lon": 145.513}, "Stanford": {"en": "Stanford", "zh": "斯坦福", "country": {"en": "USA", "zh": "美国"}, "lat": 37.424, "lon": -122.166}, "San Francisco": {"en": "San Francisco", "zh": "旧金山", "country": {"en": "USA", "zh": "美国"}, "lat": 37.775, "lon": -122.419}, "Beijing": {"en": "Beijing", "zh": "北京", "country": {"en": "China", "zh": "中国"}, "lat": 39.904, "lon": 116.407}, "Wuhan": {"en": "Wuhan", "zh": "武汉", "lat": 30.59, "lon": 114.31}, "Rotterdam": {"en": "Rotterdam", "zh": "鹿特丹", "lat": 51.92, "lon": 4.48}, "Berlin": {"en": "Berlin", "zh": "柏林", "lat": 52.52, "lon": 13.4}, "Durban": {"en": "Durban", "zh": "德班", "lat": -29.86, "lon": 31.02}, "Bali": {"en": "Bali", "zh": "巴厘岛", "lat": -8.34, "lon": 115.09}, "Kerala": {"en": "Kerala", "zh": "喀拉拉", "lat": 10.85, "lon": 76.27}, "Santiago": {"en": "Santiago", "zh": "圣地亚哥", "lat": -33.45, "lon": -70.67}};
var EXH_LAND=["........................................................................", "........................XXXXXXX.........................................", "........................XXXXXXX..........XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX", ".XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX..XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX", ".XXXXXXXXXXXXXXXXXXXXXXXXXXXXX...XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX", ".XXXXXXXXXXXXXXXXXXXXXXXXXXXXX...XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX", ".........XXXXXXXXXXXXXXX.........XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX", ".........XXXXXXXXXXXXXXX.........XXXXXXXXX.XXXXXXXXXXXXXXXXXXXXX........", "..........XXXXXXXXXXXXX..........XXXXXXXXX.XXXXXXXXXXXXXXXXXXXXX........", "..........XXXXXXXXXXXXX..........XXXXXXXXX..XXXXXXXXXXXXXXXXXXXX........", "...........XXXXXXXXXX...........XXXXXXXXXX..XXXXXXXXXXXXXXXXXXXX........", "...........XXXXXXXXXX...........XXXXXXXXXXXXXXXX.XXXXXXXXXXX.XXX........", "............XXXXXXX.............XXXXXXXXXXXXXXXX.XXXXXXXXXXX............", "............XXXXXXXX............XXXXXXXXXXXXXXXX.XXXXXXXXX..............", "..............XXXXXX............XXXXXXXXXXXXXXXX.XXXXXXXXX..............", "..............XXXXXXXXXXXX......XXXXXXXXXXXXXX...XXXX...................", "....................XXXXXX......XXXXXXXXXXXXXX........XXXXXX............", "....................XXXXXXXXX........XXXXXXX..........XXXXXXXXXX........", ".....................XXXXXXXX........XXXXXXX..........XXXXXXXXXX........", ".....................XXXXXXXX........XXXXXXX..............XXXXXXXX......", ".....................XXXXXXX.........XXXXXXX..............XXXXXXXX......", ".....................XXXXXXX.........XXXXXXX..............XXXXXXXX......", ".....................XXXXX............XXXXX...............XXXXXXXX......", ".....................XXXXX............XXXXX...............XXXXXXXX......", "....................XXXXXX.............XXX................XXXXXXXX......", "....................XXXX.............................................XX.", "....................XXXX.............................................XX.", "........................................................................", "........................................................................", "........................................................................", "........................................................................", "........................................................................", "........................................................................", "........................................................................", "........................................................................", "........................................................................"];

var exhT={
 en:{title:'Exhibitions Map',reset:'Reset',online:'Online exhibitions',details:'Details',
  work:'Work',seriesL:'Series',exhibitions:'Exhibitions',
  note:'\u25CF numbered circles \u2014 exhibitions in each city \u00B7 \u25C6 = one IMMEMORY artist',
  detailDefault:'Click a city on the map.'},
 zh:{title:'\u5C55\u89C8\u5730\u56FE',reset:'\u91CD\u7F6E',online:'\u7EBF\u4E0A\u5C55\u89C8',details:'\u8BE6\u60C5',
  work:'\u4F5C\u54C1',seriesL:'\u7CFB\u5217',exhibitions:'\u5C55\u89C8',
  note:'\u25CF \u6570\u5B57\u5706\u5708 \u2014 \u6BCF\u5EA7\u57CE\u5E02\u7684\u5C55\u89C8\u6570 \u00B7 \u25C6 \u6BCF\u4E2A\u83F1\u5F62 = \u4E00\u4F4D IMMEMORY \u827A\u672F\u5BB6',
  detailDefault:'\u70B9\u5730\u56FE\u4E0A\u7684\u57CE\u5E02\u3002'},
 bi:{title:'Exhibitions Map \u00B7 \u5C55\u89C8\u5730\u56FE',reset:'Reset \u00B7 \u91CD\u7F6E',
  online:'Online exhibitions \u00B7 \u7EBF\u4E0A\u5C55\u89C8',details:'Details \u00B7 \u8BE6\u60C5',
  work:'Work \u00B7 \u4F5C\u54C1',seriesL:'Series \u00B7 \u7CFB\u5217',exhibitions:'Exhibitions \u00B7 \u5C55\u89C8',
  note:'\u25CF numbered circles \u00B7 \u6570\u5B57\u5706\u5708 \u2014 exhibitions per city \u00B7 \u6BCF\u57CE\u5C55\u89C8\u6570 \u00B7 \u25C6 = one IMMEMORY artist \u00B7 \u6BCF\u4E2A\u83F1\u5F62\u4E00\u4F4D\u827A\u672F\u5BB6',
  detailDefault:'Click a city on the map.<br>\u70B9\u5730\u56FE\u4E0A\u7684\u57CE\u5E02\u3002'}};
var exhSel=null,exhView={z:1,ox:0,oy:0},exhMarkers=[];
var exhCtx=exhCanvas.getContext('2d');
function exhDark(){return root.classList.contains('theme-dark');}
function exhL(o){if(!o)return'';if(cur==='zh')return o.zh||o.en||'';
 if(cur==='bi')return (o.en||'')+(o.zh?' \u00B7 '+o.zh:'');return o.en||'';}
function exhLane(id){for(var i=0;i<EXH_LANES.length;i++)if(EXH_LANES[i].id===id)return EXH_LANES[i];return null;}
function exhEsc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function exhYears(a,b){return a===b?String(a):a+'\u2013'+b;}
function exhWorkLine(e){if(!e.work)return'';var w=e.work;
 if(cur==='zh'&&e.workZh)w=e.workZh;
 if(cur==='bi')w=e.work+(e.workZh?' \u00B7 '+e.workZh:'');
 return '<br><span class="exh-wk">'+exhEsc(exhT[cur].work)+': '+exhEsc(w)+'</span>';}
function exhItem(e,showCity){var l=exhLane(e.lane);
 var meta=exhEsc(e.v)+(showCity&&e.c?' \u00B7 '+exhEsc(exhL(EXH_CITIES[e.c]||{en:e.c}))
  +((EXH_CITIES[e.c]||{}).country?', '+exhEsc(exhL(EXH_CITIES[e.c].country)):''):'')
  +' \u00B7 '+exhYears(e.y0,e.y1)+(e.note?' '+exhEsc(e.note):'');
 var link='';
 if(l){var nm=exhEsc(exhL(l));
  if(l.site)nm='<a href="'+l.site+'" target="_blank" rel="noreferrer">'+nm+'</a>';
  link='<br><span class="exh-wk">'+exhEsc(exhT[cur].seriesL)+': '+nm+'</span>';}
 return '<li><b>'+exhEsc(e.n)+'</b><br>'+meta+exhWorkLine(e)+link+'</li>';}
function exhBuildOnline(){var ol=document.getElementById('exh-online-list');
 ol.innerHTML=EXH_ONLINE.map(function(e){var l=exhLane(e.lane),lanePart='';
  if(l)lanePart=' \u00B7 '+(l.site?'<a href="'+l.site+'" target="_blank" rel="noreferrer">'+exhEsc(exhL(l))+'</a>':exhEsc(exhL(l)));
  return '<li>'+exhEsc(e.n)+'<br><span class="exh-meta">'+exhEsc(e.v)+' \u00B7 '+exhYears(e.y0,e.y1)+lanePart+'</span></li>';}).join('');}
function exhShowDetail(city){var body=document.getElementById('exh-detail-body');
 if(!city){body.innerHTML=exhT[cur].detailDefault;return;}
 var exhs=EXH.filter(function(e){return e.c===city;});
 var arts=EXH_ARTLOC.filter(function(a){return a.c===city;});
 var h='<div class="exh-dtitle">'+exhEsc(exhL(EXH_CITIES[city]||{en:city}))+'</div>';
 if(arts.length)h+='<div class="exh-meta">\u25C6 IMMEMORY \u00B7 '+exhYears(arts[0].y0,arts[0].y1)+'</div>';
 if(exhs.length)h+='<div class="exh-dh">'+exhEsc(exhT[cur].exhibitions)+'</div><ul>'
  +exhs.map(function(e){return exhItem(e,false);}).join('')+'</ul>';
 body.innerHTML=h;}
function exhSelect(city){exhSel=city;exhShowDetail(city);exhDraw();}
function exhSize(){var w=exhCanvas.parentElement.clientWidth;if(!w)return null;
 var h=Math.round(w/2),dpr=window.devicePixelRatio||1;
 exhCanvas.width=w*dpr;exhCanvas.height=h*dpr;exhCanvas.style.height=h+'px';
 exhCtx.setTransform(dpr,0,0,dpr,0,0);return{w:w,h:h};}
function exhW2s(wx,wy,w,h){var s=(w/360)*exhView.z;
 return[wx*s+exhView.ox+(w-360*s)/2,wy*s+exhView.oy+(h-180*s)/2];}
function exhDraw(){var sz=exhSize();if(!sz)return;var w=sz.w,h=sz.h,dark=exhDark();
 var mx=w*(exhView.z-1)/2,my=h*(exhView.z-1)/2;
 exhView.ox=Math.max(-mx,Math.min(mx,exhView.ox));
 exhView.oy=Math.max(-my,Math.min(my,exhView.oy));
 exhCtx.clearRect(0,0,w,h);
 exhCtx.fillStyle=dark?'#0a0a0a':'#efe9da';exhCtx.fillRect(0,0,w,h);
 var s=(w/360)*exhView.z,cell=5;
 exhCtx.fillStyle=dark?'#262626':'#d9d0ba';
 for(var r=0;r<EXH_LAND.length;r++)for(var c=0;c<EXH_LAND[r].length;c++){
  if(EXH_LAND[r][c]!=='X')continue;var p=exhW2s(c*cell,r*cell,w,h);
  exhCtx.fillRect(p[0],p[1],cell*s+0.6,cell*s+0.6);}
 exhCtx.strokeStyle=dark?'rgba(245,242,234,0.10)':'rgba(20,20,20,0.10)';exhCtx.lineWidth=1;
 for(var gx=0;gx<=360;gx+=30){var a=exhW2s(gx,0,w,h),b=exhW2s(gx,180,w,h);
  exhCtx.beginPath();exhCtx.moveTo(a[0],a[1]);exhCtx.lineTo(b[0],b[1]);exhCtx.stroke();}
 for(var gy=0;gy<=180;gy+=30){var a2=exhW2s(0,gy,w,h),b2=exhW2s(360,gy,w,h);
  exhCtx.beginPath();exhCtx.moveTo(a2[0],a2[1]);exhCtx.lineTo(b2[0],b2[1]);exhCtx.stroke();}
 exhMarkers=[];
 var artBy={};EXH_ARTLOC.forEach(function(x){(artBy[x.c]=artBy[x.c]||[]).push(x);});
 Object.keys(artBy).forEach(function(city){var co=EXH_CITIES[city];if(!co)return;
  var p=exhW2s(co.lon+180,90-co.lat,w,h);
  if(p[0]<-10||p[0]>w+10||p[1]<-10||p[1]>h+10)return;
  var dim=exhSel&&exhSel!==city;
  exhCtx.save();exhCtx.globalAlpha=dim?0.2:0.85;
  exhCtx.translate(p[0],p[1]);exhCtx.rotate(Math.PI/4);
  exhCtx.fillStyle='#8a8a8a';exhCtx.fillRect(-3.4,-3.4,6.8,6.8);exhCtx.restore();
  exhMarkers.push({city:city,x:p[0],y:p[1]});});
 var byCity={};EXH.forEach(function(e){if(e.c)(byCity[e.c]=byCity[e.c]||[]).push(e);});
 Object.keys(byCity).forEach(function(city){
  var visible=byCity[city].filter(function(e){return exhLane(e.lane);});
  var co=EXH_CITIES[city];if(!co)return;
  var p=exhW2s(co.lon+180,90-co.lat,w,h);
  if(p[0]<-12||p[0]>w+12||p[1]<-12||p[1]>h+12)return;
  var dim=exhSel&&exhSel!==city;
  exhCtx.save();exhCtx.globalAlpha=dim?0.18:1;
  exhCtx.beginPath();exhCtx.arc(p[0],p[1],9.5,0,Math.PI*2);
  exhCtx.fillStyle=visible.length?exhLane(visible[0].lane).color:'#b49b6a';exhCtx.fill();
  exhCtx.lineWidth=exhSel===city?2.4:1.5;
  exhCtx.strokeStyle=exhSel===city?'hsl(328,85%,72%)':(dark?'#0a0a0a':'#f7f4ec');exhCtx.stroke();
  exhCtx.font='bold 9.5px Helvetica, Arial, sans-serif';exhCtx.textAlign='center';
  exhCtx.fillStyle='#ffffff';exhCtx.fillText(String(byCity[city].length),p[0],p[1]+3.5);
  exhCtx.restore();
  exhMarkers.push({city:city,x:p[0],y:p[1]});
  if(exhView.z>=1.35||exhSel===city){
   exhCtx.save();exhCtx.globalAlpha=dim?0.25:1;
   exhCtx.font='11px Helvetica, Arial, sans-serif';exhCtx.lineWidth=3;
   exhCtx.strokeStyle=dark?'rgba(10,10,10,0.85)':'rgba(247,244,236,0.9)';
   var label=exhL(EXH_CITIES[city]);
   exhCtx.strokeText(label,p[0]+13,p[1]+4);
   exhCtx.fillStyle=dark?'#f5f2ea':'#1a1a1a';exhCtx.fillText(label,p[0]+13,p[1]+4);
   exhCtx.restore();}});}
function exhZoomAt(cx,cy,factor){var w=exhCanvas.parentElement.clientWidth,h=Math.round(w/2);
 var s0=w/360,z=exhView.z,nz=Math.max(1,Math.min(8,z*factor));
 if(nz===z){exhDraw();return;}
 var wx=(cx-(w/2)*(1-z)-exhView.ox)/(s0*z),wy=(cy-(h/2)*(1-z)-exhView.oy)/(s0*z);
 exhView.ox=cx-wx*s0*nz-(w/2)*(1-nz);exhView.oy=cy-wy*s0*nz-(h/2)*(1-nz);exhView.z=nz;
 if(exhView.z===1){exhView.ox=0;exhView.oy=0;}exhDraw();}
var exhPtr={},exhPinch=0,exhDrag=null,exhMoved=false;
exhCanvas.addEventListener('pointerdown',function(ev){
 exhCanvas.setPointerCapture(ev.pointerId);
 exhPtr[ev.pointerId]={x:ev.offsetX,y:ev.offsetY};
 var ks=Object.keys(exhPtr);
 if(ks.length===2){var a=exhPtr[ks[0]],b=exhPtr[ks[1]];exhPinch=Math.hypot(a.x-b.x,a.y-b.y);}
 exhDrag={x:ev.offsetX,y:ev.offsetY};exhMoved=false;});
exhCanvas.addEventListener('pointermove',function(ev){
 if(!exhPtr[ev.pointerId])return;var prev=exhPtr[ev.pointerId];
 var dx=ev.offsetX-prev.x,dy=ev.offsetY-prev.y;
 exhPtr[ev.pointerId]={x:ev.offsetX,y:ev.offsetY};
 var ks=Object.keys(exhPtr);
 if(ks.length===2){var a=exhPtr[ks[0]],b=exhPtr[ks[1]];
  var d=Math.hypot(a.x-b.x,a.y-b.y);
  if(exhPinch>0)exhZoomAt((a.x+b.x)/2,(a.y+b.y)/2,d/exhPinch);
  exhPinch=d;exhMoved=true;}
 else if(ks.length===1){
  if(Math.abs(ev.offsetX-exhDrag.x)+Math.abs(ev.offsetY-exhDrag.y)>4)exhMoved=true;
  if(exhMoved&&exhView.z>1){exhView.ox+=dx;exhView.oy+=dy;exhDraw();}}});
function exhEndPtr(ev){delete exhPtr[ev.pointerId];
 if(Object.keys(exhPtr).length===0&&!exhMoved&&exhDrag){
  var best=null,bd=14;
  exhMarkers.forEach(function(m){var d=Math.hypot(m.x-ev.offsetX,m.y-ev.offsetY);
   if(d<bd){bd=d;best=m;}});
  if(best)exhSelect(exhSel===best.city?null:best.city);
  else if(exhSel)exhSelect(null);}
 if(Object.keys(exhPtr).length<2)exhPinch=0;}
exhCanvas.addEventListener('pointerup',exhEndPtr);
exhCanvas.addEventListener('pointercancel',function(ev){delete exhPtr[ev.pointerId];});
exhCanvas.addEventListener('wheel',function(ev){ev.preventDefault();
 exhZoomAt(ev.offsetX,ev.offsetY,ev.deltaY<0?1.18:1/1.18);},{passive:false});
exhCanvas.addEventListener('dblclick',function(ev){exhZoomAt(ev.offsetX,ev.offsetY,1.6);});
document.getElementById('exh-zoom-in').addEventListener('click',function(){
 var w=exhCanvas.parentElement.clientWidth;exhZoomAt(w/2,w/4,1.5);});
document.getElementById('exh-zoom-out').addEventListener('click',function(){
 var w=exhCanvas.parentElement.clientWidth;exhZoomAt(w/2,w/4,1/1.5);});
document.getElementById('exh-zoom-reset').addEventListener('click',function(){
 exhView={z:1,ox:0,oy:0};exhDraw();});
function exhRefresh(){var d=exhT[cur];
 document.getElementById('exh-title').textContent=d.title;
 document.getElementById('exh-zoom-reset').textContent=d.reset;
 document.getElementById('exh-online-h').textContent=d.online;
 document.getElementById('exh-details-h').textContent=d.details;
 document.getElementById('exh-note').textContent=d.note;
 exhBuildOnline();exhShowDetail(exhSel);exhDraw();}
window.__exhDraw=exhDraw;window.__exhRefresh=exhRefresh;
var exhRsz;window.addEventListener('resize',function(){
 clearTimeout(exhRsz);exhRsz=setTimeout(exhDraw,120);});
exhRefresh();
}
})();
"""

README = """# Shared archive (generated, do not edit copies)

One source for the shop (chunwangshop.com, subset with prices) and the
official archive (chunwang.art/portfolio, no prices).

- Canonical generator: `~/workspace/shared-archive/build.py` locally;
  mirrored at `shared-archive/build.py` in the shop repo.
- Data source: shop `src/lib/{remains,21spirit,photography}.ts`, the
  Slightly Useful Objects collection + artwork-level products in shop
  `src/lib/products.ts`, plus the personal-site watercolor captions.
  Add or rename a work in the shop
  data first, then rerun the generator.
- Style source: shop `src/index.css` (tokens, .theme-dark, home-section,
  home-tile blocks are extracted verbatim into archive.css).
- Rerun: `python3 ~/workspace/shared-archive/build.py`, then push the
  regenerated `shared-archive/` copies to both repos and the generated
  personal pages (portfolio.html, portfolio-<series>.html) to chunwangart.
- Index views follow the shop IndexViews: Grid / Map / Timeline
  (default) / Motifs. Timeline is the timeline.html sheet first, shop
  stream graph below it, background following dark/light mode (data and
  renderer + styles reused from assets/timeline-data.js +
  timeline-sheet.js + timeline-sheet.css (same as about page),
  shop links dropped). Map is the shop mind map plus the
  Exhibitions Map below it (data embedded in the generator, moved
  from timeline.html 2026-12-27). Motifs data is shop src/lib/motifIndex.ts verbatim;
  archive works + SUO + the artwork supplement render, pure shop
  products (packets, tote, bookmarks) drop out; the residue motif
  reads Residuals. Featured by SFMOMA is a selection series (tile,
  catalog and Map branch, last like the shop): its works and names
  come from the motifIndex featured-by-sfmoma entry. Every series
  tile cover and hover is read from the shop homeFeatured tile
  settings, never hardcoded in the generator. Tile order is read
  from the shop homeFeatured seriesTiles order too.
- Theme/language contract shared with the shop: localStorage `cw-theme`
  (default dark, `.theme-dark` on <html>), `cw-lang` en/zh/bi, `?lang=`.
"""

def esc(s): return html.escape(s, quote=True)
def ital(s):  # shop contract: *...* in plain intro text renders <em>, stars dropped
    return re.sub(r"\*([^*]+)\*", r"<em>\1</em>", esc(s))
def bi(en, zh): return f'<span class="le">{esc(en)}</span><span class="lz">{esc(zh)}</span>'

HEADER = """<header class="site-header cw-site-header" data-site-nav data-current="portfolio" data-archive></header>
<script src="assets/portfolio-nav.js"></script>"""
FOOTER = """<footer class="arch-footer"><span>© Chun Wang</span>
<a href="about.html">About / CV</a><a href="watercolor-portfolio.html">Watercolors</a>
<a href="timeline.html">Timeline</a></footer>
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Artwork">
<button type="button" class="lb-btn lb-close" id="lb-close" aria-label="Close">×</button>
<button type="button" class="lb-btn lb-prev" id="lb-prev" aria-label="Previous">‹</button>
<img id="lb-img" alt=""><div class="lb-caption" id="lb-caption"></div>
<button type="button" class="lb-btn lb-next" id="lb-next" aria-label="Next">›</button></div>
<script src="assets/shared-archive/archive.js"></script></body></html>"""
HEAD = """<!DOCTYPE html>
<html lang="en" data-lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title} | Chun Wang</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://www.chunwang.art{path}">
<link href="https://freight.cargo.site/t/original/i/cd01efcd573557daf61540aa7d220e35d40b984f4b587c15585d434148b5ba78/favicon2.ico" rel="shortcut icon">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fontsapi.zeoseven.com/7/main/result.css" rel="stylesheet" referrerpolicy="no-referrer">
<link rel="stylesheet" href="assets/shared-archive/archive.css">
<link rel="stylesheet" href="assets/site-nav.css">
<link rel="stylesheet" href="assets/motion.css">
<link rel="stylesheet" href="assets/timeline-sheet.css">
</head><body>
"""

def card(w, code="", label=None):
    s_en, s_zh = label or (next(en for s,en,zh in SERIES if s == w["series"]),
                           next(zh for s,en,zh in SERIES if s == w["series"]))
    return f"""<article><div class="card-head"><span class="card-code">{esc(code)}</span>
<span class="card-series">{bi(s_en, s_zh)}</span></div>
<button type="button" class="card-media" data-lb data-img="{esc(w['img'])}"
data-cap-en="{esc(w['en'])}|{esc(w['metaEn'])}" data-cap-zh="{esc(w['zh'])}|{esc(w['metaZh'])}"
aria-label="{esc(w['en'])}"><img src="{esc(w['img'])}" alt="{esc(w['en'])}" loading="lazy"></button>
<h3 class="card-title product-title">{bi(w['en'], w['zh'])}</h3>
<p class="card-meta">{bi(w['metaEn'], w['metaZh'])}</p></article>"""

# ---- portfolio.html: Browse by series tiles, then Index (shop home structure:
# section head + Switch view toggle + Grid/Map/Timeline/Motifs/Exhibitions panels).
# Tile click opens the series catalog page, never scrolls. ----
tiles = "\n".join(f"""<a class="home-tile group" href="portfolio-{s}.html">
<span class="home-tile-media" style="display:block">
<img src="{esc(covers[s])}" alt="" aria-hidden="true" loading="lazy" class="home-tile-img home-tile-img-base">
<img src="{esc(hovers[s])}" alt="" aria-hidden="true" loading="lazy" class="home-tile-img home-tile-img-hover">
<span class="home-tile-scrim" aria-hidden="true"></span>
<span class="home-tile-body"><span class="home-tile-title">{bi(en, zh)}</span>
<span class="home-tile-count">{counts[s]} <span class="le">works</span><span class="lz">件</span></span>
<span class="home-tile-action">{bi('View series','查看系列')} ↗</span></span></span></a>"""
    for s,en,zh in TILE_SERIES)

# Grid: shop ProductGrid flat grid + search + series filter, archive
# works, no price/sold/order. Card: square contain image, series
# eyebrow, product-title, meta line where the shop shows price.
def sg_card(w):
    s_en = next(en for s,en,zh in SERIES if s == w["series"])
    s_zh = next(zh for s,en,zh in SERIES if s == w["series"])
    search = esc((w["en"] + " " + w["zh"] + " " + s_en + " " + s_zh + " " + w["metaEn"]).lower())
    return f"""<article class="sg-card" data-series="{w['series']}" data-search="{search}">
<button type="button" class="sg-media" data-lb data-img="{esc(w['img'])}"
data-cap-en="{esc(w['en'])}|{esc(w['metaEn'])}" data-cap-zh="{esc(w['zh'])}|{esc(w['metaZh'])}"
aria-label="{esc(w['en'])}"><img src="{esc(w['img'])}" alt="{esc(w['en'])}" loading="lazy"></button>
<p class="sg-cat font-helvetica">{bi(s_en, s_zh)}</p>
<h3 class="sg-title product-title">{bi(w['en'], w['zh'])}</h3>
<p class="sg-meta font-helvetica">{bi(w['metaEn'], w['metaZh'])}</p></article>"""

grid_filters = "\n".join(
    [f'<button type="button" data-series="all" class="on">{bi("All series","全部系列")} ({len(works)})</button>'] +
    [f'<button type="button" data-series="{s}">{bi(en, zh)} ({counts[s]})</button>' for s,en,zh in SERIES])
grid_panel = f"""<div class="grid-search-row"><div class="grid-search">
<input type="search" id="grid-search" aria-label="Search works" placeholder="Search">
<p class="grid-matched" id="grid-matched"></p></div></div>
<div class="grid-layout">
<aside class="grid-filters font-helvetica"><p class="gf-head">{bi('Series','系列')}</p>
{grid_filters}</aside>
<div class="shop-grid">{''.join(sg_card(w) for w in works)}
<p class="grid-empty" id="grid-empty" hidden>{bi('No works match.','没有符合的作品。')}</p>
</div></div>"""

# Motifs: shop motifIndex.ts data verbatim (order, names, seeAlso, item
# ids), rendered like shop renderMotif minus price/sale facts. Items
# that are shop products, not archive works, drop out; a motif with no
# archive works is not rendered and seeAlso only joins rendered motifs.
# Her call 2026-12-27: the residue motif reads Residuals, not Residue.
_motif_src = open(os.path.join(SHOP_LIB, "motifIndex.ts")).read()
_motifs = []
for _m in re.finditer(r'\{\s+id: "([^"]+)",\s+nameEn: "([^"]+)",\s+nameZh: "([^"]+)",\s+seeAlso: \[([^\]]*)\],\s+items: \[([^\]]*)\]', _motif_src, re.S):
    _motifs.append(dict(id=_m.group(1), en=_m.group(2), zh=_m.group(3),
                        see=re.findall(r'"([^"]+)"', _m.group(4)),
                        items=re.findall(r'"([^"]+)"', _m.group(5))))
assert len(_motifs) == 16, len(_motifs)
_by_key = {w["key"]: w for w in works + SUPPLEMENT}
assert len(_by_key) == len(works) + len(SUPPLEMENT), "duplicate work keys"
for _mo in _motifs:
    if _mo["id"] == "residue": _mo["en"] = "Residuals"
    _mo["works"] = [_by_key[i] for i in _mo["items"] if i in _by_key]
_rendered = [mo for mo in _motifs if mo["works"]]
_rendered_ids = {mo["id"] for mo in _rendered}
def motif_card(w):
    return f"""<button type="button" class="motif-card" data-lb data-img="{esc(w['img'])}"
data-cap-en="{esc(w['en'])}|{esc(w['metaEn'])}" data-cap-zh="{esc(w['zh'])}|{esc(w['metaZh'])}"
aria-label="{esc(w['en'])}"><span class="motif-thumb"><img src="{esc(w['img'])}" alt="{esc(w['en'])}" loading="lazy"></span>
<span class="motif-card-title product-title" style="display:block">{bi(w['en'], w['zh'])}</span>
<span class="motif-card-meta" style="display:block">{bi(w['metaEn'], w['metaZh'])}</span></button>"""
def motif_section(mo):
    see = [o for o in _rendered if o["id"] in mo["see"]]
    see_html = ""
    if see:
        chips = "".join(f'<button type="button" data-motif-jump="{o["id"]}">{bi(o["en"], o["zh"])}</button>' for o in see)
        see_html = f'<div class="motif-seealso"><span class="ms-label">{bi("See also","参见")}</span>{chips}</div>'
    cards = "".join(motif_card(w) for w in mo["works"])
    return f"""<section class="motif-section" id="motif-{mo['id']}">
<div class="motif-head"><h3 class="motif-title shop-title">{bi(mo['en'], mo['zh'])}</h3>
<p class="motif-facts">{len(mo['works'])} <span class="le">works</span><span class="lz">件</span></p></div>
{see_html}
<div class="motif-grid">{cards}</div></section>"""
motif_panel = "\n".join(motif_section(mo) for mo in _rendered)

# Stream: shop StreamView data. Shop order and colours, seven series.
STREAM_SERIES = [("notes-from-the-road","watercolor","#6baed6"),
                 ("residuals","watercolor","#e07a5f"),
                 ("still-things","watercolor","#81b29a"),
                 ("inner-wilderness","photography","#9b7ec8"),
                 ("remains","mixed","#bc6c25"),
                 ("spirit-21","mixed","#e9c46a"),
                 ("slightly-useful-objects","objects","#ef8354")]
stream_data = []
for slug, group, color in STREAM_SERIES:
    en = next(e for s,e,z in SERIES if s == slug)
    zh = next(z for s,e,z in SERIES if s == slug)
    ws = [dict(key=w["key"], en=w["en"], zh=w["zh"], year=int(w["year"]), img=w["img"])
          for w in works if w["series"] == slug and w["year"]]
    stream_data.append(dict(slug=slug, en=en, zh=zh, group=group, color=color, works=ws))
def stream_panel_html():
    filters = [("all","All","全部"),("watercolor","Watercolor","水彩"),
               ("photography","Photography","摄影"),("mixed","Mixed media","综合媒材"),
               ("objects","Objects","物件")]
    radios = "".join(
        f'<label><input type="radio" name="stream-medium" value="{v}"{" checked" if v=="all" else ""}> {bi(en, zh)}</label>'
        for v,en,zh in filters)
    data_json = json.dumps(stream_data, ensure_ascii=False).replace("</", "<\\/")
    return f"""<div class="tl-layout"><div class="tl-main">
<div class="stream-filter font-helvetica" role="radiogroup" aria-label="Filter by medium">
<span class="sf-label">{bi('Filter by medium','按媒介筛选')}</span>{radios}</div>
<div class="stream-wrap" id="stream-wrap">
<svg id="stream-svg" role="img" aria-label="Stream graph of works by series and year"></svg>
<div class="stream-tip font-helvetica" id="stream-tip" hidden></div></div>
<div class="stream-legend font-helvetica" id="stream-legend"></div>
</div>
<aside class="tl-aside font-helvetica">
<p class="ta-label">{bi('Selected year','选中的年份')}</p>
<p class="ta-year small-title" id="ta-year">2026</p>
<p class="ta-new"><b id="ta-count">0</b> {bi('new works','件新作')}</p>
<p class="ta-cum" id="ta-cum"></p>
<div class="ta-list" id="ta-list"></div>
</aside></div>
<script type="application/json" id="stream-data">{data_json}</script>"""


# Timeline: timeline.html sheet view first, stream graph below it
# (her calls 2026-12-27: both, sheet before stream). Reuses that page's
# data + renderer; shop links stripped (archive rule), site links kept.
def timeline_panel_html():
    return """<div class="sheetScroll"><div class="sheet" id="arch-sheet"></div></div>
<script src="assets/timeline-data.js"></script>
<script src="assets/timeline-sheet.js"></script>
<script>
(function(){
if(typeof LANES!=="undefined")LANES.forEach(function(s){delete s.shop;});
var T={en:{kicker:"Timeline",ongoing:" ongoing"},
 zh:{kicker:"\u65f6\u95f4\u7ebf",ongoing:" \u8fdb\u884c\u4e2d"},
 bi:{kicker:"Timeline \u00b7 \u65f6\u95f4\u7ebf",ongoing:" ongoing"}};
function curLang(){var q=new URLSearchParams(location.search).get("lang");
 if(q==="en"||q==="zh"||q==="bi")return q;
 try{var v=localStorage.getItem("cw-lang");if(v==="zh"||v==="bi")return v;}catch(e){}return "en";}
function draw(){if(typeof buildTimelineSheet==="function")buildTimelineSheet(curLang(),T,"arch-sheet");}
window.__tlRefresh=draw;draw();
})();
</script>"""

# Map panel: shop MindMapView layout (centre, series nodes on an ellipse,
# work clusters on a larger ellipse, dashed centre lines), archive data,
# no price/sold. One branch per archive series, evenly spaced.
def _label_w(t):
    return sum(17 if '\u3400' <= c <= '\u9fff' else 6 if c == ' ' else
               11 if c.isupper() or c.isdigit() else 9 if c.islower() else 7
               for c in t.upper())
def _wrap_label(t):
    units = t.split() if ' ' in t else list(t)
    if len(units) <= 1: return [t]
    joiner = ' ' if ' ' in t else ''
    n = max(1, math.ceil(_label_w(t) / 150))
    if n == 1: return [t]
    best = [None, float('inf')]
    def walk(start, left, acc):
        if left == 1:
            lines = acc + [joiner.join(units[start:])]
            ws = [_label_w(x) for x in lines]
            score = max(ws) * 10000 + sum((w - sum(ws)/len(ws))**2 for w in ws)
            if score < best[1]: best[0], best[1] = lines, score
            return
        for end in range(start + 1, len(units) - left + 2):
            walk(end, left - 1, acc + [joiner.join(units[start:end])])
    walk(0, n, [])
    return best[0] or [t]

def map_panel_html():
    CW_, CH_, GAP, CENTRE = 152, 192, 11, 220
    rects = [(-CENTRE/2, -CENTRE/2, CENTRE, CENTRE, "centre")]
    branches = []
    for idx, (slug, en, zh) in enumerate(TILE_SERIES):
        ws = SFMOMA_WORKS if slug == SFMOMA[0] else [w for w in works if w["series"] == slug]
        th = math.radians(-90 + idx * 360 / len(TILE_SERIES)); ux, uy = math.cos(th), math.sin(th)
        lines_en, lines_zh = _wrap_label(en), _wrap_label(zh)
        nw = max(184, math.ceil(max(_label_w(x) for x in lines_en + lines_zh)) + 36)
        nh = max(76, math.ceil(max(len(lines_en), len(lines_zh)) * 19.2) + 16 + 24)
        nx, ny = 660 * ux, 460 * uy
        node = (nx - nw/2, ny - nh/2, nw, nh, f"node-{slug}")
        rects.append(node)
        cols = max(1, min(len(ws), min(4, math.ceil(math.sqrt(len(ws) * (CH_/CW_) * 1.35)))))
        rows = math.ceil(len(ws) / cols)
        clw, clh = cols*CW_ + (cols-1)*GAP, rows*CH_ + (rows-1)*GAP
        cx, cy = 1520 * ux, 1060 * uy
        cards = []
        for i, w in enumerate(ws):
            r, c = divmod(i, cols)
            rect = (cx - clw/2 + c*(CW_+GAP), cy - clh/2 + r*(CH_+GAP), CW_, CH_, f"{slug}-{i}")
            rects.append(rect); cards.append((rect, w))
        branches.append(dict(slug=slug, en=en, zh=zh, ws=ws, node=node,
                             node_c=(nx, ny), lines_en=lines_en, lines_zh=lines_zh, cards=cards))
    for i, a in enumerate(rects):
        for b in rects[i+1:]:
            assert not (a[0] < b[0]+b[2] and b[0] < a[0]+a[2] and
                        a[1] < b[1]+b[3] and b[1] < a[1]+a[3]), (a[4], b[4])
    minx = min(r[0] for r in rects) - 24; miny = min(r[1] for r in rects) - 24
    canw = max(r[0]+r[2] for r in rects) + 24 - minx
    canh = max(r[1]+r[3] for r in rects) + 24 - miny
    def st(r): return (f"left:{r[0]-minx:.1f}px;top:{r[1]-miny:.1f}px;"
                       f"width:{r[2]:.0f}px;height:{r[3]:.0f}px")
    centre_c = (-minx, -miny)
    lines = []
    for b in branches:
        nx, ny = b["node_c"][0]-minx, b["node_c"][1]-miny
        seg = [f'<line x1="{centre_c[0]:.1f}" y1="{centre_c[1]:.1f}" x2="{nx:.1f}" y2="{ny:.1f}" '
               f'stroke="rgba(255,255,255,0.7)" stroke-width="1" stroke-dasharray="7 6"/>']
        for rect, w in b["cards"]:
            seg.append(f'<line x1="{nx:.1f}" y1="{ny:.1f}" x2="{rect[0]-minx+rect[2]/2:.1f}" '
                       f'y2="{rect[1]-miny+rect[3]/2:.1f}" stroke="rgba(255,255,255,0.4)" stroke-width="0.7"/>')
        lines.append(f'<g class="mm-lines" data-branch="{b["slug"]}">' + "".join(seg) + "</g>")
    branch_html = []
    for b in branches:
        title_lines = ('<span class="le">' + "".join(f"<span>{esc(x)}</span>" for x in b["lines_en"]) + "</span>"
                       '<span class="lz">' + "".join(f"<span>{esc(x)}</span>" for x in b["lines_zh"]) + "</span>")
        cards = []
        for rect, w in b["cards"]:
            cards.append(f"""<button type="button" class="mm-item mm-card" data-branch="{b['slug']}" data-lb
data-img="{esc(w['img'])}" data-cap-en="{esc(w['en'])}|{esc(w['metaEn'])}"
data-cap-zh="{esc(w['zh'])}|{esc(w['metaZh'])}" aria-label="{esc(w['en'])}" style="{st(rect)}">
<span class="mm-card-inner"><span class="mm-thumb"><img src="{esc(w['img'])}" alt="{esc(w['en'])}" loading="lazy" draggable="false"></span>
<span class="mm-card-title product-title">{bi(w['en'], w['zh'])}</span></span></button>""")
        branch_html.append(f"""<div class="mm-branch" data-branch="{b['slug']}">
<button type="button" class="mm-item mm-node" data-node="{b['slug']}" aria-pressed="false" style="{st(b['node'])}">
<span class="mm-node-inner"><span class="mm-node-title shop-title">{title_lines}</span>
<span class="mm-node-count">{len(b['ws'])} <span class="le">works</span><span class="lz">件作品</span></span></span></button>
{''.join(cards)}</div>""")
    centre_rect = (-CENTRE/2, -CENTRE/2, CENTRE, CENTRE, "centre")
    return f"""<section class="mm-shell">
<div class="mm-toolbar">
<button type="button" class="mm-hud on" data-mm="fit">{bi('Fit whole map','全图')}</button>
<button type="button" class="mm-hud" data-mm="zoom-in" aria-label="Zoom in">+</button>
<button type="button" class="mm-hud" data-mm="zoom-out" aria-label="Zoom out">−</button>
<button type="button" data-mm="details" aria-pressed="false">{bi('Hide details','隐藏细节')}</button>
<button type="button" class="mm-hud" data-mm="fullscreen" aria-pressed="false">{bi('Fullscreen','全屏')}</button>
<button type="button" class="mm-hud" data-mm="reset">{bi('Reset layout','重置布局')}</button>
</div>
<p class="mm-hint">{bi('Scroll to zoom in and out, or use the + and − buttons. Drag the background to move around the map.','滚动鼠标放大缩小，也可以用 + 和 − 按钮。拖动空白处移动地图。')}</p>
<div class="mm-scroll"><div class="mm-zoom" data-canvas-w="{canw:.0f}" data-canvas-h="{canh:.0f}"
style="width:{canw:.0f}px;height:{canh:.0f}px">
<div class="mm-canvas" style="width:{canw:.0f}px;height:{canh:.0f}px">
<svg class="mm-canvas-svg" width="{canw:.0f}" height="{canh:.0f}" aria-hidden="true">{''.join(lines)}</svg>
<div class="mm-item mm-centre" style="{st(centre_rect)}"><div class="mm-centre-inner">
<img src="assets/chun.jpg" alt="" aria-hidden="true" draggable="false">
<p class="mm-centre-name shop-title">Chun Wang</p>
<p class="mm-centre-sub font-helvetica">chunwang.art</p></div></div>
{''.join(branch_html)}
</div></div></div></section>"""


# Exhibitions panel: Exhibitions Map moved from timeline.html into Index.
def exhibitions_panel_html():
    return """<section class="exh-shell">
<div class="exh-head"><h3 class="exh-title" id="exh-title">Exhibitions Map</h3>
<div class="exh-btns">
<button type="button" id="exh-zoom-out" aria-label="Zoom out">\u2212</button><button type="button" id="exh-zoom-in" aria-label="Zoom in">+</button><button type="button" id="exh-zoom-reset" class="exh-reset">Reset</button>
</div></div>
<div class="exh-wrap"><canvas id="exh-map"></canvas></div>
<div class="exh-note" id="exh-note"></div>
<section class="exh-block"><div class="exh-sech" id="exh-details-h">Details</div>
<div class="exh-detail" id="exh-detail-body"></div></section>
<section class="exh-block"><div class="exh-sech" id="exh-online-h">Online exhibitions</div>
<ul class="exh-online" id="exh-online-list"></ul></section>
</section>"""

portfolio = HEAD.format(title="Portfolio", path="/portfolio",
    desc="Official archive of Chun Wang. Remains, Residuals, Notes from the Road, Still Things, In the Spirit of the 21st Century, Inner Wilderness, Slightly Useful Objects, and Featured by San Francisco Museum of Modern Art.") + HEADER + f"""
<section class="home-section" id="series"><div class="home-container">
<div class="home-section-head"><div>
<p class="home-eyebrow">{bi('Collections','作品系列')}</p>
<h2 class="home-section-title">{bi('Browse by series','按系列浏览')}</h2></div>
</div>
<div class="home-tile-grid">{tiles}</div>
</div></section>
<section class="index-section" id="index">
<div class="home-container home-section-top">
<div class="home-section-head"><div>
<p class="home-eyebrow">{bi('Index','索引')}</p>
<h2 class="home-section-title">{bi('All works','全部作品')}</h2>
<p class="home-section-intro">{len(works)} <span class="le">works in {len(TILE_SERIES)} series.</span><span class="lz">件，{len(TILE_SERIES)} 个系列。</span></p>
</div></div>
<div class="view-switch" role="group" aria-label="view">
<span class="vs-label">{bi('Switch view','切换视图')}</span>
<button type="button" data-view="grid">{bi('Grid','网格')}</button>
<button type="button" data-view="map">{bi('Map','地图')}</button>
<button type="button" data-view="timeline" class="on">{bi('Timeline','时间线')}</button>
<button type="button" data-view="motifs">{bi('Motifs','母题')}</button>
</div>
</div>
<div class="home-container index-panel">
<div class="view-panel" data-panel="grid" hidden>{grid_panel}</div>
<div class="view-panel" data-panel="map" hidden>{map_panel_html()}
<div class="map-exhibitions">{exhibitions_panel_html()}</div></div>
<div class="view-panel" data-panel="timeline"><div class="tl-sheet-wrap">{timeline_panel_html()}</div>
<div class="tl-stream-wrap">{stream_panel_html()}</div></div>
<div class="view-panel" data-panel="motifs" hidden>{motif_panel}</div>
</div></section>
""" + FOOTER

# ---- catalog pages, shop WatercolorSeriesCatalog layout ----
def intro_block(slug):
    d = intros.get(slug)
    if not d or not (d["en"] or d["zh"]): return ""
    def paras(t): return "".join(f"<p>{ital(p)}</p>" for p in t.split("\n\n") if p.strip())
    if slug == "notes-from-the-road":
        body = paras(d["zh"]) + paras(d["en"])  # bilingual zh-first, shop rule
        return f'<div class="intro-block font-helvetica">{body}</div>'
    attr = ""
    if d["attr"]:
        a_en = f'<a href="{esc(d["attrUrl"])}" target="_blank" rel="noreferrer">{esc(d["attr"])}</a>' if d["attrUrl"] else esc(d["attr"])
        a_zh = f'<a href="{esc(d["attrUrl"])}" target="_blank" rel="noreferrer">{esc(d["attrZh"])}</a>' if d["attrUrl"] else esc(d["attrZh"])
        attr = f'<p class="intro-attr"><span class="le">{a_en}</span><span class="lz">{a_zh}</span></p>'
    return (f'<div class="intro-block font-helvetica"><span class="le">{paras(d["en"])}</span>'
            f'<span class="lz">{paras(d["zh"])}</span>{attr}</div>')

catalogs = {}
for s,en,zh in TILE_SERIES:
    ws = SFMOMA_WORKS if s == SFMOMA[0] else [w for w in works if w["series"] == s]
    cards = "\n".join(card(w, f"{i+1:02d}", label=(en, zh) if s == SFMOMA[0] else None)
                      for i,w in enumerate(ws))
    catalogs[s] = HEAD.format(title=en, path=f"/portfolio/{s}",
        desc=f"{en} by Chun Wang. {len(ws)} works.") + HEADER + f"""
<main class="catalog-main"><header>
<p class="small-title catalog-title">{bi(en, zh)}</p>
<p class="catalog-count">{len(ws)} <span class="le">works</span><span class="lz">件</span></p>
{intro_block(s)}
</header>
<section><div class="catalog-grid">{cards}</div></section>
</main>
""" + FOOTER

for name, content in [("portfolio.html", portfolio)] + \
        [(f"portfolio-{s}.html", catalogs[s]) for s,_,_ in TILE_SERIES]:
    for bad in ["$", "SOLD", "售罄", "已售", "Add to cart", "chunwangshop.com", "paypal"]:
        assert bad.lower() not in content.lower(), (name, bad)
    assert not re.search(r"\*[^*]+\*", content), (name, "unrendered *...* italics")

# ---- write outputs ----
for base in [OUT_P, OUT_S]:
    shutil.rmtree(base, ignore_errors=True)
os.makedirs(f"{OUT_P}/assets/shared-archive"); os.makedirs(f"{OUT_S}/shared-archive")
shared = {"archive.css": archive_css, "archive.js": archive_js,
          "archive-data.json": json.dumps(data, ensure_ascii=False, indent=1), "README.md": README}
for fn, content in shared.items():
    open(f"{OUT_P}/assets/shared-archive/{fn}", "w").write(content)
    open(f"{OUT_S}/shared-archive/{fn}", "w").write(content)
shutil.copyfile(os.path.abspath(__file__), f"{OUT_S}/shared-archive/build.py")
open(f"{OUT_P}/portfolio.html", "w").write(portfolio)
for s,_,_ in TILE_SERIES:
    open(f"{OUT_P}/portfolio-{s}.html", "w").write(catalogs[s])
print("works", len(works), counts)
print("personal:", sorted(os.listdir(OUT_P)))
print("shop shared:", sorted(os.listdir(f"{OUT_S}/shared-archive")))
