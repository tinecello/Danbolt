// Etterklang i sanntid: et klapp faller 60 dB på den tiden som er målt i kirken. Brukes på /radgivning/.
(function(){
var root=document.getElementById('etterklang');if(!root)return;
var duk=root.querySelector('canvas'),c=duk.getContext('2d'),svar=root.querySelector('.ek-svar'),knapper=[].slice.call(root.querySelectorAll('[data-rt]')),lyd=root.querySelector('.ek-lyd');
var rolig=matchMedia('(prefers-reduced-motion: reduce)'),AKSE=4.5,L=22.6,ROM=[[0,0],[0,5.6],[L/2,8.2],[L,5.6],[L,0]],KILDE=[2.2,1.7],FART=13;
var W=0,H=0,m=1,smal=false,valgt=knapper[knapper.length-1],t=0,gar=false,raf=0,sist=0,startet=false,straler=[],ctxLyd=null,spiller=null;
function rt(){return +valgt.dataset.rt;}
function nyeStraler(){straler=[];for(var i=0;i<150;i++){var v=i/150*Math.PI*2+.013;straler.push({x:KILDE[0],y:KILDE[1],dx:Math.cos(v),dy:Math.sin(v)});}}
// Flytter strålen og speiler den i vegger, gulv og tak.
function flytt(s,d){
  for(var n=0;n<6&&d>1e-6;n++){
    var best=d,nx=0,ny=0;
    for(var i=0;i<ROM.length;i++){
      var a=ROM[i],b=ROM[(i+1)%ROM.length],ex=b[0]-a[0],ey=b[1]-a[1],l=Math.hypot(ex,ey),px=ey/l,py=-ex/l,fart=s.dx*px+s.dy*py;
      if(fart>=-1e-9)continue;
      var avst=(s.x-a[0])*px+(s.y-a[1])*py,k=Math.max(0,-avst/fart);
      if(k<best){best=k;nx=px;ny=py;}
    }
    s.x+=s.dx*best;s.y+=s.dy*best;d-=best;
    if(nx||ny){var p=2*(s.dx*nx+s.dy*ny);s.dx-=p*nx;s.dy-=p*ny;}
  }
}
function storrelse(){
  var w=duk.clientWidth;if(!w||w===W)return;W=w;smal=W<560;m=(W-2)/L;H=Math.round(8.4*m+(smal?190:220));
  var tett=Math.min(2,devicePixelRatio||1);duk.width=W*tett;duk.height=H*tett;duk.style.height=H+'px';c.setTransform(tett,0,0,tett,0,0);tegn();
}
function tekst(s,x,y,just,farge){c.textAlign=just||'left';c.fillStyle=farge||'#ded8d1';c.fillText(s,x,y);}
function tegn(){
  if(!W)return;
  var gulv=8.4*m,X=function(x){return 1+x*m;},Y=function(y){return gulv-y*m;},nivaa=Math.max(0,1-t/rt());
  c.clearRect(0,0,W,H);c.font=(smal?13:14)+"px Manrope, sans-serif";c.lineWidth=1;
  c.beginPath();ROM.forEach(function(p,i){c[i?'lineTo':'moveTo'](X(p[0]),Y(p[1]));});c.closePath();c.fillStyle='#2f2a27';c.fill();c.strokeStyle='#8b8076';c.stroke();
  c.beginPath();for(var b=6;b<21;b+=1.65){c.moveTo(X(b),gulv);c.lineTo(X(b),Y(.95));c.moveTo(X(b),Y(.45));c.lineTo(X(b-.5),Y(.45));c.lineTo(X(b-.5),gulv);}c.stroke();
  if(t>0&&nivaa>0){
    c.strokeStyle='rgba(220,179,110,'+(.1+.85*nivaa).toFixed(3)+')';c.lineWidth=smal?1.5:2;c.lineCap='round';c.beginPath();
    straler.forEach(function(s){c.moveTo(X(s.x),Y(s.y));c.lineTo(X(s.x)-s.dx*(smal?4:8),Y(s.y)+s.dy*(smal?4:8));});c.stroke();
  }
  c.fillStyle='#f4f5f3';c.beginPath();c.arc(X(KILDE[0]),Y(KILDE[1]),smal?4:7,0,7);c.fill();
  var topp=gulv+50,bunn=H-34,h=bunn-topp,TX=function(s){return 1+s/AKSE*(W-2);},TY=function(s){return topp+Math.min(1,s/rt())*h;};
  tekst(smal?'Lydnivå':'Hvor mye av lyden som er igjen',1,gulv+30);tekst(Math.min(t,rt()).toFixed(1).replace('.',',')+' s',W-1,gulv+30,'right','#f4f5f3');
  c.lineWidth=1;c.strokeStyle='#8b8076';c.beginPath();c.moveTo(1,bunn+.5);c.lineTo(W-1,bunn+.5);c.stroke();
  for(var s=0;s<=4;s++)tekst(s+' s',TX(s),H-10,s?'center':'left');
  c.setLineDash([3,5]);c.beginPath();c.moveTo(TX(0),TY(0));c.lineTo(TX(rt()),bunn);c.stroke();c.setLineDash([]);
  var na=Math.min(t,rt());
  if(na>0){
    c.beginPath();c.moveTo(TX(0),bunn);c.lineTo(TX(0),TY(0));c.lineTo(TX(na),TY(na));c.lineTo(TX(na),bunn);c.closePath();c.fillStyle='rgba(220,179,110,.22)';c.fill();
    c.strokeStyle='#dcb36e';c.lineWidth=2.5;c.beginPath();c.moveTo(TX(0),TY(0));c.lineTo(TX(na),TY(na));c.stroke();
  }
}
function resultat(){svar.textContent=valgt.dataset.svar;}
function stopp(){if(spiller){try{spiller.stop();}catch(e){}spiller=null;}}
function klapp(){
  if(!lyd.checked)return;
  var A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  ctxLyd=ctxLyd||new A();ctxLyd.resume();
  var r=ctxLyd.sampleRate,n=Math.floor(r*rt()),buf=ctxLyd.createBuffer(2,n,r);
  for(var k=0;k<2;k++){var d=buf.getChannelData(k),lav=0;for(var i=0;i<n;i++){var s=i/r;lav+=.35*((Math.random()*2-1)-lav);d[i]=lav*Math.exp(-6.908*s/rt())*(s<.006?1.6:.5);}}
  spiller=ctxLyd.createBufferSource();spiller.buffer=buf;var styrke=ctxLyd.createGain();styrke.gain.value=.5;spiller.connect(styrke).connect(ctxLyd.destination);spiller.start();
}
function steg(na){
  if(!gar)return;var dt=Math.min(.1,(na-sist)/1000);sist=na;t+=dt;straler.forEach(function(s){flytt(s,dt*FART);});tegn();
  if(t<rt())raf=requestAnimationFrame(steg);else{gar=false;resultat();}
}
function start(medLyd){
  startet=true;cancelAnimationFrame(raf);stopp();
  knapper.forEach(function(k){k.setAttribute('aria-pressed',String(k===valgt));});
  if(medLyd)klapp();
  if(rolig.matches){gar=false;t=rt();tegn();resultat();return;}
  nyeStraler();t=0;gar=true;svar.textContent='';sist=performance.now();raf=requestAnimationFrame(steg);
}
knapper.forEach(function(k){k.addEventListener('click',function(){valgt=k;svar.setAttribute('aria-live','polite');start(true);});});
lyd.addEventListener('change',function(){if(lyd.checked)start(true);else stopp();});
document.addEventListener('visibilitychange',function(){if(document.hidden)stopp();});
new ResizeObserver(storrelse).observe(root);storrelse();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(tegn);
new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();if(!startet)start(false);}},{threshold:.5}).observe(duk);
})();
