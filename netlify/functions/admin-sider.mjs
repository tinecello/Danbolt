// Teknisk SEO-sjekk av alle sider i sitemapen, hentet direkte fra danbolt.no hver gang.
const U = 'https://danbolt.no';

const dekod = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const forste = (s, re) => { const m = s.match(re); return m ? dekod(m[1].trim()) : ''; };

async function hent(url) {
  const svar = await fetch(url, {headers: {'User-Agent': 'danbolt-admin-sjekk'}, redirect: 'manual', signal: AbortSignal.timeout(8000)});
  return {status: svar.status, robots: svar.headers.get('x-robots-tag') || '', tekst: await svar.text()};
}

export default async () => {
  const kart = await hent(U + '/sitemap.xml');
  const urls = [...kart.tekst.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const sider = await Promise.all(urls.map(async (u) => {
    try { return [u, await hent(u)]; } catch (e) { return [u, {status: 0, robots: '', tekst: '', feil: e.message}]; }
  }));
  const inn = Object.fromEntries(urls.map((u) => [u, 0]));
  for (const [u, s] of sider) {
    for (const h of new Set([...s.tekst.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]))) {
      const mal = U + h;
      if (mal in inn && mal !== u) inn[mal]++;
    }
  }
  const rader = sider.map(([u, s]) => {
    const t = forste(s.tekst, /<title>([\s\S]*?)<\/title>/);
    const d = forste(s.tekst, /name="description" content="(.*?)"/);
    const can = forste(s.tekst, /rel="canonical" href="(.*?)"/);
    const typer = [...new Set([...s.tekst.matchAll(/ld\+json">([\s\S]*?)<\/script>/g)]
      .flatMap((m) => [...m[1].matchAll(/"@type":"([A-Za-z]+)"/g)].map((x) => x[1])))]
      .filter((x) => !['PostalAddress', 'ListItem', 'Country', 'Audience', 'MediaObject'].includes(x)).sort();
    const robots = forste(s.tekst, /name="robots" content="(.*?)"/) + ' ' + s.robots;
    const ren = s.tekst.replace(/<(script|style|nav|footer|header)[^>]*>[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
    const ord = dekod(ren).split(/\s+/).filter(Boolean).length;
    const h1 = (s.tekst.match(/<h1[\s>]/g) || []).length;
    const avvik = [];
    if (s.status !== 200) avvik.push(`svarer ${s.status}`);
    if (t.length < 30 || t.length > 65) avvik.push('tittel bør være 30–65 tegn');
    if (d.length < 70 || d.length > 160) avvik.push('beskrivelse bør være 70–160 tegn');
    if (can !== u) avvik.push('canonical peker et annet sted');
    if (h1 !== 1) avvik.push(`${h1} h1-overskrifter`);
    if (robots.includes('noindex')) avvik.push('noindex');
    if (!typer.length && !u.endsWith('/personvern/')) avvik.push('mangler strukturdata');
    if (ord < 300 && !u.endsWith('/personvern/')) avvik.push('lite tekst');
    if (inn[u] < 2 && u !== U + '/') avvik.push('få interne lenker inn');
    return {side: u.replace(U, '') || '/', tittel: t, status: s.status, ord, lenker_inn: inn[u], strukturdata: typer.join(', '),
      vurdering: avvik.length ? 'Se på' : 'OK', merknad: avvik.join('; ')};
  });
  return Response.json({hentet: new Date().toISOString(), sider: rader}, {headers: {'Cache-Control': 'no-store'}});
};

export const config = {path: '/admin/api/sider'};
