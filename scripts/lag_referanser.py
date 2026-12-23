import json, os, html

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
DATO = '2026-12-18'

HEAD_NAV = '''<header class="topp">
  <a class="logo" href="/"><img src="/brand/danbolt-logo-negativ.svg" alt="Danbolt" width="190" height="40">Lydteknikk for kirkerom</a>
  <button class="menyknapp" type="button" aria-expanded="false" aria-controls="meny">Meny</button>
  <nav id="meny" aria-label="Hovedmeny">
    <a href="/kirkelydpakken/">Kirkelydpakken</a>
    <a href="/nytt-lydanlegg-i-kirken/">Nytt lydanlegg</a>
    <a href="/radgivning/">Rådgivning</a>
    <a href="/blogg/">Fagstoff</a>
    <a href="/#om">Om</a>
    <a href="https://kirker.danbolt.no/">Brukerveiledninger</a>
    <a href="/#kontakt" class="kontakt">Kontakt</a>
  </nav>
</header>'''

FOOT = '''<footer class="bunn">
  <p>Thorbjørn Danbolt<br><a href="tel:+4797721779">+47 977 21 779</a><br><a href="mailto:thorbjorn@danbolt.no">thorbjorn@danbolt.no</a><br>Lørenskog · Oppdrag i hele Norge</p>
  <nav aria-label="Bunnmeny"><a href="/">Forsiden</a><a href="/kirkelydpakken/">Kirkelydpakken</a><a href="/nytt-lydanlegg-i-kirken/">Nytt lydanlegg</a><a href="/radgivning/">Rådgivning</a><a href="/teleslynge-i-kirken/">Teleslynge</a><a href="/referanser/">Referanser</a><a href="/blogg/">Fagstoff</a><a href="/boka/">Fagboken</a><a href="/personvern/">Personvern</a><button type="button" id="endre-samtykke">Informasjonskapsler</button></nav>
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
<meta name="theme-color" content="#1b2c46">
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
    if isinstance(navn, dict):
        return (f'<figure><img src="{navn['src']}" width="{navn['w']}" height="{navn['h']}" loading="lazy" decoding="async" alt="{html.escape(alt)}">'
                + (f'<figcaption>{tekst}</figcaption>' if tekst else '') + '</figure>')
    w, h = (933, 1400) if staaende else (1400, 933)
    sw = '(min-width: 800px) 760px, 92vw' if not staaende else '(min-width: 800px) 372px, 46vw'
    return (f'<figure><img src="/bilder/referanser/{navn}-1400.jpg" srcset="/bilder/referanser/{navn}-760.jpg 760w, /bilder/referanser/{navn}-1400.jpg 1400w" '
            f'sizes="{sw}" width="{w}" height="{h}" loading="lazy" decoding="async" alt="{html.escape(alt)}">'
            + (f'<figcaption>{tekst}</figcaption>' if tekst else '') + '</figure>')


KIRKELYDPAKKEN = ('<p>Kirken har fått Kirkelydpakken, den samme betjeningen som i alle kirkene vi leverer til. '
                  'På berøringsskjermen har hver mikrofon sin egen skyvekontroll, og én knapp slår på hele anlegget. '
                  'Lydnivå, klang og tidsforsinkelse er stilt inn for rommet på forhånd og låst. '
                  'Kirketjenere, prester og frivillige trenger ikke tenke på teknikken: de slår på anlegget, og så virker det.</p>'
                  '<p>Når flere kirker i samme fellesråd har samme løsning, kjenner de ansatte igjen skjermen uansett hvilken kirke de jobber i. '
                  '<a href="/kirkelydpakken/">Les mer om Kirkelydpakken</a>.</p>')

KIRKER = [
    dict(slug='stange-kirke', navn='Stange kirke', sted='Stange', fylke='Innlandet', fellesraad='Stange kirkelige fellesråd',
         tittel='Talen druknet i etterklangen – nå er den tydelig helt bak',
         seo='Lydanlegg i Stange kirke: tydelig tale i steinkirke',
         beskrivelse='Middelalderkirke i stein med fire sekunders etterklang. Slik fikk Stange kirke tydelig tale på alle plasser og enkel betjening.',
         kort='Middelalderkirke i stein fra rundt 1250, med fire sekunders etterklang. Talen var tydelig bare helt foran.',
         fakta=[('Bygget', 'Rundt 1250. Tak, tårn og inventar er fra tiden etter en brann i 1620, og nordfløyen kom til i 1703'),
                ('Type', 'Middelalderkirke i stein, langkirke med hvelvet kor'),
                ('Størrelse', 'Ca. 32 × 15 meter og ca. 3000 m³'), ('Sitteplasser', 'Ca. 400'),
                ('Etterklangstid', 'Ca. 4 sekunder'),
                ('Vern', 'Automatisk fredet middelalderkirke. Inngrep i bygningen må godkjennes av Riksantikvaren')],
         prosjekt=[('Oppdragsgiver', 'Stange kirkelige fellesråd'), ('Ferdig', '2026')],
         ingress='Harde steinvegger og nesten ingen myke flater gir Stange kirke rundt fire sekunders etterklang. Nå når talen hele kirken fra to diskrete søylehøyttalere, og anlegget styres med Kirkelydpakken.',
         problem=['Kirken hadde én takhøyttaler som var 30–35 år gammel. Helt foran var talen tydelig, men lenger bak ble den grøtete. Det var ikke for lite lyd, men for lite direkte lyd til benkene. Resten gikk opp i hvelvene og kom tilbake som klang.',
                  'Det fantes ingen moderne lydprosessor, sentralutstyret sto oppe på galleriet, og mye av kablingen var 35–40 år gammel. Kirken er automatisk fredet, så alle høyttalere og kabelføringer måtte planlegges med stor varsomhet.'],
         losning=['Kirken har fått to slanke, hvite søylehøyttalere, én på hver side. De sprer lyden bredt ut over benkene, men smalt i høyden, slik at minst mulig treffer tak og vegger. En basshøyttaler gir fylde til musikk, og en liten støttehøyttaler fyller inn der det trengs.',
                  'En lydprosessor er innregulert for akkurat dette rommet. Teknikken er flyttet fra galleriet til en hylle under trappen, der den er lett å komme til. Kablingen er ny, og lesepulten har fått ny mikrofon.',
                  'Teleslyngen får et eget, rent signal, og det er egen utgang til strømming og forberedt for Auracast. Ved konserter kan en ekstern mikser kobles til.'],
         bilder=[('stange-kirke-panel', 'Berøringsskjerm for lydanlegget på veggen i Stange kirke', 'Berøringsskjermen henger på veggen ved inngangen.', False),
                 ('stange-kirke-salmetavle', 'Hvit søylehøyttaler mellom salmetavla og altertavla i Stange kirke', 'Søylehøyttaleren står mellom salmetavla og altertavla og sender lyden ut over benkene.', True),
                 ('stange-kirke-lesepult', 'Lesepult med ny mikrofon i Stange kirke', 'Lesepulten har fått ny mikrofon, koblet til et fast og tydelig merket uttak i veggen.', True)],
         skjermbilde=({'src': '/bilder/referanser/stange-kirke-skjermbilde.jpg', 'w': 1026, 'h': 560}, 'Berøringsskjermen i Stange kirke med kirkenavnet øverst, skyvekontroller for mikrofonene, kirkeklokker, ekstern mikser og hovedvolum, og knapper for medhør og sangermonitor', 'Skjermen i Stange kirke. Kirkenavnet står øverst, hver mikrofon har sin egen skyvekontroll, og medhør og sangermonitor slås av og på med egne knapper.', False),
         artikler=[('/blogg/etterklang-og-taletydelighet/', 'Hva er god akustikk i en kirke?'), ('/blogg/hva-koster-lydanlegg-i-kirken/', 'Hva koster nytt lydanlegg i kirken?')],
         veiledning='https://kirker.danbolt.no/stange-kirke/'),
    dict(slug='ottestad-kirke', navn='Ottestad kirke', sted='Ottestad', fylke='Innlandet', fellesraad='Stange kirkelige fellesråd',
         tittel='Korsarmene fikk for lite lyd – nå når talen hele kirken',
         seo='Lydanlegg i Ottestad kirke: tale som når hele kirken',
         kort='Laftet korskirke fra 1731 med 350 plasser. Lyden måtte nå både hovedskipet og begge korsarmene.',
         fakta=[('Bygget', '1731'), ('Type', 'Laftet korskirke i tømmer'),
                ('Størrelse', 'Ca. 17 m fra inngangen til koret, ca. 20 m mellom ytterveggene i korsarmene, takhøyde ca. 5,3 m'),
                ('Sitteplasser', 'Ca. 350'), ('Etterklangstid', 'Ca. 2,5 sekunder'),
                ('Vern', 'Listeført kirke. Riksantikvaren skal høres før endringer i kirker fra perioden 1650–1850')],
         prosjekt=[('Oppdragsgiver', 'Stange kirkelige fellesråd'), ('Ferdig', '2026')],
         ingress='Ottestad kirke har god akustikk, men korsformen gjør det vanskelig å nå alle plassene med lyd. To søylehøyttalere med bred spredning sideveis gir nå tydelig tale både i hovedskipet og i korsarmene, og anlegget styres med Kirkelydpakken.',
         problem=['Det gamle lydanlegget var modent for utskifting. Med rundt 2,5 sekunders etterklang har rommet en fin, naturlig klang, men lyd som sendes opp i taket, gjør raskt talen grøtete.',
                  'I en korskirke skal lyden dekke hovedskipet og to korsarmer samtidig. Høyttalere med for smal spredning gir svake soner i korsarmene, og for mange høyttalere gir et urolig lydbilde. Kirken er listeført, så alt måtte monteres skånsomt.'],
         losning=['Kirken har fått to hvite søylehøyttalere med svært bred spredning sideveis og smal spredning i høyden. Slik når lyden hele benkeområdet, også ut i korsarmene, uten å fylle taket med lyd. En basshøyttaler og en liten støttehøyttaler fullfører anlegget.',
                  'Mye av det gamle kunne brukes videre: teleslyngeforsterkeren, teleslyngekabelen, det tekniske skapet og de trådløse mikrofonene. Det holdt kostnaden nede uten at det gikk ut over resultatet.',
                  'En lydprosessor er innregulert for rommet. Teleslyngen får eget signal, og det er egen utgang til strømming og inngang for ekstern mikser ved konserter.'],
         bilder=[('ottestad-kirke-prekestol', 'Prekestolen i Ottestad kirke med hvit søylehøyttaler på tømmerveggen', 'Søylehøyttaleren på tømmerveggen ved prekestolen. Den er hvit og slank, og nesten borte i rommet.', False),
                 ('ottestad-kirke-hoyttaler', 'Hvit søylehøyttaler ved vinduet i Ottestad kirke', 'Nærbilde av søylehøyttaleren ved salmetavla.', True),
                 ('ottestad-kirke-panel', 'Berøringsskjerm på et lite skap i Ottestad kirke', 'Berøringsskjermen står på skapet med teknikken.', True)],
         skjermbilde=({'src': '/bilder/referanser/ottestad-kirke-skjermbilde.jpg', 'w': 1026, 'h': 560}, 'Berøringsskjermen i Ottestad kirke med kirkenavnet øverst, skyvekontroller for mikrofonene, ekstern mikser og hovedvolum, og knapper for medhør og sangermonitor', 'Skjermen i Ottestad kirke. Kirkenavnet står øverst, hver mikrofon har sin egen skyvekontroll, og medhør og sangermonitor slås av og på med egne knapper.', False),
         artikler=[('/blogg/tidsforsinkelse-hoyttalere/', 'Når flere høyttalere gjør talen utydeligere'), ('/teleslynge-i-kirken/', 'Teleslynge i kirken')],
         veiledning='https://kirker.danbolt.no/ottestad-kirke/'),
    dict(slug='vang-kirke', navn='Vang kirke', sted='Hamar', fylke='Innlandet', fellesraad='Hamar kirkelige fellesråd',
         tittel='Etterklang og gallerier gjorde talen utydelig – nå høres den i hele rommet',
         seo='Lydanlegg i Vang kirke i Hamar: tale og konsertlyd',
         beskrivelse='Steinkirke fra 1810 med 1000 plasser og tre sekunders etterklang. Slik fikk Vang kirke tydelig tale i hele rommet og lyd til konserter.',
         kort='Steinkirke fra 1810 med 1000 plasser, gallerier og tre sekunders etterklang. Danbolt var rådgiver og prosjektleder.',
         fakta=[('Bygget', '1810, etter at den gamle kirken brant i 1804. Utvidet i 1877 og restaurert i 1954'),
                ('Type', 'Åttekantet steinkirke i empirestil, tegnet av Abraham Pihl. Gallerier langs sideveggene og orgelgalleri på endeveggen. Kalles ofte «Hedmarkskatedralen»'),
                ('Sitteplasser', 'Ca. 1000'), ('Etterklangstid', 'Ca. 3 sekunder, målt etter installasjonen'),
                ('Vern', 'Listeført kirke. Riksantikvaren skal høres før endringer i kirker fra perioden 1650–1850')],
         prosjekt=[('Oppdragsgiver', 'Hamar kirkelige fellesråd'), ('Danbolts rolle', 'Rådgiver og prosjektleder: akustikkmålinger, behovsanalyse, systemdesign, anbudsgrunnlag og oppfølging'), ('Ferdig', '2026')],
         ingress='Vang kirke er et av de største kirkerommene i landet, og et av de mest krevende akustisk. Her var Danbolt rådgiver og prosjektleder, fra de første målingene til ferdig innregulert anlegg. Nå gir anlegget tydelig tale i hele rommet og holder også til konserter.',
         problem=['Etterklangen er rundt tre sekunder i mellomtonen, med en topp rundt 1 000 Hz, nettopp der mye av taleforståelsen ligger. I et slikt rom blir talen fort utydelig hvis høyttalerne sender lyd ukontrollert ut i rommet.',
                  'Plassene under galleriene langs sideveggene og under orgelgalleriet får lite direkte lyd fra høyttalere foran. Fellesrådet ville dessuten ha et anlegg som også kunne brukes til konserter og musikk.'],
         losning=['Arbeidet startet med akustikkmålinger og en gjennomgang av hva kirken brukes til. På det grunnlaget laget Danbolt systemdesign og anbudsgrunnlag, vurderte leverandørene og fulgte installasjonen fram til sluttmålingen.',
                  'Hovedhøyttalerne er slanke søylehøyttalere som retter lyden mot benkene og lite mot tak og vegger. Simuleringer i forkant viste at vanlige høyttalere ville gitt svært ujevn taletydelighet i dette rommet. To søylehøyttalere til dekker galleriene og orgelplassen, og seks små høyttalere fyller inn under galleriene. Hver sone er tidsjustert mot hovedhøyttalerne og kontrollert med målinger.',
                  'Danbolt argumenterte i spesifikasjonen for basshøyttalere, slik at kirken også kan brukes til konserter. Mikrofonene går bevisst ikke til basshøyttalerne. Da setter ikke talen rommet i sving i bassen, mens musikken får fylde.',
                  'Etter installasjonen ble anlegget målt og finjustert. Ringing fra talerstolmikrofonen ble fjernet med et smalt filter, og en resonans i rommet rundt 80 Hz ble dempet. Målingene viser at anlegget ikke tilfører rommet ekstra klang.'],
         bilder=[('vang-kirke-kirkerom', 'Kirkerommet i Vang kirke sett mot alteret, med gallerier på begge sider', 'Kirkerommet i Vang kirke, sett mot alteret. Galleriene langs sideveggene skjermer plassene under for direkte lyd.', False),
                 ('vang-kirke-hoyttaler', 'Hvit søylehøyttaler ved vinduet og hvit basshøyttaler på gulvet i Vang kirke', 'Søylehøyttaler ved vinduet og basshøyttaler på gulvet. Begge er hvite og glir inn i rommet.', True),
                 ('vang-kirke-panel', 'Berøringsskjermen for lydanlegget i Vang kirke', 'Berøringsskjermen i Vang kirke, med egne skyvekontroller for prestene, lesepulten, organisten og de trådløse mikrofonene.', True)],
         skjermbilde=None,
         artikler=[('/blogg/radgiver-eller-leverandor/', 'Rådgiver eller leverandør? Dette bør kirken avklare først'), ('/blogg/tidsforsinkelse-hoyttalere/', 'Når flere høyttalere gjør talen utydeligere')], veiledning=None),
    dict(slug='romedal-kirke', navn='Romedal kirke', sted='Romedal', fylke='Innlandet', fellesraad='Stange kirkelige fellesråd',
         tittel='Anlegget var vanskelig å bruke – nå skal det bare slås på',
         seo='Lydanlegg i Romedal kirke: enkel betjening',
         kort='Nygotisk steinkirke fra 1887 med 440 plasser. Ny forsterker, ny lydprosessor og Kirkelydpakken.',
         fakta=[('Bygget', '1887, restaurert 1960–65'), ('Type', 'Nygotisk langkirke i stein, tegnet av Günther Schüssler'),
                ('Sitteplasser', 'Ca. 440'), ('Inventar', 'Prekestol og altertavle av Johannes Skraastad fra 1675')],
         prosjekt=[('Oppdragsgiver', 'Stange kirkelige fellesråd'), ('Ferdig', '2026')],
         ingress='Romedal kirke har fått ny forsterker, ny lydprosessor og den samme enkle berøringsskjermen som de andre kirkene i Stange. Lyden er stilt inn for rommet, og den som skal bruke kirken, slår bare på anlegget.',
         problem=['Det gamle anlegget manglet en lydprosessor som kunne tilpasse lyden til rommet, og betjeningen var ikke lagt opp for dem som bruker kirken til vanlig. Kirken trengte et anlegg som låter likt hver gang, uansett hvem som slår det på.'],
         losning=['Kirken har fått ny forsterker og ny lydprosessor. Høyttalerne er delt i tre soner og en egen basssone, og hver sone er stilt inn for sin del av kirken.',
                  'Teleslyngen har fått eget signal, og det er egne utganger til strømming og medhør.'],
         bilder=[('romedal-kirke-kirkerom', 'Kirkerommet i Romedal kirke sett fra koret mot orgelgalleriet', 'Kirkerommet i Romedal kirke, sett fra koret mot orgelgalleriet.', False)],
         skjermbilde=None,
         artikler=[('/blogg/hva-koster-lydanlegg-i-kirken/', 'Hva koster nytt lydanlegg i kirken?'), ('/teleslynge-i-kirken/', 'Teleslynge i kirken')], veiledning=None)
]

for k in KIRKER:
    path = f"/referanser/{k['slug']}/"
    h1 = f"{k['navn']}: {k['tittel']}"
    title = k['seo']
    desc = k.get('beskrivelse') or f"{k['kort']} Slik fikk {k['navn']} tydelig tale og enkel betjening."
    li = lambda xs: '\n'.join(f'<li><strong>{a}:</strong> {b}</li>' for a, b in xs)
    b = k['bilder']
    hoved = bilde(*b[0]) if b else ''
    par = ('<div class="bildepar">' + ''.join(bilde(*x) for x in b[1:]) + '</div>') if b[1:] else ''
    skjerm = bilde(*k['skjermbilde']) if k['skjermbilde'] else ''
    andre = ''.join(f'<li><a href="/referanser/{a['slug']}/">{a['navn']}: {a['tittel'][0].lower() + a['tittel'][1:]}</a></li>' for a in KIRKER if a is not k)
    les = ''.join(f'<li><a href="{u}">{t}</a></li>' for u, t in k['artikler'])
    veil = f'<p>Brukerveiledningen for kirken ligger på <a href="{k["veiledning"]}">kirker.danbolt.no</a>.</p>' if k['veiledning'] else ''
    tekst = lambda ps: ''.join(f'<p>{p}</p>' for p in ps)
    body = f"""<article class="tekst">
<p class="sti"><a href="/">Danbolt</a> / <a href="/referanser/">Referanser</a></p>
<h1>{h1}</h1>
<p class="ingress">{k['ingress']}</p>
<p class="meta">{k['sted']}, {k['fylke']} · Ferdig 2026</p>
{hoved}
<h2>Om kirken</h2>
<ul>
{li(k['fakta'])}
</ul>
<h2>Problemet</h2>
{tekst(k['problem'])}
<h2>Løsningen</h2>
{tekst(k['losning'])}
{par}
<h2>Kirkelydpakken: enkel betjening</h2>
{KIRKELYDPAKKEN}
{skjerm}
{veil}
<h2>Om prosjektet</h2>
<ul>
{li(k['prosjekt'])}
</ul>
<p><strong>Referanse:</strong> {k['fellesraad']} kan kontaktes om erfaringene med anlegget i {k['navn']}.</p>
<div class="boks"><h2>Har dere en kirke med lignende utfordringer?</h2><p>Jeg kommer gjerne på befaring og forteller hva som skal til hos dere. Ta kontakt for pris.</p><p><a class="knapp" href="/#kontakt">Ta en uforpliktende prat</a></p></div>
<h2>Andre kirker</h2>
<ul>{andre}</ul>
<h2>Les mer</h2>
<ul><li><a href="/referanser/">Alle kirker vi har levert lydanlegg til</a></li><li><a href="/kirkelydpakken/">Kirkelydpakken</a></li>{les}</ul>
</article>"""
    img = f"https://danbolt.no/bilder/referanser/{b[0][0]}-1400.jpg" if b else 'https://danbolt.no/og-danbolt.jpg'
    graph = [{"@type": "Article", "headline": h1, "description": desc, "image": img, "datePublished": DATO, "dateModified": DATO, "inLanguage": "nb",
              "mainEntityOfPage": "https://danbolt.no" + path, "author": {"@id": "https://danbolt.no/#thorbjorn"}, "publisher": {"@id": "https://danbolt.no/#virksomhet"},
              "about": {"@type": "Church", "name": k['navn'], "address": {"@type": "PostalAddress", "addressLocality": k['sted'], "addressRegion": k['fylke'], "addressCountry": "NO"}}}]
    side(path, title, desc, k['navn'], graph, body, og_image=img)

# Oversikt
items = '\n'.join(f'<li><h2><a href="/referanser/{k["slug"]}/">{k["navn"]}</a></h2><p>{k["kort"]}</p><p class="liten">{k["sted"]}, {k["fylke"]} · {k["fellesraad"]}</p></li>' for k in KIRKER)
body = f'''<div class="bred">
<p class="sti"><a href="/">Danbolt</a> / Referanser</p>
<h1>Kirker vi har levert lydanlegg til</h1>
<p class="ingress">Hver kirke er forskjellig og har fått en løsning tilpasset sitt rom. Betjeningen er derimot den samme overalt: <a href="/kirkelydpakken/">Kirkelydpakken</a>, med en enkel berøringsskjerm der anlegget bare skal slås på.</p>
<ul class="kort">
{items}
</ul>
<h2>Dette har kirkene til felles</h2>
<p>Kirkene er svært ulike. Stange er en middelalderkirke i stein med fire sekunders etterklang, Ottestad en laftet korskirke i tømmer, Vang en åttekantet steinkirke med gallerier og plass til tusen, og Romedal en nygotisk langkirke. Framgangsmåten er likevel den samme.</p>
<ul>
<li><strong>Rommet først.</strong> Etterklang, form og hvor folk sitter avgjør hvilke høyttalere som passer og hvor de skal stå. Et kraftigere anlegg gjør sjelden talen tydeligere.</li>
<li><strong>Lyden skal til benkene, ikke til taket.</strong> I de fleste kirkene står slanke søylehøyttalere som sprer lyden bredt ut over benkene, men smalt i høyden. Da treffer minst mulig tak og vegger og kommer tilbake som klang.</li>
<li><strong>Innregulert for rommet.</strong> En lydprosessor stilles inn for akkurat denne kirken og låses. Anlegget låter likt hver gang, uansett hvem som slår det på.</li>
<li><strong>Teleslyngen får eget signal,</strong> og det er egne utganger til strømming. Se <a href="/teleslynge-i-kirken/">Teleslynge i kirken</a>.</li>
<li><strong>Varsomt i verneverdige kirker.</strong> Tre av kirkene er fredet eller listeført. Høyttalere og kabler plasseres skånsomt, og Riksantikvaren høres der det kreves.</li>
</ul>
<p>Vil dere vite mer om hvordan et prosjekt gjennomføres, kan dere lese <a href="/nytt-lydanlegg-i-kirken/">Nytt lydanlegg i kirken: slik går dere fram</a>.</p>
<h2>Snakk med kirkene selv</h2>
<p>Stange kirkelige fellesråd og Hamar kirkelige fellesråd kan kontaktes om erfaringene med lydanleggene i sine kirker.</p>
<div class="boks"><h2>Vil dere vite hva som passer i deres kirke?</h2><p>Jeg er uavhengig av produsenter og kan være rådgiver, lage kravspesifikasjon eller levere et komplett anlegg. Ta kontakt for pris.</p><p><a class="knapp" href="/#kontakt">Ta en uforpliktende prat</a></p></div>
</div>'''
graph = [{"@type": "CollectionPage", "name": "Kirker vi har levert lydanlegg til", "url": "https://danbolt.no/referanser/", "inLanguage": "nb",
          "hasPart": [{"@type": "Article", "url": f"https://danbolt.no/referanser/{k['slug']}/", "name": k['seo']} for k in KIRKER]}]
side('/referanser/', 'Referanser: lydanlegg i kirker', 'Se hvordan Stange, Ottestad, Vang og Romedal kirke fikk tydelig tale og enkel betjening med nytt lydanlegg.', 'Referanser', graph, body, og_type='website')
print('ok')
