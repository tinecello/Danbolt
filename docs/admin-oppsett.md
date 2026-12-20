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

## 2. Google-innlogging (ferske tall)

Admin-siden leser tallene med Tines Google-konto, og bare med lesetilgang. Den kan ikke endre noe i Analytics eller Search Console. (Vi prøvde først en tjenestekonto, men både Analytics og Search Console avviste den med «email not found».)

### Én gang i Google Cloud (prosjektet «danbolt-admin»)

1. Under **APIs & Services → Library** må disse være slått på:
   - **Google Analytics Data API**
   - **Google Search Console API**
2. **Google Auth Platform → Branding**: fyll inn appnavn (for eksempel «Danbolt admin») og e-post.
3. **Audience**: velg **External**, og trykk **Publish app** slik at statusen blir **In production**. Står den på «Testing», slutter innloggingen å virke etter 7 dager.
4. **Clients → Create client**: velg typen **Desktop app** og gi den et navn. Last ned JSON-filen.

### Hent refresh-token

5. Kjør dette i prosjektmappen, med stien til filen fra steg 4:

   ```
   node scripts/hent-google-token.mjs ~/Downloads/client_secret_XXXX.json
   ```

6. Google åpnes i nettleseren. Logg inn med kontoen som eier Analytics og Search Console. Google varsler at appen ikke er bekreftet: trykk **Advanced → Go to Danbolt admin**. Det er din egen app, så det er trygt. Huk av for begge lesetilgangene.
7. Terminalen viser tre verdier. Legg dem inn i Netlify (**Project configuration → Environment variables**), og huk av for **Contains secret values** på alle:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `GOOGLE_REFRESH_TOKEN`
8. Tøm terminalen og slett JSON-filen fra Nedlastinger.

Trekker du tilgangen tilbake under myaccount.google.com → Sikkerhet → Tredjepartstilgang, slutter tallene å komme. Kjør da steg 5–7 på nytt.

## 3. Ta endringene i bruk

Netlify leser miljøvariablene når nettstedet publiseres. Har du lagt dem inn etter siste publisering, må nettstedet publiseres på nytt før admin-siden virker. Legg dem derfor inn før endringen slås sammen til `main`, så slipper dere en ekstra publisering.

## Kostnad

Admin-siden bruker Netlify Functions, Edge Functions og Blobs. Hvert besøk bruker litt av kvoten, men langt mindre enn en publisering. Selve tallene oppdateres uten ny publisering.
