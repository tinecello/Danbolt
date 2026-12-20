// Henter et refresh-token for admin-siden, slik at den kan lese Analytics og
// Search Console med din Google-konto. Kjøres én gang på din egen maskin:
//
//   node scripts/hent-google-token.mjs ~/Downloads/client_secret_....json
//
// Filen er OAuth-klienten (type «Desktop app») fra Google Cloud-prosjektet danbolt-admin.
// Skriptet åpner Google i nettleseren. Logg inn med kontoen som eier Analytics og
// Search Console, og godta lesetilgangen. Til slutt skrives de tre verdiene du skal
// lime inn i Netlify. Ingenting lagres på disk, og ingenting sendes andre steder enn til Google.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {randomBytes, createHash} from 'node:crypto';
import {execFile} from 'node:child_process';

const SCOPES = [
  'https://www.googleapis.com/auth/analytics.readonly',
  'https://www.googleapis.com/auth/webmasters.readonly',
];

const fil = process.argv[2];
if (!fil) {
  console.error('Oppgi stien til OAuth-klientfilen, for eksempel:\n  node scripts/hent-google-token.mjs ~/Downloads/client_secret_XXXX.json');
  process.exit(1);
}
const json = JSON.parse(readFileSync(fil, 'utf8'));
const klient = json.installed || json.web;
if (!klient || !klient.client_id || !klient.client_secret) {
  console.error('Filen ser ikke ut som en OAuth-klient fra Google Cloud (mangler client_id/client_secret).');
  process.exit(1);
}

const verifier = randomBytes(32).toString('base64url');
const challenge = createHash('sha256').update(verifier).digest('base64url');
const state = randomBytes(16).toString('hex');

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname !== '/') { res.writeHead(404).end(); return; }
  const ferdig = (tekst) => {
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
    res.end(`<p style="font:16px system-ui;margin:3em">${tekst}</p>`);
    server.close();
  };
  if (url.searchParams.get('state') !== state) { ferdig('Ugyldig svar fra Google. Prøv igjen.'); process.exitCode = 1; return; }
  if (url.searchParams.get('error')) { ferdig('Du godtok ikke tilgangen. Ingenting er endret.'); process.exitCode = 1; return; }

  const svar = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: new URLSearchParams({
      grant_type: 'authorization_code', code: url.searchParams.get('code'),
      client_id: klient.client_id, client_secret: klient.client_secret,
      redirect_uri: redirect, code_verifier: verifier,
    }),
  });
  const data = await svar.json();
  if (!svar.ok || !data.refresh_token) {
    ferdig('Google ga ikke noe refresh-token. Se terminalen.');
    console.error('Feil fra Google:', data.error_description || data.error || svar.status);
    process.exitCode = 1;
    return;
  }
  const mangler = SCOPES.filter((s) => !(data.scope || '').includes(s));
  ferdig('Ferdig. Du kan lukke denne fanen og gå tilbake til terminalen.');
  if (mangler.length) console.warn('\nObs: du godtok ikke all tilgang. Mangler:', mangler.join(', '));
  console.log('\nLim inn disse tre i Netlify → danbolt → Project configuration → Environment variables.');
  console.log('Huk av for «Contains secret values» på alle tre.\n');
  console.log('GOOGLE_CLIENT_ID      =', klient.client_id);
  console.log('GOOGLE_CLIENT_SECRET  =', klient.client_secret);
  console.log('GOOGLE_REFRESH_TOKEN  =', data.refresh_token);
  console.log('\nTøm terminalvinduet etterpå (cmd+K) og slett klientfilen fra Nedlastinger.');
});

let redirect;
server.listen(0, '127.0.0.1', () => {
  redirect = `http://127.0.0.1:${server.address().port}`;
  const auth = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  auth.search = new URLSearchParams({
    client_id: klient.client_id, redirect_uri: redirect, response_type: 'code',
    scope: SCOPES.join(' '), access_type: 'offline', prompt: 'consent',
    code_challenge: challenge, code_challenge_method: 'S256', state,
  });
  console.log('Åpner Google i nettleseren. Virker det ikke, åpne denne adressen selv:\n\n' + auth + '\n');
  execFile('open', [auth.toString()], () => {});
});
