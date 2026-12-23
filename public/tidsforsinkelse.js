/* Tidsforsinkelse: alle tall regnes ut fra avstandene i tegningen (meter) og lydens fart. */
(function(){
var root=document.getElementById('tidslyd'),svg=root.querySelector('svg'),svar=root.querySelector('.tl-svar'),knapper=root.querySelectorAll('button');
var NS='http://www.w3.org/2000/svg',FART=.343,SLUTT=66,SKALA=80,LENGDE=22.6,FARGE=['#dcb36e','#9cc7b1'];
var kilde=[[1.2,3.6],[16.3,3.6]],ore=[19.3,1.25];
var gang=kilde.map(function(k){return Math.hypot(ore[0]-k[0],ore[1]-k[1])/FART;}),trengs=gang[0]-gang[1];
var rolig=matchMedia('(prefers-reduced-motion: reduce)'),t=0,vent=0,raf=0,startet=false,g={};
function lag(n,a,f,tekst){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(tekst)e.textContent=tekst;(f||svg).appendChild(e);return e;}
function bygg(){
  var W=Math.max(280,svg.clientWidth),m=(W-2)/LENGDE,gulv=8.4*m,smal=W<560,X=function(x){return 1+x*m;},Y=function(y){return gulv-y*m;},TX=function(ms){return 1+ms/SKALA*(W-2);};
  svg.textContent='';svg.setAttribute('viewBox','0 0 '+W+' '+(gulv+118));
  var hus='M'+X(0)+' '+gulv+'V'+Y(5.6)+'L'+X(LENGDE/2)+' '+Y(8.2)+'L'+X(LENGDE)+' '+Y(5.6)+'V'+gulv+'Z';
  lag('path',{d:hus},lag('clipPath',{id:'tl-rom'}));
  lag('path',{d:hus,fill:'#2a4060',stroke:'#8fa0b5'});
  var bolger=lag('g',{'clip-path':'url(#tl-rom)',fill:'none'});
  g={m:m,TX:TX,ringer:kilde.map(function(k,i){return [0,1,2].map(function(j){return lag('circle',{cx:X(k[0]),cy:Y(k[1]),r:0,stroke:FARGE[i],'stroke-width':3-j,opacity:0},bolger);});})};
  for(var b=4.5;b<20.5;b+=1.65)lag('path',{d:'M'+X(b)+' '+gulv+'V'+Y(.95)+'M'+X(b)+' '+Y(.45)+'H'+X(b-.5)+'V'+gulv,stroke:'#8fa0b5',fill:'none','stroke-width':1.5});
  kilde.forEach(function(k,i){lag('rect',{x:X(k[0])-4,y:Y(k[1]+.75),width:8,height:1.5*m,rx:2,fill:FARGE[i]});});
  lag('text',{x:X(1.2)-4,y:Y(4.65)},svg,smal?'Foran':'Høyttaler foran');
  lag('text',{x:X(16.3),y:Y(4.65),'text-anchor':'middle'},svg,smal?'Bak':'Høyttaler bak');
  lag('circle',{cx:X(ore[0]),cy:Y(ore[1]),r:smal?5:8,fill:'#f8f4eb'});
  lag('text',smal?{x:X(LENGDE)-6,y:Y(2.1),'text-anchor':'end'}:{x:X(ore[0])+16,y:Y(ore[1])+5},svg,'Bakerst');
  lag('text',{x:1,y:gulv+32},svg,'Når bakerste benk');
  g.klokke=lag('text',{x:W-1,y:gulv+32,'text-anchor':'end'});
  lag('path',{d:'M1 '+(gulv+82)+'H'+(W-1),stroke:'#8fa0b5'});
  [0,20,40,60,80].forEach(function(n){lag('text',{x:TX(n),y:gulv+106,'text-anchor':n===0?'start':n===80?'end':'middle'},svg,n+' ms');});
  g.nal=lag('path',{stroke:'#ded8d1'});g.y=gulv;
  g.merker=FARGE.map(function(f){return lag('rect',{y:gulv+48,width:7,height:34,fill:f,visibility:'hidden'});});
  tegn();
}
function tegn(){
  [0,vent].forEach(function(start,i){
    g.ringer[i].forEach(function(c,j){var r=(t-start-j*2.2)*FART*g.m;c.setAttribute('r',Math.max(0,r));c.setAttribute('opacity',r>0?Math.max(.14,.95-r/(LENGDE*g.m)-j*.25):0);});
    var fram=start+gang[i];g.merker[i].setAttribute('x',g.TX(fram)-(i?0:7));g.merker[i].setAttribute('visibility',t>=fram-.01?'visible':'hidden');
  });
  g.nal.setAttribute('d','M'+g.TX(t)+' '+(g.y+44)+'V'+(g.y+88));g.klokke.textContent=Math.round(t)+' ms';
}
function ferdig(){svar.textContent=vent?'Høyttaleren bak venter '+Math.round(trengs)+' ms. Ordet kommer fram én gang, og talen er tydelig.':'Samme ord kommer to ganger, '+Math.round(trengs)+' ms fra hverandre. Talen blir utydelig.';}
function spill(med){
  startet=true;cancelAnimationFrame(raf);vent=med?trengs:0;
  knapper.forEach(function(k){k.setAttribute('aria-pressed',String((k.dataset.pa==='1')===med));});
  if(rolig.matches){t=SLUTT;tegn();ferdig();return;}
  svar.textContent='';var fra=performance.now();
  (function steg(na){t=Math.min(SLUTT,Math.max(0,na-fra)/75);tegn();if(t<SLUTT)raf=requestAnimationFrame(steg);else ferdig();})(fra);
}
knapper.forEach(function(k){k.addEventListener('click',function(){svar.setAttribute('aria-live','polite');spill(k.dataset.pa==='1');});});
var bredde=0;new ResizeObserver(function(){if(svg.clientWidth!==bredde){bredde=svg.clientWidth;bygg();}}).observe(root);
bygg();
new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();if(!startet)spill(false);}},{threshold:.6}).observe(svg);
})();
