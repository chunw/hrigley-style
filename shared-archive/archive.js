/* GENERATED shared archive behaviour: theme + language, same keys as shop
   (cw-theme default dark, cw-lang en/zh/bi), view switch, lightbox. */
(function(){
var root=document.documentElement;
function theme(){try{var s=localStorage.getItem('cw-theme');if(s==='light'||s==='dark')return s;}catch(e){}return 'dark';}
function applyTheme(t){root.classList.toggle('theme-dark',t==='dark');
 document.querySelectorAll('.theme-toggle').forEach(function(b){b.textContent=t==='dark'?'\u2600':'\u263E';b.setAttribute('aria-label',t==='dark'?'Light mode':'Dark mode');});}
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
 if(l==='zh')b.textContent=cur==='zh'?'\u4E2D\u6587':'Chinese';
 if(l==='bi')b.textContent=cur==='en'?'Bilingual':'\u53CC\u8BED Bilingual';});}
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
  if(v!=='grid'&&v!=='timeline'&&v!=='motifs')v='grid';
  panels.forEach(function(p){p.hidden=p.getAttribute('data-panel')!==v;});
  vbtns.forEach(function(b){b.classList.toggle('on',b.getAttribute('data-view')===v);});
  if(push){var q=new URLSearchParams(location.search);q.set('view',v);
   history.pushState(null,'',location.pathname+'?'+q.toString()+location.hash);}}
 vbtns.forEach(function(b){b.addEventListener('click',function(){setView(b.getAttribute('data-view'),true);});});
 window.addEventListener('popstate',function(){setView(new URLSearchParams(location.search).get('view'),false);});
 setView(new URLSearchParams(location.search).get('view'),false);}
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
