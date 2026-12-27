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
import html, json, os, re, shutil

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

def meta(y, m, d): return ", ".join(x for x in [y, m, d] if x)

works = []
for w in parse_ts("remains.ts", "remainsWorks"):
    if w["hidden"]: continue
    works.append(dict(series="remains", en=w["title"], zh=w["titleZh"] or w["title"],
                      metaEn=meta(w["year"], w["medium"], w["dim"]),
                      metaZh=meta(w["year"], w["mediumZh"], w["dimZh"]),
                      img=f"assets/portfolio/remains-{int(w['id']):02d}.jpg", year=w["year"]))
wc = open(WC_PAGE).read()
caps = re.findall(r'data-cap-en="([^"]+)" data-cap-zh="([^"]+)"[^>]*><img src="([^"]+)"', wc)
assert len(caps) == 31, len(caps)
for (en, zh, img), s in zip(caps, ["residuals"]*10 + ["notes-from-the-road"]*17 + ["still-things"]*4):
    t_en, m_en = en.split("|", 1); t_zh, m_zh = zh.split("|", 1)
    yr = re.match(r"(\d{4})", m_en)
    works.append(dict(series=s, en=t_en, zh=t_zh, metaEn=m_en, metaZh=m_zh,
                      img=img, year=yr.group(1) if yr else ""))
for w in parse_ts("21spirit.ts", "spiritWorks"):
    if w["hidden"] or w["id"] == "11": continue
    works.append(dict(series="spirit-21", en=w["title"], zh=w["titleZh"] or w["title"],
                      metaEn=meta(w["year"], w["medium"], w["dim"]),
                      metaZh=meta(w["year"], w["mediumZh"], w["dimZh"]),
                      img=f"assets/portfolio/spirit-{int(w['id']):02d}.jpg", year=w["year"]))
for w in parse_ts("photography.ts", "photographyWorks"):
    if w["hidden"]: continue
    works.append(dict(series="inner-wilderness", en=w["title"], zh=w["titleZh"] or w["title"],
                      metaEn=meta(w["year"], w["medium"], w["dim"]),
                      metaZh=meta(w["year"], w["mediumZh"], w["dimZh"]),
                      img=f"assets/portfolio/photography-{int(w['id']):02d}.jpg", year=w["year"]))

SERIES = [("remains","Remains","遗迹"),("residuals","Residuals","残留"),
          ("notes-from-the-road","Notes from the Road","行旅拾记"),
          ("still-things","Still Things","静物"),
          ("spirit-21","In the Spirit of the 21st Century","21世纪精神"),
          ("inner-wilderness","Inner Wilderness","内在荒原")]
counts = {s: sum(1 for w in works if w["series"] == s) for s,_,_ in SERIES}
covers = {s: next(w["img"] for w in works if w["series"] == s) for s,_,_ in SERIES}
covers.update(residuals="assets/watercolor-portfolio/residuals-breakfast-no1.jpg",
              **{"still-things":"assets/watercolor-portfolio/still-things-7.jpg",
                 "notes-from-the-road":"assets/watercolor-portfolio/notes-chiang-mai-50.jpg",
                 "spirit-21":"assets/portfolio/spirit-02.jpg",
                 "inner-wilderness":"assets/portfolio/photography-15.jpg"})
hovers = {"remains":"assets/portfolio/remains-04.jpg",
          "spirit-21":"assets/portfolio/spirit-11.jpg" if os.path.exists(f"{HOME}/workspace/portfolio-route-20261227/repo-files/assets/portfolio/spirit-11.jpg") else covers["spirit-21"],
          "inner-wilderness":"assets/portfolio/photography-03.jpg"}
for s,_,_ in SERIES: hovers.setdefault(s, covers[s])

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

data = dict(series=[dict(slug=s, en=en, zh=zh, count=counts[s], cover=covers[s], hover=hovers[s]) for s,en,zh in SERIES],
            works=works)
assert len(works) == 59, len(works)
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
/* Index toggle row: shop IndexViews toggleButton, verbatim values */
.view-switch{display:flex;flex-wrap:wrap;align-items:center;gap:.625rem}
.view-switch .vs-label{margin-right:.25rem;font-size:.875rem;font-weight:600;text-transform:uppercase;letter-spacing:.14em}
.view-switch button{border:1px solid hsl(var(--foreground)/.6);background:none;color:hsl(var(--foreground));
padding:.625rem 1.25rem;font-size:.875rem;font-weight:600;text-transform:uppercase;letter-spacing:.14em;transition:background .2s,color .2s}
.view-switch button.on,.view-switch button:hover{background:hsl(var(--foreground));color:hsl(var(--background))}
.view-panel[hidden]{display:none}
/* Motif / series sections: shop IndexViews renderMotif + catalog grid */
.arch-section{border-top:1px solid hsl(var(--border));padding:2.5rem 1rem}
@media(min-width:640px){.arch-section{padding-inline:1.5rem}}
@media(min-width:1024px){.arch-section{padding-inline:2rem}}
.arch-section-inner{max-width:80rem;margin:0 auto}
.arch-section h2{font-size:1.5rem;line-height:1;margin:0}
@media(min-width:768px){.arch-section h2{font-size:1.875rem}}
.facts{font-size:.875rem;color:hsl(var(--muted-foreground));margin:.25rem 0 0}
.motif-grid{margin-top:1.5rem;display:grid;grid-template-columns:repeat(2,1fr);gap:2rem 1rem}
@media(min-width:640px){.motif-grid{grid-template-columns:repeat(3,1fr)}}
@media(min-width:1024px){.motif-grid{grid-template-columns:repeat(5,1fr)}}
.motif-card .media{position:relative;aspect-ratio:1/1;overflow:hidden;background:hsl(var(--muted))}
.motif-card img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .3s}
.motif-card:hover img{transform:scale(1.03)}
.motif-card .t{margin:.5rem 0 0;font-size:.875rem;line-height:1.35}
.motif-card .m{margin:.125rem 0 0;font-size:.875rem;color:hsl(var(--muted-foreground))}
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
document.querySelectorAll('.theme-toggle').forEach(function(b){b.addEventListener('click',function(){
 var next=root.classList.contains('theme-dark')?'light':'dark';
 try{localStorage.setItem('cw-theme',next);}catch(e){}applyTheme(next);});});
function lang(){var q=new URLSearchParams(location.search).get('lang');
 if(q==='en'||q==='zh'||q==='bi')return q;
 try{var s=localStorage.getItem('cw-lang');if(s==='zh'||s==='bi')return s;}catch(e){}return 'en';}
var cur=lang();
function labels(){document.querySelectorAll('.lang-switch button').forEach(function(b){
 var l=b.getAttribute('data-lang');b.classList.toggle('on',l===cur);
 if(l==='zh')b.textContent=cur==='zh'?'\\u4E2D\\u6587':'Chinese';
 if(l==='bi')b.textContent=cur==='en'?'Bilingual':'\\u53CC\\u8BED Bilingual';});}
function applyLang(){root.setAttribute('data-lang',cur);root.lang=cur==='zh'?'zh':'en';labels();
 if(window.__lbRefresh)window.__lbRefresh();}
document.querySelectorAll('.lang-switch button').forEach(function(b){b.addEventListener('click',function(){
 cur=b.getAttribute('data-lang');try{localStorage.setItem('cw-lang',cur);}catch(e){}
 var q=new URLSearchParams(location.search);q.set('lang',cur);
 history.replaceState(null,'',location.pathname+'?'+q.toString()+location.hash);applyLang();});});
applyLang();
var vb=document.querySelectorAll('.view-switch button'),panels=document.querySelectorAll('.view-panel');
function setView(v){vb.forEach(function(b){b.classList.toggle('on',b.getAttribute('data-view')===v);});
 panels.forEach(function(p){p.hidden=p.getAttribute('data-panel')!==v;});
 var q=new URLSearchParams(location.search);q.set('view',v);
 history.replaceState(null,'',location.pathname+'?'+q.toString()+location.hash);}
vb.forEach(function(b){b.addEventListener('click',function(){setView(b.getAttribute('data-view'));});});
var iv=new URLSearchParams(location.search).get('view');
if(iv==='timeline'||iv==='motifs'||iv==='grid')setView(iv);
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
})();
"""

README = """# Shared archive (generated, do not edit copies)

One source for the shop (chunwangshop.com, subset with prices) and the
official archive (chunwang.art/portfolio, no prices).

- Canonical generator: `~/workspace/shared-archive/build.py` locally;
  mirrored at `shared-archive/build.py` in the shop repo.
- Data source: shop `src/lib/{remains,21spirit,photography}.ts` plus the
  personal-site watercolor captions. Add or rename a work in the shop
  data first, then rerun the generator.
- Style source: shop `src/index.css` (tokens, .theme-dark, home-section,
  home-tile blocks are extracted verbatim into archive.css).
- Rerun: `python3 ~/workspace/shared-archive/build.py`, then push the
  regenerated `shared-archive/` copies to both repos and the generated
  personal pages (portfolio.html, portfolio-<series>.html) to chunwangart.
- Theme/language contract shared with the shop: localStorage `cw-theme`
  (default dark, `.theme-dark` on <html>), `cw-lang` en/zh/bi, `?lang=`.
"""

def esc(s): return html.escape(s, quote=True)
def bi(en, zh): return f'<span class="le">{esc(en)}</span><span class="lz">{esc(zh)}</span>'

HEADER = """<header class="arch-header">
<a class="arch-brand" href="portfolio.html">Chun Wang</a>
<nav class="arch-nav" aria-label="site">
<a href="portfolio.html">Portfolio</a>
<a href="about.html"><span class="le">About</span><span class="lz">关于</span></a>
<a href="portfolio-slides.html">Slides</a>
<a href="timeline.html"><span class="le">Timeline</span><span class="lz">时间线</span></a>
<span class="lang-switch" role="group" aria-label="language">
<button type="button" data-lang="en">EN</button>
<button type="button" data-lang="zh">Chinese</button>
<button type="button" data-lang="bi">Bilingual</button></span>
<button type="button" class="theme-toggle" aria-label="Dark mode"></button>
</nav></header>"""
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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fontsapi.zeoseven.com/7/main/result.css" rel="stylesheet" referrerpolicy="no-referrer">
<link rel="stylesheet" href="assets/shared-archive/archive.css">
</head><body>
"""

def card(w, code=""):
    s_en = next(en for s,en,zh in SERIES if s == w["series"])
    s_zh = next(zh for s,en,zh in SERIES if s == w["series"])
    return f"""<article><div class="card-head"><span class="card-code">{esc(code)}</span>
<span class="card-series">{bi(s_en, s_zh)}</span></div>
<button type="button" class="card-media" data-lb data-img="{esc(w['img'])}"
data-cap-en="{esc(w['en'])}|{esc(w['metaEn'])}" data-cap-zh="{esc(w['zh'])}|{esc(w['metaZh'])}"
aria-label="{esc(w['en'])}"><img src="{esc(w['img'])}" alt="{esc(w['en'])}" loading="lazy"></button>
<h3 class="card-title product-title">{bi(w['en'], w['zh'])}</h3>
<p class="card-meta">{bi(w['metaEn'], w['metaZh'])}</p></article>"""

def motif_card(w):
    return f"""<button type="button" class="motif-card" data-lb data-img="{esc(w['img'])}"
data-cap-en="{esc(w['en'])}|{esc(w['metaEn'])}" data-cap-zh="{esc(w['zh'])}|{esc(w['metaZh'])}"
aria-label="{esc(w['en'])}" style="background:none;border:none;padding:0;text-align:left;color:inherit">
<span class="media" style="display:block"><img src="{esc(w['img'])}" alt="{esc(w['en'])}" loading="lazy"></span>
<span class="t product-title" style="display:block">{bi(w['en'], w['zh'])}</span>
<span class="m" style="display:block">{bi(w['metaEn'], w['metaZh'])}</span></button>"""

# ---- portfolio.html: Browse by series (shop tiles) + Index ----
tiles = "\n".join(f"""<a class="home-tile group" href="portfolio-{s}.html">
<span class="home-tile-media" style="display:block">
<img src="{esc(covers[s])}" alt="" aria-hidden="true" loading="lazy" class="home-tile-img home-tile-img-base">
<img src="{esc(hovers[s])}" alt="" aria-hidden="true" loading="lazy" class="home-tile-img home-tile-img-hover">
<span class="home-tile-scrim" aria-hidden="true"></span>
<span class="home-tile-body"><span class="home-tile-title">{bi(en, zh)}</span>
<span class="home-tile-count">{counts[s]} <span class="le">works</span><span class="lz">件</span></span>
<span class="home-tile-action">{bi('View series','查看系列')} ↗</span></span></span></a>"""
    for s,en,zh in SERIES)

def section(slug, en, zh, ws):
    return f"""<section class="arch-section" id="series-{slug}"><div class="arch-section-inner">
<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:.25rem 1rem">
<h2 class="shop-title">{bi(en, zh)}</h2>
<p class="facts">{len(ws)} <span class="le">works</span><span class="lz">件</span></p></div>
<div class="motif-grid">{chr(10).join(motif_card(w) for w in ws)}</div>
</div></section>"""

grid = "\n".join(section(s,en,zh,[w for w in works if w["series"]==s]) for s,en,zh in SERIES)
years = sorted({w["year"] for w in works if w["year"]}, reverse=True)
timeline = "\n".join(section("y"+y,y,y,[w for w in works if w["year"]==y]) for y in years)
MOTIFS = [("residue","Residue","残留",["residuals"]),("the-road","The road","在路上",["notes-from-the-road"]),
          ("landscape","Landscape","地景",["inner-wilderness","notes-from-the-road"]),
          ("the-era","The era","时代",["spirit-21"]),("figures","Figures","人像",["remains"]),
          ("still-life","Still life","静物",["still-things"])]
motifs = "\n".join(section(m,en,zh,[w for w in works if w["series"] in ss]) for m,en,zh,ss in MOTIFS)

portfolio = HEAD.format(title="Portfolio", path="/portfolio",
    desc="Official archive of Chun Wang. Remains, Residuals, Notes from the Road, Still Things, In the Spirit of the 21st Century, and Inner Wilderness.") + HEADER + f"""
<section class="home-section" id="series"><div class="home-container">
<div class="home-section-head"><div>
<p class="home-eyebrow">{bi('Collections','作品系列')}</p>
<h2 class="home-section-title">{bi('Browse by series','按系列浏览')}</h2></div>
<div class="home-section-action"><a class="home-inline-link" href="#index">{bi('Index','索引')} ↗</a></div></div>
<div class="home-tile-grid">{tiles}</div>
</div></section>
<section class="home-section" id="index" style="border-top:1px solid hsl(var(--border))"><div class="home-container">
<div class="home-section-head"><div>
<p class="home-eyebrow">{bi('Index','索引')}</p>
<h2 class="home-section-title">{bi('All works','全部作品')}</h2>
<p class="home-section-intro">{len(works)} <span class="le">works in six series.</span><span class="lz">六个系列，共 {len(works)} 件。</span></p></div></div>
<div class="view-switch" role="group" aria-label="view">
<span class="vs-label">{bi('Switch view','切换视图')}</span>
<button type="button" data-view="grid" class="on">{bi('Grid','网格')}</button>
<button type="button" data-view="timeline">{bi('Timeline','时间线')}</button>
<button type="button" data-view="motifs">{bi('Motifs','母题')}</button>
</div></div>
<div class="view-panel" data-panel="grid">{grid}</div>
<div class="view-panel" data-panel="timeline" hidden>{timeline}</div>
<div class="view-panel" data-panel="motifs" hidden>{motifs}</div>
</section>
""" + FOOTER

# ---- catalog pages, shop WatercolorSeriesCatalog layout ----
def intro_block(slug):
    d = intros.get(slug)
    if not d or not (d["en"] or d["zh"]): return ""
    def paras(t): return "".join(f"<p>{esc(p)}</p>" for p in t.split("\n\n") if p.strip())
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
for s,en,zh in SERIES:
    ws = [w for w in works if w["series"] == s]
    cards = "\n".join(card(w, f"{i+1:02d}") for i,w in enumerate(ws))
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
        [(f"portfolio-{s}.html", catalogs[s]) for s,_,_ in SERIES]:
    for bad in ["$", "SOLD", "售罄", "已售", "Add to cart", "chunwangshop.com", "paypal"]:
        assert bad.lower() not in content.lower(), (name, bad)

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
for s,_,_ in SERIES:
    open(f"{OUT_P}/portfolio-{s}.html", "w").write(catalogs[s])
print("works", len(works), counts)
print("personal:", sorted(os.listdir(OUT_P)))
print("shop shared:", sorted(os.listdir(f"{OUT_S}/shared-archive")))
