# Admin-siden: danbolt.no/admin

Admin-siden viser SEO-tall fra Google Analytics og Google Search Console, en teknisk sjekk av alle sidene og en arbeidsliste. Den er stengt med felles brukernavn og passord, og Google kan ikke indeksere den.

## Filer

- `public/admin/` – selve siden (HTML, CSS og JavaScript)
- `netlify/edge-functions/admin-innlogging.js` – innloggingen for alt under /admin
- `netlify/functions/admin-google.mjs` – henter tall fra Analytics og Search Console
- `netlify/functions/admin-sider.mjs` – teknisk sjekk av sidene i sitemapen
- `netlify/functions/admin-oppgaver.mjs` – arbeidslisten, lagret i Netlify Blobs

## 1. Brukernavn og passord (Netlify)

Innloggingen er et vanlig skjema på /admin/logg-inn. Etter innlogging husker nettleseren deg i 30 dager. Bytter dere passord i Netlify, blir alle logget ut ved neste publisering.

1. Gå til Netlify → prosjektet **danbolt** → **Project configuration** → **Environment variables**.
2. Legg til `ADMIN_USER` med brukernavnet dere vil bruke.
3. Legg til `ADMIN_PASSWORD` med et langt passord. Huk av for **Contains secret values**.

Uten disse to svarer admin-siden «ikke satt opp ennå», og ingen kommer inn.

## 2. Google-tjenestekonto (ferske tall)

Siden bruker en egen Google-konto for programmer (tjenestekonto) som bare kan lese.

1. Gå til console.cloud.google.com og lag et nytt prosjekt, for eksempel «danbolt-admin».
2. Under **APIs & Services → Library**, slå på:
   - **Google Analytics Data API**
   - **Google Search Console API**
3. Under **IAM & Admin → Service Accounts**, lag en tjenestekonto, for eksempel «seo-leser». Den trenger ingen roller i prosjektet.
4. Åpne tjenestekontoen → **Keys → Add key → Create new key → JSON**. En fil lastes ned. Del den ikke med noen.
5. Kopier e-postadressen til tjenestekontoen (slutter på `iam.gserviceaccount.com`).
6. **Analytics:** Admin → Property access management → legg til e-postadressen med rollen **Viewer** (Leser).
7. **Search Console:** Innstillinger → Brukere og tillatelser → legg til e-postadressen med tillatelsen **Begrenset**.
8. I Netlify, legg til miljøvariabelen `GOOGLE_SA_JSON`. Lim inn hele innholdet i JSON-filen. Huk av for **Contains secret values**.
9. Slett JSON-filen fra maskinen når den er lagt inn.

## 3. Ta endringene i bruk

Netlify leser miljøvariablene når nettstedet publiseres. Har du lagt dem inn etter siste publisering, må nettstedet publiseres på nytt før admin-siden virker. Legg dem derfor inn før endringen slås sammen til `main`, så slipper dere en ekstra publisering.

## Kostnad

Admin-siden bruker Netlify Functions, Edge Functions og Blobs. Hvert besøk bruker litt av kvoten, men langt mindre enn en publisering. Selve tallene oppdateres uten ny publisering.
