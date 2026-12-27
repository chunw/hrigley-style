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
   fitBtn.querySelector('.lz').textContent=key?'\u56DE\u5230\u6574\u56FE':'\u5168\u56FE';}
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
  fsBtn.querySelector('.lz').textContent=on?'\u9000\u51FA\u5168\u5C4F':'\u5168\u5C4F';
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
