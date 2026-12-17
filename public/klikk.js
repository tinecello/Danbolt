// Måler klikk på telefon, e-post og boka i Google Analytics.
// window.gtag finnes bare når besøkende har godtatt statistikk, så uten samtykke sendes ingenting.
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a[href]');
  if(!a||!window.gtag)return;
  var navn=a.protocol==='tel:'?'klikk_telefon':a.protocol==='mailto:'?'klikk_epost':a.hasAttribute('data-bok')?'last_ned_bok':'';
  if(navn)gtag('event',navn);
});
