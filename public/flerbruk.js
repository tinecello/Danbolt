// Kirkelydpakken på forsiden: velg arrangement, så stiller panel og rom seg inn.
(function(){
var rot=document.getElementById('flerbruk');if(!rot)return;
var VALG={
gudstjeneste:{pa:['prest','pult'],stor:'Presten snakker. Alle hører.',liten:'Slå på anlegget, så er hodemikrofon og lesepult klare.'},
begravelse:{pa:['prest','pult','tlf'],panel:['prest','pult','miks'],uttak:['miks'],stor:'Byrået spiller musikken fra telefonen.',liten:'Telefonen kobles til med Bluetooth, og volumet styres med «Ekstern mikser» på panelet.'},
bryllup:{pa:['prest','sang','tlf'],panel:['prest','sang','miks'],uttak:['sang','miks'],monitor:true,stor:'Solisten plugger i mikrofonen og synger.',liten:'Uttaket sitter der sangeren står, og sangermonitoren slås på med én knapp.'},
konsert:{pa:['miks'],stor:'Teknikeren kobler til sin egen mikser.',liten:'Ett fast uttak, og kirkens eget anlegg spiller konserten.'}};
var REKKE=['gudstjeneste','begravelse','bryllup','konsert'];
var knapper=[].slice.call(rot.querySelectorAll('[data-h]')),pause=rot.querySelector('.fb-pause'),svar=rot.querySelector('.fb-svar'),stor=rot.querySelector('.fb-stor'),liten=rot.querySelector('.fb-liten'),navn=rot.querySelector('.fb-topp strong'),monitor=rot.querySelector('.fb-monitor');
var nr=0,klokke=0,igjen=0;
function sett(k){
  var v=VALG[k];nr=REKKE.indexOf(k);rot.dataset.na=k;
  knapper.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.h===k));});
  rot.querySelectorAll('[data-k]').forEach(function(e){e.classList.toggle('pa',(v.panel||v.pa).indexOf(e.dataset.k)>=0);});
  rot.querySelectorAll('[data-v]').forEach(function(e){e.classList.toggle('pa',e.dataset.v.split(' ').some(function(x){return v.pa.indexOf(x)>=0;}));});
  rot.querySelectorAll('[data-p]').forEach(function(e){e.classList.toggle('pa',(v.uttak||v.pa).indexOf(e.dataset.p)>=0);});
  monitor.classList.toggle('pa',!!v.monitor);monitor.querySelector('b').textContent=v.monitor?'PÅ':'AV';
  navn.textContent=k.charAt(0).toUpperCase()+k.slice(1);stor.textContent=v.stor;liten.textContent=v.liten;
}
function stopp(){clearInterval(klokke);klokke=0;}
function neste(){sett(REKKE[(nr+1)%4]);if(--igjen<=0){stopp();pause.hidden=true;}}
function gaa(){stopp();klokke=setInterval(neste,4600);pause.textContent='Pause';}
knapper.forEach(function(b){b.addEventListener('click',function(){stopp();pause.hidden=true;svar.setAttribute('aria-live','polite');sett(b.dataset.h);});});
pause.addEventListener('click',function(){if(klokke){stopp();pause.textContent='Fortsett';}else gaa();});
sett('gudstjeneste');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)new IntersectionObserver(function(es,o){if(es[0].isIntersecting){o.disconnect();if(!svar.hasAttribute('aria-live')){igjen=4;pause.hidden=false;gaa();}}},{threshold:.5}).observe(rot.querySelector('.fb-scene'));
})();
