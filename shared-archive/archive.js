/* GENERATED shared archive behaviour: theme + language, same keys as shop
   (cw-theme default dark, cw-lang en/zh/bi), view switch, lightbox. */
(function(){
var root=document.documentElement;
function theme(){try{var s=localStorage.getItem('cw-theme');if(s==='light'||s==='dark')return s;}catch(e){}return 'dark';}
function applyTheme(t){root.classList.toggle('theme-dark',t==='dark');
 document.querySelectorAll('.theme-toggle').forEach(function(b){b.textContent=t==='dark'?'\u2600':'\u263E';b.setAttribute('aria-label',t==='dark'?'Light mode':'Dark mode');});}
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
  if(/[⺀-鿿豈-﫿＀-￯]/.test(ch))em+=1.0;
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
  note:'● numbered circles — exhibitions in each city · ◆ = one IMMEMORY artist',
  detailDefault:'Click a city on the map.'},
 zh:{title:'展览地图',reset:'重置',online:'线上展览',details:'详情',
  work:'作品',seriesL:'系列',exhibitions:'展览',
  note:'● 数字圆圈 — 每座城市的展览数 · ◆ 每个菱形 = 一位 IMMEMORY 艺术家',
  detailDefault:'点地图上的城市。'},
 bi:{title:'Exhibitions Map · 展览地图',reset:'Reset · 重置',
  online:'Online exhibitions · 线上展览',details:'Details · 详情',
  work:'Work · 作品',seriesL:'Series · 系列',exhibitions:'Exhibitions · 展览',
  note:'● numbered circles · 数字圆圈 — exhibitions per city · 每城展览数 · ◆ = one IMMEMORY artist · 每个菱形一位艺术家',
  detailDefault:'Click a city on the map.<br>点地图上的城市。'}};
var exhSel=null,exhView={z:1,ox:0,oy:0},exhMarkers=[];
var exhCtx=exhCanvas.getContext('2d');
function exhDark(){return root.classList.contains('theme-dark');}
function exhL(o){if(!o)return'';if(cur==='zh')return o.zh||o.en||'';
 if(cur==='bi')return (o.en||'')+(o.zh?' · '+o.zh:'');return o.en||'';}
function exhLane(id){for(var i=0;i<EXH_LANES.length;i++)if(EXH_LANES[i].id===id)return EXH_LANES[i];return null;}
function exhEsc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function exhYears(a,b){return a===b?String(a):a+'–'+b;}
function exhWorkLine(e){if(!e.work)return'';var w=e.work;
 if(cur==='zh'&&e.workZh)w=e.workZh;
 if(cur==='bi')w=e.work+(e.workZh?' · '+e.workZh:'');
 return '<br><span class="exh-wk">'+exhEsc(exhT[cur].work)+': '+exhEsc(w)+'</span>';}
function exhItem(e,showCity){var l=exhLane(e.lane);
 var meta=exhEsc(e.v)+(showCity&&e.c?' · '+exhEsc(exhL(EXH_CITIES[e.c]||{en:e.c}))
  +((EXH_CITIES[e.c]||{}).country?', '+exhEsc(exhL(EXH_CITIES[e.c].country)):''):'')
  +' · '+exhYears(e.y0,e.y1)+(e.note?' '+exhEsc(e.note):'');
 var link='';
 if(l){var nm=exhEsc(exhL(l));
  if(l.site)nm='<a href="'+l.site+'" target="_blank" rel="noreferrer">'+nm+'</a>';
  link='<br><span class="exh-wk">'+exhEsc(exhT[cur].seriesL)+': '+nm+'</span>';}
 return '<li><b>'+exhEsc(e.n)+'</b><br>'+meta+exhWorkLine(e)+link+'</li>';}
function exhBuildOnline(){var ol=document.getElementById('exh-online-list');
 ol.innerHTML=EXH_ONLINE.map(function(e){var l=exhLane(e.lane),lanePart='';
  if(l)lanePart=' · '+(l.site?'<a href="'+l.site+'" target="_blank" rel="noreferrer">'+exhEsc(exhL(l))+'</a>':exhEsc(exhL(l)));
  return '<li>'+exhEsc(e.n)+'<br><span class="exh-meta">'+exhEsc(e.v)+' · '+exhYears(e.y0,e.y1)+lanePart+'</span></li>';}).join('');}
function exhShowDetail(city){var body=document.getElementById('exh-detail-body');
 if(!city){body.innerHTML=exhT[cur].detailDefault;return;}
 var exhs=EXH.filter(function(e){return e.c===city;});
 var arts=EXH_ARTLOC.filter(function(a){return a.c===city;});
 var h='<div class="exh-dtitle">'+exhEsc(exhL(EXH_CITIES[city]||{en:city}))+'</div>';
 if(arts.length)h+='<div class="exh-meta">◆ IMMEMORY · '+exhYears(arts[0].y0,arts[0].y1)+'</div>';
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
