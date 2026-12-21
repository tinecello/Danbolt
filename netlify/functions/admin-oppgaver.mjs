// Arbeidslisten på admin-siden, lagret i Netlify Blobs.
// GET henter listen. POST endrer status eller legger til en oppgave.
// POST krever overskriften X-Admin, slik at andre nettsteder ikke kan sende skjema hit.
import {getStore} from '@netlify/blobs';

const STATUS = ['Ikke startet', 'Pågår', 'Venter', 'Ferdig'];
const START = [
  ['fase1', 'Teknisk', 'Fase 1: lettere forside, bokside og fagartikler med strukturdata', 'Ferdig', 'Publisert 17.12.2026'],
  ['klikk', 'Måling', 'Klikk på telefon, e-post og fagbok måles som nøkkelhendelser', 'Ferdig', 'Følg med i Analytics'],
  ['ads', 'Måling', 'Google Ads koblet fra Analytics', 'Ferdig', ''],
  ['searchconsole', 'Google', 'Search Console bekreftet og sitemap sendt inn', 'Ferdig', 'Se på søk og klikk i midten av januar'],
  ['fase2', 'Innhold', 'Fase 2: sider om Kirkelydpakken, nytt lydanlegg og teleslynge', 'Ferdig', 'Publisert 17.12.2026'],
  ['bokpdf', 'Innhold', 'Lett, søkbar bok-PDF på danbolt.no', 'Ferdig', 'Publisert 17.12.2026'],
  ['referansesvar', 'Referanser', 'Svar fra Thorbjørn om de fem referansekirkene', 'Venter', 'E-postutkast til Thorbjørn ligger i Gmail'],
  ['gjennomlesing', 'Innhold', 'Thorbjørn sjekker Kirkelydpakken-stegene, «Rådgiver eller leverandør?» og merknaden i kapittel 13', 'Venter', 'Samme e-post'],
  ['dns', 'Google', 'Bekrefte hele domenet danbolt.no i Search Console, også kirker.danbolt.no', 'Venter', 'Legge inn TXT-post hos Loopia når siden er tilgjengelig'],
  ['fase3', 'Referanser', 'Fase 3: én side per referansekirke', 'Ikke startet', 'Starter når svaret fra Thorbjørn kommer'],
  ['kirkersite', 'Teknisk', 'kirker.danbolt.no: gjøre teksten synlig for Google', 'Ikke startet', 'Siden viser ingen tekst uten JavaScript'],
  ['oppfolging', 'Google', 'Første gjennomgang av søk og klikk i Search Console', 'Ikke startet', 'Rundt 15. januar 2027, når Google har samlet data'],
].map(([id, omrade, oppgave, status, neste], i) => ({id, nr: i + 1, omrade, oppgave, status, neste, endret: '2026-12-18'}));

const json = (data, status = 200) => Response.json(data, {status, headers: {'Cache-Control': 'no-store'}});

export default async (req) => {
  // Sterk konsistens: to lagringer rett etter hverandre skal ikke overskrive hverandre.
  const lager = getStore({name: 'admin', consistency: 'strong'});
  let liste = (await lager.get('oppgaver', {type: 'json'})) || START;
  if (req.method === 'GET') return json({oppgaver: liste});
  if (req.method !== 'POST') return json({feil: 'Ikke tillatt'}, 405);
  if (req.headers.get('x-admin') !== '1') return json({feil: 'Mangler X-Admin'}, 403);
  let inn;
  try { inn = await req.json(); } catch { return json({feil: 'Ugyldig forespørsel'}, 400); }
  const idag = new Date().toISOString().slice(0, 10);
  const tekst = (v, maks) => String(v || '').trim().slice(0, maks);
  if (inn.id && inn.status) {
    if (!STATUS.includes(inn.status)) return json({feil: 'Ukjent status'}, 400);
    const o = liste.find((x) => x.id === inn.id);
    if (!o) return json({feil: 'Fant ikke oppgaven'}, 404);
    o.status = inn.status; o.endret = idag;
    if (inn.neste !== undefined) o.neste = tekst(inn.neste, 200);
  } else if (inn.ny) {
    const oppgave = tekst(inn.ny.oppgave, 200);
    if (!oppgave) return json({feil: 'Oppgaven mangler tekst'}, 400);
    liste.push({id: 'o' + Date.now().toString(36), nr: Math.max(0, ...liste.map((x) => x.nr)) + 1,
      omrade: tekst(inn.ny.omrade, 40) || 'Annet', oppgave, status: 'Ikke startet', neste: tekst(inn.ny.neste, 200), endret: idag});
  } else if (inn.slett) {
    liste = liste.filter((x) => x.id !== inn.slett);
  } else {
    return json({feil: 'Ukjent forespørsel'}, 400);
  }
  await lager.setJSON('oppgaver', liste);
  return json({oppgaver: liste});
};

export const config = {path: '/admin/api/oppgaver'};
