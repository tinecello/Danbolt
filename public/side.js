// Meny og samtykke for undersidene. Samme samtykkevalg (danbolt-samtykke) som på forsiden.
(function(){
document.documentElement.classList.add('js');
var knapp=document.querySelector('.menyknapp'),nav=document.getElementById('meny');
function lukk(){nav.classList.remove('apen');knapp.setAttribute('aria-expanded','false');knapp.textContent='Meny';}
knapp.addEventListener('click',function(){
  if(knapp.getAttribute('aria-expanded')==='true')return lukk();
  nav.classList.add('apen');knapp.setAttribute('aria-expanded','true');knapp.textContent='Lukk';
});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('apen')){lukk();knapp.focus();}});
var GA='G-V49QRT76SQ',KEY='danbolt-samtykke',lastet=false,boks=document.createElement('div');
boks.id='samtykke';boks.hidden=true;boks.setAttribute('role','dialog');boks.setAttribute('aria-labelledby','samtykke-tittel');
boks.innerHTML='<strong id="samtykke-tittel">Informasjonskapsler</strong><p>Jeg vil gjerne bruke Google Analytics for å se hvor mange som besøker siden og hva de leser. Informasjonskapsler settes bare hvis du sier ja. Du kan endre valget nederst på siden. <a href="/personvern/">Les mer om personvern</a></p><button type="button" class="ja">Godta statistikk</button><button type="button" class="nei">Avvis</button>';
document.body.appendChild(boks);
function lastGA(){if(lastet)return;lastet=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};gtag('js',new Date());gtag('config',GA,{anonymize_ip:true});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+GA;document.head.appendChild(s);}
function slettGA(){document.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();if(/^_ga/.test(n))['','.danbolt.no','danbolt.no','.'+location.hostname].forEach(function(d){document.cookie=n+'=; Max-Age=0; path=/'+(d?'; domain='+d:'');});});}
function velg(v){try{localStorage.setItem(KEY,JSON.stringify({v:v,t:Date.now()}));}catch(e){}boks.hidden=true;if(v==='ja')lastGA();else{slettGA();if(lastet)location.reload();}}
var lagret=null;try{lagret=JSON.parse(localStorage.getItem(KEY));}catch(e){}
if(lagret&&Date.now()-lagret.t<365*864e5){if(lagret.v==='ja')lastGA();}else boks.hidden=false;
boks.querySelector('.ja').onclick=function(){velg('ja');};
boks.querySelector('.nei').onclick=function(){velg('nei');};
document.getElementById('endre-samtykke').onclick=function(){boks.hidden=false;boks.querySelector('.ja').focus();};
})();
