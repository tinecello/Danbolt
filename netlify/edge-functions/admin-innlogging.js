// Stenger alt under /admin bak ett felles brukernavn og passord (HTTP Basic).
// Brukernavn og passord ligger som miljøvariabler i Netlify: ADMIN_USER og ADMIN_PASSWORD.
// Uten dem er admin-siden stengt for alle.

function likt(a, b) {
  // Sammenligner uten å avsløre hvor langt strengene er like.
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let ulikt = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) ulikt |= (x[i] || 0) ^ (y[i] || 0);
  return ulikt === 0;
}

function dekod(b64) {
  try {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return '';
  }
}

export default async (req, context) => {
  const bruker = (Netlify.env.get('ADMIN_USER') || '').trim();
  const passord = (Netlify.env.get('ADMIN_PASSWORD') || '').trim();
  if (!bruker || !passord) {
    return new Response('Admin-siden er ikke satt opp ennå.', {
      status: 503,
      headers: {'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store'},
    });
  }
  const hode = req.headers.get('authorization') || '';
  let diag = 'Ingen innlogging mottatt.';
  if (hode.startsWith('Basic ')) {
    const t = dekod(hode.slice(6)), s = t.indexOf(':');
    const u = s > 0 ? t.slice(0, s).trim() : '', p = s > 0 ? t.slice(s + 1) : '';
    diag = `Brukernavn stemmer: ${likt(u, bruker) ? 'ja' : 'nei'}. Passord har riktig lengde: ${p.length === passord.length ? 'ja' : 'nei'}. Passord har tegn utenom a-z og tall: ${/[^A-Za-z0-9]/.test(p) ? 'ja' : 'nei'}.`;
  }
  if (hode.startsWith('Basic ')) {
    const tekst = dekod(hode.slice(6));
    const skille = tekst.indexOf(':');
    if (skille > 0 && likt(tekst.slice(0, skille).trim(), bruker) && likt(tekst.slice(skille + 1), passord)) {
      const svar = await context.next();
      const ut = new Response(svar.body, svar);
      ut.headers.set('X-Robots-Tag', 'noindex, nofollow');
      ut.headers.set('Cache-Control', 'no-store');
      return ut;
    }
  }
  return new Response('Innlogging kreves.\n\n' + diag, {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Danbolt admin", charset="UTF-8"',
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
    },
  });
};

export const config = {path: ['/admin', '/admin/*']};
