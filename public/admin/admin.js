// Admin-siden: henter tall fra /admin/api/* og tegner dem. All tekst settes med textContent.
(function () {
  const $ = (id) => document.getElementById(id);
  const tall = (n, des = 0) => n == null || isNaN(n) ? '–' : Number(n).toLocaleString('nb-NO', {maximumFractionDigits: des, minimumFractionDigits: des});
  const pst = (n) => n == null ? '–' : tall(n * 100, 1) + ' %';
  const el = (tag, tekst, klasse) => { const e = document.createElement(tag); if (tekst != null) e.textContent = tekst; if (klasse) e.className = klasse; return e; };
  const rad = (celler) => { const tr = document.createElement('tr'); celler.forEach(([t, k]) => tr.append(el('td', t, k))); return tr; };
  const tomRad = (tb, n, tekst) => { const tr = document.createElement('tr'); const td = el('td', tekst, 'tom'); td.colSpan = n; tr.append(td); tb.replaceChildren(tr); };
  const STATUS = ['Ikke startet', 'Pågår', 'Venter', 'Ferdig'];
  // Rekkefølgen i listene: det som pågår øverst, ferdige oppgaver nederst med de nyeste først.
  const REKKEFOLGE = ['Pågår', 'Ikke startet', 'Venter', 'Ferdig'];
  const sorter = (x, y) => REKKEFOLGE.indexOf(x.status) - REKKEFOLGE.indexOf(y.status)
    || (x.status === 'Ferdig' ? y.endret.localeCompare(x.endret) : 0) || x.nr - y.nr;

  let google = null, sider = null, oppgaver = null;

  async function hentJson(url, valg) {
    const svar = await fetch(url, Object.assign({cache: 'no-store'}, valg));
    if (svar.status === 401) { location.href = '/admin/logg-inn'; throw new Error('Ikke logget inn'); }
    const data = await svar.json().catch(() => ({}));
    if (!svar.ok) throw new Error(data.feil || `Feil ${svar.status}`);
    return data;
  }

  function endring(na, forr, lavereErBedre) {
    if (na == null || forr == null || forr === 0) return {tekst: forr === 0 && na > 0 ? 'ny' : '', klasse: 'flat'};
    const d = (na - forr) / forr;
    const bedre = lavereErBedre ? d < 0 : d > 0;
    const tekst = (d > 0 ? '+' : '') + tall(d * 100, 0) + ' %';
    return {tekst, klasse: Math.abs(d) < 0.02 ? 'flat' : bedre ? 'opp' : 'ned'};
  }

  function fliser() {
    const f = $('fliser');
    const g = google || {}, a = g.analytics, s = g.searchConsole;
    const liste = [
      ['Klikk fra Google', s && s.na.klikk, s && s.for.klikk, false, 0],
      ['Visninger i Google', s && s.na.visninger, s && s.for.visninger, false, 0],
      ['Snittplass i Google', s && s.na.posisjon, s && s.for.posisjon, true, 1],
      ['Besøkende', a && a.na.activeUsers, a && a.for.activeUsers, false, 0],
      ['Økter', a && a.na.sessions, a && a.for.sessions, false, 0],
      ['Besøk fra KI-tjenester', a && a.ki.okter, null, false, 0],
      ['Henvendelsesklikk', a && a.hendelser.reduce((n, h) => n + h.na, 0), a && a.hendelser.reduce((n, h) => n + h.for, 0), false, 0],
    ];
    f.replaceChildren(...liste.map(([navn, na, forr, lavere, des]) => {
      const d = el('div', null, 'flis');
      d.append(el('div', na == null ? '–' : tall(na, des), 'tall'), el('div', navn, 'navn'));
      const e = endring(na, forr, lavere);
      if (e.tekst) d.append(el('div', e.tekst, 'endring ' + e.klasse));
      return d;
    }));
  }

  function varsel() {
    const v = $('varsel'); v.replaceChildren();
    const feil = google ? google.feil || {} : {};
    const meld = [];
    if (feil.oppsett) meld.push(feil.oppsett);
    if (feil.analytics) meld.push('Google Analytics: ' + feil.analytics);
    if (feil.searchConsole) meld.push('Search Console: ' + feil.searchConsole);
    meld.forEach((m) => v.append(el('p', m)));
    v.hidden = !meld.length;
  }

  function oppsummering() {
    const fung = [], jobb = [];
    const g = google || {}, a = g.analytics, s = g.searchConsole;
    if (sider) {
      const ok = sider.filter((r) => r.vurdering === 'OK').length;
      fung.push([`${ok} av ${sider.length} sider består den tekniske sjekken.`, 'bra']);
      sider.filter((r) => r.vurdering !== 'OK').forEach((r) => jobb.push([`${r.side}: ${r.merknad}.`, 'obs']));
    }
    if (s) {
      const e = endring(s.na.klikk, s.for.klikk);
      if (e.klasse === 'opp') fung.push([`Klikk fra Google har økt ${e.tekst.replace("+", "")} siste 28 dager.`, 'bra']);
      if (e.klasse === 'ned') jobb.push([`Klikk fra Google har gått ned ${e.tekst.replace('-', '')}.`, 'obs']);
      const mul = s.sok.filter((r) => r.posisjon >= 8 && r.posisjon <= 20 && r.visninger >= 5);
      if (mul.length) jobb.push([`${mul.length} søk ligger på plass 8–20 i Google. Bedre innhold om ${mul.slice(0, 3).map((r) => '«' + r.nokkel + '»').join(', ')} kan gi flere klikk.`]);
      const topp = s.sok.filter((r) => r.posisjon <= 5 && r.klikk > 0);
      if (topp.length) fung.push([`Topp fem i Google på ${topp.length} søk, blant annet «${topp[0].nokkel}».`, 'bra']);
      s.sitemaps.filter((k) => k.feil > 0).forEach((k) => jobb.push([`Sitemapen har ${k.feil} feil i Search Console.`, 'obs']));
    }
    if (a) {
      if (a.ki.okter > 0) fung.push([`${tall(a.ki.okter)} besøk fra KI-tjenester siste 28 dager (${a.ki.kilder.join(', ')}).`, 'bra']);
      const h = a.hendelser.reduce((n, x) => n + x.na, 0);
      if (h > 0) fung.push([`${tall(h)} klikk på telefon, e-post eller fagbok siste 28 dager.`, 'bra']);
    }
    if (oppgaver) {
      oppgaver.filter((o) => o.status !== 'Ferdig').sort(sorter)
        .forEach((o) => jobb.push([`${o.oppgave} (${o.status.toLowerCase()})`]));
    }
    const fyll = (ul, l, tom) => ul.replaceChildren(...(l.length ? l : [[tom]]).map(([t, k]) => el('li', t, k)));
    fyll($('fungerer'), fung, 'Ingen tall ennå.');
    fyll($('jobbe'), jobb, 'Ingenting står igjen akkurat nå.');

    const deler = [];
    if (s) deler.push(`${tall(s.na.klikk)} klikk og ${tall(s.na.visninger)} visninger i Google siste 28 dager`);
    if (a) deler.push(`${tall(a.na.sessions)} økter på nettstedet`);
    if (sider) deler.push(`${sider.filter((r) => r.vurdering === 'OK').length} av ${sider.length} sider i orden`);
    $('ingress').textContent = deler.length ? deler.join(', ') + '.' : 'Ingen tall ennå.';
  }

  function tabeller() {
    const s = google && google.searchConsole, a = google && google.analytics;
    if (s && s.sok.length) {
      $('sok').replaceChildren(...s.sok.map((r) => {
        const tr = rad([[r.nokkel], [tall(r.klikk), 'tall'], [tall(r.visninger), 'tall'], [pst(r.ctr), 'tall'], [tall(r.posisjon, 1), 'tall']]);
        if (r.posisjon >= 8 && r.posisjon <= 20 && r.visninger >= 5) tr.className = 'mulighet';
        return tr;
      }));
    } else tomRad($('sok'), 5, s ? 'Ingen søk registrert ennå. Det tar noen dager etter at Search Console er satt opp.' : 'Ingen data fra Search Console.');
    if (s && s.sider.length) $('gsc-sider').replaceChildren(...s.sider.map((r) => rad([[r.nokkel.replace('https://danbolt.no', '') || '/'], [tall(r.klikk), 'tall'], [tall(r.visninger), 'tall'], [tall(r.posisjon, 1), 'tall']])));
    else tomRad($('gsc-sider'), 4, 'Ingen data ennå.');
    if (a && a.sider.length) $('ga-sider').replaceChildren(...a.sider.map((r) => rad([[r.side], [tall(r.visninger), 'tall']])));
    else tomRad($('ga-sider'), 2, 'Ingen data ennå.');
    const navn = {klikk_telefon: 'Klikk på telefonnummer', klikk_epost: 'Klikk på e-postadresse', last_ned_bok: 'Åpnet fagboken'};
    if (a) $('hendelser').replaceChildren(...a.hendelser.map((h) => rad([[navn[h.navn] || h.navn], [tall(h.na), 'tall'], [tall(h.for), 'tall']])));
    else tomRad($('hendelser'), 3, 'Ingen data fra Analytics.');
    $('sitemaps').textContent = s && s.sitemaps.length
      ? s.sitemaps.map((k) => `Sitemap ${k.adresse.replace('https://danbolt.no', '')}: ${k.sendtInn} adresser sendt inn, ${k.feil} feil, sist lest av Google ${k.sistLest ? new Date(k.sistLest).toLocaleDateString('nb-NO') : 'aldri'}.`).join(' ')
      : '';
  }

  function sjekk() {
    if (!sider) return;
    $('sjekk').replaceChildren(...sider.map((r) => {
      const tr = document.createElement('tr');
      tr.append(el('td', r.side));
      const td = document.createElement('td'); td.append(el('span', r.vurdering, 'merke ' + r.vurdering.split(' ')[0])); tr.append(td);
      tr.append(el('td', tall(r.ord), 'tall'), el('td', tall(r.lenker_inn), 'tall'), el('td', r.strukturdata || '–'), el('td', r.merknad));
      return tr;
    }));
  }

  async function endreOppgave(body) {
    const f = $('arbeid-feil');
    try {
      const d = await hentJson('/admin/api/oppgaver', {method: 'POST', headers: {'Content-Type': 'application/json', 'X-Admin': '1'}, body: JSON.stringify(body)});
      oppgaver = d.oppgaver; f.hidden = true; arbeidsliste(); oppsummering();
    } catch (e) { f.textContent = 'Endringen ble ikke lagret: ' + e.message; f.hidden = false; }
  }

  function arbeidsliste() {
    if (!oppgaver) return;
    const liste = [...oppgaver].sort(sorter);
    $('oppgaver').replaceChildren(...liste.map((o) => {
      const tr = document.createElement('tr');
      tr.append(el('td', o.omrade), el('td', o.oppgave));
      const td = document.createElement('td');
      const sel = document.createElement('select'); sel.setAttribute('aria-label', 'Status for ' + o.oppgave);
      STATUS.forEach((s) => sel.add(new Option(s)));
      sel.value = o.status; sel.onchange = () => endreOppgave({id: o.id, status: sel.value});
      td.append(sel); tr.append(td, el('td', o.neste || ''), el('td', o.endret ? new Date(o.endret).toLocaleDateString('nb-NO') : '', 'tall'));
      return tr;
    }));
  }

  function linjegraf(boks, serier) {
    boks.replaceChildren();
    const W = boks.clientWidth || 600, H = 220, m = {t: 10, r: 10, b: 24, l: 36};
    const alle = serier.flatMap((s) => s.punkter);
    if (!alle.length) { boks.append(el('p', 'Ingen data ennå.', 'tom')); return; }
    const datoer = [...new Set(alle.map((p) => p.dato))].sort();
    const maks = Math.max(1, ...alle.map((p) => p.verdi));
    const x = (d) => m.l + (datoer.indexOf(d) / Math.max(1, datoer.length - 1)) * (W - m.l - m.r);
    const y = (v) => H - m.b - (v / maks) * (H - m.t - m.b);
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', H);
    const lag = (tag, attr, tekst) => { const e = document.createElementNS(ns, tag); Object.entries(attr).forEach(([k, v]) => e.setAttribute(k, v)); if (tekst != null) e.textContent = tekst; svg.append(e); return e; };
    [0, 0.5, 1].forEach((f) => {
      const v = Math.round(maks * f);
      lag('line', {x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: '#e2ded9'});
      lag('text', {x: m.l - 6, y: y(v) + 4, 'text-anchor': 'end'}, tall(v));
    });
    const fmt = (d) => new Date(d + 'T12:00:00').toLocaleDateString('nb-NO', {day: 'numeric', month: 'short'});
    lag('text', {x: m.l, y: H - 6}, fmt(datoer[0]));
    lag('text', {x: W - m.r, y: H - 6, 'text-anchor': 'end'}, fmt(datoer[datoer.length - 1]));
    serier.forEach((s) => {
      if (!s.punkter.length) return;
      lag('path', {d: s.punkter.map((p, i) => (i ? 'L' : 'M') + x(p.dato) + ',' + y(p.verdi)).join(''), fill: 'none', stroke: s.farge, 'stroke-width': 2});
    });
    boks.append(svg);
    const tips = el('div', '', 'tips'); boks.append(tips);
    svg.addEventListener('pointermove', (ev) => {
      const r = svg.getBoundingClientRect(); const px = ev.clientX - r.left;
      const i = Math.max(0, Math.min(datoer.length - 1, Math.round((px - m.l) / (W - m.l - m.r) * (datoer.length - 1))));
      const d = datoer[i];
      tips.textContent = fmt(d) + ': ' + serier.map((s) => `${s.navn} ${tall((s.punkter.find((p) => p.dato === d) || {}).verdi || 0)}`).join(', ');
      tips.style.left = Math.min(px + 12, W - 240) + 'px'; tips.style.top = '4px'; tips.style.opacity = 1;
    });
    svg.addEventListener('pointerleave', () => { tips.style.opacity = 0; });
  }

  function stolpegraf(boks, rader) {
    boks.replaceChildren();
    if (!rader.length) { boks.append(el('p', 'Ingen data ennå.', 'tom')); return; }
    const W = boks.clientWidth || 400, h = 26, ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('width', W); svg.setAttribute('height', rader.length * h + 4);
    boks.append(svg);
    const tekster = rader.map((r, i) => { const t = document.createElementNS(ns, 'text'); t.setAttribute('x', 0); t.setAttribute('y', i * h + 17); t.textContent = r.navn; svg.append(t); return t; });
    const venstre = Math.min(W * 0.45, Math.max(...tekster.map((t) => t.getComputedTextLength())) + 10);
    const maks = Math.max(1, ...rader.map((r) => r.verdi));
    rader.forEach((r, i) => {
      const b = Math.max(2, (r.verdi / maks) * (W - venstre - 50));
      const rect = document.createElementNS(ns, 'rect');
      Object.entries({x: venstre, y: i * h + 6, width: b, height: h - 10, rx: 2, fill: r.ki ? 'var(--messing)' : 'var(--graf1)'}).forEach(([k, v]) => rect.setAttribute(k, v));
      const t = document.createElementNS(ns, 'text'); t.setAttribute('x', venstre + b + 6); t.setAttribute('y', i * h + 17); t.textContent = tall(r.verdi);
      svg.append(rect, t);
    });
  }

  function grafer() {
    const s = google && google.searchConsole, a = google && google.analytics;
    linjegraf($('graf-dager'), [
      {navn: 'Klikk', farge: 'var(--graf1)', punkter: s ? s.dager.map((d) => ({dato: d.dato, verdi: d.klikk})) : []},
      {navn: 'Økter', farge: 'var(--graf2)', punkter: a ? a.dager.map((d) => ({dato: d.dato, verdi: d.okter})) : []},
    ]);
    stolpegraf($('graf-kilder'), a ? a.kilder.map((k) => ({navn: k.kilde + (k.ki ? ' (KI)' : ''), verdi: k.okter, ki: k.ki})) : []);
  }

  function tegn() { varsel(); fliser(); oppsummering(); tabeller(); sjekk(); arbeidsliste(); grafer(); }

  async function last() {
    const k = $('oppdater'); k.disabled = true;
    $('ingress').textContent = 'Henter ferske tall …';
    const [g, s, o] = await Promise.allSettled([hentJson('/admin/api/google'), hentJson('/admin/api/sider'), hentJson('/admin/api/oppgaver')]);
    google = g.status === 'fulfilled' ? g.value : {feil: {oppsett: 'Kunne ikke hente Google-tall: ' + g.reason.message}};
    sider = s.status === 'fulfilled' ? s.value.sider : null;
    if (s.status !== 'fulfilled') tomRad($('sjekk'), 6, 'Sidesjekken kunne ikke kjøres: ' + s.reason.message);
    oppgaver = o.status === 'fulfilled' ? o.value.oppgaver : null;
    if (o.status !== 'fulfilled') tomRad($('oppgaver'), 5, 'Arbeidslisten kunne ikke hentes: ' + o.reason.message);
    tegn();
    k.disabled = false;
  }

  $('oppdater').addEventListener('click', last);
  $('ny-oppgave').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    endreOppgave({ny: {omrade: f.omrade.value, oppgave: f.oppgave.value, neste: f.neste.value}}).then(() => f.reset());
  });
  let bredde = window.innerWidth;
  window.addEventListener('resize', () => { if (Math.abs(window.innerWidth - bredde) > 40) { bredde = window.innerWidth; grafer(); } });
  last();
})();
