# To do

Webapp voor Ralph's to do's en notities, opgezet zoals het CRM.

- **To do's:** een bord met lijsten als kolommen, zoals de to do in Teams (Planner). Kaarten met labels (Prio, Wachten, zelf uit te breiden), een rondje om af te vinken, een checklist met teller, een einddatum en notities. Voltooide taken staan ingeklapt onderaan de lijst.
- **Notities:** per project een stapel notities. Typen wordt automatisch opgeslagen.
- **Deadlines:** een maandkalender met losse deadlines (datum, optioneel een tijd, notities) en alle to do's met een einddatum. Een losse deadline staat alleen in de kalender en niet op het bord. Rechts naast de kalender staat de lijst met verlopen en komende deadlines.

Vormgeving: het Moneybird-template van het CRM voor de schil (bovenbalk, zijbalk, dialogen), het bord zelf in de stijl van Teams.

## Hoe het werkt

- **Online:** https://todo.tulderconsultancy.nl. GitHub Pages serveert `index.html` uit deze repository (bestand `CNAME`; bij Strato wijst het subdomein `todo` met een CNAME-record naar `ralphvantulder.github.io`). De pagina bevat geen taken of notities.
- **Data:** Supabase. Tabellen `lists`, `labels`, `tasks`, `projects`, `notes`, `deadlines`, elk met Row Level Security: alleen de ingelogde eigenaar ziet en wijzigt zijn eigen rijen. Schema: `todo-schema.sql`. Het schema mag in een eigen Supabase-project of in het project van het CRM; de tabelnamen botsen niet.
- **Inloggen:** e-mail en wachtwoord (Supabase Auth). De publishable key in `index.html` is bedoeld om openbaar te zijn; zonder inlog geeft hij geen toegang.
- **Database:** de tabellen staan in het Supabase-project van het CRM; `SUPABASE_URL` en `SUPABASE_KEY` staan bovenin `build.py`. Inloggen doe je met hetzelfde account als in het CRM.
- **Offline:** `sw.js` (service worker) bewaart de pagina en iconen; online haalt hij altijd eerst de nieuwste versie (na 3 s zonder antwoord de bewaarde). De laatste gegevens staan per gebruiker in IndexedDB (database `todo`) en worden bij openen meteen getoond, daarna ververst. Wijzigingen gaan eerst naar die lokale kopie; lukt opslaan in Supabase niet door het netwerk, dan komen ze in de wachtrij (store `outbox`) en worden ze bij terugkeer van de verbinding in volgorde verstuurd. Conflict: laatste wijziging wint per rij (een offline wijziging wordt alleen opgeslagen als `updated_at` in de database ouder is dan het moment van de wijziging). Het label rechts van het logo toont *Offline* of het aantal wijzigingen dat nog niet is verstuurd.
- **Demo:** `index.html?demo` draait met verzonnen voorbeelddata in het geheugen, zonder database.

## Bediening

- **Taak toevoegen:** klik op *Taak toevoegen* boven een lijst, typ en druk op Enter. Het invoerveld blijft open voor de volgende taak. Klik je naast de invoerkaart, dan sluit hij en wordt wat je getypt hebt een taak, die kort daarna in de lijst verschijnt. Esc of *Sluiten* sluit zonder op te slaan. De taak staat direct op het bord en wordt op de achtergrond opgeslagen; staat er een labelfilter aan, dan krijgt de nieuwe taak dat label.
- **Taak openen:** klik op de kaart. Rechts schuift een paneel open met lijst, labels, einddatum, de checklist en de notities. Ctrl+Enter slaat op.
- **Checklist met sub to do's:** Enter voegt een item toe, Tab maakt van een item een sub to do onder het item erboven, Shift+Tab zet het terug (of gebruik het pijltje achter het item).
- **Afvinken:** klik op het rondje. De taak verhuist naar *Voltooide taken*; daar zet je hem met hetzelfde rondje terug.
- **Verplaatsen:** sleep een kaart naar een andere lijst of een andere plek (op de telefoon: kaart even vasthouden en dan slepen); de andere kaarten schuiven opzij. Of gebruik de drie puntjes op de kaart (handig op de telefoon). Via dezelfde puntjes zet je snel een label aan of uit.
- **Lijsten:** *Nieuwe lijst* rechts van het bord; de drie puntjes naast de lijstnaam voor hernoemen, naar links of rechts schuiven en verwijderen.
- **Labels:** beheren onder Instellingen (naam en kleur). Boven het bord filter je op een label.
- **Zoeken:** het zoekveld bovenin (toets `/`) filtert de taken, of op de notitiepagina alle notities.
- **Notities:** links de projecten, in het midden de notities van het gekozen project, rechts de tekst. Een notitie kun je vastzetten of naar een ander project verplaatsen.
- **Tekstverwerker (notities en de notities van een taak of deadline):** vet, cursief en onderstreept met de knoppen of Ctrl+B, Ctrl+I en Ctrl+U. Een lijst met bollen begin je door `- ` aan het begin van een regel te typen, een genummerde lijst met `1. ` (of gebruik de knoppen, of Ctrl+Shift+8 en Ctrl+Shift+7). Tab en Shift+Tab (of de twee inspringknoppen) zetten een lijstregel een niveau dieper of een niveau terug; op het bovenste niveau maakt Shift+Tab er gewone tekst van en telt de rest van de lijst door. Twee keer Enter beëindigt de lijst. Een genummerde lijst telt door over lege regels heen: begin je na een lege regel opnieuw met nummeren, dan gaat hij verder waar de vorige lijst ophield, en dat blijft kloppen als je er later tekst tussen zet of de eerste lijst langer maakt. Na gewone tekst (een kopje bijvoorbeeld) begint een nieuwe lijst weer bij 1; een ander beginnummer typ je zelf (`4. `). In een gewone regel zet Tab een tab en haalt Shift+Tab hem weer weg (in het venster van een taak of deadline gaat Tab naar het volgende veld). Plak je platte tekst met bollen of nummers, dan wordt dat een echte lijst. De tabelknop voegt een tabel van 3 bij 3 in; staat de cursor in een tabel, dan verschijnt een tweede balk voor rijen, kolommen en de kopregel. Tab springt naar de volgende cel en maakt in de laatste cel een nieuwe rij; kolommen maak je breder door de rand te verslepen. Ctrl+Z maakt ongedaan. Een link open je met Ctrl+klik.

## Toegang voor Claude

Claude werkt met een eigen Supabase-gebruiker die via `todo-toegang-claude.sql` aan Ralph's account is gekoppeld (tabel `todo_toegang`, functie `todo_eigenaar()`). Die gebruiker ziet en bewerkt dezelfde rijen; alles wat hij toevoegt wordt van Ralph.

- Inloggen: `POST {SUPABASE_URL}/auth/v1/token?grant_type=password` met header `apikey: {publishable key}` en body `{"email": "...", "password": "..."}`. Het antwoord bevat `access_token`.
- Lezen en schrijven: `{SUPABASE_URL}/rest/v1/<tabel>` met headers `apikey` en `Authorization: Bearer <access_token>`.
- `owner_id` niet meesturen: de database vult de eigenaar zelf in.
- `tasks`: `list_id` (verplicht), `title`, `notes`, `label_ids` (uuid's uit `labels`), `due_date`, `done` en `done_at`, `sort` (laag = bovenaan; nieuwe taak bovenaan = laagste `sort` van de lijst min 1), `checklist` (JSON-lijst van `{"id","text","done","indent"}`; `indent` 1 = sub to do van het item erboven).
- `deadlines` (losse deadlines): `title` en `due_date` (verplicht), `due_time` (optioneel, `HH:MM:SS`), `notes`, `done` en `done_at`. Een to do komt in de kalender door `due_date` op de taak te zetten.
- `notes`: `project_id` (verplicht), `title`, `body`, `pinned`. `body` is HTML zoals de tekstverwerker het bewaart (`<p>`, `<strong>`, `<em>`, `<u>`, `<h1>` tot `<h3>`, `<ul>`/`<ol>` met `<li><p>…</p></li>`, `<table>` met `<tr>`, `<th>`, `<td>`). Platte tekst mag ook: die wordt bij het openen omgezet, waarbij regels die met een bol of streepje (`- `, `• `, `○ `) of een nummer (`1. `) beginnen een lijst worden en inspringen met tabs of spaties een lijst in een lijst geeft. Een genummerde lijst die verder moet tellen na tekst krijgt `<ol start="3">`. Hetzelfde geldt voor `notes` van een taak of deadline. Zet bij een wijziging `updated_at` op nu, dan staat de notitie bovenaan.

## Bouwen

De bronbestanden staan in `src/`. `python3 build.py` voegt ze samen tot `index.html` (Supabase JS 2.119.0 en de tekstverwerker zitten erin, geen CDN). De tekstverwerker is Tiptap 3.35.1 (MIT) en staat als één bestand in `src/editor.js`; opnieuw bouwen kan met `cd editor && npm install && npm run build` (alleen nodig bij een nieuwe versie of extra onderdelen, zie `editor/entry.js`). Het logo staat in `src/logo.svg` (en als symbool `i-logo` in `src/icons.svg`); `build.py` schrijft het naar `icon.svg`, daarna maakt `node mkicons.js .` de PNG-iconen opnieuw.

Gebruik op de laptop: Edge-snelkoppeling met `--app=<adres van de app>`. Op de telefoon: openen in de browser en "Zet op beginscherm".
