# HUD Card

Karta pre Home Assistant na jednu obrazovku: animovaná entita (Orb), čas, dátum, vety s aktuálnymi údajmi o dome a hlasové ovládanie cez Assist. Ťuknutie kamkoľvek spustí počúvanie, odpoveď sa zobrazí a prečíta.

## Čo vie

- Hlas cez Assist (rozpoznanie reči, povel, hlasová odpoveď) priamo na obrazovke.
- Kamery na povel („ukáž kameru 3“, „ukáž parkovisko“, „ukáž kamery“) aj automaticky podľa spúšťača. Pri zvončeku s obojsmerným zvukom je v okne tlačidlo mikrofónu na hovor s návštevou. Živý obraz ide cez prehrávač Home Assistanta, mriežka všetkých kamier je tiež naživo. Kamera s otáčaním má pod obrazom uložené predvoľby a šípky („ukáž terasu“, „kamera na bazén“).
- Predpoveď počasia na povel („aká je predpoveď“, „ako bude zajtra“, „bude v sobotu pršať“, „ako bude večer“, „predpoveď na týždeň“). Dáta berie z entity `weather` cez `weather.get_forecasts`, odpoveď zobrazí a prečíta hlasom asistenta. Aktuálne počasie („aké je počasie“) ostáva na asistentovi.
- Povely pre kamery a „stav domu“ vybaví karta sama. Vetu o inom zariadení, v ktorej sa slovo kamera len vyskytuje („zapni Kamera 1 Reflektor“), aj dlhší povel pri otvorenej kamere („vypni telku“) pustí asistentovi; obraz zavrie „zavri“ alebo „zavri kameru“.
- Stavová hláška so štyrmi stupňami (oznam, upozornenie, výstraha, poplach). Ťuknutím sa otvorí okno **Obsluha**: čo sa práve hlási, posledné udalosti, tichý režim, hlasitosť odpovedí, jas tabletu a verzia karty.
- Ručná ponuka bez hlasu: tlačidlo vpravo hore v rovnakom skle ako satelity.
- Entita reaguje na počasie, teplotu, dotyk, prijatý povel a poplach.
- Satelitná funkcia: čo v dome práve beží (hudba, vysávač, sauna), obieha okolo entity ako satelit na vodítku, s obrázkom, popisom a základným ovládaním.
- Zapnuté svetlá sú satelity vo farbe svetla; jas, teplota bielej a farba sa nastavujú prstencom okolo satelitu.
- Časovače na povel („nastav časovač“, „nastav časovač cestoviny na 10 minút“) ako satelity s odpočtom; zvonia všade, kde je karta otvorená, a jemne tikajú.
- Rozloženie sa prispôsobí telefónu, tabletu aj monitoru.

## Entita v priestore

Entita je plynná guľa z bodov osvetlená z jednej strany: body na privrátenej strane svietia, odvrátená tmavne a vnútro je len jemne pritmavené. Obežné dráhy idú poza guľu aj pred ňu.

Pozadie tvorí **tkanina priestoru**: sieť kruhov a lúčov cez celú obrazovku, ktorá sa pod entitou prehýba do jamy a do diaľky sa stráca. Pri hlase a pri údere poplachu sa jama prehĺbi, pri hlásení sieť zmení farbu a keď sa entita rozloží do okna kamery, jama sa vyrovná. V pokoji sa sieť neprekresľuje.

K sieti patrí **tieň**: okolo entity ostáva kruh svetla a od neho sa plocha v kruhoch stmieva smerom k textom, takže texty ležia v rovnomernej tme a ostávajú čitateľné bez vlastných tieňov.

Po jednej dráhe obieha **slnko** (cez deň) alebo **mesiac** (v noci) a entitu osvetľuje:

- deň a noc určuje entita `sun.sun`, nízke slnko pri východe a západe červenie,
- mesiac má skutočnú fázu vypočítanú z dátumu, moria a krátery; v noci sú okolo hviezdy,
- počasie rozhoduje, ako dobre teleso vidno: pri jasnej oblohe naplno, pri oblačnosti ako bledý kotúč v opare, pri daždi a snežení ostane len žiara.

```yaml
sky: true        # slnko a mesiac; false = vypnuté
sun: sun.sun     # entita slnka
depth: true      # tieňovanie entity, tkanina priestoru a jej tieň; false = bez siete a tieňa, priesvitná guľa
```

## Farebnosť

Predvolená paleta je `kasmir`: hlinené pozadie, kašmírové písmo a entita, žltá, oranžová a červená pre hlásenia. Iná paleta sa volí jedným riadkom:

```yaml
theme: kasmir        # kasmir | kasmir-tmavy | kasmir-taupe | kasmir-med | hud (pôvodná modrá)
```

Jednotlivé farby palety sa dajú prepísať voľbami `accent`, `warn`, `notice`, `serious`, `alert`, `background`, `background2` a `text`. Staršie nastavenia, ktoré výslovne uvádzali pôvodné farby `accent: '#36e3ff'` a `warn: '#ffb547'`, dostanú novú paletu samy; pôvodný vzhľad vráti `theme: hud`.

## Stavová hláška

Čo hláška sleduje a aké je to naliehavé, určujú štítky v Home Assistantovi. Entite stačí priradiť štítok, nastavenie karty sa nemení.

| Štítok | Stupeň | Ako to vyzerá |
|---|---|---|
| `hud_oznam` | Oznam | Farba ostáva, po entite pomaly obieha lúč |
| `hud_upozornenie` | Upozornenie | Žltá, lúč obieha rýchlejšie |
| `hud_vystraha` | Výstraha | Oranžová, maják s rozpadom |
| `hud_poplach` | Poplach | Červená, maják s rozpadom naplno, okraje obrazovky pulzujú |

Hlási sa stav zapnuté, otvorené, odomknuté alebo spustené. Upozornenie, ktoré trvá 30 minút, prejde na výstrahu (`escalate_minutes`). Výpadok senzora so stupňom výstraha alebo poplach sa hlási ako upozornenie. Vlastný text hlášky, iný stav alebo iný čas sa dajú doplniť v nastavení `alerts`.

### Okno Obsluha

Ťuknutie na hlášku (alebo „aký je stav domu“) otvorí okno Obsluha, rovnakým oknom a animáciou ako kamery či počasie. Nevypisuje, čo je v poriadku; ukáže len to, čo má zmysel:

- **Upozornenia.** Čo sa práve hlási, od najvážnejšieho, vo farbe stupňa a s časom, odkedy. Keď nič, jeden riadok „Všetko v poriadku“. Ťuknutie na „stráži sa 13 vecí ›“ rozbalí celý zoznam sledovaných vecí so stavmi.
- **Posledné udalosti.** Čo sa za 24 hodín stalo a už skončilo (otvorené dvere, beh čerpadla), najviac päť, od najnovšej, s časom a trvaním. Bliknutia kratšie ako 20 sekúnd a veci, ktoré sa striedajú stále dookola (dúchadlo), sa nevypisujú.
- **Oblasti** so satelitmi len na pozeranie (napríklad Čistička): stav každého zariadenia v riadku a vstup do prehľadu oblasti.
- **Hlas.** Prepínač tichého režimu a hlasitosť hovorených odpovedí (pamätá sa pre každé zariadenie zvlášť).
- **Toto zariadenie.** Jas obrazovky, „Načítať znova“, zobrazenie menu HA a verzia karty s výkonom. Keď má Home Assistant už novšiu kartu, než beží na zariadení, riadok to povie a tlačidlo „Načítať znova“ sa zvýrazní.
- **Aktualizovať kartu** (vidí len účet správcu a len keď je karta nainštalovaná cez obchod Home Assistanta). Jedno ťuknutie spraví to, čo inak v obchode „Aktualizovať informácie“ a „Znova stiahnuť“: vyžiada nové údaje o repozitári karty, a keď je novšia verzia, nainštaluje ju akciou `update.install`, overí, že ju Home Assistant naozaj má, a stránku načíta znova. Priebeh a výsledok píše do riadku s verziou („Zisťujem novú verziu…“, „Inštalujem 2.35.0…“, „Novšia verzia nie je…“ alebo dôvod chyby z Home Assistanta). Staršiu verziu neinštaluje. Funguje s obchodom Marketplace (HA 2026.12) aj so starším HACS.
- **Prístup AI** (vidí len účet správcu). Prepínač „Claude: len na čítanie“ mení voľbu *Len na čítanie* servera MCP v Home Assistantovi (Nastavenia → Systém → AI → Hlavná URL → Konfigurovať), teda či AI aplikácie pripojené cez hlavnú URL smú v dome niečo ovládať a meniť. Zapnutie je jedno ťuknutie. Vypnutie, čiže vrátenie práva meniť, sa najprv opýta a potvrdí sa druhým ťuknutím do 8 sekúnd; rýchly dvojklik sa neráta. Ostatné voľby servera MCP ostávajú nedotknuté. Hlasom sa prepnúť nedá.
  - **Stav je skutočný účinok.** Karta sa pýta hlavnej adresy servera MCP (`/api/mcp`) na zoznam nástrojov, teda na to, čo AI naozaj dostane, a po každom prepnutí tým istým overí, že sa zmena prejavila. Keď sa neprejaví, napíše „Nepodarilo sa prepnúť“ a ukáže, čo platí.
  - **Home Assistant prepne okamžite**, v oboch smeroch. Zapnuté čítanie platí hneď aj vtedy, keď AI aplikácia ešte vidí staré nástroje: zmeny odmietne Home Assistant.
  - **Claude zmenu nevidí hneď.** Už otvorený rozhovor ostáva pri nástrojoch, s ktorými začal, a zoznam nástrojov konektora si Claude pamätá až okolo dvoch hodín. Po povolení zmien ich preto uvidí až nový rozhovor po obnovení zoznamu: Claude → Konektory → konektor → ⋮ → *Refresh tools list*. Karta to pod prepínačom pripomenie aj s počtom nástrojov, ktoré Home Assistant práve dáva.
  - Adresy jednotlivých sád nástrojov (`/api/mcp/<sada>`) voľbu *Len na čítanie* ignorujú; prepínač platí pre hlavnú adresu.

Jas obrazovky sa ponúka len na tablete s integráciou Fully Kiosk, a len keď karta vie, že beží práve na ňom: podľa modelu zariadenia v popise prehliadača (napríklad `SM-T733`), alebo cez rozhranie Fully (Advanced Web Settings → Enable JavaScript Interface). Jas ide cez entitu `number` tabletu a nejde pod 5 %.

## Inštalácia cez Marketplace

1. Nastavenia → Marketplace → **Add from link** (Pridať z odkazu).
2. Zadaj `lukasmesiarik/hud-card`. Ak sa opýta na typ, vyber Dashboard.
3. Nainštaluj a obnov stránku v prehliadači.
4. Vytvor dashboard so zobrazením typu Panel (jedna karta) a vlož nastavenie karty.

Marketplace pridá zdroj sám. Ak máš z ručnej inštalácie zdroj `/local/hud-card.js`, odstráň ho, inak by sa načítala stará verzia.

## Mikrofón

Prehliadač pustí mikrofón len na adrese HTTPS (napríklad Nabu Casa) alebo v aplikácii Home Assistant. Vo Fully Kiosk zapni Web Content Settings → Enable Microphone Access. Bez mikrofónu ťuknutie otvorí štandardné okno Assist.

## Rozpoznávanie reči

Reč rozpoznáva asistent nastavený v Home Assistantovi; karta mu posiela zvuk z mikrofónu (16 kHz). Čo karta robí pre čistý zvuk:

- „Počúvam“ sa ukáže, až keď mikrofón naozaj nahráva. Dovtedy je na obrazovke „Zapínam mikrofón“. Kto začne hovoriť skôr, príde o začiatok vety a rozpoznanie ju skomolí.
- Zvukový kontext vznikne pri prvom dotyku a medzi povelmi len spí, takže ďalšie povely nabehnú rýchlejšie.
- Druhé ťuknutie počas zapínania mikrofónu povel zruší.

Zvuk z mikrofónu ide len do rozpoznávania reči v Home Assistantovi. Karta ho neukladá a neponúka jeho prehratie.

```yaml
assist:
  mic: raw        # prehliadač nepotláča ozvenu ani šum (skús, keď je reč tlmená alebo „zožratá“)
  # mic: { echo_cancellation: false, noise_suppression: false, auto_gain: true }   # to isté rozpísané
  volume: 1.5     # zosilnenie na strane Home Assistanta, keď je signál slabý
```

## Asistent s AI

Karta posiela rozpoznaný text asistentovi, ktorý je v Home Assistantovi nastavený ako preferovaný (alebo tomu z `assist.pipeline`). Môže to byť vstavaný asistent aj agent s AI (Anthropic, Google Gemini, OpenAI a ďalšie). Na karte netreba nič nastavovať.

- Odpoveď agenta s AI sa píše na obrazovku priebežne.
- Pri dlhšej odpovedi začne hlas hrať skôr, než je odpoveď celá (Home Assistant ju posiela po častiach).
- Keď sa agent na niečo opýta, karta po dohraní odpovede sama počúva ďalej.
- Keď služba AI neodpovedá, karta ukáže „Asistent teraz neodpovedá“ a vráti sa do pokoja.

Povely, ktoré vybavuje karta sama (kamery, menu, predpoveď počasia, časovač), k agentovi nejdú.

## Príklad nastavenia

```yaml
type: custom:hud-card
accent: '#36e3ff'
hint: Ťukni kamkoľvek a hovor
day_prefix: Dnes je
date_style: numeric

assist:
  mode: inline
  speak: true

alerts:
  - entity: binary_sensor.vchodove_dvere
    name: Vchodové dvere sú otvorené
    label: Vchodové dvere
  - entity: binary_sensor.zaplava_pivnica
    name: Záplava v pivnici
    label: Záplavový senzor

lines:
  - "V dome je teraz {sensor.teplota_obyvacka + sensor.teplota_spalna + climate.termostat:current_temperature|avg0} °C."
  - "Vonku je {weather.domov|map} a {sensor.teplota_vonku}."

countdowns:
  entity: calendar.zber_odpadu
  title: Zber odpadu
  items: [Plasty, Smeti]

translate:
  cloudy: zamračené
  sunny: slnečno

weather: weather.domov
weather_temp: sensor.teplota_vonku

cameras:
  - entity: camera.vchod
    name: Kamera 1
    aliases: [vchod, dver]
    trigger: binary_sensor.zvoncek     # keď sa zapne, kamera vyskočí sama
    seconds: 60                        # vlastný čas okna tejto kamery (inak camera_seconds)
    title: Návšteva pri dverách

chips:
  - entity: sensor.teplota_obyvacka
    name: Obývačka
```

Viac hodnôt spojených znakom `+` sa vo vete spriemeruje: `|avg0` zaokrúhli na celé číslo, `|avg` na jedno desatinné miesto. Nedostupné hodnoty sa vynechajú. `countdowns.title` je nadpis nad odpočtami v rovnakom štýle ako riadok s dňom.

### Meniny a sviatky

Veta s udalosťou kalendára, napríklad `"Meniny má {calendar.meniny:message}."`, sa ukáže len vtedy, keď udalosť **práve beží**. Kalendár totiž mimo udalosti ponúka tú najbližšiu budúcu, takže v deň bez menín by karta ukázala zajtrajšie meno; teraz sa veta v taký deň skryje. Najbližšiu udalosť, aj keď je až v budúcnosti, dá `{calendar.meniny:message|next}`.

V deň sviatku pribudne nad ostatné vety **„Dnes je sviatok: …“**. Kalendár slovenských sviatkov je v karte (štátne sviatky a ďalšie dni pracovného pokoja podľa zákona č. 241/1993 Z. z. v znení od 29. 10. 2026; Veľký piatok a Veľkonočný pondelok sa rátajú na každý rok). Karta hovorí, že je sviatok, nie či je voľno: 1. 9., 28. 10. a 17. 11. sú štátne sviatky, ale pracuje sa.

```yaml
holidays: sk        # predvolené · false = vetu o sviatku neukazovať
```

### Kamery

Živý obraz beží cez prehrávač Home Assistanta: WebRTC (cez go2rtc), záložne HLS. V hlavičke okna je napísané, čím obraz práve ide; pri mriežke aj koľko kamier beží naživo (napr. `6/6 · WebRTC`). V mriežke sa kamery pripájajú postupne po 0,3 s, aby rekordér nedostal všetky žiadosti naraz. Kde živý obraz do 10 s nenabehne, ukáže sa fotka a obnovuje sa, vždy len jedna naraz. Okno zavrie ťuknutie do obrazu, krížik v hlavičke, „zavri“ alebo čas `camera_seconds`.

Otáčanie (PTZ) si karta nájde sama: hľadá na zariadení kamery entity, ktoré integrácia označuje `ptz_preset`, `ptz_left`, `ptz_right`, `ptz_up`, `ptz_down`, `ptz_stop` (Reolink), prípadne `ptz_zoom_in` a `ptz_zoom_out`. Pod obrazom sú potom uložené predvoľby a šípky; držanie šípky kamerou hýbe, pustenie ju zastaví. Názov predvoľby funguje aj hlasom („ukáž terasu“, „kamera na bazén“, „otoč kameru na dvor“); názov zadaný v `aliases` má prednosť. `ptz: false` pri kamere otáčanie vypne, `ptz: { preset: select.x, left: button.x, right: …, up: …, down: …, stop: … }` ho zadá ručne.

Kamera so spúšťačom (`trigger`) vyskočí, keď sa spúšťač zapne, a zavrie sa po `camera_seconds` alebo ťuknutím; vypnutie spúšťača ju nezavrie. Otvorí sa aj vtedy, keď karta uvidí spúšťač zapnutý hneď prvýkrát (tablet sa práve prebudil), a po obnovení spojenia sa neotvorí druhýkrát. Ďalšie zapnutie počas zobrazenia tej istej kamery obraz nepreruší, len nanovo odpočíta čas.

**Hovor cez kameru (zvonček).** Ak Home Assistant pri kamere hlási obojsmerný zvuk, je dole v obraze sklenené tlačidlo mikrofónu. Ťuknutie spustí mikrofón smerom von aj zvuk od kamery (obraz inak beží stlmený), ďalšie ťuknutie hovor ukončí. Počas hovoru sa okno samo nezavrie, ťuknutie do obrazu ho nezavrie a karta požiada prehliadač, aby obrazovka nezhasla; krížik alebo „zavri“ hovor ukončí. Keď sa počas hovoru ohlási iná kamera so spúšťačom, okno sa neprepne a jej obraz sa otvorí až po hovore. Čo treba:

- Home Assistant 2026.11 alebo novší a zapnutá funkcia „Two-way audio“ v Nastavenia → Systém → Labs,
- integrácia, ktorá hovor pri kamere ponúka (Reolink s protokolom RTSP, kamery Matter),
- adresa https, inak prehliadač mikrofón nepovolí; tlačidlo je vtedy vypnuté s vysvetlením.

Karta nič z toho nenastavuje, len sa Home Assistanta pýta (`camera/capabilities`) a používa mikrofón jeho prehrávača. `talk: false` pri kamere tlačidlo vypne, `seconds: 60` jej dá vlastný čas okna namiesto `camera_seconds`.

Všetky nastavenia sú popísané v hlavičke súboru `hud-card.js`.

## Tichý režim

V tichom režime entita odpovedá **len písomne**, hlas sa neprehráva. Zapína sa sám podľa rozvrhu (predvolene 22:00 – 7:00) a dá sa prepnúť v okne **Obsluha** (ťuknutie na stavovú hlášku) alebo hlasom: „zapni tichý režim“, „vypni tichý režim“. Ručné prepnutie platí do najbližšej hranice rozvrhu (22:00 alebo 7:00), potom ide zasa rozvrh. Pamätá sa pre každé zariadenie zvlášť. Kým je zapnutý, pri stavovej hláške je značka prečiarknutého reproduktora.

```yaml
quiet:
  from: '22:00'
  to: '07:00'
# quiet: false   → bez rozvrhu, len ručné prepínanie
```

## Kiosk: bez hornej lišty a bočného menu

Karta na svojom dashboarde skryje hornú lištu aj bočné menu Home Assistanta, na každom zariadení a pod každým účtom. Nič sa neukladá: platí to len v tomto načítaní stránky a pri odchode z dashboardu sa lišta aj menu vrátia. Netreba na to Browser Mod ani iný doplnok (bočné menu sa skrýva režimom kiosku, ktorý má Home Assistant od verzie 2026.1).

Ako sa k menu a lište dostať:

- Hlasom: „otvor mi menu“ ich vráti, „zavri menu“ ich skryje. Karta rozumie aj „zobraz bočné menu“ a „skry bočné menu“.
- Dotykom: ťukni na stavovú hlášku vľavo hore; v okne Obsluha je tlačidlo „Zobraziť menu HA“.
- Zobrazené menu sa po dvoch minútach skryje samo. Pri úprave dashboardu sa neskrýva.

```yaml
kiosk: true      # predvolené: skrýva všade
# kiosk: false   # neskrýva nikdy
# kiosk: auto    # len vo Fully Kiosk Browser alebo pod účtom s menom „kiosk“
# kiosk: [kiosk, tablet]   # len týmto používateľom
```

V adrese `?nokiosk` skrývanie vypne a `?kiosk` zapne bez ohľadu na nastavenie.

## Jedna obrazovka a okraje telefónu

Karta sa vždy zmestí na jednu obrazovku. Mierku si vypočíta z veľkosti okna a z množstva údajov: skúša ju od najväčšej rozumnej nadol, kým nič nepreteká. Na nízkych obrazovkách (telefón naležato) drží písmo čo najväčšie a ustupuje entita. Posúvanie ostáva len pre okná, kde by písmo vyšlo nečitateľne malé (mierka pod 0,5).

Telefón so stavovým riadkom, výrezom kamery v displeji alebo lištou gest: keď je karta na obrazovke sama (lišta aj menu HA sú skryté), pozadie siaha až pod tieto lišty a obsah dostane odstup. Stavová hláška karty je tak pod stavovým riadkom telefónu, pri otočení naležato vedľa výrezu kamery. Okraje hlási aplikácia Home Assistant aj prehliadač, netreba nič nastavovať. Keď je lišta HA zobrazená, karta sa zmestí medzi ňu a spodný okraj.

Bez stavového riadka (tablet na stene) je horný riadok s tlačidlom ponuky od horného okraja rovnako ďaleko ako od bočného. Na nízkej obrazovke (telefón naležato) je bližšie, aby sa údaje nemuseli zmenšiť.

```yaml
fullscreen: true           # predvolené; false = karta ostane medzi lištami systému
insets: { top: 30 }        # ručný odstup obsahu v px (top, right, bottom, left) pre zariadenie, ktoré okraje nehlási
```

## Satelitná funkcia

Čo v dome práve beží, vyletí z entity na vodítku a obieha okolo nej po spoločnej dráhe. Satelity sú z priesvitného skla so žiarou vo farbe entity, aby neboli ostrejšie ani tmavšie než ona. Popis je vždy vodorovne a vlečie sa za satelitom. Ťuknutím sa satelit s ovládaním **zväčší na dvojnásobok** a odsunie od entity: popis (názov skladby, stav) vojde dovnútra disku, obal albumu ho vyplní a cez spodok disku sa rozloží **sklenený pás tlačidiel v jednom riadku**. Zväčšený satelit si miesto hľadá sám tak, aby neprekryl entitu, tlačidlo ponuky ani hlášku hore. Ostatné satelity ustúpia do pozadia; kým je satelit rozbalený, obeh stojí, a po 12 sekundách bez dotyku sa zbalí. Zbalí ho aj ťuknutie na disk. Ťuknutie mimo satelitu je hlas ako doteraz.

Entita pritom stojí: je stále v strede svojho priestoru (na tablete v strede výšky, medzi údajmi a pravým okrajom; na telefóne medzi horným riadkom a hodinami) a kvôli satelitom sa neposúva ani nezmenšuje.

Text rozhovoru je v osi entity pod ňou, hneď pod jamou, ktorú entita prehýba v mriežke (nápis jamu nezakrýva):

- **ticho:** satelity krúžia, nápis stavu je medzi guľou a ich dráhou. Keď cez nápis prechádza zväčšený satelit, nápis na chvíľu zoslabne;
- **počúvanie a spracovanie:** satelity sa zhromaždia nad textom, entita aj údaje ostanú;
- **odpoveď na telefóne:** entita s textom sa plynule rozloží na celú obrazovku, entita je v hornej polovici, text v dolnej. Údaje pod ňou (čas, meniny, teploty) stmavnú a text ide cez ne. Keď odpoveď zmizne, všetko sa vráti;
- **odpoveď na tablete:** entita aj údaje ostanú na mieste, text je pod entitou. Veľmi dlhá odpoveď siahne cez spodok gule.

Zbalený satelit má jediný riadok, **názov**: „Prehráva sa“ (pri dvoch prehrávačoch aj kde), „Vysávač“, meno svetla alebo entity. Skladba, miestnosť, priebeh a ostatné podrobnosti sú v rozbalenom satelite. Na dráhe sú zbalené satelity o 15 % menšie, aby entita ostala väčšia; rozbalený má plnú veľkosť.

Na malej obrazovke (telefón, tablet na výšku) vedie dráha cez oblúky entity, satelity majú menší disk a popis nad ním alebo pod ním. Rozbalenie je rovnaké: dvojnásobný disk a pás tlačidiel cez jeho spodok, len bez obrázka vnútri disku.

| Druh | Kedy sa ukáže | Čo ukazuje | Tlačidlá |
| --- | --- | --- | --- |
| Hudba | prehrávač Music Assistanta hrá (sám, bez štítku); pozastavený ostane 10 minút | obrázok, skladba, interpret, kde hrá | predošlá, prehrať alebo pozastaviť, ďalšia, hlasitosť − a + |
| Vysávač | `vacuum` so štítkom vysáva, vracia sa alebo stojí | miestnosť a priebeh | pauza alebo pokračovať, do doku |
| Kúrenie | `climate` so štítkom nie je vypnuté (sauna) | teplota a cieľ | vypnúť |
| Svetlo | jedno svetlo, ktoré svieti (samo, bez štítku) | miestnosť, názov, jas a odtieň; satelit žiari farbou svetla | jas, teplota bielej, farba (prstencom), vypnúť |
| Svetlá | od dvoch svetiel, ktoré svietia | počet a prstenec z dielikov vo farbe svetiel | ťuknutím okno Svetlá |
| Iné | entita so štítkom je zapnutá | názov a ako dlho beží | vypnúť |

Štítok v Home Assistantovi je **HUD satelit** (`hud_satelit`). Predošlá a ďalšia skladba sú zhasnuté, keď ich prehrávač nepodporuje; satelit hudby zmizne sám, keď prehrávač prestane hrať. Skupina prehrávačov a jej členovia, ktorí hrajú tú istú frontu, sú jeden satelit. Naraz sa ukáže najviac šesť satelitov.

```yaml
satellites:                 # false = funkciu vypnúť; všetko ostatné je voliteľné
  media: auto               # auto = prehrávače Music Assistanta · false · alebo zoznam entít
  lights: auto              # auto = všetky svetlá · false · alebo zoznam entít
  lights_group: 2           # od koľkých zapnutých svetiel sú jeden satelit Svetlá · false = nikdy
  names: { vacuum.roborock_s8_maxv_ultra: Rudolf }   # meno do popisu („Rudolf vysáva“)
  rooms: { Bedroom: Detská izba }                      # preklad miestností z mapy vysávača
  period: 240               # sekúnd na jeden obeh; 0 = satelity stoja
  pause_minutes: 10
  volume_step: 3
```

Pri `animations: false` alebo zmenšenom pohybe v systéme satelity neobiehajú a ukážu sa hneď.

### Svetlo

Každé svetlo, ktoré svieti, vyletí ako satelit samo. Disk aj vodítko žiaria farbou svetla (pri bielom svetle podľa teploty bielej) a tenký oblúk na disku ukazuje jas. V popise je miestnosť, názov a súhrn, napríklad „65 % · modrá“.

Ťuknutím sa satelit zväčší (na dráhe 1,4-krát, na malej obrazovke ako ostatné satelity) a okolo neho sa rozloží **prstenec**. Pás pod ním určuje, čo prstenec nastavuje: **jas**, **teplotu bielej** alebo **farbu**; ponúkne len to, čo svetlo vie. Guľôčku ťaháš prstom po obvode, alebo ťukneš na miesto na oblúku. V disku je názov svetla a hodnota, ktorú práve meníš. Posledné tlačidlo svetlo vypne.

- Obraz sa mení hneď pod prstom, svetlu sa počas ťahania posiela hodnota najviac raz za 280 ms a po pustení ešte posledná.
- Pri výbere farby ostáva sýtosť, akú svetlo malo; z bieleho svetla sa prechádza na plnú farbu.
- Svetlo, ktoré vie len jas, má prstenec bez tlačidiel režimov. Svetlo, ktoré vie len zapnúť a vypnúť, má iba tlačidlo vypnúť a v popise, ako dlho svieti.
- Názov je rovnaký ako v okne Zapnúť / vypnúť (`menu.names`, inak meno entity).
- Keď je dráha plná (šesť satelitov), svetlá ustúpia ostatným činnostiam.
- Svetlo skryté v Home Assistantovi satelit nemá. So štítkom **HUD satelit info** je len na pozeranie.
- Guľôčka sa dá ovládať aj klávesnicou (šípky, Home, End).

```yaml
satellites:
  lights: auto              # auto = všetky svetlá · false = žiadne · alebo zoznam: [light.kniznica, light.lampa]
```

### Svetlá spolu

Od dvoch zapnutých svetiel nahradí jednotlivé satelity jeden: **Svetlá · 5**. Jeho prstenec je zložený z dielikov, každý vo farbe jedného svetla a vyplnený podľa jasu. Ťuknutím sa otvorí okno **Svetlá** so zoznamom zapnutých svetiel zoradených podľa miestnosti:

- na riadok je **jeden posuvník** a vpravo vypínač (vypnuté svetlo ostane v zozname, kým okno nezavrieš, takže sa dá zapnúť späť);
- vedľa vypínača sú tlačidlá posuvníkov, ktoré svetlo má: **jas**, **teplota bielej**, **farba**. Ťuknutie vymení posuvník v riadku a tlačidlo ostane zvýraznené. Okno začína jasom; svetlo s jediným posuvníkom tlačidlá nemá;
- pri posuvníku je jeho hodnota: percentá, odtieň bielej (Teplá, Neutrálna, Studená) alebo názov farby. Prázdny krúžok na posuvníku znamená, že svetlo túto hodnotu práve nemá (biele svetlo nemá farbu a naopak); potiahnutím ju dostane;
- svetlo, ktoré vie len zapnúť a vypnúť, má namiesto posuvníka údaj, ako dlho svieti;
- dole **Vypnúť všetky**.

Keď ostane svietiť jediné svetlo, vráti sa jeho vlastný satelit s prstencom.

```yaml
satellites:
  lights_group: 2           # predvolené · 3 = až od troch · false = každé svetlo má vlastný satelit
```

### Satelit len na pozeranie a limit behu

Čo sa z chodby ovládať nemá (čerpadlo, dúchadlo), dostane štítok **HUD satelit info** (`hud_satelit_info`). Satelit potom ukáže stav a ako dlho beží, ale nemá tlačidlá a ťuknutie nič neprepne. Snímače (`binary_sensor`, `sensor`) sú len na pozeranie vždy.

Štítok **HUD limit 20 min** (`hud_limit_20_min`, číslo je ľubovoľné) určí, po koľkých minútach behu satelit zmení farbu na výstražnú a napíše „Beží pridlho“. Hlášku hore a správu na telefón rieši Home Assistant: stavový senzor triedy „problém“ so štítkom stupňa (napríklad `hud_vystraha`) sa hlási len svojím názvom, preto ho pomenuj vetou („Čerpadlo žumpy beží pridlho“).

```yaml
satellites:
  info_label: hud_satelit_info     # false = štítok nečítať
  readonly: [switch.x]             # len na pozeranie bez štítku
  limits: { binary_sensor.x: 20 }  # limit behu v minútach bez štítku
```

### Prehľad oblasti

Oblasť z Home Assistanta, v ktorej je aspoň jeden satelit len na pozeranie, má vlastné okno (napríklad **Čistička**). Otvoríš ho ťuknutím na taký satelit, dlaždicou oblasti v okne Obsluha alebo hlasom („ukáž čističku“, „stav čističky“).

- Hore veta o stave: „Všetko v poriadku“, alebo čo sa práve hlási a odkedy, vo farbe stupňa.
- Karta pre každý satelit oblasti: či beží a ako dlho, koľko bežal dnes a kedy naposledy, pás posledných 24 hodín a stĺpce za 10 dní. Krátke a riedke behy (čerpadlo) sa rátajú počtom spustení, dlhé (dúchadlo) hodinami.
- Dole kontrolky stráženia: entity tej istej oblasti so štítkom stupňa. Zhasnutá je v poriadku, rozsvietená hlási problém.

Okno nič neovláda a nepotrebuje žiadne nastavenie; riadi sa oblasťou a štítkami. História siaha tak ďaleko, ako ju Home Assistant drží (bežne 10 dní).

### Časovač

Bežiaci časovač je satelit s odpočtom a prstencom, ktorý ubúda. Spustíš ho hlasom alebo v ponuke bez hlasu („Chcem časovač“), naraz môžu bežať štyri.

| Povedz | Čo sa stane |
|---|---|
| „Nastav časovač“ | Orb sa opýta „Na ako dlho?“ a hneď počúva: „desať minút“, „desať“, „desať minút cestoviny“ |
| „Nastav časovač na 10 minút“ | spustí časovač s číslom |
| „Nastav časovač cestoviny na 10 minút“, „nastav časovač na hodinu s názvom pračka“, „pripomeň mi o 20 minút vypnúť rúru“ | spustí časovač s názvom |
| „Koľko zostáva?“, „koľko zostáva na časovači 2?“ | povie zostávajúci čas |
| „Pridaj 5 minút“, „uber minútu“, „zmeň časovač na 15 minút“, „nastav časovač 1 na 15 minút“ | zmení bežiaci časovač |
| „Pozastav časovač“, „pokračuj v časovači“ | pauza a pokračovanie |
| „Zruš časovač“, „zruš časovač 1“, „zruš cestoviny“, „zruš všetky časovače“ | zruší ho |
| „Ukáž časovače“ | otvorí okno Časovač |
| „Vypni tikanie“, „zapni tikanie“ | tikanie na tomto zariadení |

- **Názov** je ľubovoľný a nepovinný. Bez neho sa časovače volajú Časovač 1, Časovač 2…, vždy s najnižším voľným číslom. Ten istý názov druhýkrát dostane číslo („Cestoviny 2“), prvý beží ďalej. Povel musí obsahovať slovo *časovač* (alebo *minútka*, *pripomeň*, *odpočítaj*), ostatné vety patria asistentovi.
- **Otázky.** Keď povel niečo nepovie, Orb sa opýta a sám počúva odpoveď: „Na ako dlho?“, alebo pri viacerých časovačoch „Ktorý myslíš?“. Samotné číslo sú minúty. „Nič“ alebo „nechaj tak“ rozhovor ukončí. Keď na „Na ako dlho?“ nikto neodpovie, otvorí sa okno Časovač a čas sa dá nastaviť ťuknutím.
- **Okno Časovač.** Čas, pole na názov (sivý text ukazuje, ako sa bude volať bez neho), bežiace časovače a vypínač tikania.
- **Ťuknutím** sa satelit zväčší: +1 a +5 minút, −1 minúta, pauza, zrušenie.
- **Zvonenie.** Keď čas vyprší, zvoní každé zariadenie, na ktorom je karta práve otvorená. Ťuknutie kamkoľvek ho stíši, a stíši ho aj na ostatných. Na satelite je „+1 minúta“. V tichom režime zvoní potichu a kratšie.
- **Tikanie.** Kým časovač beží, karta jemne tiká raz za sekundu, spolu so zmenou čísla; posledných 10 sekúnd o kúsok výraznejšie. Mlčí, keď počúva, premýšľa alebo odpovedá, počas hovoru cez zvonček, v tichom režime, pri pauze a na skrytej stránke (aj pri zhasnutej obrazovke). Vypneš ho v okne Časovač alebo hlasom, pre každé zariadenie zvlášť.
- **Bežia v Home Assistantovi.** Karta používa pomocníkov typu *Časovač*: prvého si pri prvom použití vytvorí sama („HUD časovač 1“, najviac štyroch), na to treba účet správcu. Pod bežným účtom fungujú už vytvorené. Časovač preto beží aj po zavretí stránky, prežije reštart a dá sa použiť v automatizáciách (udalosť `timer.finished`).
- **Zvuk po načítaní stránky.** Prehliadač pustí zvuk až po prvom dotyku stránky. Vo Fully Kiosk to rieši voľba *Autoplay Audio* (Web Content Settings).

```yaml
timers:                         # false = bez časovačov
  max: 4
  sound: true                   # false = bez zvonenia, len obraz
  tick: true                    # false = nikdy netiká a vypínač sa neukáže
  entities: [timer.sauna]       # ďalšie vlastné časovače
```

Nič z toho nastavovať netreba, časovač funguje hneď.

**Tablet, ktorý si vypína obrazovku.** So zhasnutou obrazovkou prehliadač stránku uspí a Home Assistant po piatich minútach zavrie jej spojenie, takže karta sa o konci dozvie až po prebudení (vtedy zazvoní). Aby zvonila načas, zobuď tablet automatizáciou; `switch.tablet_obrazovka` nahraď svojím prepínačom obrazovky:

```yaml
alias: Kiosk obrazovka zapnutá pri časovači
description: Zapne obrazovku tabletu, keď skončí časovač z HUD karty.
triggers:
  - trigger: event
    event_type: timer.finished
conditions:
  - condition: template
    value_template: "{{ trigger.event.data.entity_id.startswith('timer.hud_casovac') }}"
actions:
  - action: switch.turn_on
    target:
      entity_id: switch.tablet_obrazovka
mode: single
```

## Druhá vrstva: ponuka bez hlasu

Pre toho, kto z nejakého dôvodu nemôže hovoriť. **Tlačidlo vpravo hore** (kruh v rovnakom skle ako satelity; ikona napovedá, čo sa stane: na tablete entita so satelitmi na dráhe, na telefóne entita so satelitmi na vodítku): body entity sa čiastočne rozídu, zachvejú a zamrznú s mikropohybom. Okolo entity vystúpia vodiace satelity. Druhé ťuknutie na tlačidlo ponuku zavrie; počas rozhovoru a pri otvorenom okne je tlačidlo stlmené. Dlhé stlačenie entity už ponuku neotvára (do verzie 2.26 to tak bolo), voľba `hold_ms` sa nepoužíva.


| Satelit | Čo otvorí |
|---|---|
| Chcem prehrať hudbu | obľúbené rádiá a playlisty z Music Assistanta podľa počtu prehratí, výber prehrávača a tlačidlo **Celá knižnica** |
| Chcem zapnúť / vypnúť | entity so štítkom `hud_prepinac`, po miestnostiach, radené podľa toho, koľkokrát sa za 14 dní zapli |
| Chcem vysávať | celý dom alebo miestnosti priradené k oblastiam pri entite vysávača; počas behu pauza a dok |
| Chcem predpoveď počasia | teraz, najbližšie dni (teploty, zrážky, vietor) a najbližšie hodiny |
| Chcem vidieť kamery | mriežku kamier naživo |
| Chcem časovač | čas, pole na názov, bežiace časovače a vypínač tikania |

Na malej obrazovke sú satelity ponuky navlečené na vodítku pod entitou, popisy striedavo vpravo a vľavo, a vystupujú jeden po druhom; údaje pod nimi na ten čas zhasnú. V okne Zapnúť / vypnúť sú miestnosti posuvný pás do strany so záložkami. Okno predpovede ukazuje počasie teraz s údajmi okolo (vlhkosť, vietor so smerom, tlak, zrážky, východ a západ slnka), krivku teploty a zrážky na 24 hodín a 7 dní s pruhmi teplôt na spoločnej stupnici. Všetky vyskakovacie okná (aj kamera a prehľad stavu) sú matné sklo s leskom a oblými rohmi; `glass: false` rozmazanie pozadia vypne (slabšie zariadenia).

**Celá knižnica** sa otvorí v tom istom okne: záložky Playlisty, Albumy, Interpreti, Skladby a Rádiá (do 500 položiek z každého druhu, podľa názvu), hľadanie bez ohľadu na diakritiku aj podľa interpreta a tlačidlo Späť na obľúbené. Výber prehrávača ostáva hore, ťuknutie položku prehrá na zvolenom prehrávači rovnako ako obľúbené (vrátane úvodnej hlasitosti). Zoznam sa kreslí po dávkach pri posúvaní a knižnica sa pamätá 10 minút.

Satelit sa ukáže, len keď má čo ponúknuť (prehrávač Music Assistanta, aspoň jedna entita so štítkom, vysávač, entita `weather`, kamery). Okná majú rovnaký rám ako okno kamery. Ťuknutie mimo satelitu ponuku zavrie, bez dotyku sa zavrie sama po `seconds`; okno po `window_seconds`. Po voľbe, ktorá niečo spustí (rádio, vysávanie), sa zavrie okno aj ponuka a bežiaca činnosť vystúpi ako satelit prvej vrstvy. Kým je ponuka otvorená, satelity prvej vrstvy ustúpia.

Zámky a alarm sa v okne Zapnúť / vypnúť neponúkajú, ani keby mali štítok. Okno s predpoveďou sa otvorí aj pri hlasovej predpovedi („ako bude zajtra“) a zvýrazní deň, na ktorý sa pýtaš; `weather_window: false` to vypne.

```yaml
menu:                       # false = druhá vrstva vypnutá
  items: [music, switch, vacuum, weather, cameras, timer]
  seconds: 20
  window_seconds: 60
  switch_label: hud_prepinac
  names:
    cover.zaluzia: Žalúzia
  music:
    player: media_player.soundbar      # predvolený prehrávač
    start_volume:                      # hlasitosť pri štarte, keď na prehrávači nič nehrá
      media_player.soundbar: 8
    max: 12
    username: lukas                    # nepovinné: za ktorého používateľa Music Assistanta sa pýtať
  vacuum: vacuum.robot
```

Music Assistant vedie **obľúbené pre každého svojho používateľa zvlášť**. Karta sa preto pýta za používateľa, ktorý sa volá ako prihlásený používateľ Home Assistanta. Keď ho Music Assistant nepozná (napr. účet pre tablet), pýta sa bez mena a dostane obľúbené predvoleného účtu. `username: meno` určí používateľa napevno (ide potom aj do prehrania), `username: false` sa pýta vždy bez mena.

## Plynulosť

Karta kreslí 31 snímok za sekundu. Všetko, čo sa len posúva (satelity na dráhe, bodky tečúce po vodítku, kývanie vysávača), robí grafický čip bez práce skriptu; polohy sa prepisujú len pri posune o celý pixel displeja a pod otvoreným oknom satelity stoja.

**Regulátor plynulosti.** Karta priebežne meria, koľko snímok zariadenie naozaj stihne. Keď ich viac než polovica mešká, plátna sa začnú kresliť v nižšom rozlíšení (o pätinu, najviac o 40 %, nikdy pod jeden bod na pixel). Ak to nepomôže, rozlíšenie sa vráti, lebo príčina je inde. Keď má zariadenie asi 20 sekúnd rezervu, rozlíšenie sa skúsi vrátiť. Rozloženie, texty a okná sa pritom nemenia.

**Koľko to robí u mňa.** Ťukni na stavovú hlášku hore. Okno Obsluha má dole riadok `Karta 2.28.0 · aktuálna · Výkon: 30 snímok/s · najmenej 22 · rozlíšenie 100 %`: aktuálny stav, najslabšiu chvíľu od posledného zavretia okna (napríklad počas hlasu alebo kamier) a rozlíšenie plátien.

```yaml
adaptive: false     # regulátor vypnutý, plátna vždy v plnom rozlíšení
glass: false        # okná bez matného skla (najlacnejšie na slabom čipe)
```

## Vydania

Číslo verzie je v súbore `hud-card.js` (`const VERSION`). Po každej zmene súboru v hlavnej vetve vytvorí GitHub Actions vydanie s týmto číslom, ak ešte neexistuje. Marketplace ho potom ponúkne ako aktualizáciu.
