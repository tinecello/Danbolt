import json, os, html

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
DATO = '2026-12-18'

HEAD_NAV = '''<header class="topp">
  <a class="logo" href="/"><img src="/brand/danbolt-logo.svg" alt="Danbolt" width="190" height="53">Lydteknikk for kirkerom</a>
  <button class="menyknapp" type="button" aria-expanded="false" aria-controls="meny">Meny</button>
  <nav id="meny" aria-label="Hovedmeny">
    <a href="/kirkelydpakken/">Kirkelydpakken</a>
    <a href="https://kirker.danbolt.no/">Installasjoner</a>
    <a href="/nytt-lydanlegg-i-kirken/">Nytt lydanlegg</a>
    <a href="/blogg/">Fagstoff</a>
    <a href="/#om">Om</a>
    <a href="/#kontakt" class="kontakt">Kontakt</a>
  </nav>
</header>'''

FOOT = '''<footer class="bunn">
  <p>Thorbjørn Danbolt<br><a href="tel:+4797721779">+47 977 21 779</a><br><a href="mailto:thorbjorn@danbolt.no">thorbjorn@danbolt.no</a><br>Lørenskog · Oppdrag i hele Norge</p>
  <nav aria-label="Bunnmeny"><a href="/">Forsiden</a><a href="/kirkelydpakken/">Kirkelydpakken</a><a href="/nytt-lydanlegg-i-kirken/">Nytt lydanlegg</a><a href="/teleslynge-i-kirken/">Teleslynge</a><a href="/referanser/">Referanser</a><a href="/blogg/">Fagstoff</a><a href="/boka/">Fagboken</a><a href="/personvern/">Personvern</a><button type="button" id="endre-samtykke">Informasjonskapsler</button></nav>
</footer>
<script src="/side.js"></script>
<script src="/klikk.js" defer></script>
</body>
</html>
'''

PERSON = {"@type": "Person", "@id": "https://danbolt.no/#thorbjorn", "name": "Thorbjørn Danbolt", "url": "https://danbolt.no/#om", "image": "https://danbolt.no/thorbjorn-portrett.jpg", "jobTitle": "Teknisk rådgiver, lyd og akustikk", "worksFor": {"@id": "https://danbolt.no/#virksomhet"}}
VIRK = {"@type": "ProfessionalService", "@id": "https://danbolt.no/#virksomhet", "name": "Danbolt – Lydteknikk for kirkerom", "url": "https://danbolt.no/", "telephone": "+4797721779", "email": "thorbjorn@danbolt.no", "image": "https://danbolt.no/og-danbolt.jpg", "address": {"@type": "PostalAddress", "addressLocality": "Lørenskog", "addressCountry": "NO"}}


def side(path, title, desc, h1_crumb, graph_extra, body, og_image='https://danbolt.no/og-danbolt.jpg', og_type='article'):
    url = 'https://danbolt.no' + path
    crumbs = [{"@type": "ListItem", "position": 1, "name": "Danbolt", "item": "https://danbolt.no/"}]
    if path != '/referanser/':
        crumbs.append({"@type": "ListItem", "position": 2, "name": "Referanser", "item": "https://danbolt.no/referanser/"})
    crumbs.append({"@type": "ListItem", "position": len(crumbs) + 1, "name": h1_crumb, "item": url})
    graph = graph_extra + [PERSON, VIRK, {"@type": "BreadcrumbList", "itemListElement": crumbs}]
    ld = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(',', ':'))
    e = html.escape
    doc = f'''<!DOCTYPE html>
<html lang="nb">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} | Danbolt</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}">
<meta property="og:locale" content="nb_NO">
<meta property="og:site_name" content="Danbolt">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(title)} | Danbolt">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{og_image}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{ld}</script>
<meta name="theme-color" content="#25211f">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/skrifter/cormorant-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/side.css">
</head>
<body>
{HEAD_NAV}
<main>
{body}
</main>
{FOOT}'''
    d = os.path.join(ROOT, path.strip('/'))
    os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w').write(doc)


def bilde(navn, alt, tekst, staaende=False):
    w, h = (933, 1400) if staaende else (1400, 933)
    sw = '(min-width: 800px) 760px, 92vw' if not staaende else '(min-width: 800px) 372px, 46vw'
    return (f'<figure><img src="/bilder/referanser/{navn}-1400.jpg" srcset="/bilder/referanser/{navn}-760.jpg 760w, /bilder/referanser/{navn}-1400.jpg 1400w" '
            f'sizes="{sw}" width="{w}" height="{h}" loading="lazy" decoding="async" alt="{html.escape(alt)}">'
            + (f'<figcaption>{tekst}</figcaption>' if tekst else '') + '</figure>')


KIRKER = [
    dict(slug='stange-kirke', navn='Stange kirke', sted='Stange', fylke='Innlandet', fellesraad='Stange kirkelige fellesråd',
         kort='Middelalderkirke i stein fra rundt 1250 med fire sekunders etterklang. Én gammel takhøyttaler ga tydelig tale bare helt foran.',
         fakta=[('Kirke', 'Middelalderkirke i stein, bygget rundt 1250'), ('Sitteplasser', 'Ca. 400'), ('Romvolum', 'Ca. 3000 m³'), ('Etterklangstid', 'Ca. 4 sekunder (anslått før målinger)'), ('Oppdragsgiver', 'Stange kirkelige fellesråd'), ('Ferdig', '2026')],
         ingress='Stange kirke er en av de mest krevende kirkene akustisk vi har jobbet i. Harde steinvegger og nesten ingen myke flater gir rundt fire sekunders etterklang. Nå får hele kirken tydelig tale fra to diskrete søylehøyttalere, og anlegget styres fra en enkel berøringsskjerm ved inngangen.',
         utfordring=['Kirken hadde én takmontert høyttaler som var 30–35 år gammel. Talen var tydelig helt foran, men lenger bak ble den utydelig. Problemet var ikke for lite lyd, men for lite direkte lyd til benkene. Resten forsvant opp i hvelvene og kom tilbake som klang.',
                     'Det fantes ingen moderne lydprosessor, sentralutstyret sto oppe på galleriet, og mye av kablingen var 35–40 år gammel. Kirken er vernet, så alle nye høyttalere og føringer måtte planlegges med stor varsomhet.'],
         losning=['Kirken har fått to slanke, hvite søylehøyttalere, én på hver side. De sender lyden bredt ut over benkene, men smalt i høyden, slik at minst mulig treffer tak og vegger. En basshøyttaler gir fylde til musikk, og en liten støttehøyttaler fyller inn der det trengs.',
                  'Alt styres av en lydprosessor som er innregulert for akkurat dette rommet. Teknikken er flyttet fra galleriet til en hylle under trappen, slik at den er lett å komme til for service. Kablingen er lagt ny, og lesepulten har fått en ny mikrofon.',
                  'Teleslyngen får nå et eget, rent signal, og det er egen utgang til strømming og forberedt for Auracast. Ved konserter kan en ekstern mikser kobles til, uten at hverdagsbruken blir mer komplisert.'],
         panel='Kirketjeneren betjener alt fra en berøringsskjerm på veggen ved inngangen. Den har egne skyvekontroller for hodebøylemikrofonene, lesepulten, ekstra mikrofoner, kirkeklokkene og ekstern mikser, og en egen knapp for sangermonitor.',
         bilder=[('stange-kirke-panel', 'Berøringsskjerm for lydanlegget på veggen i Stange kirke', 'Berøringsskjermen ved inngangen. Herfra styres hele anlegget.', False),
                 ('stange-kirke-hoyttaler', 'Hvit søylehøyttaler på veggen ved alteret i Stange kirke', 'Søylehøyttaleren står diskret ved siden av salmetavla og sender lyden ut over benkene.', True),
                 ('stange-kirke-lesepult', 'Lesepult med ny mikrofon i Stange kirke', 'Lesepulten har fått ny mikrofon, koblet til et fast og tydelig merket uttak i veggen.', True)],
         artikler=[('/blogg/etterklang-og-taletydelighet/', 'Hva er god akustikk i en kirke?'), ('/blogg/hva-koster-lydanlegg-i-kirken/', 'Hva koster nytt lydanlegg i kirken?')],
         veiledning='https://kirker.danbolt.no/stange-kirke/'),
    dict(slug='ottestad-kirke', navn='Ottestad kirke', sted='Ottestad', fylke='Innlandet', fellesraad='Stange kirkelige fellesråd',
         kort='Laftet korskirke fra 1700-tallet med 350 plasser. Lyden måtte nå både hovedskipet og begge korsarmene.',
         fakta=[('Kirke', 'Laftet korskirke fra 1731'), ('Sitteplasser', 'Ca. 350'), ('Mål', 'Ca. 17 m fra inngang til kor, ca. 20 m mellom ytterveggene i korsarmene, takhøyde ca. 5,3 m'), ('Etterklangstid', 'Ca. 2,5 sekunder (anslått før målinger)'), ('Oppdragsgiver', 'Stange kirkelige fellesråd'), ('Ferdig', '2026')],
         ingress='Ottestad kirke har god akustikk, men korsformen gjør det krevende å nå alle plassene med lyd. Med to søylehøyttalere som sprer lyden bredt sideveis, når talen nå både hovedskipet og korsarmene, og anlegget brukes fra en enkel berøringsskjerm.',
         utfordring=['Det gamle lydanlegget var modent for utskifting. Etterklangen på rundt 2,5 sekunder gir kirkerommet en fin, naturlig klang, men det betyr også at lyd som sendes opp i taket, raskt gjør talen grøtete.',
                     'I en korskirke skal lyden dekke hovedskipet og to korsarmer samtidig. Høyttalere med for smal spredning gir svake soner i korsarmene. For mange høyttalere gir lett et urolig lydbilde. Kirken er fra 1700-tallet, så alt måtte monteres skånsomt.'],
         losning=['Kirken har fått to hvite søylehøyttalere med svært bred spredning sideveis og smal spredning i høyden. Slik når lyden hele benkeområdet, også ut i korsarmene, uten å fylle taket med lyd. En basshøyttaler og en liten støttehøyttaler fullfører anlegget.',
                  'Mye av det gamle kunne brukes videre: teleslyngeforsterkeren, teleslyngekabelen, det tekniske skapet og de trådløse mikrofonene. Det holdt kostnaden nede uten at det gikk ut over resultatet.',
                  'En lydprosessor styrer alt og er innregulert for rommet. Teleslyngen får eget signal, og det er egen utgang til strømming og inngang for ekstern mikser ved konserter.'],
         panel='Berøringsskjermen har egne skyvekontroller for to hodebøylemikrofoner, to håndmikrofoner, lesepulten, en ekstra mikrofon og ekstern mikser, i tillegg til hovedvolum og knapper for medhør og sangermonitor. Det samme panelet brukes nå som eksempel for andre kirker.',
         bilder=[('ottestad-kirke-prekestol', 'Prekestolen i Ottestad kirke med hvit søylehøyttaler på tømmerveggen', 'Søylehøyttaleren på tømmerveggen ved prekestolen. Hvit farge og slank form gjør at den nesten forsvinner i rommet.', False),
                 ('ottestad-kirke-hoyttaler', 'Hvit søylehøyttaler ved vinduet i Ottestad kirke', 'Nærbilde av søylehøyttaleren ved salmetavla. Den er slank og hvit, så den glir inn ved siden av vinduet.', True),
                 ('ottestad-kirke-panel', 'Berøringsskjerm på et lite skap i Ottestad kirke', 'Berøringsskjermen står på skapet med teknikken. Den er alt kirketjeneren trenger å forholde seg til.', True)],
         artikler=[('/blogg/tidsforsinkelse-hoyttalere/', 'Når flere høyttalere gjør talen utydeligere'), ('/teleslynge-i-kirken/', 'Teleslynge i kirken')],
         veiledning='https://kirker.danbolt.no/ottestad-kirke/'),
    dict(slug='tangen-kirke', navn='Tangen kirke', sted='Tangen', fylke='Innlandet', fellesraad='Stange kirkelige fellesråd',
         kort='Listeført åttekantet kirke med 450 plasser og galleri på tre sider. Én høyttaler i taket skulle dekke alt.',
         fakta=[('Kirke', 'Åttekantet kirke, listeført'), ('Sitteplasser', 'Ca. 450'), ('Mål', 'Ca. 16 m på det bredeste, ca. 11,8 m opp i takoppbygget over koret, ca. 2,7 m under galleriet'), ('Etterklangstid', 'Ca. 2,5 sekunder (anslått før målinger)'), ('Oppdragsgiver', 'Stange kirkelige fellesråd'), ('Ferdig', '2026')],
         ingress='Tangen kirke er et vakkert, åttekantet kirkerom med malte trepaneler og galleri på tre sider. Før var hele kirken dekket av én høyttaler i taket. Nå får både kirkerommet og galleriet tydelig lyd fra ett samlet anlegg.',
         utfordring=['Én takhengt høyttaler skulle dekke 450 plasser, et åttekantet rom og et galleri på tre sider. Under galleriet er takhøyden bare 2,7 meter, mens det er nesten 12 meter opp i takoppbygget over koret. Ingen enkelt høyttaler kan dekke et slikt rom jevnt.',
                     'På galleriet sto i tillegg en egen mobil høyttaler som ikke var koblet til resten av anlegget. Lyden derfra gikk derfor ikke til teleslyngen, og kirken hadde i praksis to lydanlegg som måtte betjenes hver for seg.'],
         losning=['Kirken har fått nye hovedhøyttalere som sender lyden bredt ut i det åttekantede rommet og lite opp mot takoppbygget. Galleriet har fått sin egen sone, tidsjustert mot hovedhøyttalerne, slik at lyden henger sammen i hele kirken.',
                  'All lyd går nå gjennom én lydprosessor. Teleslyngen har fått ny forsterker og eget signal, slik at alle som bruker høreapparat, hører det samme som resten av menigheten. Det er egen utgang til strømming og inngang for ekstern mikser.',
                  'De trådløse mikrofonsystemene var gode og ble brukt videre. Det tekniske skapet på galleriet ble også gjenbrukt. Siden kirken er listeført, er høyttalere og føringer plassert så diskret som mulig.'],
         panel='Kirken bruker den samme typen berøringsskjerm som de andre kirkene i Stange. Kirketjenere og prester som jobber i flere kirker, møter dermed den samme betjeningen overalt.',
         bilder=[], artikler=[('/blogg/tidsforsinkelse-hoyttalere/', 'Når flere høyttalere gjør talen utydeligere'), ('/teleslynge-i-kirken/', 'Teleslynge i kirken')], veiledning=None),
    dict(slug='vallset-kirke', navn='Vallset kirke', sted='Vallset', fylke='Innlandet', fellesraad='Stange kirkelige fellesråd',
         kort='Vernet korskirke i tømmer fra 1850, over 21 meter bred. Fire små høyttalere uten tidsjustering gjorde talen utydelig.',
         fakta=[('Kirke', 'Korskirke i tømmer fra 1850, vernet'), ('Sitteplasser', 'Ca. 350'), ('Mål', 'Ca. 17 m fra kor til inngang, ca. 21,5 m mellom ytterveggene i korsarmene, takhøyde ca. 5,8 m'), ('Oppdragsgiver', 'Stange kirkelige fellesråd'), ('Ferdig', '2026')],
         ingress='I Vallset kirke var ikke problemet for lite lyd, men lyd som kom fram til feil tid. Fire små høyttalere spilte samme tale uten tidsjustering. Nå dekker to hovedhøyttalere hele den brede korskirken, og talen er samlet og tydelig.',
         utfordring=['Kirken var dekket av fire små høyttalere, to foran og to lenger bak, med over åtte meter mellom parene. Alle spilte det samme signalet uten tidsforsinkelse. Stemmen nådde derfor menigheten to ganger med litt mellomrom, og talen ble hul og utydelig der lyden fra parene møttes.',
                     'Høyttalerne var også for små for et rom som er over 21 meter bredt. I tillegg sto en mobil høyttaler i koråpningen som ikke var koblet til teleslyngen, og forsterkerviften kunne høres ute i kirkerommet.',
                     'Som det sto i befaringsrapporten: <em>Dette er ikke et volumproblem. Dette er et tidsproblem.</em>'],
         losning=['Kirken har fått ett samlet anlegg med to hovedhøyttalere som sprer lyden bredt nok til å dekke både hovedskipet og korsarmene, og som sender lite lyd opp mot den malte trehimlingen.',
                  'En lydprosessor tar seg av nivå, klang og tidsjustering. Teleslyngen får eget signal, og det er egen utgang til strømming. Den mobile høyttaleren er tatt ut av den faste installasjonen og kan brukes til møter og arrangementer utendørs.',
                  'Det tekniske skapet på galleriet ble gjenbrukt og ryddet, slik at signalveiene nå er enkle å forstå og vedlikeholde.'],
         panel='Kirken bruker den samme typen berøringsskjerm som de andre kirkene i fellesrådet, med av/på, hovedvolum, mikrofonnivåer og ekstern mikser. Ingen trenger lenger å gå opp på galleriet for å bruke anlegget.',
         bilder=[], artikler=[('/blogg/tidsforsinkelse-hoyttalere/', 'Når flere høyttalere gjør talen utydeligere'), ('/blogg/etterklangstid-kirke/', 'Derfor må du forstå rommet før du kjøper lydanlegg')], veiledning=None),
    dict(slug='bo-kirke', navn='Bø kirke', sted='Bø i Telemark', fylke='Telemark', fellesraad='Midt-Telemark kirkelige fellesråd',
         kort='Nygotisk langkirke fra 1875 med 440 plasser. Høyttalerne over koråpningen nådde ikke bakover i kirken.',
         fakta=[('Kirke', 'Nygotisk langkirke fra 1875'), ('Sitteplasser', 'Ca. 440'), ('Rom', 'Langt kirkeskip med bæresøyler og galleri'), ('Oppdragsgiver', 'Midt-Telemark kirkelige fellesråd'), ('Ferdig', '2026')],
         ingress='Bø kirke er en lang, nygotisk kirke der lyden fra høyttalerne over koråpningen ikke nådde helt bak. Nå har kirken to søylehøyttalere på sideveggene, basshøyttalere til musikk og en enkel berøringsskjerm. Den eksterne mikseren kobles bare til når det er konsert.',
         utfordring=['To høyttalere hang samlet høyt over koråpningen og skulle dekke hele det lange kirkeskipet. Bakover i kirken var lyden for svak og utydelig, og noen mindre tilleggshøyttalere hjalp ikke nok. Å skru opp ga bare mer lyd foran og mer klang i rommet.',
                     'En ekstern mikser var fast tilkoblet som en del av den daglige løsningen. Det gjorde anlegget unødvendig komplisert for kirketjenere og andre faste brukere.'],
         losning=['Kirken har fått to hvite søylehøyttalere, montert på veggfeltene mellom vindu og bæresøyle på hver side. De sprer lyden bredt over benkeradene og er vinklet ned mot tilhørerne, slik at lite lyd går opp i taket. To basshøyttalere gir fylde til sang og musikk.',
                  'De to eksisterende høyttalerne foran i kirken ble beholdt og brukes nå som nærhøyttalere for de første benkeradene, med egen sone og egen innstilling.',
                  'Mottakerne for de trådløse mikrofonene er flyttet fra baksiden av kirken og fram til kirketjenerplassen i koret. Det gir kortere avstand til mikrofonene og sikrere mottak. Kirketjenerplassen er ryddet, og løse kabler er fjernet.'],
         panel='Gudstjenester og kirkelige handlinger gjennomføres nå fra én berøringsskjerm. Den eksterne mikseren kobles bare til ved konserter og større arrangementer, og kobles fra igjen etterpå.',
         bilder=[], artikler=[('/blogg/hva-koster-lydanlegg-i-kirken/', 'Hva koster nytt lydanlegg i kirken?'), ('/kirkelydpakken/', 'Kirkelydpakken')], veiledning=None),
]

RESULTAT = 'Kirken har fått den samme enkle styringsskjermen som alle kirkene vi leverer til. Anlegget skal bare slås på, så virker det. Lydnivåer, klang og tidsjustering er stilt inn og låst, slik at kirketjenere, prester og frivillige ikke trenger å kunne lydteknikk.'

for k in KIRKER:
    path = f"/referanser/{k['slug']}/"
    title = f"Nytt lydanlegg i {k['navn']}"
    desc = f"{k['kort']} Slik fikk {k['navn']} tydelig tale og enkel betjening."
    fakta = '\n'.join(f'<li><strong>{a}:</strong> {b}</li>' for a, b in k['fakta'])
    b = k['bilder']
    hoved = bilde(b[0][0], b[0][1], b[0][2], b[0][3]) if b else ''
    par = ''
    rest = b[1:]
    if rest:
        par = '<div class="bildepar">' + ''.join(bilde(*x) for x in rest) + '</div>'
    les = ''.join(f'<li><a href="{u}">{t}</a></li>' for u, t in k['artikler'])
    veil = f'<p>Brukerveiledningen for kirken ligger på <a href="{k["veiledning"]}">kirker.danbolt.no</a>.</p>' if k['veiledning'] else ''
    body = f'''<article class="tekst">
<p class="sti"><a href="/">Danbolt</a> / <a href="/referanser/">Referanser</a></p>
<h1>Nytt lydanlegg i {k['navn']}</h1>
<p class="ingress">{k['ingress']}</p>
<p class="meta">{k['sted']}, {k['fylke']} · Ferdig 2026</p>
{hoved}
<h2>Om kirken</h2>
<ul>
{fakta}
</ul>
<h2>Utfordringen</h2>
{''.join(f'<p>{p}</p>' for p in k['utfordring'])}
<h2>Løsningen</h2>
{''.join(f'<p>{p}</p>' for p in k['losning'])}
{par}
<h2>Enkel betjening</h2>
<p>{k['panel']}</p>
<h2>Resultatet</h2>
<p>{RESULTAT}</p>
{veil}
<div class="boks"><h2>Har dere en kirke med lignende utfordringer?</h2><p>Jeg kommer gjerne på befaring og forteller hva som skal til hos dere. Ta kontakt for pris.</p><p><a class="knapp" href="/#kontakt">Ta en uforpliktende prat</a></p></div>
<h2>Les mer</h2>
<ul><li><a href="/referanser/">Flere kirker vi har levert lydanlegg til</a></li>{les}</ul>
</article>'''
    img = f"https://danbolt.no/bilder/referanser/{b[0][0]}-1400.jpg" if b else 'https://danbolt.no/og-danbolt.jpg'
    graph = [{"@type": "Article", "headline": title, "description": desc, "image": img, "datePublished": DATO, "dateModified": DATO, "inLanguage": "nb",
              "mainEntityOfPage": "https://danbolt.no" + path, "author": {"@id": "https://danbolt.no/#thorbjorn"}, "publisher": {"@id": "https://danbolt.no/#virksomhet"},
              "about": {"@type": "Church", "name": k['navn'], "address": {"@type": "PostalAddress", "addressLocality": k['sted'], "addressRegion": k['fylke'], "addressCountry": "NO"}}}]
    side(path, title, desc, k['navn'], graph, body, og_image=img)

# Oversikt
items = '\n'.join(f'<li><h2><a href="/referanser/{k["slug"]}/">{k["navn"]}</a></h2><p>{k["kort"]}</p><p class="liten">{k["sted"]}, {k["fylke"]} · {k["fellesraad"]}</p></li>' for k in KIRKER)
body = f'''<div class="bred">
<p class="sti"><a href="/">Danbolt</a> / Referanser</p>
<h1>Kirker vi har levert lydanlegg til</h1>
<p class="ingress">Hver kirke er forskjellig. Her kan du lese hva som var problemet, hva vi gjorde, og hvordan anlegget brukes i dag. Felles for alle er tydelig tale og en styringsskjerm som gjør at anlegget bare skal slås på.</p>
<ul class="kort">
{items}
</ul>
<div class="boks"><h2>Vil dere vite hva som passer i deres kirke?</h2><p>Jeg er uavhengig av produsenter og kan være rådgiver, lage kravspesifikasjon eller levere et komplett anlegg. Ta kontakt for pris.</p><p><a class="knapp" href="/#kontakt">Ta en uforpliktende prat</a></p></div>
</div>'''
graph = [{"@type": "CollectionPage", "name": "Kirker vi har levert lydanlegg til", "url": "https://danbolt.no/referanser/", "inLanguage": "nb",
          "hasPart": [{"@type": "Article", "url": f"https://danbolt.no/referanser/{k['slug']}/", "name": f"Nytt lydanlegg i {k['navn']}"} for k in KIRKER]}]
side('/referanser/', 'Referanser: lydanlegg i kirker', 'Se hvordan Stange, Ottestad, Tangen, Vallset og Bø kirke fikk tydelig tale og enkel betjening med nytt lydanlegg.', 'Referanser', graph, body, og_type='website')
print('ok')
