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
/* Index below Browse by series: shop home section + IndexViews toggle/panels */
.index-section{border-top:1px solid hsl(var(--border))}
.view-switch{display:flex;flex-wrap:wrap;align-items:center;gap:.625rem}
.view-switch .vs-label{margin-right:.25rem;font-size:.875rem;font-weight:600;text-transform:uppercase;letter-spacing:.14em}
.view-switch button{border:1px solid hsl(var(--foreground)/.6);background:none;color:hsl(var(--foreground));
padding:.625rem 1.25rem;font-size:.875rem;font-weight:600;text-transform:uppercase;letter-spacing:.14em;transition:background .15s,color .15s}
.view-switch button:hover,.view-switch button.on{background:hsl(var(--foreground));color:hsl(var(--background))}
.view-panel[hidden]{display:none}
.index-panel{padding-bottom:5rem}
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
var vbtns=document.querySelectorAll('.view-switch button[data-view]');
if(vbtns.length){var panels=document.querySelectorAll('.view-panel');
 function setView(v,push){if(v==='index')v='motifs';
  if(v!=='grid'&&v!=='map'&&v!=='timeline'&&v!=='motifs')v='grid';
  if(v==='map'&&window.__mmFit)window.__mmFit();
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
def ital(s):  # shop contract: *...* in plain intro text renders <em>, stars dropped
    return re.sub(r"\*([^*]+)\*", r"<em>\1</em>", esc(s))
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
<link href="https://freight.cargo.site/t/original/i/cd01efcd573557daf61540aa7d220e35d40b984f4b587c15585d434148b5ba78/favicon2.ico" rel="shortcut icon">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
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

# ---- portfolio.html: Browse by series tiles, then Index (shop home structure:
# section head + Switch view toggle + Grid/Map/Timeline/Motifs panels).
# Tile click opens the series catalog page, never scrolls. ----
tiles = "\n".join(f"""<a class="home-tile group" href="portfolio-{s}.html">
<span class="home-tile-media" style="display:block">
<img src="{esc(covers[s])}" alt="" aria-hidden="true" loading="lazy" class="home-tile-img home-tile-img-base">
<img src="{esc(hovers[s])}" alt="" aria-hidden="true" loading="lazy" class="home-tile-img home-tile-img-hover">
<span class="home-tile-scrim" aria-hidden="true"></span>
<span class="home-tile-body"><span class="home-tile-title">{bi(en, zh)}</span>
<span class="home-tile-count">{counts[s]} <span class="le">works</span><span class="lz">件</span></span>
<span class="home-tile-action">{bi('View series','查看系列')} ↗</span></span></span></a>"""
    for s,en,zh in SERIES)

def group_section(title_en, title_zh, ws, gid=""):
    cards = "\n".join(card(w) for w in ws)
    return f"""<section class="index-group"{gid}><div class="index-group-head">
<h3 class="index-group-title shop-title">{bi(title_en, title_zh)}</h3>
<p class="index-group-count">{len(ws)} <span class="le">works</span><span class="lz">件</span></p></div>
<div class="catalog-grid">{cards}</div></section>"""

# Grid: all works grouped by series (archive order)
grid_panel = "\n".join(group_section(en, zh, [w for w in works if w["series"] == s])
                         for s,en,zh in SERIES)
# Timeline: grouped by year desc, undated last
years = sorted({w["year"] for w in works if w["year"]}, reverse=True)
tl_panel = "\n".join(group_section(y or "Undated", y or "未标注年份",
                                   [w for w in works if w["year"] == y])
                       for y in years + [""] if any(w["year"] == y for w in works))
# Motifs: archive motif names, membership by series
MOTIFS = [("residue","Residue","残留",["residuals"]),
          ("the-road","The road","在路上",["notes-from-the-road"]),
          ("landscape","Landscape","地景",["inner-wilderness","notes-from-the-road"]),
          ("the-era","The era","时代",["spirit-21"]),
          ("figures","Figures","人像",["remains"]),
          ("still-life","Still life","静物",["still-things"])]
motif_panel = "\n".join(group_section(en, zh, [w for w in works if w["series"] in sers],
                                       f' id="motif-{mid}"')
                          for mid,en,zh,sers in MOTIFS)


# Map panel: shop MindMapView layout (centre, series nodes on an ellipse,
# work clusters on a larger ellipse, dashed centre lines), archive data,
# no price/sold. Six archive branches at 60-degree steps.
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
    for idx, (slug, en, zh) in enumerate(SERIES):
        ws = [w for w in works if w["series"] == slug]
        th = math.radians(-90 + idx * 60); ux, uy = math.cos(th), math.sin(th)
        lines_en, lines_zh = _wrap_label(en), _wrap_label(zh)
        nw = max(184, math.ceil(max(_label_w(x) for x in lines_en + lines_zh)) + 36)
        nh = max(76, math.ceil(max(len(lines_en), len(lines_zh)) * 19.2) + 16 + 24)
        nx, ny = 575 * ux, 390 * uy
        node = (nx - nw/2, ny - nh/2, nw, nh, f"node-{slug}")
        rects.append(node)
        cols = max(1, min(len(ws), min(4, math.ceil(math.sqrt(len(ws) * (CH_/CW_) * 1.35)))))
        rows = math.ceil(len(ws) / cols)
        clw, clh = cols*CW_ + (cols-1)*GAP, rows*CH_ + (rows-1)*GAP
        cx, cy = 1240 * ux, 840 * uy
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
<p class="mm-hint">{bi('Scroll to zoom in and out, or use the + and − buttons. Drag the background to move around the map. Click a series to focus it, a card to open the work.','滚动鼠标放大缩小，也可以用 + 和 − 按钮。拖动空白处移动地图。点系列名聚焦，点卡片打开作品。')}</p>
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

portfolio = HEAD.format(title="Portfolio", path="/portfolio",
    desc="Official archive of Chun Wang. Remains, Residuals, Notes from the Road, Still Things, In the Spirit of the 21st Century, and Inner Wilderness.") + HEADER + f"""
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
<p class="home-section-intro">{len(works)} <span class="le">works in six series.</span><span class="lz">件，六个系列。</span></p>
</div></div>
<div class="view-switch" role="group" aria-label="view">
<span class="vs-label">{bi('Switch view','切换视图')}</span>
<button type="button" data-view="grid" class="on">{bi('Grid','网格')}</button>
<button type="button" data-view="map">{bi('Map','地图')}</button>
<button type="button" data-view="timeline">{bi('Timeline','时间线')}</button>
<button type="button" data-view="motifs">{bi('Motifs','母题')}</button>
</div>
</div>
<div class="home-container index-panel">
<div class="view-panel" data-panel="grid">{grid_panel}</div>
<div class="view-panel" data-panel="map" hidden>{map_panel_html()}</div>
<div class="view-panel" data-panel="timeline" hidden>{tl_panel}</div>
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
for s,_,_ in SERIES:
    open(f"{OUT_P}/portfolio-{s}.html", "w").write(catalogs[s])
print("works", len(works), counts)
print("personal:", sorted(os.listdir(OUT_P)))
print("shop shared:", sorted(os.listdir(f"{OUT_S}/shared-archive")))
