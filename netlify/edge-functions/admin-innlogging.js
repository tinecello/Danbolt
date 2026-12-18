// Stenger alt under /admin bak ett felles brukernavn og passord, med et vanlig innloggingsskjema.
// Brukernavn og passord ligger som miljøvariabler i Netlify: ADMIN_USER og ADMIN_PASSWORD.
// Etter innlogging får nettleseren en signert informasjonskapsel som varer i 30 dager.
// Bytter man passordet i Netlify, blir alle logget ut.

const KAKE = 'danbolt_admin';
const VARIGHET = 30 * 24 * 3600;
const LUKKET = {'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store'};

function likt(a, b) {
  // Sammenligner uten å avsløre hvor langt strengene er like.
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let ulikt = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) ulikt |= (x[i] || 0) ^ (y[i] || 0);
  return ulikt === 0;
}

async function signer(tekst, bruker, passord) {
  const nokkel = await crypto.subtle.importKey('raw', new TextEncoder().encode(`${bruker}\n${passord}\ndanbolt-admin`),
    {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', nokkel, new TextEncoder().encode(tekst));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function lesKake(req) {
  const m = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${KAKE}=([^;]+)`));
  return m ? m[1] : '';
}

async function gyldigOkt(req, bruker, passord) {
  const [utloper, sig] = lesKake(req).split('.');
  if (!utloper || !sig || Number(utloper) < Date.now() / 1000) return false;
  return likt(sig, await signer(utloper, bruker, passord));
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

function skjema(feil, brukernavn = '') {
  const html = `<!DOCTYPE html>
<html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Logg inn – Danbolt admin</title><link rel="icon" href="/favicon.svg">
<style>
@font-face{font-family:Manrope;src:url(/skrifter/manrope-400.woff2) format('woff2');font-weight:400}
@font-face{font-family:Manrope;src:url(/skrifter/manrope-600.woff2) format('woff2');font-weight:600}
@font-face{font-family:Cormorant;src:url(/skrifter/cormorant-500.woff2) format('woff2');font-weight:500}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f5f3;color:#25211f;font:15px/1.5 Manrope,system-ui,sans-serif}
form{background:#fff;border:1px solid #e2ded9;border-radius:10px;padding:28px;width:min(340px,90vw);display:flex;flex-direction:column;gap:14px}
h1{font:500 30px Cormorant,serif;margin:0}
label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;color:#66625e}
input{font:15px Manrope,sans-serif;border:1px solid #e2ded9;border-radius:6px;padding:9px 10px;color:#25211f}
input:focus-visible,button:focus-visible{outline:2px solid #61554c;outline-offset:2px}
button{background:#25211f;color:#f4f5f3;border:0;border-radius:99px;padding:10px;font:600 15px Manrope,sans-serif;cursor:pointer}
.feil{color:#b3412f;margin:0;font-size:14px}
</style></head><body>
<form method="post" action="/admin/logg-inn">
<h1>Danbolt admin</h1>
${feil ? `<p class="feil" role="alert">${esc(feil)}</p>` : ''}
<label>Brukernavn<input name="brukernavn" autocomplete="username" required value="${esc(brukernavn)}" ${brukernavn ? '' : 'autofocus'}></label>
<label>Passord<input name="passord" type="password" autocomplete="current-password" required ${brukernavn ? 'autofocus' : ''}></label>
<button type="submit">Logg inn</button>
</form></body></html>`;
  return new Response(html, {status: feil ? 401 : 200, headers: {'Content-Type': 'text/html; charset=utf-8', ...LUKKET}});
}

const videre = (til, kake) => new Response(null, {status: 303, headers: {Location: til, ...LUKKET, ...(kake ? {'Set-Cookie': kake} : {})}});

export default async (req, context) => {
  const bruker = (Netlify.env.get('ADMIN_USER') || '').trim();
  const passord = (Netlify.env.get('ADMIN_PASSWORD') || '').trim();
  if (!bruker || !passord) {
    return new Response('Admin-siden er ikke satt opp ennå.', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8', ...LUKKET}});
  }
  const sti = new URL(req.url).pathname;

  if (sti === '/admin/logg-ut') {
    return videre('/admin/logg-inn', `${KAKE}=; Path=/admin; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);
  }

  if (sti === '/admin/logg-inn') {
    if (req.method !== 'POST') return skjema('');
    const f = await req.formData().catch(() => null);
    const u = String((f && f.get('brukernavn')) || '').trim();
    const p = String((f && f.get('passord')) || '').trim();
    if (!likt(u, bruker) || !likt(p, passord)) {
      await new Promise((r) => setTimeout(r, 600)); // gjør gjetting tregere
      return skjema(likt(u, bruker) ? 'Feil passord.' : 'Ukjent brukernavn.', u);
    }
    const utloper = String(Math.floor(Date.now() / 1000) + VARIGHET);
    const verdi = `${utloper}.${await signer(utloper, bruker, passord)}`;
    return videre('/admin/', `${KAKE}=${verdi}; Path=/admin; Max-Age=${VARIGHET}; HttpOnly; Secure; SameSite=Lax`);
  }

  if (!(await gyldigOkt(req, bruker, passord))) {
    if (sti.startsWith('/admin/api/')) {
      return Response.json({feil: 'Du er ikke logget inn.'}, {status: 401, headers: LUKKET});
    }
    return videre('/admin/logg-inn');
  }

  const svar = await context.next();
  const ut = new Response(svar.body, svar);
  Object.entries(LUKKET).forEach(([k, v]) => ut.headers.set(k, v));
  return ut;
};

export const config = {path: ['/admin', '/admin/*']};
