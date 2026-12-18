// Henter ferske tall fra Google Analytics 4 og Search Console for admin-siden.
// Krever miljøvariabelen GOOGLE_SA_JSON i Netlify: hele JSON-nøkkelen til en
// Google-tjenestekonto med lesetilgang (Leser i Analytics, Begrenset i Search Console).
// Siden er beskyttet av innloggingen i netlify/edge-functions/admin-innlogging.js.
import crypto from 'node:crypto';

const GA4 = process.env.GA4_PROPERTY || '425174342';
const GSC = process.env.GSC_SITE || 'https://danbolt.no/';
const KI = /chatgpt|openai|gemini|bard|perplexity|copilot|claude|anthropic/i;
const HENDELSER = ['klikk_telefon', 'klikk_epost', 'last_ned_bok'];

const b64url = (b) => Buffer.from(b).toString('base64url');

async function tilgang(sa) {
  const na = Math.floor(Date.now() / 1000);
  const hode = b64url(JSON.stringify({alg: 'RS256', typ: 'JWT'}));
  const krav = b64url(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly',
    aud: 'https://oauth2.googleapis.com/token', iat: na, exp: na + 3600,
  }));
  const signatur = crypto.createSign('RSA-SHA256').update(`${hode}.${krav}`).sign(sa.private_key, 'base64url');
  const svar = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${hode}.${krav}.${signatur}`}),
  });
  const data = await svar.json();
  if (!svar.ok) throw new Error('Google godtok ikke tjenestekontoen: ' + (data.error_description || data.error || svar.status));
  return data.access_token;
}

async function kall(token, url, body) {
  const svar = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await svar.json().catch(() => ({}));
  if (!svar.ok) throw new Error((data.error && data.error.message) || `Feil ${svar.status}`);
  return data;
}

const dato = (d) => d.toISOString().slice(0, 10);
function dagerSiden(n) { const d = new Date(); d.setUTCDate(d.getUTCDate() - n); return dato(d); }

// GA4-svar til enkle rader
function rader(rapport) {
  const dims = (rapport.dimensionHeaders || []).map((h) => h.name);
  const mets = (rapport.metricHeaders || []).map((h) => h.name);
  return (rapport.rows || []).map((r) => {
    const o = {};
    dims.forEach((d, i) => { o[d] = r.dimensionValues[i].value; });
    mets.forEach((m, i) => { o[m] = Number(r.metricValues[i].value); });
    return o;
  });
}

async function analytics(token) {
  const p28 = {startDate: '28daysAgo', endDate: 'yesterday', name: 'na'};
  const f28 = {startDate: '56daysAgo', endDate: '29daysAgo', name: 'for'};
  const svar = await kall(token, `https://analyticsdata.googleapis.com/v1beta/properties/${GA4}:batchRunReports`, {requests: [
    {dateRanges: [p28, f28], metrics: [{name: 'activeUsers'}, {name: 'sessions'}, {name: 'keyEvents'}, {name: 'engagementRate'}]},
    {dateRanges: [{startDate: '89daysAgo', endDate: 'yesterday'}], dimensions: [{name: 'date'}], metrics: [{name: 'sessions'}], orderBys: [{dimension: {dimensionName: 'date'}}], limit: 100},
    {dateRanges: [p28], dimensions: [{name: 'sessionSource'}], metrics: [{name: 'sessions'}], orderBys: [{metric: {metricName: 'sessions'}, desc: true}], limit: 50},
    {dateRanges: [p28], dimensions: [{name: 'pagePath'}], metrics: [{name: 'screenPageViews'}], orderBys: [{metric: {metricName: 'screenPageViews'}, desc: true}], limit: 15},
    {dateRanges: [p28, f28], dimensions: [{name: 'eventName'}], metrics: [{name: 'eventCount'}],
      dimensionFilter: {filter: {fieldName: 'eventName', inListFilter: {values: HENDELSER}}}},
  ]});
  const [tot, dag, kilder, sider, hend] = svar.reports.map(rader);
  const periode = (navn) => tot.find((r) => r.dateRange === navn) || {};
  const ki = kilder.filter((k) => KI.test(k.sessionSource));
  const hendelser = HENDELSER.map((h) => ({
    navn: h,
    na: (hend.find((r) => r.eventName === h && r.dateRange === 'na') || {}).eventCount || 0,
    for: (hend.find((r) => r.eventName === h && r.dateRange === 'for') || {}).eventCount || 0,
  }));
  return {
    na: periode('na'), for: periode('for'),
    dager: dag.map((r) => ({dato: `${r.date.slice(0, 4)}-${r.date.slice(4, 6)}-${r.date.slice(6)}`, okter: r.sessions})),
    kilder: kilder.slice(0, 12).map((k) => ({kilde: k.sessionSource, okter: k.sessions, ki: KI.test(k.sessionSource)})),
    ki: {okter: ki.reduce((s, k) => s + k.sessions, 0), kilder: ki.map((k) => k.sessionSource)},
    sider: sider.map((s) => ({side: s.pagePath, visninger: s.screenPageViews})),
    hendelser,
  };
}

async function searchConsole(token) {
  const base = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(GSC)}`;
  const slutt = dagerSiden(3), start = dagerSiden(30), fSlutt = dagerSiden(31), fStart = dagerSiden(58);
  const q = (body) => kall(token, `${base}/searchAnalytics/query`, body);
  const [na, forr, dager, sok, sider, kart] = await Promise.all([
    q({startDate: start, endDate: slutt}),
    q({startDate: fStart, endDate: fSlutt}),
    q({startDate: dagerSiden(92), endDate: slutt, dimensions: ['date'], rowLimit: 100}),
    q({startDate: start, endDate: slutt, dimensions: ['query'], rowLimit: 25}),
    q({startDate: start, endDate: slutt, dimensions: ['page'], rowLimit: 15}),
    kall(token, `${base}/sitemaps`),
  ]);
  const sum = (s) => {
    const r = (s.rows || [])[0] || {};
    return {klikk: r.clicks || 0, visninger: r.impressions || 0, ctr: r.ctr || 0, posisjon: r.position || null};
  };
  const linje = (r) => ({nokkel: r.keys[0], klikk: r.clicks, visninger: r.impressions, ctr: r.ctr, posisjon: r.position});
  return {
    periode: {start, slutt},
    na: sum(na), for: sum(forr),
    dager: (dager.rows || []).map((r) => ({dato: r.keys[0], klikk: r.clicks, visninger: r.impressions})),
    sok: (sok.rows || []).map(linje),
    sider: (sider.rows || []).map(linje),
    sitemaps: (kart.sitemap || []).map((s) => ({
      adresse: s.path, sistLest: s.lastDownloaded || null, feil: Number(s.errors || 0), advarsler: Number(s.warnings || 0),
      sendtInn: (s.contents || []).reduce((n, c) => n + Number(c.submitted || 0), 0),
    })),
  };
}

export default async () => {
  const ut = {hentet: new Date().toISOString(), analytics: null, searchConsole: null, feil: {}};
  const raw = process.env.GOOGLE_SA_JSON;
  if (!raw) {
    ut.feil.oppsett = 'Google-tjenestekontoen er ikke lagt inn i Netlify ennå (GOOGLE_SA_JSON).';
    return Response.json(ut, {headers: {'Cache-Control': 'no-store'}});
  }
  let token;
  try {
    const sa = JSON.parse(raw);
    token = await tilgang(sa);
  } catch (e) {
    ut.feil.oppsett = e.message.startsWith('Google') ? e.message : 'GOOGLE_SA_JSON er ikke en gyldig nøkkelfil.';
    return Response.json(ut, {headers: {'Cache-Control': 'no-store'}});
  }
  const [a, s] = await Promise.allSettled([analytics(token), searchConsole(token)]);
  if (a.status === 'fulfilled') ut.analytics = a.value; else ut.feil.analytics = a.reason.message;
  if (s.status === 'fulfilled') ut.searchConsole = s.value; else ut.feil.searchConsole = s.reason.message;
  return Response.json(ut, {headers: {'Cache-Control': 'no-store'}});
};

export const config = {path: '/admin/api/google'};
