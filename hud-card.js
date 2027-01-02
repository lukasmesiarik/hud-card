/*
 * HUD Card pre Home Assistant  ·  v2.38.3  ·  hlasový asistent
 * Jedna obrazovka: animovaná AI entita, čas, dátum a vety s aktuálnymi údajmi.
 * Ťuknutie kamkoľvek = hovor s Assistom (odpoveď sa zobrazí a prečíta).
 *
 * INŠTALÁCIA
 *   1. Tento súbor ulož do /config/www/hud-card.js
 *   2. Nastavenia → Ovládacie panely → ⋮ → Zdroje → Pridať zdroj
 *        URL: /local/hud-card.js?v=6     Typ: JavaScript modul
 *      (po každej úprave súboru zvýš číslo ?v=, aby si tablet stiahol novú verziu)
 *   3. Nový dashboard → zobrazenie typu "Panel (1 karta)" → vlož YAML z hud-dashboard.yaml
 *
 * MIKROFÓN
 *   Prehliadač pustí mikrofón iba na HTTPS adrese (napr. Nabu Casa) alebo v appke Home Assistant.
 *   Vo Fully Kiosk zapni: Web Content Settings → Enable Microphone Access.
 *   Keď mikrofón nie je dostupný, ťuknutie otvorí štandardné okno Assist.
 *
 * KONFIGURÁCIA (všetko okrem "type" je voliteľné)
 *   type: custom:hud-card
 *   theme: kasmir                   # paleta: kasmir (predvolená), kasmir-tmavy, kasmir-taupe, kasmir-med, hud (pôvodná modrá)
 *   accent: '#ecd0aa'               # jednotlivé farby palety sa dajú prepísať: accent, warn, notice, serious,
 *   background: '#2c231c'           #   alert, background, background2, text
 *   animations: true                # false = entita sa hýbe len minimálne (šetrí tablet)
 *   height: 100vh                   # vlastná výška karty; inak sa dopočíta z výšky hornej lišty HA
 *   kiosk: true                     # skryje hornú lištu a bočné menu HA, kým je karta na obrazovke
 *                                   #   true (predvolené) = všade · false = nikdy
 *                                   #   auto = len vo Fully Kiosk Browser alebo pod účtom „kiosk“
 *                                   #   [meno, meno] = len pre týchto používateľov
 *                                   #   v adrese: ?kiosk skrývanie zapne, ?nokiosk vypne; pri úprave dashboardu sa neskrýva
 *                                   #   hlasom: „otvor mi menu“ / „zavri menu“ (po 2 min sa skryje samo);
 *                                   #   rozumie aj „zobraz bočné menu“, „skry bočné menu“
 *                                   #   dotykom: ťukni na stavovú hlášku vľavo hore, v prehľade je tlačidlo na menu
 *   fullscreen: true                # telefón so stavovým riadkom, výrezom kamery alebo lištou gest: pozadie siaha až pod ne
 *                                   #   a obsah dostane odstup (okraje hlási appka HA aj prehliadač); false = karta ostane medzi lištami
 *   insets: { top: 30 }             # ručný odstup obsahu v px (top, right, bottom, left) pre zariadenie, ktoré okraje nehlási
 *   hint: Ťukni kamkoľvek a hovor   # text pod entitou v pokoji
 *   ok_text: Všetky systémy v poriadku
 *   day_prefix: Dnes je             # text pred názvom dňa
 *   date_style: numeric             # numeric = 28.12.2026, inak 28. decembra 2026
 *   assist:
 *     mode: inline                  # inline = všetko na tejto obrazovke, dialog = okno Assist z HA
 *     pipeline: 01abc...            # ID asistenta; bez neho sa použije preferovaný
 *     speak: true                   # false = odpoveď len ako text
 *   quiet:                          # tichý režim (odpovede len písomne): sám od–do, prepína sa aj v okne Obsluha; false = bez rozvrhu
 *     from: '22:00'
 *     to: '07:00'
 *     mic: raw                      # ako prehliadač upravuje zvuk mikrofónu; bez voľby je zapnuté potlačenie ozveny a šumu aj
 *                                   #   automatická hlasitosť (ako okno Assist). raw = bez potlačenia ozveny a šumu, alebo presne:
 *                                   #   mic: { echo_cancellation: false, noise_suppression: false, auto_gain: true }
 *     volume: 1.5                   # zosilnenie zvuku na strane HA (pre tichý mikrofón); bez voľby 1
 *   „Počúvam“ sa ukáže, až keď mikrofón naozaj nahráva; dovtedy „Zapínam mikrofón“.
 *   Zvuk z mikrofónu ide len do rozpoznávania reči v Home Assistantovi; karta ho neukladá.
 *   STAVOVÁ HLÁŠKA vľavo hore (ťuknutím sa otvorí okno Obsluha)
 *   Čo sleduje, určujú štítky v Home Assistantovi. Entita so štítkom sa sleduje na danom stupni:
 *       HUD oznam        (hud_oznam)         niečo beží alebo svieti · farba ostáva, po entite pomaly obieha lúč
 *       HUD upozornenie  (hud_upozornenie)   žltá · lúč obieha rýchlejšie
 *       HUD výstraha     (hud_vystraha)      oranžová · maják s rozpadom
 *       HUD poplach      (hud_poplach)       červená · maják s rozpadom naplno, okraje obrazovky pulzujú
 *   Hlási sa stav zapnuté, otvorené, odomknuté alebo spustené. Text hlášky je názov entity a jej stav.
 *   Senzor triedy „problém“ sa hlási len názvom, preto ho pomenuj vetou („Čerpadlo žumpy beží pridlho“).
 *   status_labels: false            # štítky nečítať; alebo vlastné: { info: ..., notice: ..., serious: ..., alert: ... }
 *   escalate_minutes: 30            # upozornenie, ktoré trvá tak dlho, prejde na výstrahu; 0 = nikdy
 *   unrest: false                   # entita pri hlásení len zmení farbu, bez nepokoja
 *   alerts:                         # voliteľné doplnenie k štítkom: vlastný text, iný stav, iný čas
 *     - entity: binary_sensor.x
 *       name: Dvere sú otvorené     # text hlášky, keď je entita aktívna
 *       label: Hlavný vchod         # názov v prehľade; bez neho sa berie názov entity
 *       when: 'on'                  # pri akom stave hlásiť (môže byť zoznam)
 *       level: notice               # info / notice / serious / alert, ak entita nemá štítok; bez neho podľa typu entity
 *       after: 10                   # po koľkých minútach prejde upozornenie na výstrahu (0 = nikdy)
 *       unavailable: notice         # hlásiť aj výpadok senzora (pri výstrahe a poplachu je to predvolené); ignore = nehlásiť
 *   lines:                          # vety vľavo; do {zátvoriek} sa doplní hodnota
 *     - "V dome je {climate.x:current_temperature} °C."
 *     - "Vonku je {weather.x|lower} a {sensor.vonku}."
 *     - "Zber: {calendar.x:message} {calendar.x:start_time|days}."
 *        # {entita}             stav aj s jednotkou
 *        # {entita:atribut}     hodnota atribútu
 *        # {a + b + c|avg0}     priemer viacerých hodnôt (aj a:atribut); |avg0 celé číslo, |avg jedno desatinné miesto
 *        # {calendar.x:message} udalosť kalendára, ktorá práve beží (meniny dnes); keď dnes žiadna nie je, veta sa neukáže.
 *        #                      |next = najbližšia udalosť, aj keď je až v budúcnosti
 *   holidays: sk                    # v deň sviatku veta „Dnes je sviatok: …“ nad ostatnými (slovenské sviatky) · false = nie
 *        # |lower  malými písmenami     |days  dnes / zajtra / za N dní     |time  HH:MM
 *        # |map    preloží stav podľa "translate"      |plug  ukáže ⚡, keď je entita zapnutá
 *   translate:                      # vlastné názvy stavov pre filter |map
 *     cloudy: zamračené
 *   thresholds:                     # zafarbenie hodnoty vo vetách (oranžová / červená)
 *     sensor.bateria: { warn_below: 40, alert_below: 20 }
 *     sensor.odber:   { warn_above: 1500, alert_above: 3000 }
 *   countdowns:                     # odpočet najbližších udalostí z kalendára
 *     entity: calendar.x
 *     title: Zber odpadu            # nadpis nad odpočtami (nepovinný)
 *     items: [Plasty, Smeti]        # názvy udalostí; alebo {match: ..., name: ...}
 *     days: 365                     # ako ďaleko dopredu hľadať
 *     drop_today_from: '10:00'      # dnešnú udalosť po tomto čase už neukazovať
 *   chips:                          # malé údaje v riadku dole
 *     - entity: sensor.x
 *       name: Obývačka
 *   weather: weather.x              # entita sa mení podľa počasia: prší v nej, sneží, blýska sa, oblaky, hviezdy...
 *   weather_effects: true           # false = bez efektov počasia
 *   weather_temp: sensor.vonku      # vonkajšia teplota; bez nej sa berie teplota z entity počasia
 *   weather_warm: 25                # od tejto teploty entita začína horieť (oranžové plamene a iskry)
 *   weather_hot: 32                 # pri tejto teplote horí naplno
 *   weather_cold: 0                 # od tejto teploty nadol entita bledne do ľadova
 *   weather_emoji: false            # true = emoji počasia obieha okolo entity
 *   sky: true                       # slnko (deň) a mesiac so skutočnou fázou (noc) na obežnej dráhe; false = vypnuté
 *   sun: sun.sun                    # entita slnka pre deň/noc a výšku nad obzorom
 *   depth: true                     # priestorové tieňovanie entity a tkanina, ktorá sa pod ňou prehýba; false = vypnuté
 *   weather_icons: { cloudy: ☁️ }   # vlastné emoji pre stavy počasia
 *   menu:                           # druhá vrstva: ponuka po ťuknutí na tlačidlo vpravo hore (pre toho, kto nehovorí); false = vypnuté
 *     items: [music, switch, vacuum, weather, cameras]   # čo a v akom poradí; chýbajúce možnosti sa samy vynechajú
 *     seconds: 20                   # po koľkých sekundách bez dotyku sa ponuka zavrie
 *     window_seconds: 60            # po koľkých sekundách bez dotyku sa zavrie okno ponuky
 *     switch_label: hud_prepinac    # štítok entít do okna Zapnúť / vypnúť (zámky a alarm sa neponúkajú nikdy)
 *     switches: [light.x]           # ďalšie entity do toho istého okna
 *     names: { cover.x: Žalúzia }   # vlastné názvy dlaždíc a prehrávačov
 *     music:
 *       player: media_player.x      # predvolený prehrávač (inak ten, čo hrá, naposledy zvolený, prvý)
 *       start_volume: { media_player.x: 8 }   # hlasitosť pri štarte, keď na prehrávači nič nehrá (číslo = pre všetky)
 *       max: 12                     # najviac rádií a najviac playlistov
 *     vacuum: vacuum.x              # vysávač (inak prvý nájdený)
 *   weather_window: true            # false = hlasová predpoveď bez okna s predpoveďou
 *   glass: true                     # vyskakovacie okná ako matné sklo s leskom; false = plné pozadie (slabšie zariadenia)
 *   adaptive: true                  # regulátor plynulosti: keď zariadenie nestíha, plátna sa kreslia v nižšom rozlíšení
 *                                   # (najviac o 40 %) a po čase sa vrátia; výkon ukazuje okno Obsluha (ťuknutie na hlášku); false = vždy plné
 *   camera_seconds: 30              # po koľkých sekundách sa kamera sama zavrie
 *   cameras:                        # poradie = číslo kamery ("ukáž kameru 3")
 *     - entity: camera.x              # otáčanie (PTZ) si karta nájde sama na zariadení kamery; ptz: false ho vypne,
 *                                     # ptz: { preset: select.x, left: button.x, right:, up:, down:, stop: } ho zadá ručne
 *       name: Kamera 1
 *       aliases: [parkovisk]        # začiatky slov, podľa ktorých ju nájde hlas ("ukáž parkovisko")
 *       trigger: binary_sensor.y    # keď sa zapne, kamera vyskočí sama (môže byť aj zoznam); okno ostane aj po
 *                                   # vypnutí spúšťača, ďalšie zapnutie počas zobrazenia len predĺži čas
 *       title: Vozidlo na parkovisku
 *       seconds: 60                 # vlastný čas tejto kamery namiesto camera_seconds (napr. zvonček)
 *       talk: false                 # vypne tlačidlo hovoru; inak sa ukáže samo pri kamere s obojsmerným zvukom
 *
 * SATELITNÁ FUNKCIA
 *   Čo v dome práve beží, vyletí z entity na vodítku a obieha okolo nej po spoločnej dráhe. Popis ostáva vodorovne.
 *   Ťuknutím na satelit sa rozbalia tlačidlá (dva rady pozdĺž dráhy), po 12 s bez dotyku sa zbalia; kým sú rozbalené, obeh stojí.
 *   Entita pritom stojí: je stále v strede svojho priestoru a nezmenšuje sa. Na malej obrazovke vedie dráha cez jej oblúky.
 *   Text rozhovoru je v osi entity pod ňou, pod jamou mriežky. V tichu je nápis medzi guľou a dráhou; kým sa rozprávaš a kým je na
 *   obrazovke odpoveď, má text prednosť: satelity sa zhromaždia nad ním a potom sa vrátia na dráhu. Na telefóne sa pri odpovedi
 *   entita s textom rozloží na celú obrazovku a údaje pod ňou stmavnú. Inde veľmi dlhá odpoveď siahne cez spodok gule.
 *     hudba     každý hrajúci prehrávač Music Assistanta (sám, bez štítku): obrázok, skladba, interpret
 *               tlačidlá: prehrať/pozastaviť · vypnúť (zastaví a vypne prehrávač) · hlasitosť − a +
 *     vysávač   entita vacuum so štítkom: miestnosť a priebeh zo snímačov toho istého zariadenia · pauza · do doku
 *     kúrenie   entita climate so štítkom (napr. sauna): teplota a cieľ · vypnúť
 *     iné       čokoľvek so štítkom, čo má stav zapnuté: názov a ako dlho beží · vypnúť
 *     svetlo    každé zapnuté svetlo (samo, bez štítku): satelit žiari farbou svetla a oblúk okolo disku ukazuje jas.
 *               Po rozbalení pás prepína, čo nastavuje prstenec okolo satelitu: jas · teplota bielej · farba (len to,
 *               čo svetlo vie). Guľôčka sa ťahá po obvode, alebo sa na prstenec ťukne; posledné tlačidlo svetlo vypne.
 *               Svetlo, ktoré vie len zapnúť a vypnúť, má iba tlačidlo vypnúť. Keď je dráha plná, svetlá ustúpia ostatným.
 *     svetlá    od dvoch zapnutých svetiel (lights_group) sú svetlá jeden satelit „Svetlá · 3“: dieliky jeho prstenca
 *               sú jednotlivé svetlá v ich farbe, vyplnené podľa jasu. Ťuknutie otvorí okno Svetlá so zoznamom:
 *               na riadok jeden posuvník a vypínač, vedľa neho tlačidlá jas · teplota bielej · farba, ktoré posuvník
 *               v riadku vymenia (len to, čo svetlo vie), dole Vypnúť všetky.
 *
 *   Zbalený satelit má jediný riadok, názov („Prehráva sa“, „Vysávač“, meno svetla alebo entity); skladba, miestnosť,
 *   priebeh a ostatné podrobnosti sú v rozbalenom. Na dráhe sú zbalené satelity o 15 % menšie, aby entita ostala väčšia;
 *   rozbalený má plnú veľkosť. Na malej obrazovke majú vlastný menší disk a popis nad ním alebo pod ním.
 *   Štítok v Home Assistantovi: HUD satelit (hud_satelit).
 *   LEN NA POZERANIE: štítok HUD satelit info (hud_satelit_info) – satelit ukáže stav a ako dlho beží, tlačidlá nemá.
 *   Snímače (binary_sensor, sensor) sú také vždy. Hodí sa na to, čo sa z chodby ovládať nemá (čerpadlo, dúchadlo).
 *   PREHĽAD OBLASTI: ťuknutie na satelit len na pozeranie otvorí okno jeho oblasti z Home Assistanta (napr. Čistička):
 *   veta o stave, ku každému satelitu oblasti či beží, koľko bežal dnes, pás posledných 24 hodín a stĺpce za 10 dní
 *   (riedke behy počtom spustení, dlhé behy hodinami), dole kontrolky stráženia (entity oblasti so štítkom stupňa).
 *   Otvára sa aj dlaždicou oblasti v okne Obsluha a hlasom. Okno nič neovláda. História siaha tak ďaleko, ako ju drží HA.
 *   LIMIT BEHU: štítok HUD limit 20 min (hud_limit_20_min, číslo je ľubovoľné) – po toľkých minútach satelit
 *   zmení farbu na výstražnú a napíše „Beží pridlho“. Hlášku a správu na telefón má na starosti Home Assistant.
 *   satellites: false               # celú funkciu vypnúť; inak voliteľné doladenie:
 *   satellites:
 *     media: auto                   # auto = prehrávače Music Assistanta · false · alebo zoznam entít media_player
 *     lights: auto                  # auto = všetky svetlá · false · alebo zoznam entít light
 *     lights_group: 2               # od koľkých zapnutých svetiel sú jeden satelit „Svetlá“ · false = nikdy
 *     label: hud_satelit            # iný štítok, alebo false = štítky nečítať
 *     info_label: hud_satelit_info  # štítok satelitu len na pozeranie; false = nečítať
 *     readonly: [switch.x]          # len na pozeranie bez štítku
 *     limits: { binary_sensor.x: 20 }   # limit behu v minútach bez štítku
 *     entities: [vacuum.x, { entity: climate.sauna, name: Sauna }]   # doplnenie k štítkom; pri vysávači aj room: a progress:
 *     names: { vacuum.x: Rudolf }   # meno do popisu („Rudolf vysáva“)
 *     rooms: { Bedroom: Detská izba }   # preklad názvov miestností z mapy vysávača
 *     period: 240                   # sekúnd na jeden obeh; 0 = satelity stoja
 *     pause_minutes: 10             # ako dlho ostane satelit pozastavenej hudby
 *     volume_step: 3                # krok hlasitosti v percentách
 *
 * HLASOVÉ POVELY, KTORÉ VYBAVÍ KARTA SAMA (ostatné idú do Assistu)
 *   "ukáž kameru 3" / "kamera päť" / "ukáž parkovisko"   → živý obraz kamery
 *   "ukáž kamery"                                         → všetky kamery naživo v mriežke, ťuknutím vyberieš
 *   "ukáž terasu" / "kamera na bazén" / "otoč kameru na dvor" → kamera s otáčaním sa natočí na uloženú predvoľbu
 *   "stav domu" / "čo sa deje" / "upozornenia"            → prehľad stavovej hlášky
 *   "ukáž čističku" / "stav čističky" / "čistička"        → prehľad oblasti (oblasť so satelitom len na pozeranie)
 *   "aká je predpoveď" / "ako bude zajtra" / "bude v sobotu pršať" / "ako bude večer" / "predpoveď na týždeň"
 *                                                         → predpoveď z entity weather (text aj hlasom)
 *   Obraz kamery zavrieš ťuknutím alebo krížikom, inak sa zavrie sám po camera_seconds.
 *   HOVOR CEZ KAMERU: ak Home Assistant (od 2026.11, Labs „Two-way audio“) hlási pri kamere obojsmerný zvuk, je dole
 *   v obraze tlačidlo mikrofónu. Ťuknutie spustí mikrofón smerom von aj zvuk od kamery, ďalšie ťuknutie hovor ukončí.
 *   Počas hovoru sa okno samo nezavrie a ťuknutie do obrazu ho nezavrie. Treba adresu https.
 *
 * HUDBA: okno „Prehrať hudbu“ ukáže obľúbené rádiá a playlisty (obľúbené toho používateľa Music Assistanta, ktorý sa volá ako prihlásený
 *   používateľ HA, alebo menu.music.username); tlačidlo „Celá knižnica“ v tom istom okne otvorí
 *   knižnicu Music Assistanta (playlisty, albumy, interpreti, skladby, rádiá) s hľadaním. Ťuknutie prehrá na zvolenom prehrávači.
 *
 * OBSLUŽNÉ OKNO: ťuknutie na stavovú hlášku otvorí okno „Obsluha“ (ako ostatné okná): čo práve niečo hlási, posledné udalosti za 24 hodín,
 *   prehľady oblastí, tichý režim a hlasitosť odpovedí, jas obrazovky (tablet s Fully Kiosk), načítať znova, menu HA, verzia a výkon.
 *   Správca tam má tlačidlo „Aktualizovať kartu“: vyžiada v obchode HA (Marketplace, staršie HACS) nové údaje o repozitári karty,
 *   a keď je novšia verzia, nainštaluje ju akciou update.install, overí a stránku načíta znova. Netreba na to otvárať obchod.
 *   Správca tam má aj prepínač „Claude: len na čítanie“ (voľba read_only servera MCP); vrátenie práva meniť treba potvrdiť druhým ťuknutím.
 *   Stav sa číta z toho, čo Home Assistant AI naozaj dáva (zoznam nástrojov na /api/mcp), a po prepnutí sa tým istým overí.
 *   Home Assistant prepne okamžite. Claude však v už otvorenom rozhovore ostáva pri nástrojoch, s ktorými rozhovor začal, a zoznam
 *   nástrojov konektora si pamätá (až okolo 2 hodín): po povolení zmien ich uvidí nový rozhovor po obnovení zoznamu
 *   (Claude → Konektory → konektor → ⋮ → Refresh tools list). Zapnutie čítania platí hneď, zmeny vtedy odmietne Home Assistant.
 *
 * ČASOVAČ
 *   „Nastav časovač na 10 minút“, „nastav časovač cestoviny na 8 minút“, „pripomeň mi o pol hodiny vypnúť rúru“, „koľko zostáva“,
 *   „pridaj 5 minút“, „zmeň časovač na 15 minút“, „pozastav časovač“, „zruš časovač 2“ vybaví karta sama. Samotné „Nastav časovač“:
 *   Orb sa opýta „Na ako dlho?“ a hneď počúva odpoveď („desať minút“, „desať minút cestoviny“); keď nikto neodpovie, otvorí okno Časovač.
 *   Okno otvorí aj „ukáž časovač“ a ponuka bez hlasu. Názov je ľubovoľný a nepovinný; bez neho je to Časovač 1, Časovač 2…
 *   Odpočet beží v Home Assistantovi (pomocníci timer.hud_casovac_1 až 4, prežije aj reštart HA) a na dráhe je satelit s časom:
 *   −1, pauza, +1, +5 minút, zrušiť.
 *   Keď čas vyprší, zvoní a svieti na každom zariadení, ktoré má kartu práve otvorenú; stíšenie na jednom platí pre všetky.
 *   Pomocníkov si pri prvom použití založí karta sama (účet správcu).
 *   timers: false                   # časovač vypnúť; inak voliteľne:
 *   timers:
 *     max: 4                        # koľko časovačov naraz
 *     sound: true                   # false = bez zvonenia, len obraz
 *     tick: true                    # jemné tikanie, kým časovač beží; false = nikdy. Každé zariadenie si ho vypne v okne Časovač
 *                                   # alebo povelom „vypni tikanie“; v tichom režime, pri počúvaní, odpovedi a hovore netiká
 *     entities: []                  # ďalšie vlastné entity timer.*
 *   V tichom režime zvoní potichu a kratšie.
 *
 * DRUHÁ VRSTVA (ponuka bez hlasu)
 *   Tlačidlo vpravo hore (ikona entity so satelitmi): body sa čiastočne rozídu, zachvejú a zamrznú s mikropohybom. Okolo entity vystúpia vodiace
 *   satelity „Chcem prehrať hudbu / zapnúť, vypnúť / vysávať / predpoveď počasia / vidieť kamery“. Ťuknutie na satelit
 *   otvorí okno v ráme kamery, ťuknutie inde ponuku zavrie. Bežiace činnosti (prvá vrstva) počas ponuky ustúpia.
 *   Na malej obrazovke sú satelity ponuky navlečené na vodítku pod entitou (popisy striedavo vpravo a vľavo)
 *   a údaje pod nimi na ten čas zhasnú.
 *   Hudba: obľúbené rádiá a playlisty z Music Assistanta podľa počtu prehratí a výber prehrávača.
 *   Zapnúť / vypnúť: entity so štítkom; miestnosti sú posuvný pás do strany so záložkami, radené podľa toho,
 *   koľkokrát sa za 14 dní zapli.
 *   Vysávať: celý dom alebo miestnosti priradené k oblastiam pri entite vysávača; počas behu pauza a dok.
 *   Predpoveď: teraz s údajmi okolo (vlhkosť, vietor, tlak, zrážky, slnko), krivka teploty na 24 hodín a 7 dní
 *   s pruhmi teplôt; otvorí sa aj pri hlasovej predpovedi.
 *   Okná sú matné sklo s leskom a oblými rohmi (glass: false = plné pozadie).
 *   Živý obraz ide cez prehrávač Home Assistanta (WebRTC, záložne HLS); v hlavičke okna je napísané, čím práve ide.
 *   V mriežke sa kamery pripájajú postupne; kde živý obraz do 10 s nenabehne, ukáže sa fotka a obnovuje sa.
 *   Kamera s otáčaním má pod obrazom uložené predvoľby a šípky (držanie = pohyb, pustenie = stop).
 *
 * REAKCIE ENTITY
 *   dotyk            → od miesta dotyku prebehne po guli vlna
 *   povel prijatý    → body sa zoradia do prstencov a entita sa roztočí
 *   nerozumie        → entita sa zavrtí zo strany na stranu a zoranžovie
 *   okno kamery      → body odletia z gule a vytvoria obrys okna; pri zatvorení sa vrátia
 *   nové hlásenie    → entita sa krátko rozvlní
 *   trvajúce hlásenie → nepokoj podľa stupňa (pozri STAVOVÁ HLÁŠKA)
 *   nový satelit     → z miesta, kde vodítko opúšťa guľu, prebehne vlna
 *
 * ROZLOŽENIE
 *   Široká obrazovka (tablet na šírku, monitor, rozložený telefón): údaje vľavo, entita vpravo.
 *   Úzka alebo vysoká obrazovka (telefón, tablet na výšku): entita hore, údaje pod ňou; mierka sa
 *   prispôsobí tak, aby sa všetko zmestilo bez posúvania. Až keď by bol text primalý, stránka sa posúva.
 *   (pri animations: false sa okno otvára a zatvára okamžite)
 */
(() => {
  const VERSION = '2.38.3';
  // lokálne povely karty: číslovky, slovesá ovládania (tie patria asistentovi) a výplňové slová
  const HUD_NUM_WORDS = [[/^(jedn|prv)/, 1], [/^(dva|dve(?!r)|dvoj|druh)/, 2], [/^(tri|troj|tret)/, 3], [/^(styr|stvor|stvrt)/, 4], [/^(pat|piat)/, 5],
    [/^(sest|siest)/, 6], [/^(sedem|sedm|siedm)/, 7], [/^(osem|osm)/, 8], [/^(devat|deviat)/, 9]];
  const HUD_CONTROL_RE = /^(zapn|vypn|rozsviet|zasviet|zazn|zhasn|zahas|nastav|stlm|odtlm|je|su|ak[yaeo]|kolko|ktor)/;
  const HUD_CAM_VERB_RE = /^(ukaz|zobraz|pozri|pust|otvor|zavri|zatvor|skry|schovaj|zrus|daj|chcem)/;
  const HUD_FILL_RE = /^(mi|nam|prosim|to|ta|tu|tam|sem|cislo|c|obraz|okno|zaber|pohlad|nahlad|zivo|nazivo|live|vsetky|vsetkych|vsetko|vidiet|je|su|a|aj|na|v|vo|z|zo|pri|pred|za|od|do|u|s|so|k|ku)$/;
  const hudNorm = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,!?;:"'()\u201e\u201c\u201d]/g, ' ').replace(/\s+/g, ' ').trim();

  /* ---------- predpoveď počasia: povel vybaví karta z weather.get_forecasts ---------- */
  const HUD_WX_COND = {   // [po označení dňa, skrátene]
    sunny: ['bude slnečno', 'slnečno'], 'clear-night': ['bude jasno', 'jasno'], partlycloudy: ['bude polooblačno', 'polooblačno'],
    cloudy: ['bude zamračené', 'zamračené'], fog: ['bude hmlisto', 'hmla'], rainy: ['bude pršať', 'dážď'], pouring: ['bude husto pršať', 'silný dážď'],
    snowy: ['bude snežiť', 'sneženie'], 'snowy-rainy': ['bude dážď so snehom', 'dážď so snehom'], lightning: ['budú búrky', 'búrky'],
    'lightning-rainy': ['budú búrky s dažďom', 'búrky s dažďom'], hail: ['budú krúpy', 'krúpy'], windy: ['bude veterno', 'veterno'],
    'windy-variant': ['bude veterno a oblačno', 'veterno a oblačno'], exceptional: ['bude mimoriadne počasie', 'mimoriadne počasie'],
  };
  const HUD_WX_WET = new Set(['rainy', 'pouring', 'snowy', 'snowy-rainy', 'lightning-rainy', 'hail']);
  const HUD_WX_SNOW = new Set(['snowy', 'snowy-rainy']);
  const HUD_WX_DOW = [[/^nedel/, 0], [/^pondel/, 1], [/^utor/, 2], [/^stred/, 3], [/^stvrt/, 4], [/^piat/, 5], [/^sobot/, 6]];
  const HUD_WX_DAY_IN = ['V nedeľu', 'V pondelok', 'V utorok', 'V stredu', 'Vo štvrtok', 'V piatok', 'V sobotu'];
  const HUD_WX_DAY = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota'];
  const HUD_WX_PART = [   // [výraz, ako sa povie, od hodiny, do hodiny (nad 24 = cez polnoc)]
    [/\b(rano|rana)\b/, 'ráno', 6, 10], [/\b(dopoludnia|doobeda|predpoludnim)\b/, 'dopoludnia', 9, 12],
    [/\b(na obed|cez obed|napoludnie)\b/, 'na obed', 11, 14], [/\b(popoludni|poobede|odpoludnia)\b/, 'popoludní', 12, 18],
    [/\b(vecer|podvecer)\b/, 'večer', 18, 22], [/\b(v noci|cez noc|noc|nocou)\b/, 'v noci', 22, 30],
  ];

  /* Je veta otázkou na predpoveď? Vráti, na ktoré dni a časť dňa sa pýta, inak null (veta ide ďalej asistentovi). */
  function hudForecastQuery(text, now) {
    const n = hudNorm(text);
    if (!n) return null;
    const fc = /\bpredpoved/.test(n);
    const control = /^(zapn|vypn|rozsviet|zasviet|zazn|zhasn|zahas|nastav|stlm|odtlm|otvor|zatvor|zavri|spust|povysav|vysav|uprac|pridaj|pripis|odskrtni|vrat|posli|pozastav|pokracuj|prehraj|zrus)/.test(n);
    const indoor = /\b(obyvack|spaln|kuchyn|chodb|komor|satnik|izb[aeu]|kupeln|v dome|doma|termostat)/.test(n);
    const wx = /\b(pocasi|prsat|prsi|zrazk|dazd|lejak|snezit|snezi|sneh|mrznut|mraz|burk|vietor|fukat|veterno|slnecn|slnko|jasno|oblacn|zamracen|hmla|hmlist|teplo|teplot|stupnov|zima|chladno|pekne|skared|mokro|vonku)/.test(n);
    const fut = /\b(bude|budu|ma byt|maju byt)\b/.test(n);
    const days = new Set();
    let named = false;
    const pozajtra = /\bpozajtra\b/.test(n);
    if (pozajtra) days.add(2);
    if (/\bzajtra\b/.test(n)) days.add(1);
    if (/\b(dnes|dneska)\b/.test(n)) days.add(0);
    const dow = now.getDay();
    for (const w of n.split(' ')) for (const [re, d] of HUD_WX_DOW) if (re.test(w)) { days.add((d - dow + 7) % 7); named = true; }
    if (/\bvikend/.test(n)) {
      if (dow === 0) days.add(0);
      else { days.add(6 - dow); days.add(7 - dow); }
      named = true;
    }
    const all = /\b(tyzden|tyzdn|najblizsie dni|najblizsich dn|dalsie dni|dalsich dn|nasledujuce dni|nasledujucich dn|viac dni|niekolko dni|dlhodob)/.test(n);
    let part = null;
    for (const p of HUD_WX_PART) if (p[0].test(n)) { part = { label: p[1], from: p[2], to: p[3] }; break; }
    // samotné „dnes“ nestačí: „aké je dnes počasie“ je otázka na aktuálny stav a tú vie asistent
    const strong = all || !!part || named || [...days].some((d) => d !== 0);
    const ok = fc || (!control && !indoor && ((wx && (fut || strong)) || (/\bako (to )?(bude|ma byt)\b/.test(n) && strong)));
    if (!ok) return null;
    const ask = /\b(prsat|prsi|dazd|zrazk|lejak|mokro)/.test(n) ? 'rain' : /\b(snezit|snezi|sneh)/.test(n) ? 'snow' : /\b(mrznut|mraz)/.test(n) ? 'frost' : null;
    return { days: all ? 'all' : [...days].sort((a, b) => a - b), part, ask, pozajtra };
  }

  /* Z dát predpovede zloží odpoveď: text na obrazovku a text na prečítanie. null = dáta nie sú. */
  function hudForecastText(q, daily, hourly, now, attrs) {
    const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    const dayAt = (o) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + o);
    const byDay = {};
    for (const f of daily || []) {
      const d = new Date(f.datetime);
      if (!Number.isNaN(d.getTime())) byDay[key(d)] = f;
    }
    const avail = [];
    for (let o = 0; o < 14; o++) if (byDay[key(dayAt(o))]) avail.push(o);
    const kmh = !attrs || !attrs.wind_speed_unit || attrs.wind_speed_unit === 'km/h';
    const num = (v) => { const r = Math.round(v); return r < 0 ? `mínus ${-r}` : `${Math.abs(r)}`; };
    const unitGen = (v) => (Math.abs(Math.round(v)) === 1 ? 'stupňa' : 'stupňov');
    const unitNom = (v) => { const a = Math.abs(Math.round(v)); return a === 1 ? 'stupeň' : a >= 2 && a <= 4 ? 'stupne' : 'stupňov'; };
    const same = (lo, hi) => lo == null || Math.round(lo) === Math.round(hi);
    const temps = (lo, hi) => (same(lo, hi) ? `okolo ${num(hi)} ${unitGen(hi)}` : `od ${num(lo)} do ${num(hi)} ${unitGen(hi)}`);
    const tempsShort = (lo, hi) => (same(lo, hi) ? `${num(hi)} ${unitNom(hi)}` : `${num(lo)} až ${num(hi)} ${unitNom(hi)}`);
    const mm = (p) => { const r = Math.round(p); return `${r} ${r === 1 ? 'milimeter' : r >= 2 && r <= 4 ? 'milimetre' : 'milimetrov'}`; };
    const rain = (p) => (p == null ? '' : p < 0.3 ? ', bez zrážok' : p < 1 ? ', zrážok do 1 milimetra' : `, zrážky asi ${mm(p)}`);
    const wind = (w) => (kmh && w != null && w >= 40 ? `, vietor do ${Math.round(w)} kilometrov za hodinu` : '');
    const cond = (c, short) => (HUD_WX_COND[c] || ['bude premenlivo', 'premenlivo'])[short ? 1 : 0];
    const full = (label, it) => `${label} ${cond(it.c)}, ${temps(it.lo, it.hi)}${rain(it.p)}${wind(it.w)}.`;
    const yesNo = (it) => {
      if (!q.ask) return '';
      const yes = q.ask === 'rain' ? HUD_WX_WET.has(it.c) || (it.p != null && it.p >= 0.3) : q.ask === 'snow' ? HUD_WX_SNOW.has(it.c) : it.lo != null && it.lo < 0;
      return yes ? 'Áno. ' : 'Nie. ';
    };
    const label = (o) => (o === 0 ? 'Dnes' : o === 1 ? 'Zajtra' : o === 2 && q.pozajtra ? 'Pozajtra' : HUD_WX_DAY_IN[dayAt(o).getDay()]);
    const ofDay = (o) => { const f = byDay[key(dayAt(o))]; return { c: f.condition, lo: f.templow, hi: f.temperature, p: f.precipitation, w: f.wind_speed }; };

    let offs = q.days === 'all' ? avail.slice() : q.days.length ? q.days.slice() : [0, 1];
    if (q.part) {
      // časť dňa z hodinovej predpovede; bez dňa sa berie najbližšia taká časť
      let o = Array.isArray(q.days) && q.days.length ? q.days[0] : null;
      const h = now.getHours();
      let { from, to } = q.part;
      if (o == null) {
        if (to > 24) { o = 0; if (h < 6) { from = h; to = 6; } }
        else o = h < to - 1 ? 0 : 1;
      }
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + o, from);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + o, to);
      const rows = (hourly || []).filter((f) => { const t = new Date(f.datetime); return t >= start && t < end && t.getTime() > now.getTime() - 3600000; });
      if (rows.length) {
        const count = {};
        for (const f of rows) count[f.condition] = (count[f.condition] || 0) + 1;
        const top = (list) => list.sort((a, b) => count[b] - count[a])[0];
        const wet = Object.keys(count).filter((c) => HUD_WX_WET.has(c));
        const wetHours = wet.reduce((a, c) => a + count[c], 0);
        const t = rows.map((f) => f.temperature).filter((v) => v != null);
        const it = {
          c: wetHours * 4 >= rows.length ? top(wet) : top(Object.keys(count)),
          lo: t.length ? Math.min(...t) : null, hi: t.length ? Math.max(...t) : null,
          p: rows.reduce((a, f) => a + (f.precipitation || 0), 0),
          w: Math.max(...rows.map((f) => f.wind_speed || 0)),
        };
        if (it.hi == null) return null;
        const text = `${yesNo(it)}${label(o)} ${q.part.label} ${cond(it.c)}, ${temps(it.lo, it.hi)}${rain(it.p)}${wind(it.w)}.`;
        return { ok: true, text, speech: text };
      }
      offs = [o];
    }
    if (!avail.length) return null;
    offs = offs.filter((o) => avail.includes(o));
    if (!offs.length) {
      const n = avail.length;
      const text = `Predpoveď mám len na ${n} ${n === 1 ? 'deň' : n <= 4 ? 'dni' : 'dní'} dopredu.`;
      return { ok: false, text, speech: text };
    }
    if (offs.length <= 2) {
      const text = offs.map((o) => full(label(o), ofDay(o))).join(' ');
      // otázka áno/nie: pri jednom dni „Áno.“ / „Nie.“, pri dvoch „Dnes nie, zajtra áno.“
      let lead = '';
      if (q.ask && offs.length === 1) lead = yesNo(ofDay(offs[0]));
      else if (q.ask) {
        const parts = offs.map((o) => `${label(o)} ${yesNo(ofDay(o)).startsWith('Á') ? 'áno' : 'nie'}`);
        lead = `${parts[0]}, ${parts[1].charAt(0).toLowerCase()}${parts[1].slice(1)}. `;
      }
      return { ok: true, text: lead + text, speech: lead + text };
    }
    const sign = (v) => { const r = Math.round(v); return r < 0 ? `\u2212${-r}` : `${Math.abs(r)}`; };
    const show = [];
    const say = [];
    for (const o of offs.slice(0, 7)) {
      const it = ofDay(o);
      const name = o === 0 ? 'Dnes' : o === 1 ? 'Zajtra' : HUD_WX_DAY[dayAt(o).getDay()];
      const wet = it.p != null && it.p >= 1;
      show.push(`${name}: ${cond(it.c, true)}, ${same(it.lo, it.hi) ? sign(it.hi) : `${sign(it.lo)} až ${sign(it.hi)}`} °C${wet ? `, ${Math.round(it.p)} mm` : ''}`);
      say.push(`${name}: ${cond(it.c, true)}, ${tempsShort(it.lo, it.hi)}${wet ? `, zrážky ${mm(it.p)}` : ''}.`);
    }
    return { ok: true, text: show.join('\n'), speech: say.join(' ') };
  }

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const eo = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const eio = (x) => {
    const v = clamp(x, 0, 1);
    return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
  };
  const env = (age, rise, hold, fall) => (age < 0 ? 0 : age < rise ? age / rise : age < rise + hold ? 1 : clamp(1 - (age - rise - hold) / fall, 0, 1));
  const asEnt = (x) => (typeof x === 'string' ? { entity: x } : x || {});
  const ACTIVE = new Set(['on', 'open', 'opening', 'unlocked', 'jammed', 'triggered', 'home', 'playing', 'error']);
  const unavailable = (st) => !st || st.state === 'unavailable' || st.state === 'unknown';
  const isActive = (st) => !unavailable(st) && ACTIVE.has(st.state);
  // stupne stavovej hlášky: oznam, upozornenie, výstraha, poplach
  const LEVELS = { info: 1, notice: 2, serious: 3, alert: 4 };
  const LEVEL_ALIAS = {
    info: 'info', oznam: 'info', notice: 'notice', upozornenie: 'notice', warn: 'notice', warning: 'notice',
    serious: 'serious', vystraha: 'serious', 'výstraha': 'serious', alert: 'alert', poplach: 'alert', alarm: 'alert',
  };
  // štítky Home Assistanta, ktorými sa entite určuje stupeň
  // Čo spúšťač kamery videl naposledy, po celý život stránky. Home Assistant po prerušenom spojení (tablet zaspal,
  // reštart) stavia karty nanovo; nová karta tak nadviaže tam, kde stará skončila, a okno neotvorí dvakrát.
  const HUD_TRIG = new Map();

  // Kiosk: kto práve drží skrytú lištu (pri prestavbe dashboardu sa stará a nová karta na chvíľu stretnú)
  const HUD_KIOSK = { owner: null };
  const HUD_MENU_SECONDS = 120;
  const HUD_MENU_RE = /\b(bocn\w* (menu|panel\w*|list\w*)|hlavn\w* menu|horn\w* list\w*|menu)\b/;
  const HUD_MENU_SHOW_RE = /\b(zobraz|ukaz|otvor|vysun|vrat|zapni|daj)\b/;
  const HUD_MENU_HIDE_RE = /\b(skry|schovaj|zavri|zatvor|zasun|vypni|zrus)\b/;

  const LEVEL_LABELS = { info: 'hud_oznam', notice: 'hud_upozornenie', serious: 'hud_vystraha', alert: 'hud_poplach' };
  // nepokoj entity podľa stupňa: sila pohybu, sila zafarbenia, spôsob (D maják, C rozpad)
  const UNREST = { info: [0.18, 0, 'D'], notice: [0.38, 0.97, 'D'], serious: [0.68, 0.99, 'CD'], alert: [1, 1, 'CD'] };
  // predvoľba stupňa podľa typu entity, keď nemá štítok ani nastavenie
  const SAFETY = new Set(['moisture', 'smoke', 'gas', 'carbon_monoxide', 'safety', 'problem', 'tamper', 'heat']);
  const CALM = new Set(['light', 'switch', 'media_player', 'fan', 'input_boolean']);

  /* Farebné palety (theme). Jednotlivé farby sa dajú v nastavení prepísať:
     accent, warn, notice, serious, alert, background, background2, text. */
  const THEMES = {
    // kašmír a zem (predvolená): hlinené pozadie, kašmírové písmo a entita
    kasmir: { accent: '#ecd0aa', warn: '#e8925d', notice: '#ffc83d', serious: '#f47f33', alert: '#f04e53', background: '#2c231c', background2: '#43352a', text: '#f6ecdd' },
    // tmavší a svetlejší odtieň tej istej palety, medená entita
    'kasmir-tmavy': { accent: '#e6c8a0', warn: '#e08a55', notice: '#ffc83d', serious: '#f07a2e', alert: '#ee4a4f', background: '#1a1410', background2: '#2a2019', text: '#f2e6d6' },
    'kasmir-taupe': { accent: '#f3dcb8', warn: '#f0a070', notice: '#ffd04a', serious: '#ff8a3d', alert: '#ff5a5f', background: '#4a3c31', background2: '#6b5747', text: '#fff6e8' },
    'kasmir-med': { accent: '#e2a56b', warn: '#f0c56a', notice: '#ffd23f', serious: '#f4722b', alert: '#ee4a4f', background: '#1a1410', background2: '#2b1f17', text: '#f2e6d6' },
    // pôvodný vzhľad: studená modrozelená na takmer čiernej
    hud: { accent: '#36e3ff', warn: '#ffb547', notice: '#ffd24a', serious: '#ff8a3a', alert: '#ff4d5e', background: '#03080d', background2: '#03080d', text: '#c9f6ff' },
  };
  const THEME_VARS = { accent: '--hud-accent', warn: '--hud-warn', notice: '--hud-l2', serious: '--hud-l3', alert: '--hud-alert', background: '--hud-bg', background2: '--hud-bg2', text: '--hud-text' };
  const DEFAULT_THEME = 'kasmir';
  // farby pôvodnej palety, ktoré staršie nastavenia uvádzali výslovne; bez voľby theme sa berú ako nenastavené
  const LEGACY_COLORS = { accent: '#36e3ff', warn: '#ffb547' };

  const TEXT = {
    sk: {
      ok: 'Všetky systémy v poriadku', attention: 'Pozor', hint: 'Ťukni kamkoľvek a hovor',
      idle: 'Pripravený', listening: 'Počúvam', thinking: 'Spracúvam', speaking: 'Odpovedám', error: 'Chyba',
      accept: 'Rozumiem', deny: 'Nerozumiem',
      micWait: 'Zapínam mikrofón',
      listenHint: 'Hovor. Keď skončíš, počkaj alebo ťukni.',
      noText: 'Nič som nepočul. Ťukni a skús to znova.',
      noMic: 'Mikrofón nie je dostupný. Otváram okno Assist.',
      micDenied: 'Prehliadač nepovolil mikrofón. Otváram okno Assist.',
      timeout: 'Asistent neodpovedal včas. Skús to znova.',
      agentFail: 'Asistent teraz neodpovedá. Skús to znova.',
      noForecast: 'Predpoveď sa nepodarilo načítať.',
      today: 'dnes', tomorrow: 'zajtra', inDays: (n) => `za ${n} ${n >= 2 && n <= 4 ? 'dni' : 'dní'}`,
      menuShown: 'Menu a horná lišta sú zobrazené.', menuHidden: 'Menu a horná lišta sú skryté.',
      menuShow: 'Zobraziť menu a lištu HA', menuHide: 'Skryť menu a lištu HA',
      svcTitle: 'Obsluha', svcAlerts: 'Upozornenia', svcOk: 'Všetko v poriadku', svcWatch: (n) => `stráži sa ${n} ${n === 1 ? 'vec' : n >= 2 && n <= 4 ? 'veci' : 'vecí'}`,
      svcEvents: 'Posledné udalosti', svcNoEvents: 'Za posledných 24 hodín nič.', svcEvErr: 'História nie je dostupná.', svcToday: 'dnes', svcYday: 'včera', svcShort: 'chvíľu',
      svcVoice: 'Hlas', svcVol: 'Hlasitosť odpovedí', svcDevice: 'Toto zariadenie', svcBright: 'Jas obrazovky', svcReload: 'Načítať znova',
      svcVer: (v) => `Karta ${v}`, svcCurrent: 'aktuálna', svcOld: (v) => `v Home Assistantovi je už ${v}, načítaj znova`, svcMenuShow: 'Zobraziť menu HA', svcMenuHide: 'Skryť menu HA',
      tmName: 'Časovač', tmPh: (n) => `Názov (inak ${n})`, tmLabel: 'Názov časovača', tmNew: 'Nový časovač', tmRun: 'Beží', tmMin: 'min', tmNone: 'Žiadny časovač nebeží.',
      tmGo: (d) => `Spustiť · ${d}`, tmCount: (n) => (n === 1 ? '1 beží' : n < 5 ? `${n} bežia` : `${n} beží`), tmEndAt: (h) => `koniec o ${h}`, tmPaused: 'pozastavený',
      tmTip: 'Hlasom: „Nastav časovač“, „Nastav časovač cestoviny na 10 minút“, „Koľko zostáva?“, „Zruš časovač 1“.',
      tmTick: 'Tikanie', tmTickOn: 'Jemne tiká, kým časovač beží', tmTickOff: 'Na tomto zariadení vypnuté', tmTickSay: (on) => (on ? 'Tikanie je zapnuté.' : 'Tikanie je vypnuté.'),
      tmUp: 'Čas vypršal', tmUpRow: (n) => `${n}: čas vypršal`, tmUpSay: (n) => `${n}: čas vypršal. Ťukni kamkoľvek a stíšiš ho.`, tmLess: 'Menej', tmMore: 'Viac',
      tmStarted: (n, d, h) => `${n}: ${d}, koniec o ${h}.`,
      tmLeft: (n, d, p) => `${n}: ešte ${d}${p ? ', pozastavený' : ''}.`, tmCancelled: (n) => `${n}: zrušené.`, tmAllCancelled: 'Všetky časovače sú zrušené.',
      tmChanged: (n, d) => `${n}: ešte ${d}.`, tmPausedSay: (n, d) => `${n}: pozastavený, ostáva ${d}.`, tmResumed: (n, d) => `${n}: pokračuje, ešte ${d}.`,
      tmWhich: (l) => `Ktorý myslíš? ${l}.`, tmOr: (l) => `Ktorý myslíš? ${l.slice(0, -1).join(', ')}, alebo ${l[l.length - 1]}?`, tmWhichNo: 'Nerozumel som, ktorý. Povedz to celé, napríklad „zruš časovač 1“.',
      tmMiss: (n, l) => `Časovač ${n} nebeží.${l ? ` Beží ${l}.` : ''}`, tmDrop: 'Dobre, nechávam tak.',
      tmAsk: (n) => (n ? `${n}: na ako dlho?` : 'Na ako dlho? Môžeš pridať aj názov.'), tmAskSay: (n) => (n ? `${n}: na ako dlho?` : 'Na ako dlho?'), tmAgain: 'Nerozumel som. Povedz napríklad „desať minút“.', tmShort: 'Toľko už uberať nejde.',
      tmFull: (n) => `Naraz môže bežať najviac ${n}. Najprv niektorý zruš.`, tmAdmin: 'Prvý časovač musí založiť účet správcu.', tmFail: 'Časovač sa nepodarilo spustiť.', tmActFail: 'Home Assistant povel neprijal.',
      updBtn: 'Aktualizovať kartu', updCheck: 'Zisťujem novú verziu…', updInstall: (v) => `Inštalujem ${v}…`, updDone: (v) => `Nainštalovaná ${v}, načítavam znova…`,
      updReload: (v) => `V Home Assistantovi je už ${v}, načítavam znova…`, updCurrent: (v) => `Novšia verzia nie je, karta ${v} je aktuálna`,
      updFail: (m) => `Aktualizácia sa nepodarila${m ? `: ${m}` : ''}`, updNoStore: 'karta nie je nainštalovaná cez obchod Home Assistanta', updVerify: 'Home Assistant inštaláciu nepotvrdil',
      svcOverview: 'Prehľad', svcSince: (hm) => `od ${hm}`, menuBtn: 'Ručná ponuka',
      aiTitle: 'Prístup AI', aiName: 'Claude: len na čítanie', aiOn: 'Zapnuté · AI v dome nič nezmení', aiOff: 'Vypnuté · AI môže ovládať a meniť nastavenia',
      aiAsk: 'Povoliť AI zmeny v dome? Ťukni znova na potvrdenie.', aiBusy: 'Prepínam…', aiFail: 'Nepodarilo sa prepnúť',
      aiNoteOff: (m) => `${m && m.all != null ? `Home Assistant prepol hneď (nástrojov ${m.all}, na zmeny ${m.write}). ` : ''}Otvorený rozhovor s Claude ostáva pri starých nástrojoch. Nové uvidí nový rozhovor po obnovení zoznamu: Claude → Konektory → konektor → ⋮ → Refresh tools list.`,
      quietName: 'Tichý režim', quietOn: (hm) => (hm ? `Zapnutý do ${hm} · odpovede len písomne` : 'Zapnutý · odpovede len písomne'),
      quietOff: (hm) => (hm ? `Vypnutý · sám sa zapne o ${hm}` : 'Vypnutý'), quietSayOn: 'Tichý režim je zapnutý. Odpovedám len písomne.', quietSayOff: 'Tichý režim je vypnutý.',
      talkStart: 'Hovoriť', talkStartSub: 'Ťukni a hovor s návštevou', talkWait: 'Spájam…', talkWaitSub: 'Mikrofón sa pripája', talkOn: 'Hovor beží', talkOnSub: 'Ťukni na ukončenie',
      talkEnd: 'Ukončiť hovor', talkDenied: 'Mikrofón nie je povolený', talkDeniedSub: 'Povoľ ho v nastaveniach prehliadača', talkFail: 'Hovor sa nepodaril', talkFailSub: 'Ťukni a skús to znova',
      talkInsecure: 'Hovor len cez https', talkInsecureSub: 'Otvor Home Assistant cez zabezpečenú adresu', talkTag: 'Hovor',
      allCams: 'Všetky kamery', camClose: 'Zavrieť okno', perf: (fps, pct, min) => `Výkon: ${fps} snímok/s${min == null ? '' : ` · najmenej ${min}`} · rozlíšenie ${pct} %`,
      holiday: 'Dnes je sviatok:',
      guideK: 'Chcem', guide: { music: 'prehrať hudbu', switch: 'zapnúť / vypnúť', vacuum: 'vysávať', weather: 'predpoveď počasia', cameras: 'vidieť kamery', timer: 'časovač' },
      menuPhase: 'Čo chceš?', menuFoot: 'Ťuknutie inde ponuku zavrie', menuHint: 'Ťukni na satelit. Ťuknutie inde ponuku zavrie.',
      winMusic: 'Prehrať hudbu', winWhere: 'Kde prehrať', winRadios: 'Rádiá', winPlaylists: 'Playlisty', winLoading: 'Načítavam…',
      winNoMusic: 'V Music Assistantovi nie sú obľúbené rádiá ani playlisty.', winMusicErr: 'Music Assistant neodpovedá.',
      winLibrary: 'Celá knižnica', winBack: 'Späť', winFind: 'Hľadať v knižnici', libNone: 'Nič sa nenašlo.', libErr: 'Knižnicu sa nepodarilo načítať.',
      libTabs: { playlist: 'Playlisty', album: 'Albumy', artist: 'Interpreti', track: 'Skladby', radio: 'Rádiá' },
      winSwitch: 'Zapnúť / vypnúť', winTop: 'Najčastejšie', winOther: 'Ostatné',
      winVacuum: 'Vysávať', winRooms: 'Miestnosti (bez výberu celý dom)', winAll: 'Vysávať celý dom', winSel: (n) => `Vysávať vybrané (${n})`,
      winPause: 'Pozastaviť', winResume: 'Pokračovať', winDock: 'Do doku', winVacErr: 'Vysávač povel neprijal.',
      winArea: 'prehľad', arOk: (n) => `Všetko v poriadku · stráži sa ${n} ${n === 1 ? 'stav' : n >= 2 && n <= 4 ? 'stavy' : 'stavov'}`, arRun: 'Beží', arLong: 'Beží pridlho', arIdle: 'Stojí',
      arToday: 'Dnes', arLast: 'naposledy', arYesterday: 'včera', arTodayAt: 'dnes', arDay: 'Posledných 24 hodín', arNow: 'teraz', arStarts: (d) => `Spustenia za deň · ${d} dní`, arHours: (d) => `Hodiny behu za deň · ${d} dní`,
      arWatch: 'Stráženie', arOkSay: 'všetko v poriadku', arNoHist: 'História nie je dostupná', arOpen: (n) => `Prehľad: ${n}`,
      winWeather: 'Predpoveď počasia', wxDays: '7 dní', wxHours: 'Najbližších 24 hodín', wxRain: 'Zrážky mm', wxWind: (u) => `Vietor ${u}`, wxWindNow: 'Vietor',
      wxHum: 'Vlhkosť', wxPres: 'Tlak', wxNow: 'Teraz', wxLegend: 'teplota · zrážky', wxRainDay: 'Zrážky dnes', wxRise: 'Východ slnka', wxSet: 'Západ slnka',
      wxDirs: ['S', 'SV', 'V', 'JV', 'J', 'JZ', 'Z', 'SZ'], wxToday: 'Dnes', wxTomorrow: 'Zajtra', wxErr: 'Predpoveď teraz nie je dostupná.',
      ptz: { left: 'Otočiť vľavo', right: 'Otočiť vpravo', up: 'Otočiť hore', down: 'Otočiť dole', zoom_in: 'Priblížiť', zoom_out: 'Oddialiť' }, camClosed: 'Kamera zatvorená.', noCam: (n) => `Kameru ${n} tu nemám.`, cam: 'Kamera',
      statusTitle: 'Stav domu', allOk: 'bez hlásení', count: (n) => (n === 1 ? '1 hlásenie' : `${n} ${n >= 2 && n <= 4 ? 'hlásenia' : 'hlásení'}`),
      noSignal: 'neodpovedá', missing: 'entita neexistuje', closeHint: 'Ťukni pre zatvorenie', justNow: 'práve teraz', since: 'od',
      noWatch: 'Karta zatiaľ nič nesleduje. Zariadenia doplníš v nastavení „alerts“.',
      satMusic: 'Hudba', satPaused: 'pozastavené', satVac: 'Vysávač', satOn: 'Beží', satLong: 'Beží pridlho', satOver: (d, lim) => `${d} · limit ${lim}`, satOpen: 'Ťuknutím rozbalíš ovládanie',
      satVolume: (n) => `Hlasitosť ${n}`, satTarget: (v) => `Cieľ ${v}`,
      satPlaying: 'Prehráva sa', satPausedT: 'Pozastavené', satLights: 'Svetlá', winLights: 'Svetlá',
      lightsOn: (n) => (n === 1 ? '1 svieti' : n >= 2 && n <= 4 ? `${n} svietia` : `${n} svieti`), lightsAllOff: 'Vypnúť všetky', lightFor: (d) => `svieti ${d}`, lightIsOff: 'vypnuté',
      lightToggle: (on) => (on ? 'Vypnúť' : 'Zapnúť'),
      satLight: 'Svetlo', satBri: (n) => `Jas ${n} %`, satDial: 'Šípkami alebo ťahaním po obvode zmeníš hodnotu',
      lightTone: { warm: 'teplá biela', neutral: 'neutrálna biela', cool: 'studená biela', white: 'biela' },
      lightHue: ['červená', 'oranžová', 'žltá', 'zelená', 'tyrkysová', 'modrá', 'fialová', 'ružová'],
      lightShort: { warm: 'Teplá', neutral: 'Neutrálna', cool: 'Studená', white: 'Biela', temp: 'Teplota', hue: 'Farba' },
      vacState: { cleaning: 'vysáva', returning: 'sa vracia do doku', paused: 'stojí', error: 'má problém' },
      satBtn: { play: 'Prehrať', pause: 'Pozastaviť', resume: 'Pokračovať', prev: 'Predošlá skladba', next: 'Ďalšia skladba', off: 'Vypnúť', vdn: 'Tichšie', vup: 'Hlasnejšie', dock: 'Poslať do doku', tm1: 'Ubrať minútu', tpause: 'Pozastaviť časovač', tplay: 'Pokračovať v odpočte', tp1: 'Pridať minútu', tp5: 'Pridať 5 minút', tx: 'Zrušiť časovač', tstop: 'Stíšiť', bri: 'Jas', temp: 'Teplota bielej', hue: 'Farba' },
      rooms: { 'living room': 'Obývačka', kitchen: 'Kuchyňa', bathroom: 'Kúpeľňa', 'master bedroom': 'Spálňa', wardrobe: 'Šatník', hall: 'Chodba', 'hall 1': 'Chodba',
        'hall 2': 'Chodba', corridor: 'Chodba', 'dining room': 'Jedáleň', study: 'Pracovňa', toilet: 'WC', balcony: 'Balkón' },
    },
    en: {
      ok: 'All systems nominal', attention: 'Attention', hint: 'Tap anywhere and speak',
      idle: 'Ready', listening: 'Listening', thinking: 'Working', speaking: 'Answering', error: 'Error',
      accept: 'Understood', deny: 'Not understood',
      micWait: 'Starting microphone',
      listenHint: 'Speak. When done, wait or tap.',
      noText: 'I did not hear anything. Tap and try again.',
      noMic: 'Microphone is not available. Opening the Assist dialog.',
      micDenied: 'The browser blocked the microphone. Opening the Assist dialog.',
      timeout: 'The assistant did not answer in time. Try again.',
      agentFail: 'The assistant is not answering right now. Try again.',
      today: 'today', tomorrow: 'tomorrow', inDays: (n) => `in ${n} days`,
      menuShown: 'The menu and header are shown.', menuHidden: 'The menu and header are hidden.',
      menuShow: 'Show the HA menu and header', menuHide: 'Hide the HA menu and header',
      svcTitle: 'Service', svcAlerts: 'Notices', svcOk: 'All good', svcWatch: (n) => `${n} ${n === 1 ? 'thing' : 'things'} watched`,
      svcEvents: 'Recent events', svcNoEvents: 'Nothing in the last 24 hours.', svcEvErr: 'History is not available.', svcToday: 'today', svcYday: 'yesterday', svcShort: 'a moment',
      svcVoice: 'Voice', svcVol: 'Answer volume', svcDevice: 'This device', svcBright: 'Screen brightness', svcReload: 'Reload',
      svcVer: (v) => `Card ${v}`, svcCurrent: 'up to date', svcOld: (v) => `Home Assistant already has ${v}, reload`, svcMenuShow: 'Show the HA menu', svcMenuHide: 'Hide the HA menu',
      tmName: 'Timer', tmPh: (n) => `Name (otherwise ${n})`, tmLabel: 'Timer name', tmNew: 'New timer', tmRun: 'Running', tmMin: 'min', tmNone: 'No timer is running.',
      tmGo: (d) => `Start · ${d}`, tmCount: (n) => `${n} running`, tmEndAt: (h) => `ends at ${h}`, tmPaused: 'paused',
      tmTip: 'A running timer circles the orb. Tap it to add time, pause or cancel.',
      tmTick: 'Ticking', tmTickOn: 'Ticks softly while a timer runs', tmTickOff: 'Off on this device', tmTickSay: (on) => (on ? 'Ticking is on.' : 'Ticking is off.'),
      tmUp: 'Time is up', tmUpRow: (n) => `${n}: time is up`, tmUpSay: (n) => `${n}: time is up. Tap anywhere to silence it.`, tmLess: 'Less', tmMore: 'More',
      tmStarted: (n, d, h) => `${n}: ${d}, ends at ${h}.`,
      tmLeft: (n, d, p) => `${n}: ${d} left${p ? ', paused' : ''}.`, tmCancelled: (n) => `${n}: cancelled.`, tmAllCancelled: 'All timers are cancelled.',
      tmChanged: (n, d) => `${n}: ${d} left.`, tmPausedSay: (n, d) => `${n}: paused, ${d} left.`, tmResumed: (n, d) => `${n}: running again, ${d} left.`,
      tmWhich: (l) => `Which one? ${l}.`, tmOr: (l) => `Which one? ${l.slice(0, -1).join(', ')} or ${l[l.length - 1]}?`, tmWhichNo: 'I did not get which one. Say the whole command.',
      tmMiss: (n, l) => `Timer ${n} is not running.${l ? ` Running: ${l}.` : ''}`, tmDrop: 'All right, never mind.',
      tmAsk: (n) => (n ? `${n}: for how long?` : 'For how long? You can add a name.'), tmAskSay: (n) => (n ? `${n}: for how long?` : 'For how long?'), tmAgain: 'I did not get that. Say, for example, “ten minutes”.', tmShort: 'That much cannot be taken off.',
      tmFull: (n) => `At most ${n} timers can run at once. Cancel one first.`, tmAdmin: 'The first timer has to be created by an administrator.', tmFail: 'The timer could not be started.', tmActFail: 'Home Assistant refused the command.',
      updBtn: 'Update the card', updCheck: 'Checking for a new version…', updInstall: (v) => `Installing ${v}…`, updDone: (v) => `Installed ${v}, reloading…`,
      updReload: (v) => `Home Assistant already has ${v}, reloading…`, updCurrent: (v) => `No newer version, card ${v} is up to date`,
      updFail: (m) => `The update failed${m ? `: ${m}` : ''}`, updNoStore: 'the card is not installed through the Home Assistant store', updVerify: 'Home Assistant did not confirm the install',
      svcOverview: 'Overview', svcSince: (hm) => `since ${hm}`, menuBtn: 'Manual menu',
      aiTitle: 'AI access', aiName: 'Claude: read-only', aiOn: 'On · AI cannot change anything at home', aiOff: 'Off · AI can control devices and change settings',
      aiAsk: 'Let AI make changes at home? Tap again to confirm.', aiBusy: 'Switching…', aiFail: 'Could not switch',
      aiNoteOff: (m) => `${m && m.all != null ? `Home Assistant switched at once (${m.all} tools, ${m.write} can change things). ` : ''}A Claude conversation that is already open keeps its old tools. A new conversation sees the new ones after you refresh the list: Claude → Connectors → the connector → ⋮ → Refresh tools list.`,
      quietName: 'Quiet mode', quietOn: (hm) => (hm ? `On until ${hm} · answers in writing only` : 'On · answers in writing only'),
      quietOff: (hm) => (hm ? `Off · turns on by itself at ${hm}` : 'Off'), quietSayOn: 'Quiet mode is on. I answer in writing only.', quietSayOff: 'Quiet mode is off.',
      talkStart: 'Talk', talkStartSub: 'Tap and talk to the visitor', talkWait: 'Connecting…', talkWaitSub: 'Starting the microphone', talkOn: 'Call is on', talkOnSub: 'Tap to end',
      talkEnd: 'End call', talkDenied: 'Microphone is blocked', talkDeniedSub: 'Allow it in the browser settings', talkFail: 'The call failed', talkFailSub: 'Tap to try again',
      talkInsecure: 'Calls need https', talkInsecureSub: 'Open Home Assistant over a secure address', talkTag: 'Call',
      allCams: 'All cameras', camClose: 'Close window', perf: (fps, pct, min) => `Performance: ${fps} fps${min == null ? '' : ` · lowest ${min}`} · resolution ${pct} %`,
      holiday: 'Public holiday today:',
      guideK: 'I want to', guide: { music: 'play music', switch: 'switch on / off', vacuum: 'vacuum', weather: 'see the forecast', cameras: 'see the cameras', timer: 'a timer' },
      menuPhase: 'What would you like?', menuFoot: 'Tap elsewhere to close', menuHint: 'Tap a satellite. Tap elsewhere to close.',
      winMusic: 'Play music', winWhere: 'Where to play', winRadios: 'Radio', winPlaylists: 'Playlists', winLoading: 'Loading…',
      winNoMusic: 'There are no favourite radio stations or playlists in Music Assistant.', winMusicErr: 'Music Assistant is not responding.',
      winLibrary: 'Whole library', winBack: 'Back', winFind: 'Search the library', libNone: 'Nothing found.', libErr: 'The library could not be loaded.',
      libTabs: { playlist: 'Playlists', album: 'Albums', artist: 'Artists', track: 'Tracks', radio: 'Radio' },
      winSwitch: 'Switch on / off', winTop: 'Most used', winOther: 'Other',
      winVacuum: 'Vacuum', winRooms: 'Rooms (none selected = whole home)', winAll: 'Vacuum the whole home', winSel: (n) => `Vacuum selected (${n})`,
      winPause: 'Pause', winResume: 'Resume', winDock: 'Return to dock', winVacErr: 'The vacuum did not accept the command.',
      winArea: 'overview', arOk: (n) => `All good · ${n} ${n === 1 ? 'check' : 'checks'} watched`, arRun: 'Running', arLong: 'Running too long', arIdle: 'Idle',
      arToday: 'Today', arLast: 'last', arYesterday: 'yesterday', arTodayAt: 'today', arDay: 'Last 24 hours', arNow: 'now', arStarts: (d) => `Starts per day · ${d} days`, arHours: (d) => `Hours on per day · ${d} days`,
      arWatch: 'Watched', arOkSay: 'all good', arNoHist: 'History is not available', arOpen: (n) => `Overview: ${n}`,
      winWeather: 'Weather forecast', wxDays: '7 days', wxHours: 'Next 24 hours', wxRain: 'Rain mm', wxWind: (u) => `Wind ${u}`, wxWindNow: 'Wind',
      wxHum: 'Humidity', wxPres: 'Pressure', wxNow: 'Now', wxLegend: 'temperature · rain', wxRainDay: 'Rain today', wxRise: 'Sunrise', wxSet: 'Sunset',
      wxDirs: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'], wxToday: 'Today', wxTomorrow: 'Tomorrow', wxErr: 'The forecast is not available right now.',
      ptz: { left: 'Pan left', right: 'Pan right', up: 'Tilt up', down: 'Tilt down', zoom_in: 'Zoom in', zoom_out: 'Zoom out' }, camClosed: 'Camera closed.', noCam: (n) => `There is no camera ${n}.`, cam: 'Camera',
      statusTitle: 'Home status', allOk: 'nothing to report', count: (n) => (n === 1 ? '1 notice' : `${n} notices`),
      noSignal: 'not responding', missing: 'entity not found', closeHint: 'Tap to close', justNow: 'just now', since: 'since',
      noWatch: 'Nothing is being watched yet. Add devices under "alerts".',
      satMusic: 'Music', satPaused: 'paused', satVac: 'Vacuum', satOn: 'Running', satLong: 'Running too long', satOver: (d, lim) => `${d} · limit ${lim}`, satOpen: 'Tap for controls',
      satVolume: (n) => `Volume ${n}`, satTarget: (v) => `Target ${v}`,
      satPlaying: 'Now playing', satPausedT: 'Paused', satLights: 'Lights', winLights: 'Lights',
      lightsOn: (n) => `${n} on`, lightsAllOff: 'All off', lightFor: (d) => `on for ${d}`, lightIsOff: 'off',
      lightToggle: (on) => (on ? 'Turn off' : 'Turn on'),
      satLight: 'Light', satBri: (n) => `Brightness ${n} %`, satDial: 'Use the arrow keys or drag around the rim to change the value',
      lightTone: { warm: 'warm white', neutral: 'neutral white', cool: 'cool white', white: 'white' },
      lightHue: ['red', 'orange', 'yellow', 'green', 'turquoise', 'blue', 'purple', 'pink'],
      lightShort: { warm: 'Warm', neutral: 'Neutral', cool: 'Cool', white: 'White', temp: 'White', hue: 'Colour' },
      vacState: { cleaning: 'is cleaning', returning: 'is returning to the dock', paused: 'is paused', error: 'has a problem' },
      satBtn: { play: 'Play', pause: 'Pause', resume: 'Resume', prev: 'Previous track', next: 'Next track', off: 'Turn off', vdn: 'Quieter', vup: 'Louder', dock: 'Send to the dock', tm1: 'Take a minute off', tpause: 'Pause the timer', tplay: 'Resume the timer', tp1: 'Add a minute', tp5: 'Add 5 minutes', tx: 'Cancel the timer', tstop: 'Silence', bri: 'Brightness', temp: 'White temperature', hue: 'Colour' },
      rooms: {},
    },
  };

  /* ---------- štýly (rozmery sú násobky --u, karta sa škáluje s obrazovkou) ---------- */
  const U = (n) => `calc(var(--u) * ${n})`;
  const MIX = (v, p) => `color-mix(in srgb, var(${v}) ${p}%, transparent)`;
  const CSS = `
:host{display:block;height:var(--hud-height,calc(100dvh - var(--header-height,56px) - var(--sat) - var(--sab)));
  --hud-accent:#ecd0aa;--hud-warn:#e8925d;--hud-l2:#ffc83d;--hud-l3:#f47f33;--hud-alert:#f04e53;--hud-bg:#2c231c;--hud-bg2:#43352a;--hud-text:#f6ecdd;--u:1px;
  --sat:var(--safe-area-inset-top,env(safe-area-inset-top,0px));--sab:var(--safe-area-inset-bottom,env(safe-area-inset-bottom,0px));
  --sal:var(--safe-area-inset-left,env(safe-area-inset-left,0px));--sar:var(--safe-area-inset-right,env(safe-area-inset-right,0px));
  --it:var(--hud-inset-top,0px);--ib:var(--hud-inset-bottom,0px);--il:var(--hud-inset-left,0px);--ir:var(--hud-inset-right,0px);
  --f-label:"Roboto Condensed","sans-serif-condensed","Arial Narrow",Roboto,sans-serif;
  --f-num:Roboto,"Helvetica Neue",system-ui,sans-serif}
:host([scroll]){height:auto;min-height:var(--hud-height,calc(100dvh - var(--header-height,56px) - var(--sat) - var(--sab)))}
/* celá obrazovka: pozadie siaha aj pod stavový riadok, výrez kamery a lištu gest; obsah ostáva medzi nimi */
:host([full]){--it:max(var(--sat),var(--hud-inset-top,0px));--ib:max(var(--sab),var(--hud-inset-bottom,0px));
  --il:max(var(--sal),var(--hud-inset-left,0px));--ir:max(var(--sar),var(--hud-inset-right,0px))}
:host([full]) .hud{position:fixed;inset:0;height:auto}
.ins{position:absolute;visibility:hidden;pointer-events:none;width:0;height:0;overflow:hidden;
  padding:var(--it) var(--ir) var(--ib) var(--il);margin:var(--sat) var(--sar) var(--sab) var(--sal)}
*{box-sizing:border-box}
.hud{position:relative;height:100%;display:flex;flex-direction:column;overflow:hidden;cursor:pointer;color:var(--hud-text);
  background:radial-gradient(ellipse at var(--gx,68%) var(--gy,50%),${MIX('--hud-accent', 10)} 0,transparent 52%),
    radial-gradient(ellipse 120% 95% at 50% 42%,var(--hud-bg2) 0,var(--hud-bg) 78%);
  font-family:var(--f-num);font-size:${U(15)};line-height:1.3;
  /* hore: tlačidlo ponuky je od okraja obrazovky rovnako ďaleko ako sprava; pod stavovým riadkom telefónu a na nízkej obrazovke stačí menej */
  padding:max(calc(var(--it) + ${U(8)}),min(${U(31)},calc(${U(8)} + max(0px,(100dvh - 640px) * .22)))) max(${U(26)},calc(var(--ir) + ${U(12)})) max(${U(24)},calc(var(--ib) + ${U(10)})) max(${U(26)},calc(var(--il) + ${U(12)}));
  -webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;outline:none}
.hud::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .8s linear;
  box-shadow:inset 0 0 ${U(150)} ${MIX('--hud-alert', 36)}}
.hud.l-alert::after{opacity:1;animation:edge 1.15s ease-in-out infinite}
.hud:focus-visible{box-shadow:inset 0 0 0 ${U(2)} var(--hud-text)}
.hud>*{position:relative}
.hud>canvas.space{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
/* stavová hláška vľavo hore */
.top{display:flex;align-items:center;flex:none;min-height:${U(34)};min-width:0}
.status{all:unset;box-sizing:border-box;position:relative;display:flex;align-items:center;gap:${U(9)};min-width:0;max-width:100%;cursor:pointer;
  padding:${U(7)} ${U(10)} ${U(7)} ${U(2)};font-family:var(--f-label);font-size:${U(13.5)};letter-spacing:.07em;
  color:${MIX('--hud-text', 60)};transition:color .4s linear}
.status::after{content:"";position:absolute;inset:${U(-6)} ${U(-10)}}
.status:focus-visible{outline:1px solid var(--hud-text);outline-offset:${U(2)}}
.status .dot{width:${U(7)};height:${U(7)};border-radius:50%;flex:none;background:var(--hud-accent);box-shadow:0 0 ${U(8)} var(--hud-accent)}
.status .txt{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* tlačidlo ručnej ponuky vpravo hore: to isté sklo so žiarou ako satelity */
.mbtn{all:unset;box-sizing:border-box;flex:none;margin:${U(-5)} 0 ${U(-5)} auto;display:grid;place-items:center;width:${U(44)};height:${U(44)};border-radius:50%;cursor:pointer;
  --sc:var(--hud-accent);color:color-mix(in srgb,var(--sc) 80%,var(--hud-text));
  background:radial-gradient(circle at 50% 36%,color-mix(in srgb,var(--sc) 30%,transparent) 0,color-mix(in srgb,var(--sc) 12%,transparent) 55%,color-mix(in srgb,var(--sc) 5%,transparent) 100%);
  box-shadow:0 0 0 ${U(1)} color-mix(in srgb,var(--sc) 30%,transparent),0 0 ${U(26)} color-mix(in srgb,var(--sc) 24%,transparent),inset 0 0 ${U(14)} color-mix(in srgb,var(--sc) 14%,transparent);
  transition:opacity .25s,box-shadow .25s;touch-action:manipulation}
.mbtn svg{width:${U(26)};height:${U(26)};opacity:.92;filter:drop-shadow(0 0 ${U(6)} color-mix(in srgb,var(--sc) 70%,transparent))}
.mbtn[hidden]{display:none}
.mbtn.on{box-shadow:0 0 0 ${U(1.5)} color-mix(in srgb,var(--sc) 85%,transparent),0 0 ${U(26)} color-mix(in srgb,var(--sc) 42%,transparent),inset 0 0 ${U(14)} color-mix(in srgb,var(--sc) 24%,transparent)}
.mbtn.busy{opacity:.4}
.mbtn:active{background:color-mix(in srgb,var(--sc) 30%,transparent)}
.mbtn:focus-visible{outline:2px solid var(--hud-text);outline-offset:3px}
.status .qm{flex:none;display:grid;place-items:center;width:${U(17)};height:${U(17)};margin-left:${U(3)};color:${MIX('--hud-text', 62)}}
.status .qm[hidden]{display:none}
.status .qm svg{width:100%;height:100%}
.status.l-info{color:${MIX('--hud-text', 90)}}
.status.l-notice{color:var(--hud-l2)}
.status.l-notice .dot{background:var(--hud-l2);box-shadow:0 0 ${U(10)} var(--hud-l2)}
.status.l-serious{color:var(--hud-l3)}
.status.l-serious .dot{background:var(--hud-l3);box-shadow:0 0 ${U(11)} var(--hud-l3)}
.status.l-alert{color:var(--hud-alert);font-weight:500}
.status.l-alert .dot{background:var(--hud-alert);box-shadow:0 0 ${U(12)} var(--hud-alert);animation:blink 1s steps(2) infinite}

.main{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,6fr);gap:${U(10)};width:100%;max-width:${U(1560)};margin:0 auto}
.info{display:flex;flex-direction:column;min-width:0;min-height:0;padding:${U(8)} 0 ${U(8)} ${U(6)};overflow-y:auto;scrollbar-width:none}
.info::-webkit-scrollbar{display:none}
.info>:first-child{margin-top:auto}
.info>:last-child{margin-bottom:auto}
.clock{display:grid;grid-template-areas:"day" "time" "date";justify-items:start}
.day{grid-area:day;font-family:var(--f-label);font-size:${U(17)};letter-spacing:.2em;text-transform:uppercase;color:var(--hud-accent)}
.time{grid-area:time;font-weight:300;font-size:${U(132)};line-height:.98;letter-spacing:-.01em;font-variant-numeric:tabular-nums;margin:${U(2)} 0 ${U(2)} ${U(-6)}}
.date{grid-area:date;font-size:${U(25)};font-weight:300}
.lines{margin-top:${U(26)};padding-left:${U(14)};border-left:${U(2)} solid ${MIX('--hud-accent', 55)};display:flex;flex-direction:column;gap:${U(7)}}
.line{font-size:${U(18.5)};font-weight:300;color:${MIX('--hud-text', 66)}}
.line b{font-weight:400;color:var(--hud-text)}
.line[hidden]{display:none}
.line b.warn{color:var(--hud-warn)}
.line b.alert{color:var(--hud-alert)}
.ctitle{margin-top:${U(42)};font-family:var(--f-label);font-size:${U(17)};letter-spacing:.2em;text-transform:uppercase;color:var(--hud-accent)}
.chips.count{margin-top:${U(22)}}
.ctitle+.chips.count{margin-top:${U(12)}}
.chips.count .chip{padding-left:${U(9)};border-left:${U(2)} solid ${MIX('--hud-accent', 45)}}
.chips.count .chip.soon{border-left-color:var(--hud-warn)}
.chips.count .chip.soon .v{color:var(--hud-warn)}
.chips.count+.chips{margin-top:${U(18)}}
.chips{margin-top:${U(24)};display:flex;flex-wrap:wrap;gap:${U(8)} ${U(22)}}
.chips.bal{display:grid;grid-template-columns:repeat(var(--cols),max-content);justify-content:start}
.chip{display:flex;flex-direction:column;gap:${U(1)}}
.chip .k{font-family:var(--f-label);font-size:${U(10.5)};letter-spacing:.2em;text-transform:uppercase;color:${MIX('--hud-text', 55)}}
.chip .v{font-size:${U(19)};font-weight:300;font-variant-numeric:tabular-nums;white-space:nowrap}

.stage{position:relative;min-width:0;min-height:0;display:flex;flex-direction:column}
.orbwrap{position:relative;flex:1;min-height:0}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
/* plátno entity je väčšie než jej stĺpec (miesto a rozmer píše _place), aby sa žiara na jeho hrane neorezala; dotyk ide cezeň */
.orbwrap>canvas{inset:auto;left:var(--cl,0);top:var(--ct,0);width:var(--cw,100%);height:var(--ch,100%);pointer-events:none}
/* rozhovor leží nad plátnom entity, v jej osi: --tx = os, --ty = horný okraj, --tw = šírka (píše ich _talkPlace) */
.talk{position:absolute;left:var(--tx,50%);top:var(--ty,70%);width:var(--tw,90%);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;text-align:center;pointer-events:none;transition:top .6s cubic-bezier(.3,.05,.2,1),opacity .5s ease}
.heard:empty{display:none}
.phase{font-family:var(--f-label);font-size:${U(12)};letter-spacing:.32em;text-transform:uppercase;color:var(--hud-accent);
  display:flex;align-items:center;gap:${U(10)}}
/* rozpal písmen za posledným písmenom by nápis posunul z osi entity */
.phase::before,.phase::after{content:"";width:${U(34)};height:1px;background:${MIX('--hud-accent', 50)};transition:opacity .35s ease}
.phase::after{margin-left:-.32em}
/* kým je v kruhu entity málo miesta, v tichu ostane len nápis stavu (osm = malá dráha, mshort = ponuka na nízkej obrazovke) */
.hud.osm.p-idle .reply.hint,.hud.mshort .reply.hint{display:none}
.hud.osm.p-idle .phase::before,.hud.osm.p-idle .phase::after{opacity:0}
/* satelit alebo jeho zväčšený disk práve prechádza cez nápis: nápis ustúpi */
.hud.near .talk{opacity:.12}
.heard{margin-top:${U(8)};font-size:${U(15)};color:${MIX('--hud-text', 58)};min-height:${U(20)};max-width:100%;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.reply{margin-top:${U(3)};font-size:${U(22)};font-weight:300;line-height:1.25;max-width:${U(600)};
  display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.reply.hint{font-size:${U(17)};color:${MIX('--hud-text', 50)}}
.reply.long{font-size:${U(17)};line-height:1.32;max-width:${U(680)};white-space:pre-line;-webkit-line-clamp:8}
.p-listening .phase,.p-error .phase{color:var(--hud-warn)}
.p-listening .phase::before,.p-listening .phase::after,.p-error .phase::before,.p-error .phase::after{background:var(--hud-warn)}
.p-error .reply{color:var(--hud-warn)}
.m-fail .phase,.m-fail .reply{color:var(--hud-warn)}
.m-fail .phase::before,.m-fail .phase::after{background:var(--hud-warn)}

/* obslužné okno (po ťuknutí na stavovú hlášku) */
.svc{gap:${U(18)}}
.svcg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,${U(320)}),1fr));gap:${U(20)} ${U(28)};align-items:start}
.svcol{display:flex;flex-direction:column;gap:${U(18)};min-width:0}
.svok{display:flex;align-items:center;gap:${U(12)};font-size:${U(18)};min-height:${U(30)}}
.svok .d{width:${U(9)};height:${U(9)};border-radius:50%;flex:none;background:var(--hud-accent);box-shadow:0 0 ${U(9)} var(--hud-accent)}
.svmore{all:unset;cursor:pointer;margin-left:auto;font-family:var(--f-label);font-size:${U(11.5)};letter-spacing:.14em;text-transform:uppercase;color:${MIX('--hud-accent', 90)};white-space:nowrap;
  padding:${U(8)} 0 ${U(8)} ${U(10)}}
.svmore.alone{margin-left:0;padding-left:0}
.svlist{display:flex;flex-direction:column}
.svrow{display:flex;align-items:center;gap:${U(12)};padding:${U(9)} 0;border-top:1px solid ${MIX('--hud-accent', 14)}}
.svlist .svrow:first-child{border-top:0;padding-top:0}
.svrow .d{width:${U(8)};height:${U(8)};border-radius:50%;flex:none;background:${MIX('--hud-text', 24)}}
.svrow .n{flex:1;min-width:0;font-size:${U(16)};font-weight:300;color:${MIX('--hud-text', 84)}}
.svrow .s{flex:none;font-family:var(--f-label);font-size:${U(12)};letter-spacing:.05em;color:${MIX('--hud-text', 52)};white-space:nowrap}
.svrow.on .n{color:var(--hud-text);font-weight:400;font-size:${U(18)}}
.svrow.on .s{color:${MIX('--hud-text', 72)}}
.svrow.on.l-info .d{background:var(--hud-accent);box-shadow:0 0 ${U(8)} var(--hud-accent)}
.svrow.on.l-notice .d{background:var(--hud-l2);box-shadow:0 0 ${U(9)} var(--hud-l2)}
.svrow.on.l-notice .n{color:var(--hud-l2)}
.svrow.on.l-serious .d{background:var(--hud-l3);box-shadow:0 0 ${U(9)} var(--hud-l3)}
.svrow.on.l-serious .n{color:var(--hud-l3)}
.svrow.on.l-alert .d{background:var(--hud-alert);box-shadow:0 0 ${U(10)} var(--hud-alert);animation:blink 1s steps(2) infinite}
.svrow.on.l-alert .n{color:var(--hud-alert);font-weight:500}
.svnote{font-size:${U(14.5)};font-weight:300;color:${MIX('--hud-text', 60)}}
.svsw{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:${U(14)};width:100%;min-height:${U(46)};cursor:pointer;touch-action:manipulation}
.svsw .t{flex:1;min-width:0;display:flex;flex-direction:column;gap:${U(3)}}
.svsw .t b{font-weight:400;font-size:${U(16.5)}}
.svsw .t i{font-style:normal;font-weight:300;font-size:${U(13)};color:${MIX('--hud-text', 60)}}
.svsw .sw{flex:none;position:relative;width:${U(46)};height:${U(26)};border-radius:${U(13)};background:${MIX('--hud-text', 14)};box-shadow:inset 0 0 0 1px ${MIX('--hud-accent', 40)};transition:background .2s}
.svsw .sw::after{content:"";position:absolute;left:${U(3)};top:${U(3)};width:${U(20)};height:${U(20)};border-radius:50%;background:${MIX('--hud-text', 70)};transition:transform .2s,background .2s}
.svsw.on .sw{background:${MIX('--hud-accent', 55)}}
.svsw.on .sw::after{transform:translateX(${U(20)});background:var(--hud-text)}
.svsw:focus-visible{outline:2px solid var(--hud-text);outline-offset:3px}
.svsw.busy{opacity:.55;pointer-events:none}
.svsw.ask .t i{color:var(--hud-l2)}
.svsw.ask .sw{box-shadow:inset 0 0 0 ${U(1.5)} var(--hud-l2),0 0 ${U(12)} ${MIX('--hud-l2', 45)}}
.svsw.err .t i{color:var(--hud-l3)}
.svain{margin-top:${U(6)};font-weight:300;font-size:${U(12.5)};line-height:1.45;color:${MIX('--hud-text', 55)}}
.svain:empty{display:none}
.svsl{display:flex;align-items:center;gap:${U(14)};min-height:${U(40)}}
.svsl b{flex:none;width:${U(150)};font-weight:400;font-size:${U(16.5)}}
.svsl input{flex:1;min-width:0;height:${U(34)};margin:0;padding:0;background:none;-webkit-appearance:none;appearance:none;cursor:pointer;touch-action:pan-y}
.svsl input::-webkit-slider-runnable-track{height:${U(4)};border-radius:${U(2)};background:linear-gradient(to right,var(--hud-accent) var(--p,50%),${MIX('--hud-text', 16)} var(--p,50%))}
.svsl input::-webkit-slider-thumb{-webkit-appearance:none;width:${U(20)};height:${U(20)};margin-top:${U(-8)};border-radius:50%;border:0;background:var(--hud-text);box-shadow:0 0 ${U(8)} ${MIX('--hud-accent', 60)}}
.svsl input::-moz-range-track{height:${U(4)};border-radius:${U(2)};background:linear-gradient(to right,var(--hud-accent) var(--p,50%),${MIX('--hud-text', 16)} var(--p,50%))}
.svsl input::-moz-range-thumb{width:${U(20)};height:${U(20)};border-radius:50%;border:0;background:var(--hud-text);box-shadow:0 0 ${U(8)} ${MIX('--hud-accent', 60)}}
/* okno Časovač */
.winbody.wtimer{display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);column-gap:${U(34)};align-items:start}
.winbody.wtimer.nw{grid-template-columns:minmax(0,1fr);row-gap:${U(18)}}
.tmbig{display:flex;align-items:center;justify-content:center;gap:${U(22)};margin:${U(2)} 0 ${U(14)}}
.tmbig b{min-width:${U(150)};text-align:center;font-weight:200;font-size:${U(64)};line-height:1;font-variant-numeric:tabular-nums;color:var(--hud-text)}
.tmbig b small{font-size:${U(18)};font-weight:300;margin-left:${U(6)};color:${MIX('--hud-text', 60)}}
.tmbig button{all:unset;box-sizing:border-box;width:${U(50)};height:${U(50)};border-radius:50%;display:grid;place-items:center;cursor:pointer;touch-action:manipulation;color:var(--hud-text);background:${MIX('--hud-accent', 10)};box-shadow:inset 0 0 0 1px ${MIX('--hud-accent', 42)}}
.tmbig button svg{width:42%;height:42%}
.tmbig button:active{background:${MIX('--hud-accent', 30)}}
.tmbig button:focus-visible,.tmrow button:focus-visible{outline:${U(2)} solid var(--hud-text);outline-offset:${U(2)}}
.wtimer .wchips{font-variant-numeric:tabular-nums}
.wtimer .tmname{margin-top:${U(12)};min-height:${U(46)};font-size:${U(16)};font-weight:300}
.wtimer .tmmins{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:${U(6)}}
.tmmins .wchip{padding:0;justify-content:center}
.tmgo{margin-top:${U(16)}}
.tmgo .wbtn{background:${MIX('--hud-accent', 30)};border-color:var(--hud-accent)}
.wtimer.nw .tmgo .wbtn{width:100%}
.tmrow{display:grid;grid-template-columns:${U(40)} minmax(0,1fr) auto ${U(44)} ${U(44)};align-items:center;column-gap:${U(10)};padding:${U(8)} 0;border-bottom:1px solid ${MIX('--hud-text', 10)}}
.tmrow svg.sr{width:${U(38)};height:${U(38)};transform:rotate(-90deg);--sc:var(--hud-accent)}
.tmrow svg.sr circle{stroke-width:9}
.tmrow.end svg.sr{--sc:var(--hud-l2)}
.tmrow .n{font-size:${U(17)};font-weight:300;color:var(--hud-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2}
.tmrow .n small{display:block;font-size:${U(12)};color:${MIX('--hud-text', 55)}}
.tmrow .v{font-size:${U(25)};font-weight:200;font-variant-numeric:tabular-nums;color:var(--hud-text)}
.tmrow.end .v,.tmrow.end .n small{color:var(--hud-l2)}
.tmrow button{all:unset;box-sizing:border-box;width:${U(44)};height:${U(44)};border-radius:50%;display:grid;place-items:center;cursor:pointer;color:${MIX('--hud-text', 82)};background:${MIX('--hud-text', 7)}}
.tmrow button svg{width:40%;height:40%}
.tmtip{margin-top:${U(14)};font-size:${U(13.5)};font-weight:300;line-height:1.45;color:${MIX('--hud-text', 58)}}
.tmmsg{margin-top:${U(10)};font-size:${U(14)};font-weight:300;color:var(--hud-l2)}
.tmmsg:empty{display:none}
.tmtip[hidden]{display:none}
.wtimer .svsw{margin-top:${U(10)}}
.winbody.wlights{display:block}
/* okno Svetlá: riadok = bod vo farbe svetla, názov s miestnosťou, jeden posuvník, jeho hodnota, tlačidlá posuvníkov a vypínač.
   --lb = šírka tlačidiel riadka, --lbm = najväčšia v zozname, aby boli posuvníky pod sebou rovnako dlhé */
.lrow{display:grid;grid-template-columns:${U(30)} minmax(0,1fr) minmax(0,1.45fr) ${U(70)} calc(var(--u) * var(--lbm,40));grid-template-areas:"d n t p b";align-items:center;
  column-gap:${U(12)};padding:${U(7)} ${U(2)};border-bottom:1px solid ${MIX('--hud-text', 10)};--c:var(--hud-accent)}
.lrow .ld{grid-area:d;justify-self:center;width:${U(18)};height:${U(18)};border-radius:50%;background:var(--c);box-shadow:0 0 ${U(12)} color-mix(in srgb,var(--c) 70%,transparent);transition:background .3s linear}
.lrow .ln{grid-area:n;font-size:${U(17)};font-weight:300;color:var(--hud-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.2}
.lrow .ln small{display:block;font-size:${U(11.5)};letter-spacing:.04em;color:${MIX('--hud-text', 55)};overflow:hidden;text-overflow:ellipsis}
.lrow .ln .du{display:none}
.lrow .lt{grid-area:t}
/* posuvníky riadka ležia na sebe, vidno len zvolený */
.lsl{display:grid;min-width:0}
.lsl input{grid-area:1 / 1;width:100%;min-width:0;height:${U(40)};margin:0;padding:0;background:none;-webkit-appearance:none;appearance:none;cursor:pointer;touch-action:pan-y;
  transition:opacity .22s linear,transform .26s ease;--trk:linear-gradient(to right,var(--c) var(--p,50%),${MIX('--hud-text', 16)} var(--p,50%))}
.lsl input::-webkit-slider-runnable-track{height:${U(6)};border-radius:${U(3)};background:var(--trk)}
.lsl input::-webkit-slider-thumb{-webkit-appearance:none;width:${U(20)};height:${U(20)};margin-top:${U(-7)};border-radius:50%;border:0;background:var(--hud-text);box-shadow:0 0 0 ${U(2)} ${MIX('--hud-bg', 80)},0 0 ${U(8)} color-mix(in srgb,var(--c) 60%,transparent)}
.lsl input::-moz-range-track{height:${U(6)};border-radius:${U(3)};background:var(--trk)}
.lsl input::-moz-range-thumb{box-sizing:border-box;width:${U(20)};height:${U(20)};border-radius:50%;border:0;background:var(--hud-text);box-shadow:0 0 0 ${U(2)} ${MIX('--hud-bg', 80)}}
.lsl input:focus-visible{outline:${U(2)} solid var(--hud-text);outline-offset:${U(-2)};border-radius:${U(6)}}
/* svetlo túto hodnotu práve nemá (biele svetlo nemá farbu a naopak): jazdec je prázdny krúžok */
.lsl input.nv::-webkit-slider-thumb{background:var(--hud-bg);box-shadow:inset 0 0 0 ${U(2)} ${MIX('--hud-text', 78)},0 0 0 ${U(2)} ${MIX('--hud-bg', 80)}}
.lsl input.nv::-moz-range-thumb{background:var(--hud-bg);border:${U(2)} solid ${MIX('--hud-text', 78)}}
.lrow .lp{grid-area:p;font-size:${U(15)};color:${MIX('--hud-text', 72)};font-variant-numeric:tabular-nums;white-space:nowrap}
.lrow .lx{font-size:${U(14)};color:${MIX('--hud-text', 55)}}
.lrow .lb{grid-area:b;display:flex;justify-content:flex-end;align-items:center;gap:${U(8)}}
/* tlačidlá posuvníkov: zvýraznenie prejde k zvolenému (--at = jeho poradie) */
.lseg{position:relative;display:flex;flex:none;border-radius:${U(20)};background:${MIX('--hud-text', 5)};box-shadow:inset 0 0 0 1px ${MIX('--hud-accent', 20)}}
.lseg i{position:absolute;left:0;top:0;width:${U(42)};height:${U(40)};transform:translateX(calc(var(--at,0) * 100%));transition:transform .3s cubic-bezier(.3,.9,.3,1)}
.lseg i::before{content:"";position:absolute;inset:${U(3)} ${U(4)};border-radius:50%;background:color-mix(in srgb,var(--c) 26%,transparent);box-shadow:inset 0 0 0 ${U(1)} color-mix(in srgb,var(--c) 55%,transparent);transition:background .3s linear}
.lseg button{all:unset;box-sizing:border-box;position:relative;flex:none;width:${U(42)};height:${U(40)};display:grid;place-items:center;cursor:pointer;color:${MIX('--hud-text', 58)};transition:color .25s linear;touch-action:manipulation}
.lseg button.on{color:var(--hud-text)}
.lseg button svg{width:${U(19)};height:${U(19)}}
.lseg button:active{color:var(--hud-accent)}
.lrow .lo{all:unset;box-sizing:border-box;position:relative;flex:none;width:${U(40)};height:${U(40)};border-radius:50%;display:grid;place-items:center;cursor:pointer;color:${MIX('--hud-text', 82)};background:${MIX('--hud-text', 7)};touch-action:manipulation}
.lrow .lo svg{width:54%;height:54%}
/* dotyk siaha až po okraj riadka */
.lseg button::after,.lrow .lo::after{content:"";position:absolute;inset:${U(-6)} 0}
.lrow .lo::after{inset:${U(-6)} ${U(-3)}}
.lseg button:focus-visible{outline:${U(2)} solid var(--hud-text);outline-offset:${U(-4)};border-radius:${U(18)}}
.lrow .lo:focus-visible{outline:${U(2)} solid var(--hud-text);outline-offset:${U(2)}}
.lrow.off .ln,.lrow.off .lp,.lrow.off .lx,.lrow.off .lseg{opacity:.5}
.lrow.off .ld{background:${MIX('--hud-text', 25)};box-shadow:none}
.lrow.off .lsl input{opacity:.4}
.lsl input.hid,.lrow.off .lsl input.hid{opacity:0;visibility:hidden;transform:scaleX(.95);transition:opacity .16s linear,transform .2s ease,visibility 0s .2s}
.lrow.off .lo{color:var(--hud-accent);box-shadow:inset 0 0 0 ${U(1.5)} ${MIX('--hud-accent', 60)}}
.lrow.ro .lsl input,.lrow.ro .lo{pointer-events:none;opacity:.35}
@media (prefers-reduced-motion:reduce){.lsl input,.lsl input.hid,.lseg i,.lseg button{transition:none}}
.lfoot{display:flex;justify-content:flex-end;padding:${U(12)} ${U(2)} ${U(2)}}
/* úzke okno (telefón): hore názov a tlačidlá, pod nimi posuvník na celú šírku a jeho hodnota */
.wlights.nw .lrow{grid-template-columns:${U(30)} minmax(0,1fr) max(0px,calc(var(--u) * (var(--lb,40) - 76))) ${U(66)};grid-template-areas:"d n b b" "d t t p";column-gap:${U(10)};padding:${U(8)} ${U(2)} ${U(5)}}
.wlights.nw .lrow.one{grid-template-areas:"d n b b";padding-bottom:${U(8)}}
.wlights.nw .lrow .lp{text-align:right}
.wlights.nw .lrow.one .lp,.wlights.nw .lrow.one .lx{display:none}
.wlights.nw .lrow.one .du{display:inline}
.svsl input:focus-visible{outline:2px solid var(--hud-text);outline-offset:2px}
.svsl span{flex:none;width:${U(44)};text-align:right;font-family:var(--f-label);font-size:${U(12.5)};font-variant-numeric:tabular-nums;color:${MIX('--hud-text', 60)}}
.svtile{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:${U(14)};width:100%;cursor:pointer;padding:${U(11)} ${U(14)};border-radius:${U(14)};
  background:${MIX('--hud-text', 5)};box-shadow:inset 0 0 0 1px ${MIX('--hud-accent', 22)};touch-action:manipulation}
.svtile:active{background:${MIX('--hud-accent', 16)}}
.svtile:focus-visible{outline:2px solid var(--hud-text);outline-offset:2px}
.svtile .t{flex:1;min-width:0;display:flex;flex-direction:column;gap:${U(4)};font-size:${U(15)};font-weight:300}
.svtile .t b{font-weight:400}
.svtile .t em{font-style:normal;color:var(--hud-accent)}
.svtile .t .w{color:var(--hud-l2)}
.svtile .go{flex:none;font-family:var(--f-label);font-size:${U(11.5)};letter-spacing:.18em;text-transform:uppercase;color:var(--hud-accent)}
.svfoot{display:flex;flex-wrap:wrap;gap:${U(8)}}
.svfoot .wbtn{min-height:${U(42)};padding:0 ${U(16)};font-size:${U(12)};letter-spacing:.14em}
.svfoot .wbtn.hot{background:${MIX('--hud-accent', 30)};border-color:var(--hud-accent)}
.svfoot .wbtn.busy{opacity:.55;pointer-events:none}
.svver{font-size:${U(13)};font-weight:300;font-variant-numeric:tabular-nums;color:${MIX('--hud-text', 60)};text-wrap:balance}
.svver.old{color:var(--hud-l2)}

.camlayer{position:absolute;inset:0;z-index:6;display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);place-items:center;cursor:pointer;
  padding:var(--it) var(--ir) var(--ib) var(--il);container-type:size}
.camlayer[hidden]{display:none}
.camlayer.typing{align-items:start;padding-top:calc(var(--it) + ${U(10)})}
.camdim{position:absolute;inset:0;background:color-mix(in srgb,var(--hud-bg) 84%,transparent);opacity:0;transition:opacity 1s linear}
.camlayer.open .camdim{opacity:1;transition-duration:1.2s}
.camframe{position:relative;width:min(86%,${U(1040)},calc((94cqh - ${U(46)}) * 16 / 9));max-height:94%;display:flex;flex-direction:column;border:1px solid var(--hud-accent);
  background:var(--hud-bg);box-shadow:0 0 ${U(50)} ${MIX('--hud-accent', 28)};opacity:0;transition:opacity .3s linear}
.camlayer.open .camframe{opacity:1;transition:opacity .36s linear .84s}
.camlayer.instant .camdim,.camlayer.instant .camframe{transition:none}
.hud>canvas.fly{position:absolute;inset:0;width:100%;height:100%;z-index:7;pointer-events:none}
.hud>canvas.fly[hidden]{display:none}
.camhead{display:flex;align-items:baseline;gap:${U(14)};padding:${U(8)} ${U(14)};font-family:var(--f-label)}
.camhead .t{flex:1;min-width:0;font-size:${U(17)};letter-spacing:.08em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.camhead .n{font-size:${U(11)};letter-spacing:.24em;text-transform:uppercase;color:var(--hud-accent)}
.cambody{position:relative;min-height:0;aspect-ratio:16/9;background:#000;overflow:hidden}
.cambody>*{display:block;width:100%;height:100%;pointer-events:none}
.cambody img{object-fit:contain}
.cambar{height:${U(3)};background:${MIX('--hud-accent', 18)}}
.cambar i{display:block;height:100%;width:100%;background:var(--hud-accent);transform-origin:left}
.sat.t-guide .sl .t{font-size:${U(16.5)}}
.sat.t-guide .sr .pr{stroke-opacity:.55}
/* zbalený satelit má len názov (.n); riadok nad ním, plný titulok (.t) a riadok pod ním patria rozbalenému */
.sl .n{display:none}
.sat.open .sl .n{display:none!important}
.sat.nm:not(.open) .sl .n{display:block}
.sat.nm:not(.open) .sl .k,.sat.nm:not(.open) .sl .t:not(.n),.sat.nm:not(.open) .sl .s{display:none}
/* na dráhe sú zbalené satelity menšie (--u vrstvy píše skript); rozbalený a práve sa zbaľujúci má plnú mierku */
.sat.open,.sat.zin{--u:var(--uf)}
/* zlúčené svetlá: namiesto oblúka dieliky vo farbách svetiel */
.sat.t-lights .sd .sr{display:none}
/* časovač: čas v disku, hrubší okraj ubúda */
.sat.t-timer .sr{inset:${U(-7)};width:calc(100% + ${U(14)});height:calc(100% + ${U(14)})}
.sat.t-timer .sr circle{stroke-width:4.6}
.sat.t-timer .sr .pr{stroke-linecap:butt}
.sat.t-timer.hold .sr .pr{stroke-opacity:.45}
.sd .tmx{font-size:${U(20)};font-weight:400;letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:var(--hud-text)}
.sd .tmx.m{font-size:${U(17)}}
.sd .tmx.l{font-size:${U(12.5)}}
.sat.t-timer.open .sr circle{stroke-width:3.4}
.sat.t-timer.open .sd .gl{opacity:0}
.sat.t-timer.open .sl .t,.sat.t-timer.open .sl .t.lng,.sats.cmp .sat.t-timer.open .sl .t,.sats.cmp .sat.t-timer.open .sl .t.lng{font-size:${U(13.5)};line-height:1.2;color:${MIX('--hud-text', 80)}}
.sat.t-timer.open .sl .s{font-size:${U(32)};font-weight:200;line-height:1.08;letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:var(--hud-text)}
.sat.t-timer.open .sl .s.l{font-size:${U(25)}}
.sat.t-tend.open .sl .s{color:var(--sc)}
.sbn .tt{font-size:${U(15)};font-weight:400;letter-spacing:0;font-variant-numeric:tabular-nums}
.sd .sgr{position:absolute;inset:${U(-7)};border-radius:50%;pointer-events:none;
  -webkit-mask:radial-gradient(farthest-side,transparent calc(100% - ${U(3.6)}),#000 calc(100% - ${U(3.6)} + .6px));
  mask:radial-gradient(farthest-side,transparent calc(100% - ${U(3.6)}),#000 calc(100% - ${U(3.6)} + .6px))}
.orbwrap{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
.camframe.win{width:min(88%,${U(900)})}
.winbody{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:${U(6)} ${U(16)} ${U(16)};cursor:default;
  display:flex;flex-direction:column;gap:${U(16)}}
.wsec{display:flex;flex-direction:column;gap:${U(8)}}
.wh{font-family:var(--f-label);font-size:${U(11)};letter-spacing:.24em;text-transform:uppercase;color:var(--hud-accent)}
.wnote{padding:${U(14)} 0;color:${MIX('--hud-text', 72)};font-size:${U(15)}}
.wrow,.wchips{display:flex;flex-wrap:wrap;gap:${U(8)};align-items:center}
.wchip{all:unset;box-sizing:border-box;cursor:pointer;min-height:${U(44)};padding:0 ${U(16)};display:inline-flex;align-items:center;gap:${U(8)};
  border:1px solid ${MIX('--hud-accent', 42)};font-family:var(--f-label);font-size:${U(14.5)};letter-spacing:.05em;touch-action:manipulation}
.wchip.on{background:${MIX('--hud-accent', 22)};border-color:var(--hud-accent)}
.wchip.play::before{content:'';flex:none;width:${U(7)};height:${U(7)};border-radius:50%;background:var(--hud-accent);animation:blink 1.6s steps(2) infinite}
.wgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:${U(8)}}
.wtile{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:${U(10)};min-width:0;min-height:${U(58)};padding:${U(7)} ${U(10)};
  border:1px solid ${MIX('--hud-accent', 30)};touch-action:manipulation}
.wtile .th{flex:none;width:${U(42)};height:${U(42)};display:grid;place-items:center;overflow:hidden;color:var(--hud-accent);background:${MIX('--hud-accent', 10)}}
.wtile .th img{display:block;width:100%;height:100%;object-fit:cover}
.wtile .th svg{width:58%;height:58%}
.wtile .th ha-state-icon{display:flex;--mdc-icon-size:${U(24)};color:inherit}
.wtile .tx{min-width:0;display:flex;flex-direction:column;line-height:1.25}
.wtile .nm{font-size:${U(15)};overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.wtile .sb{font-size:${U(12)};color:${MIX('--hud-text', 62)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wtile.on{border-color:var(--hud-accent);background:${MIX('--hud-accent', 15)}}
.wtile.on .th{background:var(--hud-accent);color:var(--hud-bg)}
.wtile.off .th{color:${MIX('--hud-text', 58)}}
.wtile.na{opacity:.45;pointer-events:none}
.wtile.busy{opacity:.55;pointer-events:none}
.wtile.err{border-color:var(--hud-warn)}
.wbtn{all:unset;box-sizing:border-box;cursor:pointer;min-height:${U(50)};padding:0 ${U(22)};display:inline-flex;align-items:center;justify-content:center;gap:${U(10)};
  border:1px solid var(--hud-accent);background:${MIX('--hud-accent', 16)};font-family:var(--f-label);font-size:${U(15)};letter-spacing:.14em;text-transform:uppercase;
  touch-action:manipulation}
.wbtn.ghost{background:none;border-color:${MIX('--hud-accent', 42)}}
.wbtn svg{width:${U(16)};height:${U(16)}}
.wtile:active,.wchip:active,.wbtn:active{background:${MIX('--hud-accent', 26)}}
.wtile:focus-visible,.wchip:focus-visible,.wbtn:focus-visible{outline:2px solid var(--hud-text);outline-offset:2px}
.wsec[hidden],.wtile .sb[hidden]{display:none}
.wfav,.wlib{display:flex;flex-direction:column;gap:${U(16)};min-width:0}
.wfav[hidden],.wlib[hidden]{display:none}
.wmore{align-self:flex-start;min-height:${U(46)};font-size:${U(13.5)}}
.wlbar{display:flex;align-items:center;gap:${U(8)};min-width:0}
.wlbar .wback{flex:none;min-height:${U(38)};padding:0 ${U(14)} 0 ${U(10)};font-size:${U(13.5)}}
.wlbar .wback svg{width:${U(13)};height:${U(13)}}
.wlbar .wtabs{flex:1 1 auto;min-width:0}
.wfind{all:unset;box-sizing:border-box;width:100%;min-height:${U(42)};padding:0 ${U(16)};border-radius:${U(22)};font-size:${U(15)};color:var(--hud-text);
  background:color-mix(in srgb,var(--hud-text) 6%,transparent);box-shadow:inset 0 0 0 1px ${MIX('--hud-accent', 28)};cursor:text}
.wfind::placeholder{color:${MIX('--hud-text', 46)}}
.wfind:focus{box-shadow:inset 0 0 0 1px var(--hud-accent)}
.wfind::-webkit-search-cancel-button{-webkit-appearance:none}
.wlend{height:1px}
.wtabs{flex:none;display:flex;gap:${U(8)};overflow-x:auto;scrollbar-width:none}
.wtabs[hidden]{display:none}
.wtabs::-webkit-scrollbar,.wslide::-webkit-scrollbar{display:none}
.wtabs .wchip{flex:none;min-height:${U(38)};font-size:${U(13.5)};white-space:nowrap}
.wslide{position:relative;flex:none;display:flex;align-items:flex-start;gap:${U(10)};overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}
.wpage{flex:0 0 calc((100% - ${U(20)}) / 3);min-width:0;scroll-snap-align:start;display:flex;flex-direction:column;gap:${U(8)}}
.wcol{display:flex;flex-direction:column;gap:${U(8)}}
.camframe.wx{width:min(92%,${U(1020)})}
.wx .winbody{gap:${U(12)};font-variant-numeric:tabular-nums}
.wxsay{font-size:${U(16)};line-height:1.4;color:var(--hud-text)}
.ar .winbody{gap:${U(12)};font-variant-numeric:tabular-nums}
.arst{display:flex;align-items:center;gap:${U(10)};font-size:${U(16)};color:${MIX('--hud-text', 86)}}
.arst .d{width:${U(9)};height:${U(9)};border-radius:50%;flex:none;background:var(--hud-accent);box-shadow:0 0 ${U(9)} var(--hud-accent)}
.arst.l-notice{color:var(--hud-l2)}.arst.l-notice .d{background:var(--hud-l2);box-shadow:0 0 ${U(10)} var(--hud-l2)}
.arst.l-serious{color:var(--hud-l3)}.arst.l-serious .d{background:var(--hud-l3);box-shadow:0 0 ${U(11)} var(--hud-l3)}
.arst.l-alert{color:var(--hud-alert);font-weight:500}.arst.l-alert .d{background:var(--hud-alert);box-shadow:0 0 ${U(12)} var(--hud-alert)}
.argrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,${U(300)}),1fr));gap:${U(12)}}
.arc{display:flex;flex-direction:column;gap:${U(9)};min-width:0;--ac:var(--hud-accent)}
.arc.over{--ac:var(--hud-l3)}
.arh{display:flex;align-items:baseline;justify-content:space-between;gap:${U(10)}}
.arh .n{font-size:${U(19)};min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.arh .c{flex:none;font-family:var(--f-label);font-size:${U(11.5)};letter-spacing:.14em;text-transform:uppercase;padding:${U(4)} ${U(9)};border-radius:${U(20)};color:${MIX('--hud-text', 60)};box-shadow:inset 0 0 0 1px ${MIX('--hud-text', 22)}}
.arc.on .arh .c{color:var(--hud-bg);background:var(--ac);box-shadow:none;font-weight:500}
.arf{font-size:${U(14.5)};font-weight:300;color:${MIX('--hud-text', 78)}}
.arf b{font-weight:500;color:var(--hud-text);font-size:${U(17)}}
.ark{font-family:var(--f-label);font-size:${U(10.5)};letter-spacing:.2em;text-transform:uppercase;color:${MIX('--hud-accent', 82)};margin-top:${U(3)}}
.arstripe{display:block;width:100%;height:${U(18)};border-radius:${U(5)};overflow:hidden;background:color-mix(in srgb,var(--hud-text) 7%,transparent)}
.arstripe .on{fill:var(--ac)}
.arstripe .tk{stroke:${MIX('--hud-text', 26)};stroke-width:1;vector-effect:non-scaling-stroke}
.arax{position:relative;height:${U(14)};font-size:${U(11)};color:${MIX('--hud-text', 52)}}
.arax span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}
.arax span.l{transform:none;left:0}
.arax span.r{transform:none;right:0;color:${MIX('--hud-text', 74)}}
.arbars{display:flex;align-items:flex-end;gap:${U(5)};height:${U(86)}}
.arbars .b{flex:1 1 0;min-width:0;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:${U(3)}}
.arbars .v{font-size:${U(11.5)};color:${MIX('--hud-text', 74)};line-height:1}
.arbars i{display:block;width:100%;max-width:${U(26)};min-height:${U(2)};border-radius:${U(4)} ${U(4)} ${U(1.5)} ${U(1.5)};background:color-mix(in srgb,var(--ac) 46%,transparent)}
.arbars .d{font-size:${U(10.5)};color:${MIX('--hud-text', 50)};line-height:1;text-transform:lowercase}
.arbars .b.td i{background:var(--ac)}
.arbars .b.td .d,.arbars .b.td .v{color:var(--hud-text)}
.arbars .b.z i{background:${MIX('--hud-text', 16)}}
.arlamps{display:flex;flex-wrap:wrap;gap:${U(7)} ${U(8)}}
.arlamp{display:inline-flex;align-items:center;gap:${U(7)};padding:${U(5)} ${U(10)};border-radius:${U(20)};font-size:${U(13)};font-weight:300;color:${MIX('--hud-text', 56)};box-shadow:inset 0 0 0 1px ${MIX('--hud-text', 14)}}
.arlamp i{width:${U(7)};height:${U(7)};border-radius:50%;flex:none;background:${MIX('--hud-text', 24)}}
.arlamp.on{color:var(--hud-text);font-weight:400;--lc:var(--hud-l2);box-shadow:inset 0 0 0 1px var(--lc)}
.arlamp.on.l-serious{--lc:var(--hud-l3)}.arlamp.on.l-alert{--lc:var(--hud-alert)}.arlamp.on.l-info{--lc:var(--hud-accent)}
.arlamp.on i{background:var(--lc);box-shadow:0 0 ${U(8)} var(--lc)}
.parea{display:flex;flex-wrap:wrap;gap:${U(8)};padding:${U(10)} 0 0}
.wxgrid{display:grid;grid-template-columns:minmax(0,1.22fr) minmax(0,1fr);gap:${U(12)};align-items:stretch}
.wxcol>.wxdays{flex:1}
.wxdays .wxr{flex:1 1 auto}
.wxcol{display:flex;flex-direction:column;gap:${U(12)};min-width:0}
.wxcard{position:relative;padding:${U(12)} ${U(14)};background:${MIX('--hud-accent', 7)};box-shadow:inset 0 0 0 1px ${MIX('--hud-accent', 20)}}
.wxcard::before,.wxcard::after{content:'';position:absolute;width:${U(10)};height:${U(10)};border:solid var(--hud-accent);pointer-events:none}
.wxcard::before{left:0;top:0;border-width:1px 0 0 1px}
.wxcard::after{right:0;bottom:0;border-width:0 1px 1px 0}
.wxcap{display:flex;justify-content:space-between;align-items:baseline;gap:${U(10)};margin-bottom:${U(8)};font-family:var(--f-label);font-size:${U(11)};letter-spacing:.22em;text-transform:uppercase;color:var(--hud-accent)}
.wxcap .lg{font-size:${U(10)};letter-spacing:.14em;color:${MIX('--hud-text', 58)};white-space:nowrap}
.wxnow .mn{display:flex;align-items:center;gap:${U(14)}}
.wxnow .ic{flex:none;width:${U(70)};height:${U(70)};color:var(--hud-accent);filter:drop-shadow(0 0 ${U(10)} ${MIX('--hud-accent', 45)})}
.wxnow .ic svg,.wxr .ic svg,.wxc .ci svg,.wx .ar svg{display:block;width:100%;height:100%}
.wxnow .tp{font-size:${U(66)};font-weight:200;line-height:1;letter-spacing:-.02em;color:var(--hud-text);text-shadow:0 0 ${U(22)} ${MIX('--hud-accent', 38)}}
.wxnow .tx{min-width:0;display:flex;flex-direction:column;gap:${U(4)}}
.wxnow .cd{font-size:${U(21)};color:var(--hud-text)}
.wxnow .rg{display:flex;gap:${U(14)};font-size:${U(15)}}
.wxnow .rg .up{color:#eeb777}
.wxnow .rg .dw{color:#a9d3e6}
.wxfacts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:${U(10)} ${U(12)};margin-top:${U(12)};padding-top:${U(11)};border-top:1px solid ${MIX('--hud-accent', 20)}}
.wxf{min-width:0;display:flex;flex-direction:column;gap:${U(1)}}
.wxf b{font-family:var(--f-label);font-weight:400;font-size:${U(10)};letter-spacing:.2em;text-transform:uppercase;color:var(--hud-accent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wxf .v{display:flex;align-items:baseline;flex-wrap:wrap;font-size:${U(21)};color:var(--hud-text);white-space:nowrap}
.wxf small{font-size:${U(12.5)};color:${MIX('--hud-text', 66)};white-space:pre}
.wxf .dir{display:inline-flex;align-items:center;gap:${U(3)};margin-left:${U(7)};font-size:${U(12.5)};color:${MIX('--hud-text', 76)}}
.wx .ar{display:inline-block;flex:none;width:${U(14)};height:${U(14)};color:var(--hud-accent)}
.wxc{position:relative;height:${U(186)}}
.wxc svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.wxc svg.a{-webkit-mask-image:linear-gradient(#000 30%,transparent 86%);mask-image:linear-gradient(#000 30%,transparent 86%)}
.wxc svg.a path{fill:${MIX('--hud-accent', 34)}}
.wxc path{fill:none;vector-effect:non-scaling-stroke}
.wxc .ln{stroke:var(--hud-accent);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 ${U(5)} ${MIX('--hud-accent', 70)})}
.wxc .tk{stroke:${MIX('--hud-accent', 16)};stroke-width:1;stroke-dasharray:2 5}
.wxc .bs{stroke:${MIX('--hud-accent', 40)};stroke-width:1}
.wxc rect{fill:#8ec5e2;fill-opacity:.82}
.wxc .ci{position:absolute;top:0;width:${U(24)};height:${U(24)};transform:translateX(-50%);color:var(--hud-accent)}
.wxc .cv{position:absolute;transform:translate(-50%,-135%);font-size:${U(15)};color:var(--hud-text);white-space:nowrap}
.wxc .cd{position:absolute;width:${U(7)};height:${U(7)};margin:${U(-3.5)} 0 0 ${U(-3.5)};border-radius:50%;background:var(--hud-text);box-shadow:0 0 ${U(8)} var(--hud-accent)}
.wxc .cd.now{box-shadow:0 0 0 ${U(4)} ${MIX('--hud-accent', 34)},0 0 ${U(10)} var(--hud-accent)}
.wxc .ct{position:absolute;bottom:0;transform:translateX(-50%);font-family:var(--f-label);font-size:${U(11)};letter-spacing:.06em;color:${MIX('--hud-text', 74)};white-space:nowrap}
.wxc .cm{position:absolute;top:${U(30)};bottom:14%;padding-left:${U(5)};border-left:1px dashed ${MIX('--hud-accent', 60)};font-family:var(--f-label);font-size:${U(10)};letter-spacing:.16em;text-transform:uppercase;color:var(--hud-accent)}
.wxdays{display:flex;flex-direction:column}
.wxr{display:grid;grid-template-columns:${U(62)} ${U(28)} ${U(38)} minmax(${U(40)},1fr) ${U(38)} ${U(50)} ${U(52)};align-items:center;gap:${U(8)};min-height:${U(41)};padding:0 ${U(6)};
  border-top:1px solid ${MIX('--hud-accent', 13)};font-size:${U(16)}}
.wxr.on{background:${MIX('--hud-accent', 17)};box-shadow:inset ${U(3)} 0 0 var(--hud-accent)}
.wxr .dn{font-family:var(--f-label);font-size:${U(13)};letter-spacing:.1em;text-transform:uppercase;color:var(--hud-text);white-space:nowrap}
.wxr .ic{width:${U(28)};height:${U(28)};color:var(--hud-accent)}
.wxr .lo{text-align:right;color:#a9d3e6}
.wxr .hi{color:var(--hud-text)}
.wxr .br{position:relative;height:${U(6)};border-radius:${U(3)};background:${MIX('--hud-accent', 13)}}
.wxr .br i{position:absolute;top:0;bottom:0;border-radius:${U(3)};box-shadow:0 0 ${U(6)} ${MIX('--hud-accent', 30)}}
.wxr .rn{text-align:right;font-size:${U(14)};color:#a9d3e6}
.wxr .rn.no{color:${MIX('--hud-text', 34)}}
.wxr .wd{display:flex;align-items:center;justify-content:flex-end;gap:${U(4)};font-size:${U(14)};color:${MIX('--hud-text', 80)}}
.camhead{position:relative;padding-right:${U(54)}}
.camhead .k{font-size:${U(10)};letter-spacing:.22em;text-transform:uppercase;color:${MIX('--hud-text', 46)};white-space:nowrap}
.camx{all:unset;cursor:pointer;position:absolute;right:0;top:0;bottom:0;width:${U(48)};display:grid;place-items:center;color:var(--hud-accent)}
.camx svg{width:${U(17)};height:${U(17)}}
.camx:focus-visible,.camptz button:focus-visible{outline:2px solid var(--hud-text);outline-offset:-2px}
.camframe.hasptz{width:min(86%,${U(1040)},calc((94cqh - ${U(102)}) * 16 / 9))}
.camptz{display:flex;align-items:center;gap:${U(10)};padding:${U(8)} ${U(10)};cursor:default}
.camptz .ps{display:flex;gap:${U(6)};flex:1;min-width:0;overflow-x:auto;scrollbar-width:none}
.camptz .ps::-webkit-scrollbar{display:none}
.camptz .ar{display:flex;gap:${U(6)};flex:none}
.camptz button{all:unset;cursor:pointer;box-sizing:border-box;flex:none;min-height:${U(40)};padding:0 ${U(14)};display:grid;place-items:center;border:1px solid ${MIX('--hud-accent', 42)};
  font-family:var(--f-label);font-size:${U(13)};letter-spacing:.1em;text-transform:uppercase;white-space:nowrap;touch-action:manipulation;-webkit-user-select:none;user-select:none}
.camptz button.on,.camptz button:active{background:${MIX('--hud-accent', 22)};border-color:var(--hud-accent)}
.camptz .ar button{width:${U(40)};padding:0}
.camptz svg{width:${U(15)};height:${U(15)}}
/* hovor cez kameru: sklenený pás s diskom mikrofónu dole v obraze (vzhľad satelitov), farba --sc */
.cambody>.camtalk{position:absolute;left:50%;bottom:${U(14)};width:auto;height:auto;min-width:${U(266)};max-width:calc(100% - ${U(20)});box-sizing:border-box;transform:translateX(-50%);
  display:flex;align-items:center;gap:${U(14)};padding:${U(8)} ${U(24)} ${U(8)} ${U(8)};border-radius:${U(40)};pointer-events:auto;cursor:pointer;--sc:var(--hud-accent);--lv:0;
  background:linear-gradient(180deg,color-mix(in srgb,var(--sc) 20%,transparent),color-mix(in srgb,var(--sc) 7%,transparent)),color-mix(in srgb,var(--hud-bg) 58%,transparent);
  box-shadow:0 0 0 ${U(1)} color-mix(in srgb,var(--sc) 30%,transparent),0 0 ${U(22)} color-mix(in srgb,var(--sc) 22%,transparent),inset 0 0 ${U(12)} color-mix(in srgb,var(--sc) 12%,transparent);
  backdrop-filter:blur(${U(6)});-webkit-backdrop-filter:blur(${U(6)});transition:box-shadow .3s ease,opacity .3s linear;-webkit-tap-highlight-color:transparent}
.cambody>.camtalk[hidden]{display:none}
.hud.noglass .cambody>.camtalk{background:linear-gradient(180deg,color-mix(in srgb,var(--sc) 20%,transparent),color-mix(in srgb,var(--sc) 7%,transparent)),color-mix(in srgb,var(--hud-bg) 90%,transparent);backdrop-filter:none;-webkit-backdrop-filter:none}
.ctb{all:unset;box-sizing:border-box;position:relative;flex:none;width:${U(54)};height:${U(54)};border-radius:50%;display:grid;place-items:center;cursor:pointer;
  color:color-mix(in srgb,var(--sc) 80%,var(--hud-text));
  background:radial-gradient(circle at 50% 36%,color-mix(in srgb,var(--sc) 30%,transparent) 0,color-mix(in srgb,var(--sc) 12%,transparent) 55%,color-mix(in srgb,var(--sc) 5%,transparent) 100%);
  box-shadow:0 0 0 ${U(1)} color-mix(in srgb,var(--sc) 34%,transparent),0 0 ${U(20)} color-mix(in srgb,var(--sc) 24%,transparent),inset 0 0 ${U(14)} color-mix(in srgb,var(--sc) 14%,transparent);
  transition:box-shadow .3s ease,background .3s ease}
.ctb svg{width:48%;height:48%;opacity:.94;filter:drop-shadow(0 0 ${U(6)} color-mix(in srgb,var(--sc) 70%,transparent))}
.ctb svg[hidden]{display:none}
.ctb::before{content:"";position:absolute;inset:${U(-4)};border-radius:50%;border:${U(1.6)} solid var(--sc);opacity:0;pointer-events:none}
.ctb:focus-visible{outline:${U(2)} solid var(--hud-text);outline-offset:${U(4)}}
.ctl{display:flex;flex-direction:column;min-width:0;line-height:1.24;text-align:left}
.ctl b{font-weight:300;font-size:${U(18)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ctl i{font-style:normal;font-size:${U(12.5)};color:${MIX('--hud-text', 74)};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.camtalk[data-state="connecting"] .ctb::before{opacity:.9;border-color:color-mix(in srgb,var(--sc) 18%,transparent);border-top-color:var(--sc);animation:ctspin .9s linear infinite}
.camtalk[data-state="on"]{box-shadow:0 0 0 ${U(1.5)} color-mix(in srgb,var(--sc) 80%,transparent),0 0 ${U(30)} color-mix(in srgb,var(--sc) 40%,transparent),inset 0 0 ${U(14)} color-mix(in srgb,var(--sc) 22%,transparent)}
.camtalk[data-state="on"] .ctb{background:radial-gradient(circle at 50% 36%,color-mix(in srgb,var(--sc) 62%,transparent) 0,color-mix(in srgb,var(--sc) 34%,transparent) 60%,color-mix(in srgb,var(--sc) 20%,transparent) 100%);color:var(--hud-text);
  box-shadow:0 0 0 ${U(1)} color-mix(in srgb,var(--sc) 60%,transparent),0 0 calc(${U(10)} + ${U(22)} * var(--lv)) color-mix(in srgb,var(--sc) 55%,transparent),inset 0 0 ${U(14)} color-mix(in srgb,var(--sc) 20%,transparent)}
.camtalk[data-state="on"] .ctb::before{opacity:calc(.25 + .75 * var(--lv));transform:scale(calc(1 + .07 * var(--lv)))}
.camtalk[data-state="denied"],.camtalk[data-state="fail"]{--sc:var(--hud-l3)}
.camtalk[data-state="denied"],.camtalk[data-state="na"]{cursor:default}
.camtalk[data-state="denied"] .ctb,.camtalk[data-state="na"] .ctb{cursor:default;color:${MIX('--hud-text', 46)}}
.camtalk[data-state="denied"] .ctb svg,.camtalk[data-state="na"] .ctb svg{filter:none}
.camframe.incall{border-color:var(--hud-accent)}
.camframe.incall .cambar i{transition:none !important;transform:scaleX(1) !important}
/* úzka obrazovka: obraz je malý, pás s mikrofónom tiež */
.stack .cambody>.camtalk{bottom:${U(8)};min-width:${U(214)};gap:${U(10)};padding:${U(5)} ${U(18)} ${U(5)} ${U(5)}}
.stack .ctb{width:${U(48)};height:${U(48)}}
.stack .ctl b{font-size:${U(15.5)}}
.stack .ctl i{font-size:${U(11.5)}}
@keyframes ctspin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.camtalk[data-state="connecting"] .ctb::before{animation:none}}
.camtile .live{position:absolute;inset:0;pointer-events:none}
.camtile .live>*{display:block;width:100%;height:100%}
.camtile.wait::after{content:'';position:absolute;right:${U(8)};top:${U(8)};width:${U(7)};height:${U(7)};border-radius:50%;background:var(--hud-accent);animation:blink 1.2s steps(2) infinite}
.camgrid{display:grid;gap:${U(6)};padding:0 ${U(6)} ${U(6)};grid-template-columns:repeat(3,minmax(0,1fr))}
.camtile{all:unset;cursor:pointer;position:relative;aspect-ratio:16/9;background:#000;overflow:hidden;border:1px solid ${MIX('--hud-accent', 35)}}
.camtile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.camtile span{position:absolute;left:0;bottom:0;padding:${U(2)} ${U(8)};font-family:var(--f-label);font-size:${U(11)};letter-spacing:.16em;
  text-transform:uppercase;background:color-mix(in srgb,var(--hud-bg) 75%,transparent)}

/* satelity: činnosti, ktoré práve bežia. Na šírku obiehajú po spoločnej dráhe okolo entity (polohy nastavuje skript),
   na úzkej obrazovke stoja v riadku pod entitou. Farba satelitu je --sc. */
.sats{pointer-events:none}
.sats[hidden]{display:none}
.sats.orbit{position:absolute;left:0;top:0;width:0;height:0;contain:layout style}
.sv{position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none}
.sv .so{fill:none;stroke:${MIX('--hud-accent', 46)};stroke-width:${U(1.2)};stroke-dasharray:${U(2)} ${U(7)};stroke-linecap:round;transition:opacity .5s linear}
.sv g{--sc:var(--hud-accent)}
.sv g.t-heat{--sc:var(--hud-warn)}
.sv g.t-tend{--sc:var(--hud-l2)}
.sv g.over{--sc:var(--hud-l3)}
.sv .sg{stroke:var(--sc);stroke-opacity:.09;stroke-width:${U(5)};stroke-linecap:round}
.sv .st{stroke:var(--sc);stroke-opacity:.66;stroke-width:${U(1.4)};stroke-linecap:round}
.sv .sn{fill:var(--sc)}
.sat{--sc:var(--hud-accent)}
.sat.t-heat{--sc:var(--hud-warn)}
.sat.t-tend{--sc:var(--hud-l2)}
.sat.over{--sc:var(--hud-l3)}
.sat.ro .sbs{display:none}
.sat.ro .sd,.sat.ro .sl{cursor:default}
.sd.nod .gl{animation:satnod .42s ease-out}
.sfl{position:absolute;left:0;top:0;width:0;height:${U(5)};margin-top:${U(-2.5)};overflow:hidden;transform-origin:0 50%;pointer-events:none;opacity:.9}
.sfl[hidden]{display:none}
.sfl i{position:absolute;left:${U(-44)};right:0;top:0;bottom:0;will-change:transform;animation:satflow 2.4s linear infinite;
  background:radial-gradient(circle at ${U(22)} 50%,var(--sc) 0,var(--sc) calc(${U(2)} - .3px),transparent calc(${U(2)} + .2px)) 0 0/${U(44)} 100% repeat-x}
.orbit .sat{position:absolute;left:0;top:0;width:0;height:0}
.sd{all:unset;box-sizing:border-box;position:absolute;left:0;top:0;width:${U(68)};height:${U(68)};border-radius:50%;cursor:pointer;pointer-events:auto;
  background:radial-gradient(circle at 50% 36%,color-mix(in srgb,var(--sc) 30%,transparent) 0,color-mix(in srgb,var(--sc) 12%,transparent) 55%,color-mix(in srgb,var(--sc) 5%,transparent) 100%);
  box-shadow:0 0 0 ${U(1)} color-mix(in srgb,var(--sc) 30%,transparent),0 0 ${U(26)} color-mix(in srgb,var(--sc) 24%,transparent),inset 0 0 ${U(14)} color-mix(in srgb,var(--sc) 14%,transparent);
  transform-origin:50% 50%}
.sd::after{content:"";position:absolute;inset:${U(-10)};border-radius:50%}
.sd:focus-visible{outline:${U(2)} solid var(--hud-text);outline-offset:${U(9)}}
.sd img,.sd .gl{position:absolute;inset:${U(3)};width:calc(100% - ${U(6)});height:calc(100% - ${U(6)});border-radius:50%}
.sd img{object-fit:cover;display:block}
.sd img[hidden],.sd .gl[hidden]{display:none}
.sd .gl{display:grid;place-items:center;color:color-mix(in srgb,var(--sc) 80%,var(--hud-text))}
.sd .gl svg{width:60%;height:60%;opacity:.92;filter:drop-shadow(0 0 ${U(6)} color-mix(in srgb,var(--sc) 70%,transparent))}
.sd .sr{position:absolute;inset:${U(-6)};width:calc(100% + ${U(12)});height:calc(100% + ${U(12)});transform:rotate(-90deg);pointer-events:none}
.sr circle{fill:none;stroke:var(--sc);stroke-width:1.7}
.sr .tr{stroke-opacity:.16}
.sr .pr{stroke-linecap:round}
.sat.spin .sr{animation:satspin 7s linear infinite}
.sd canvas.se{inset:${U(-14)};width:calc(100% + ${U(28)});height:calc(100% + ${U(28)});pointer-events:none}
.sat.run .rob{animation:satrob 3.4s ease-in-out infinite}
.sat .hw{animation:sathw 1.9s ease-in-out infinite}
.sl{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;text-align:center;width:max-content;max-width:${U(156)};
  cursor:pointer;pointer-events:auto;line-height:1.26}
.sl span{max-width:100%;white-space:nowrap;overflow-x:clip;overflow-y:visible;text-overflow:ellipsis}
.sl .k{font-family:var(--f-label);font-size:${U(11)};font-weight:500;letter-spacing:.16em;padding-left:.16em;text-transform:uppercase;color:color-mix(in srgb,var(--sc) 90%,transparent)}
.sl .t{font-size:${U(18)};font-weight:300}
.sl .s{font-size:${U(13.5)};font-weight:300;color:${MIX('--hud-text', 74)}}
.sl .s[hidden]{display:none}
.sbs{position:absolute;left:0;top:0;width:0;height:0}
.sbb{position:absolute;left:0;top:0;opacity:0;pointer-events:none;border-radius:${U(23)};
  background:linear-gradient(180deg,color-mix(in srgb,var(--sc) 20%,transparent),color-mix(in srgb,var(--sc) 7%,transparent)),color-mix(in srgb,var(--hud-bg) 50%,transparent);
  box-shadow:0 0 0 ${U(1)} color-mix(in srgb,var(--sc) 30%,transparent),0 0 ${U(22)} color-mix(in srgb,var(--sc) 22%,transparent),inset 0 0 ${U(12)} color-mix(in srgb,var(--sc) 12%,transparent);
  backdrop-filter:blur(${U(6)});-webkit-backdrop-filter:blur(${U(6)})}
.sbb i{position:absolute;top:50%;width:${U(1)};height:${U(20)};margin-top:${U(-10)};background:color-mix(in srgb,var(--sc) 30%,transparent)}
.noglass .sbb{background:linear-gradient(180deg,color-mix(in srgb,var(--sc) 20%,transparent),color-mix(in srgb,var(--sc) 7%,transparent)),color-mix(in srgb,var(--hud-bg) 90%,transparent);backdrop-filter:none;-webkit-backdrop-filter:none}
.sat.open .sbb{pointer-events:auto;cursor:default}
.sat.open .sbs{z-index:4}
/* rozbalený satelit: dvojnásobný disk (veľkosť píše skript), sklo má podklad, aby sa v ňom dal čítať popis */
.sd{transition:box-shadow .3s ease}
.sat.open .sd{z-index:2;background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--sc) 30%,transparent) 0,color-mix(in srgb,var(--sc) 12%,transparent) 55%,color-mix(in srgb,var(--sc) 5%,transparent) 100%),color-mix(in srgb,var(--hud-bg) 55%,transparent);
  box-shadow:0 0 0 ${U(1.2)} color-mix(in srgb,var(--sc) 34%,transparent),0 0 ${U(40)} color-mix(in srgb,var(--sc) 26%,transparent),inset 0 0 ${U(26)} color-mix(in srgb,var(--sc) 14%,transparent);
  backdrop-filter:blur(${U(5)});-webkit-backdrop-filter:blur(${U(5)})}
.noglass .sat.open .sd{background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--sc) 30%,transparent) 0,color-mix(in srgb,var(--sc) 12%,transparent) 55%,color-mix(in srgb,var(--sc) 5%,transparent) 100%),color-mix(in srgb,var(--hud-bg) 90%,transparent);backdrop-filter:none;-webkit-backdrop-filter:none}
.sd .gl{transition:transform .28s ease,opacity .2s linear}
.sat.open .sd .gl{transform:translateY(-27%) scale(.4)}
/* malý disk (telefón): na obrázok vnútri nie je miesto, ostane názov a druhý riadok */
.sats.cmp .sat.open .sd .gl{opacity:0}
.sats.cmp .sat.open .sl .t,.sats.cmp .sat.open .sl .t.lng{font-size:${U(13)}}
.sat.open .sl .t{font-size:${U(16.5)}}
.sd img{transition:filter .3s ease}
.sat.open .sd img{filter:brightness(.42) saturate(.8)}
.sd canvas.se{transition:opacity .15s linear}
.sat.open .sd canvas.se{opacity:0}
.sat.open .sl{z-index:3}
.sat.open .sl .k{display:none}
.sat.open .sl span{text-shadow:0 0 ${U(6)} var(--hud-bg)}
.sbn{all:unset;box-sizing:border-box;position:absolute;left:0;top:0;width:${U(36)};height:${U(36)};border-radius:50%;display:grid;place-items:center;cursor:pointer;
  pointer-events:none;opacity:0;color:color-mix(in srgb,var(--sc) 70%,var(--hud-text))}
.sbn.pri{background:color-mix(in srgb,var(--sc) 20%,transparent);box-shadow:0 0 0 ${U(1)} color-mix(in srgb,var(--sc) 46%,transparent)}
.sbn.na{color:${MIX('--hud-text', 30)};cursor:default}
/* kým je jeden satelit rozbalený, ostatné na dráhe ustúpia do pozadia */
.sats.focus .sat:not(.open) .sd,.sats.focus .sat:not(.open) .sl{opacity:.38 !important}
.sbn svg{width:48%;height:48%;filter:drop-shadow(0 0 ${U(4)} color-mix(in srgb,var(--sc) 55%,transparent))}
.sbn.na svg{filter:none}
.sbn::after{content:"";position:absolute;inset:${U(-6)} ${U(-2.5)};border-radius:${U(12)}}
.sat.open .sbn{pointer-events:auto}
.sbn:active,.sbn.hot{background:color-mix(in srgb,var(--sc) 38%,transparent)}
.sbn.na:active{background:none}
.sbn:focus-visible{outline:${U(2)} solid var(--hud-text);outline-offset:${U(3)}}
/* svetlo: prstenec okolo rozbaleného satelitu. Rozmery píše skript (--dr = polomer, --dt = hrúbka), farby podľa režimu. */
.sd .sr{transition:opacity .2s linear}
.sat.dial.open .sd .sr{opacity:0}
.sdl{position:absolute;left:0;top:0;width:0;height:0;opacity:0;pointer-events:none}
.sat.ro .sdl{display:none}
.sat.open .sdl{z-index:3}
.sdl .da{position:absolute;left:0;top:0;border-radius:50%;
  -webkit-mask:radial-gradient(circle,transparent calc(var(--dr) - var(--dt) / 2 - .5px),#000 calc(var(--dr) - var(--dt) / 2 + .3px),#000 calc(var(--dr) + var(--dt) / 2 - .3px),transparent calc(var(--dr) + var(--dt) / 2 + .5px));
  mask:radial-gradient(circle,transparent calc(var(--dr) - var(--dt) / 2 - .5px),#000 calc(var(--dr) - var(--dt) / 2 + .3px),#000 calc(var(--dr) + var(--dt) / 2 - .3px),transparent calc(var(--dr) + var(--dt) / 2 + .5px))}
.sdl .dc{position:absolute;left:0;top:0;border-radius:50%}
.sdl .dh{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.sdl .dp{fill:none;stroke:transparent;pointer-events:none;touch-action:none}
.sat.open .sdl .dp{pointer-events:stroke;cursor:pointer}
.sdl .db{all:unset;box-sizing:border-box;position:absolute;left:0;top:0;width:${U(15)};height:${U(15)};border-radius:50%;pointer-events:none;background:var(--hud-text);
  box-shadow:0 0 0 ${U(2.2)} color-mix(in srgb,var(--hud-bg) 88%,transparent),0 0 ${U(12)} color-mix(in srgb,var(--sc) 80%,transparent);transition:opacity .15s linear}
.sdl .db.nov{opacity:0}
.sdl .db:focus-visible{outline:${U(2)} solid var(--hud-text);outline-offset:${U(4)}}
/* rozbalené svetlo: v disku je drobný názov (najviac dva riadky) a pod ním väčšia hodnota, ktorú práve nastavuje prstenec */
.sat.t-light.open .sl .t,.sat.t-light.open .sl .t.lng,.sats.cmp .sat.t-light.open .sl .t,.sats.cmp .sat.t-light.open .sl .t.lng{font-size:${U(11.5)};font-weight:400;line-height:1.2;
  white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:${MIX('--hud-text', 80)}}
.sat.t-light.open .sl .s{font-size:${U(16.5)};color:var(--hud-text)}
.sat.t-light.open .sd .gl{opacity:0}
/* malá obrazovka: dráha cez oblúky entity s menším diskom (osm) a ponuka navlečená na vodítku pod entitou (string) */
.sats.cmp .sd{width:${U(50)};height:${U(50)}}
.sats.cmp .se,.sats.cmp .so{display:none}
.sats.osm .sl{max-width:${U(112)}}
.sats.osm .sl .k{font-size:${U(10)};letter-spacing:.12em}
.sats.osm .sl .t{font-size:${U(13.5)}}
.sats.osm .sl .t.lng{font-size:${U(12.4)}}
.sats.osm .sl .s{font-size:${U(12)}}
.sats.string .sl{align-items:flex-start;text-align:left;max-width:var(--slw,${U(170)})}
.sats.string .sl.lft{align-items:flex-end;text-align:right}
.sats.string .sl .k{display:none}
.sats.string .sat.t-guide .sl .t{font-size:${U(18)};white-space:normal}
.shead,.sfoot{position:absolute;left:0;top:0;opacity:0;pointer-events:none;white-space:nowrap;transition:opacity .3s ease}
.shead{padding:${U(3)} ${U(12)} ${U(3)} ${U(15)};font-family:var(--f-label);font-size:${U(11)};font-weight:500;letter-spacing:.26em;text-transform:uppercase;color:var(--hud-accent);
  background:var(--hud-bg);box-shadow:0 0 0 ${U(1)} ${MIX('--hud-accent', 46)}}
.sfoot{font-size:${U(13)};color:${MIX('--hud-text', 60)}}
.info{transition:opacity .5s ease}
.hud.tdim .info{opacity:.06}
.hud.cmenu .info{opacity:.035;pointer-events:none}
.hud.cmenu .talk{opacity:0;pointer-events:none}
.sats.string.tight .sr,.sats.string.tight .sfoot{display:none}
.sats.string .sd{width:var(--sdz,${U(50)});height:var(--sdz,${U(50)})}
.sats.string.tight .sat.t-guide .sl .t{font-size:${U(16)}}
.sats.orbit .sd,.sats.orbit .sl,.sv{will-change:transform}
.hud.camopen .sfl i,.hud.camopen .sat .sr,.hud.camopen .sat .rob,.hud.camopen .sat .hw{animation-play-state:paused}
@keyframes satnod{0%{transform:scale(1)}35%{transform:scale(.84)}100%{transform:scale(1)}}
@keyframes satflow{to{transform:translateX(calc(var(--u) * 44))}}
@keyframes satspin{to{transform:rotate(270deg)}}
@keyframes satrob{0%,100%{transform:translate(-10%,5%)}50%{transform:translate(10%,-5%)}}
@keyframes sathw{0%,100%{transform:translateY(5%)}50%{transform:translateY(-6.67%)}}
@media (prefers-reduced-motion:reduce){.sfl{display:none}.sat.spin .sr,.sat.run .rob,.sat .hw{animation:none}}

/* vyskakovacie okná: matné sklo s leskom a oblé rohy (glass: false ho vypne) */
.camdim{background:color-mix(in srgb,var(--hud-bg) 60%,transparent)}
.camframe{border-radius:${U(22)};border:1px solid ${MIX('--hud-accent', 50)};
  background:linear-gradient(158deg,color-mix(in srgb,var(--hud-text) 14%,transparent) 0,color-mix(in srgb,var(--hud-text) 4%,transparent) 30%,transparent 58%),color-mix(in srgb,var(--hud-bg) 66%,transparent);
  -webkit-backdrop-filter:blur(${U(18)}) saturate(1.3);backdrop-filter:blur(${U(18)}) saturate(1.3);
  box-shadow:0 ${U(20)} ${U(60)} rgba(0,0,0,.42),0 0 ${U(46)} ${MIX('--hud-accent', 20)},inset 0 1px 0 color-mix(in srgb,var(--hud-text) 28%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--hud-text) 5%,transparent)}
.camframe{overflow:hidden}
.hud.noglass .camframe{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--hud-bg)}
.hud.noglass .camdim{background:color-mix(in srgb,var(--hud-bg) 84%,transparent)}
.camhead{padding:${U(12)} ${U(18)} ${U(10)}}
.camhead{padding-right:${U(58)}}
.camx{width:${U(54)}}
.winbody{padding:${U(4)} ${U(18)} ${U(18)}}
.camgrid{gap:${U(8)};padding:0 ${U(10)} ${U(10)}}
.camtile{border-radius:${U(12)}}
.camptz{padding:${U(10)} ${U(14)}}
.camptz button{border-radius:${U(13)}}
.wtile{border-radius:${U(14)};background:color-mix(in srgb,var(--hud-text) 5%,transparent)}
.wtile .th{border-radius:${U(10)}}
.wchip{border-radius:${U(22)}}
.wbtn{border-radius:${U(16)}}
.wxcard{border-radius:${U(16)};background:color-mix(in srgb,var(--hud-text) 6%,transparent);box-shadow:inset 0 0 0 1px ${MIX('--hud-accent', 20)},inset 0 1px 0 color-mix(in srgb,var(--hud-text) 15%,transparent)}
.wxcard::before,.wxcard::after{display:none}
.wxr.on{border-radius:${U(10)}}
.shead{border-radius:${U(12)}}

/* úzka alebo vysoká obrazovka: entita hore, údaje pod ňou */
.stack{--gx:50%;--gy:27%;padding:max(calc(var(--it) + ${U(6)}),min(${U(23)},3.2dvh)) max(${U(18)},calc(var(--ir) + ${U(10)})) max(${U(16)},calc(var(--ib) + ${U(8)})) max(${U(18)},calc(var(--il) + ${U(10)}))}
.stack .main{display:flex;flex-direction:column;gap:0;flex:1 0 auto;min-height:auto;max-width:${U(480)}}
.stack .stage{order:-1;flex:1 0 auto}
.stack .orbwrap{flex:1 0 ${U(284)}}
.stack .talk{transition:top .75s cubic-bezier(.3,.05,.2,1),opacity .5s ease}
.stack .info{flex:none;overflow:visible;padding:${U(2)} 0 0}
.stack .info>:first-child{margin-top:0}
.stack .info>:last-child{margin-bottom:0}
.stack .clock{grid-template-areas:"time day" "time date";grid-template-columns:auto minmax(0,1fr);column-gap:${U(16)}}
.stack .time{font-size:${U(80)};margin:0 0 0 ${U(-4)}}
.stack .day{align-self:end;font-size:${U(13.5)};letter-spacing:.16em;padding-bottom:${U(2)}}
.stack .date{align-self:start;font-size:${U(21)}}
.stack .lines{margin-top:${U(14)};gap:${U(5)}}
.stack .line{font-size:${U(17.5)}}
.stack .reply{-webkit-line-clamp:5}
.stack .reply.long{-webkit-line-clamp:16}
.stack .chips,.stack .chips.count{margin-top:${U(14)};gap:${U(8)} ${U(18)}}
.stack .chips.count+.chips{margin-top:${U(12)}}
.stack .ctitle{margin-top:${U(22)};font-size:${U(13.5)};letter-spacing:.16em}
.stack .ctitle+.chips.count{margin-top:${U(8)}}
.stack .camframe{width:min(96%,calc((94cqh - ${U(46)}) * 16 / 9))}
.stack .camframe.hasptz{width:min(96%,calc((94cqh - ${U(198)}) * 16 / 9))}
.stack .camptz{flex-wrap:wrap}
.stack .camptz .ps{flex-basis:100%;flex-wrap:wrap;overflow:visible}
.stack .camframe.win{width:96%}
.stack .wgrid{grid-template-columns:repeat(2,minmax(0,1fr))}
.stack .wpage{flex-basis:84%}
.stack .camframe.wx{width:96%}
.stack .wxnow .ic{width:${U(56)};height:${U(56)}}
.stack .wxnow .tp{font-size:${U(54)}}
.stack .wxc{height:${U(172)}}
.stack .wxr{grid-template-columns:${U(54)} ${U(26)} ${U(34)} minmax(${U(40)},1fr) ${U(34)} ${U(44)};gap:${U(6)}}
.stack .wxr .wd{display:none}
@container (max-width:820px){.wxgrid{grid-template-columns:minmax(0,1fr)}.wpage{flex-basis:calc((100% - 10px) / 2)}}
.stack .camgrid{grid-template-columns:repeat(2,minmax(0,1fr))}
/* okno také malé, že by písmo nebolo čitateľné: stránka sa posúva */
.scroll{height:auto;min-height:var(--hud-height,calc(100dvh - var(--header-height,56px) - var(--sat) - var(--sab)));overflow:visible}
.scroll .orbwrap{flex:none;height:${U(388)}}
.scroll>.camlayer,.scroll>canvas.fly{position:fixed}

@keyframes blink{50%{opacity:.25}}
@keyframes edge{50%{opacity:.45}}
@media (prefers-reduced-motion:reduce){.status.l-alert .dot,.svrow.on.l-alert .d,.hud.l-alert::after{animation:none}}
`;

  /* ---------- nahrávanie mikrofónu → 16 kHz, 16-bit mono ---------- */
  const WORKLET = `
class HudRec extends AudioWorkletProcessor{
  constructor(){super();this.buf=new Float32Array(2048);this.n=0}
  process(inputs){const ch=inputs[0]&&inputs[0][0];if(ch){for(let i=0;i<ch.length;i++){this.buf[this.n++]=ch[i];
    if(this.n===this.buf.length){this.port.postMessage(this.buf.slice(0));this.n=0}}}return true}
}
registerProcessor('hud-rec',HudRec);`;

  // Jeden zvukový kontext na nahrávanie pre celú stránku. Vznikne pri prvom dotyku a medzi povelmi len spí,
  // aby mikrofón po ťuknutí naskočil čo najskôr a začiatok vety sa nestratil.
  const HUD_AUDIO = { ctx: null, mod: null, native: false, users: 0, idle: 0 };

  class Recorder {
    static get supported() {
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));
    }

    /* kontext (16 kHz) a modul nahrávania: vytvoria sa raz, ďalšie volania ich len vrátia */
    static graph() {
      const g = HUD_AUDIO;
      if (!g.ctx || g.ctx.state === 'closed') {
        const AC = window.AudioContext || window.webkitAudioContext;
        let ctx = null;
        if (!g.native) {
          try { ctx = new AC({ sampleRate: 16000 }); } catch (e) { ctx = null; }
        }
        if (!ctx) ctx = new AC();
        g.ctx = ctx;
        g.mod = (async () => {
          try {
            const url = URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' }));
            await ctx.audioWorklet.addModule(url);
            URL.revokeObjectURL(url);
            return true;
          } catch (e) {
            return false; // starší prehliadač alebo zakázané blob moduly
          }
        })();
        Recorder.release(0);
      }
      return g;
    }

    /* kontext sa používa (nahrávanie, prehrávanie záznamu) */
    static hold() {
      const g = Recorder.graph();
      clearTimeout(g.idle);
      g.users++;
      return g;
    }

    /* koniec používania: nevyužitý kontext po chvíli zaspí */
    static release(n = 1) {
      const g = HUD_AUDIO;
      g.users = Math.max(0, g.users - n);
      clearTimeout(g.idle);
      g.idle = setTimeout(() => {
        if (!g.users && g.ctx && g.ctx.state === 'running') g.ctx.suspend().catch(() => {});
      }, 6000);
    }

    async start(onChunk, onLevel, audio) {
      let g = Recorder.hold(); // kontext a modul sa chystajú súbežne s otváraním mikrofónu
      this.held = true;
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio });
      } catch (e) {
        this.stop();
        throw e;
      }
      if (this.dead) {
        // medzitým zrušené (druhé ťuknutie): mikrofón nesmie ostať otvorený
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.stream = stream;
      let ctx = g.ctx;
      try {
        this.src = ctx.createMediaStreamSource(stream);
      } catch (e) {
        // prehliadač, ktorý nevie spojiť mikrofón s kontextom na 16 kHz: kontext v jeho vlastnej frekvencii
        try { ctx.close(); } catch (e2) { /* ignore */ }
        g.native = true;
        g.ctx = null;
        const users = g.users;
        g = Recorder.graph();
        g.users = users;
        clearTimeout(g.idle);
        ctx = g.ctx;
        this.src = ctx.createMediaStreamSource(stream);
      }
      this.ctx = ctx;
      // vždy, aj keď kontext práve beží: mohol dostať pokyn zaspať
      await Promise.race([ctx.resume(), new Promise((res) => setTimeout(res, 1500))]);
      const worklet = await g.mod;
      if (this.dead) return;
      const rate = ctx.sampleRate;
      const handle = (f32) => {
        let sum = 0;
        for (let i = 0; i < f32.length; i++) sum += f32[i] * f32[i];
        onLevel(Math.sqrt(sum / f32.length));
        onChunk(Recorder.toPcm16(f32, rate));
      };
      if (worklet) {
        this.node = new AudioWorkletNode(ctx, 'hud-rec');
        this.node.port.onmessage = (e) => handle(e.data);
        this.src.connect(this.node);
      } else {
        this.node = ctx.createScriptProcessor(4096, 1, 1);
        this.node.onaudioprocess = (ev) => handle(new Float32Array(ev.inputBuffer.getChannelData(0)));
        this.src.connect(this.node);
        this.node.connect(ctx.destination);
      }
    }

    static toPcm16(f32, rate) {
      let data = f32;
      if (rate !== 16000) {
        const ratio = rate / 16000;
        const out = new Float32Array(Math.floor(f32.length / ratio));
        for (let i = 0; i < out.length; i++) {
          const a = Math.floor(i * ratio);
          const b = Math.max(a + 1, Math.floor((i + 1) * ratio));
          let s = 0;
          for (let j = a; j < b; j++) s += f32[j];
          out[i] = s / (b - a);
        }
        data = out;
      }
      const pcm = new Int16Array(data.length);
      for (let i = 0; i < data.length; i++) pcm[i] = clamp(data[i], -1, 1) * 0x7fff;
      return pcm;
    }

    stop() {
      this.dead = true;
      try { if (this.node) { this.node.disconnect(); if (this.node.port) this.node.port.onmessage = null; this.node.onaudioprocess = null; } } catch (e) { /* ignore */ }
      try { this.src && this.src.disconnect(); } catch (e) { /* ignore */ }
      try { this.stream && this.stream.getTracks().forEach((t) => t.stop()); } catch (e) { /* ignore */ }
      this.node = this.src = this.stream = this.ctx = null;
      if (this.held) {
        this.held = false;
        Recorder.release();
      }
    }
  }

  /* ---------- animovaná entita (canvas) ---------- */
  const TARGET = {
    idle: { spin: 0.16, disp: 0.03, bright: 0.72, band: 0, scale: 1, warm: 0 },
    listening: { spin: 0.34, disp: 0.05, bright: 1, band: 0, scale: 1.06, warm: 0 },
    thinking: { spin: 1.7, disp: 0.07, bright: 0.9, band: 1, scale: 0.96, warm: 0 },
    speaking: { spin: 0.5, disp: 0.06, bright: 1, band: 0, scale: 1.03, warm: 0 },
    error: { spin: 0.1, disp: 0.12, bright: 0.9, band: 0, scale: 0.98, warm: 1 },
    accept: { spin: 0.3, disp: 0.03, bright: 1, band: 0, scale: 1, warm: 0 },
  };

  const WEATHER_ICONS = {
    'clear-night': '✨', cloudy: '☁️', fog: '🌫️', hail: '🌧️', lightning: '🌩️', 'lightning-rainy': '⛈️', partlycloudy: '🌤️',
    pouring: '🌧️', rainy: '🌧️', snowy: '🌨️', 'snowy-rainy': '🌨️', sunny: '☀️', windy: '💨', 'windy-variant': '💨', exceptional: '🌪️',
  };
  // stav počasia → vrstvy efektov [druh, počet, rýchlosť] a či sa má blýskať
  const WEATHER_FX = {
    sunny: { layers: [['sun', 16, 1]] },
    'clear-night': { layers: [['stars', 46, 1]] },
    partlycloudy: { layers: [['cloud', 3, 1]] },
    cloudy: { layers: [['cloud', 6, 1]] },
    fog: { layers: [['fog', 6, 1]] },
    rainy: { layers: [['rain', 60, 1.5]] },
    pouring: { layers: [['rain', 130, 2.5]] },
    hail: { layers: [['hail', 60, 2.6]] },
    lightning: { layers: [['cloud', 5, 1]], flash: true },
    'lightning-rainy': { layers: [['rain', 80, 2]], flash: true },
    snowy: { layers: [['snow', 80, 1]] },
    'snowy-rainy': { layers: [['snow', 45, 1.3], ['rain', 30, 1.4]] },
    windy: { layers: [['wind', 34, 1]] },
    'windy-variant': { layers: [['wind', 34, 1], ['cloud', 3, 3]] },
    exceptional: { layers: [['wind', 70, 1.6]] },
  };

  // slnko, mesiac a hviezdy podľa počasia: [viditeľnosť telesa 0..1, hviezdy 0..1, závoj 0..1 (teleso je len rozmazaná žiara)]
  // tkanina priestoru: vzdialenosť pohľadu, dosah, rast rozstupu kruhov, sila čiar pri entite a v diaľke
  // tieň tkaniny: kruh svetla okolo entity (od s0 do s1 polomerov sa plocha stmieva až po silu sA)
  const FAB = { d: 11, rMax: 36, grow: 0.15, a: 0.3, far: 0.1, s0: 1.5, s1: 6.5, sA: 0.52 };

  const WEATHER_SKY = {
    sunny: [1, 1, 0], 'clear-night': [1, 1, 0], partlycloudy: [0.8, 0.55, 0.22], cloudy: [0.5, 0, 0.65], fog: [0.45, 0, 0.8],
    rainy: [0.15, 0, 1], pouring: [0.06, 0, 1], hail: [0.1, 0, 1], lightning: [0.12, 0, 1], 'lightning-rainy': [0.06, 0, 1],
    snowy: [0.2, 0, 1], 'snowy-rainy': [0.15, 0, 1], windy: [0.92, 0.8, 0], 'windy-variant': [0.55, 0.25, 0.5], exceptional: [0.3, 0, 0.8],
  };
  // fáza mesiaca z dátumu: 0 nov, 0.25 prvá štvrť, 0.5 spln, 0.75 posledná štvrť
  const hudMoonPhase = (d) => {
    const p = ((d.getTime() / 86400000 + 2440587.5 - 2451550.1) / 29.530588853) % 1;
    return p < 0 ? p + 1 : p;
  };
  // stále rovnaké „náhodné“ čísla, aby povrch slnka a mesiaca vyzeral pri každom načítaní rovnako
  const hudSeeded = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let v = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
  // moria na privrátenej strane Mesiaca: [x, y (hore kladné), polomer x, polomer y] v polomeroch kotúča, sever hore
  const HUD_MARIA = [[-0.55, 0.12, 0.3, 0.38], [-0.27, 0.48, 0.25, 0.22], [0.26, 0.4, 0.16, 0.16], [0.44, 0.12, 0.2, 0.17], [0.76, 0.26, 0.085, 0.1],
    [0.66, -0.08, 0.12, 0.14], [0.47, -0.26, 0.075, 0.08], [-0.17, -0.36, 0.17, 0.15], [-0.52, -0.36, 0.095, 0.1], [0.02, 0.8, 0.42, 0.06],
    [0.07, 0.2, 0.07, 0.06], [-0.4, -0.1, 0.16, 0.12]];

  class Orb {
    constructor(canvas) {
      this.c = canvas;
      this.g = canvas.getContext('2d');
      this.t = 0;
      this.ang = 0;
      this.level = 0;
      this.lv = 0;
      this.phase = 'idle';
      this.p = Object.assign({}, TARGET.idle);
      this.accent = [236, 208, 170];
      this.warn = [232, 146, 93];
      // nepokoj pri hlásení: sila pohybu 0..1, sila zafarbenia 0..1, farba a spôsob
      this.mood = 0;
      this.moodS = 0;
      this.tint = 0;
      this.tintS = 0;
      this.moodKind = 'D'; // písmená sa dajú spojiť: A tep · B chvenie · C rozpad · D maják
      this.sweepA = 0;
      this.pingPh = 0;
      this.moodCol = [255, 77, 94];
      this.moodColS = [255, 77, 94];
      this.flare = { t0: -9, u: [0, 1, 0] };
      this.weather = null;
      this.emoji = '';
      this.effects = true;
      this.heat = 0;
      this.cold = 0;
      this.heatS = 0;
      this.coldS = 0;
      this.embers = Array.from({ length: 80 }, () => ({ x: Math.random() * 2 - 1, y: Math.random(), s: 0.4 + Math.random() * 0.6, ph: Math.random() * 6.283 }));
      this.fx = null;
      this.flash = 0;
      this.nextFlash = 4;
      const N = 2000;
      const pts = new Float32Array(N * 3);
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2;
        const r = Math.sqrt(1 - y * y);
        const th = i * golden;
        pts[i * 3] = Math.cos(th) * r;
        pts[i * 3 + 1] = y;
        pts[i * 3 + 2] = Math.sin(th) * r;
      }
      this.pts = pts;
      this.n = N;
      this.rnd = Float32Array.from({ length: N }, () => Math.random());
      this.fxWave = this.fxOk = this.fxNo = null;
      this.win = null;
      this.geo = { cx: 0, cy: 0, R: 1 };
      // ustúpenie satelitom: mierka a posun stredu v CSS pixeloch (cieľ a vyhladená hodnota)
      this.zoom = 1;
      this.zoomS = 1;
      this.off = [0, 0];
      // závoj: kde leží text (stred, polomery, pad = okraj) a disky satelitov; kresba entity a mriežka tam zoslabnú
      this.veil = null;
      this.veilS = null;
      // sila závoja: keď nápis ustúpi satelitu, zoslabne s ním
      this.veilK = 1;
      this.veilKS = 1;
      this.holes = [];
      this.offS = [0, 0];
      // druhá vrstva: čiastočné rozídenie a zamrznutie (cieľ, vyhladená hodnota), krátke zneistenie a skutočný čas
      this.hold = 0;
      this.holdS = 0;
      this.kick = 0;
      this.rt = 0;
      // priestor: farba tela gule, tieňovanie a tkanina; slnko/mesiac na obežnej dráhe
      this.bg = [44, 35, 28];
      this.depth = true;
      this.sky = null;            // { night, low, phase, south } alebo null = bez telesa
      this.skyVis = 1;
      this.skyVeil = 0;
      this.starK = 1;
      this.skyVisS = 1;
      this.skyVeilS = 0;
      this.starKS = 1;
      this.nightS = -1;
      this.skyA = 0.9;
      this._tex = {};
      this._buf = new Float32Array(N * 4);
      this._front = new Uint8Array(N);
      const sr = hudSeeded(11);
      this.stars = Array.from({ length: 84 }, () => ({ x: sr() * 2 - 1, y: sr() * 2 - 1, s: 0.3 + sr() * 0.7, ph: sr() * 6.283, b: 0.45 + 0.55 * sr() }));
    }

    setWeather(state, emoji, clouds) {
      this.emoji = emoji || '';
      const skyDef = WEATHER_SKY[state] || [1, 1, 0];
      let vis = skyDef[0];
      // pokrytie oblohy z entity počasia spresní, ako veľmi teleso presvitá
      if (Number.isFinite(clouds) && skyDef[2] <= 0.25) vis = Math.min(vis, clamp(1.05 - 0.6 * (clouds / 100), 0.45, 1));
      this.skyVis = vis;
      this.starK = skyDef[1];
      this.skyVeil = skyDef[2];
      if (state === this.weather) return;
      this.weather = state;
      const def = WEATHER_FX[state];
      this.fx = null;
      if (!def) return;
      this.fx = {
        flash: !!def.flash,
        layers: def.layers.map(([kind, n, speed]) => ({
          kind,
          speed,
          parts: Array.from({ length: n }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, s: 0.55 + Math.random() * 0.45, ph: Math.random() * 6.283 })),
        })),
      };
    }

    _weather(g, cx, cy, R, px, dt, t, col) {
      const fx = this.fx;
      if (!fx || !this.effects) return;
      const H = R * 1.6;
      const warn = `${this.warn[0]},${this.warn[1]},${this.warn[2]}`;
      const fade = (p) => clamp((1 - Math.hypot(p.x, p.y)) / 0.22, 0, 1);
      const wrap = (p) => {
        if (p.y > 1) p.y -= 2;
        if (p.x > 1) p.x -= 2;
        if (p.x < -1) p.x += 2;
      };
      g.lineCap = 'round';
      for (const layer of fx.layers) {
        if (this.sky && (layer.kind === 'sun' || layer.kind === 'stars')) continue;
        const sp = layer.speed;
        g.strokeStyle = g.fillStyle = `rgb(${col})`;
        switch (layer.kind) {
          case 'rain':
          case 'hail':
            g.lineWidth = (layer.kind === 'hail' ? 2.4 : 1.5) * px;
            for (const p of layer.parts) {
              p.y += dt * 0.75 * sp * p.s;
              p.x += dt * 0.16 * sp * p.s;
              wrap(p);
              const L = (layer.kind === 'hail' ? 0.014 : 0.11) * H * p.s;
              g.globalAlpha = 0.75 * fade(p);
              g.beginPath();
              g.moveTo(cx + p.x * H, cy + p.y * H);
              g.lineTo(cx + p.x * H - L * 0.21, cy + p.y * H - L);
              g.stroke();
            }
            break;
          case 'snow':
            for (const p of layer.parts) {
              p.y += dt * 0.11 * sp * p.s;
              p.x += dt * 0.05 * Math.sin(t * 0.8 + p.ph);
              wrap(p);
              g.globalAlpha = 0.85 * fade(p);
              g.beginPath();
              g.arc(cx + p.x * H, cy + p.y * H, (1.4 + 1.8 * p.s) * px, 0, 6.283);
              g.fill();
            }
            break;
          case 'stars':
            for (const p of layer.parts) {
              g.globalAlpha = (0.2 + 0.8 * Math.abs(Math.sin(t * 0.7 * p.s + p.ph))) * fade(p);
              g.beginPath();
              g.arc(cx + p.x * H, cy + p.y * H, (0.9 + 1.2 * p.s) * px, 0, 6.283);
              g.fill();
            }
            break;
          case 'wind':
            g.lineWidth = 1.2 * px;
            for (const p of layer.parts) {
              p.x += dt * 1.1 * sp * p.s;
              wrap(p);
              const y = cy + (p.y + 0.03 * Math.sin(t * 2 + p.ph)) * H;
              g.globalAlpha = 0.42 * fade(p);
              g.beginPath();
              g.moveTo(cx + p.x * H, y);
              g.lineTo(cx + (p.x - 0.13 * p.s) * H, y);
              g.stroke();
            }
            break;
          case 'cloud':
            for (const p of layer.parts) {
              p.x += dt * 0.022 * sp * p.s;
              wrap(p);
              const x = cx + p.x * H;
              const y = cy + (p.y * 0.55 - 0.18) * H;
              const r = H * (0.26 + 0.16 * p.s);
              const grad = g.createRadialGradient(0, 0, 0, 0, 0, r);
              grad.addColorStop(0, `rgba(${col},${0.17 * fade({ x: p.x, y: p.y * 0.55 - 0.18 })})`);
              grad.addColorStop(1, `rgba(${col},0)`);
              g.globalAlpha = 1;
              g.fillStyle = grad;
              g.save();
              g.translate(x, y);
              g.scale(1, 0.55);
              g.beginPath();
              g.arc(0, 0, r, 0, 6.283);
              g.fill();
              g.restore();
            }
            break;
          case 'fog':
            for (const p of layer.parts) {
              p.x += dt * 0.03 * p.s * (p.ph > 3.14 ? 1 : -1);
              wrap(p);
              const y = cy + p.y * 0.8 * H;
              const half = H * Math.sqrt(Math.max(0, 1 - (p.y * 0.8) ** 2)) * 0.95;
              g.globalAlpha = 0.1 + 0.05 * Math.sin(t * 0.5 + p.ph);
              g.lineWidth = H * 0.035 * p.s;
              g.beginPath();
              g.moveTo(cx - half + p.x * H * 0.1, y);
              g.lineTo(cx + half + p.x * H * 0.1, y);
              g.stroke();
            }
            break;
          case 'sun':
            g.strokeStyle = `rgb(${warn})`;
            g.lineWidth = 2.2 * px;
            layer.parts.forEach((p, i) => {
              const a = (i / layer.parts.length) * 6.283 + t * 0.08;
              const r1 = R * (1.28 + 0.09 * Math.sin(t * 1.4 + p.ph));
              g.globalAlpha = 0.55;
              g.beginPath();
              g.moveTo(cx + Math.cos(a) * R * 1.1, cy + Math.sin(a) * R * 1.1);
              g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
              g.stroke();
            });
            break;
          default:
            break;
        }
      }
      if (fx.flash) {
        if (t > this.nextFlash) {
          this.flash = 0.22;
          this.nextFlash = t + 5 + Math.random() * 7;
          const x0 = (Math.random() * 1.2 - 0.6) * H;
          this.bolt = [[x0, -H * 0.95]];
          for (let i = 1; i <= 6; i++) this.bolt.push([x0 + (Math.random() - 0.5) * H * 0.28, -H * 0.95 + (i / 6) * H * 0.75]);
        }
        if (this.flash > 0 && this.bolt) {
          this.flash -= dt;
          g.strokeStyle = '#fff';
          g.lineWidth = 2 * px;
          g.globalAlpha = clamp(this.flash / 0.22, 0, 1);
          g.beginPath();
          this.bolt.forEach(([x, y], i) => (i ? g.lineTo(cx + x, cy + y) : g.moveTo(cx + x, cy + y)));
          g.stroke();
        }
      }
      g.lineCap = 'butt';
      g.strokeStyle = g.fillStyle = `rgb(${col})`;
    }

    _fire(g, cx, cy, R, px, dt, t) {
      const h = this.heatS;
      if (h < 0.02 || !this.effects) return;
      const w = this.warn;
      const hotc = `${Math.round(w[0] + (255 - w[0]) * 0.5)},${Math.round(w[1] + (255 - w[1]) * 0.5)},${Math.round(w[2] + (255 - w[2]) * 0.35)}`;
      const base = `${w[0]},${w[1]},${w[2]}`;
      g.lineCap = 'round';
      // plamene po hornej časti gule
      const N = 46;
      for (let i = 0; i < N; i++) {
        const a = -2.05 + (i / (N - 1)) * 4.1;
        const top = 0.45 + 0.55 * Math.cos(a * 0.75);
        const flick = Math.abs(Math.sin(t * 3.3 + i * 1.7) * Math.sin(t * 1.4 + i * 0.63));
        const L = R * h * top * (0.16 + 0.5 * flick);
        const x0 = cx + Math.sin(a) * R * 0.97;
        const y0 = cy - Math.cos(a) * R * 0.97;
        const sway = Math.sin(t * 2.2 + i * 0.9) * L * 0.28;
        const x1 = x0 + Math.sin(a) * L * 0.35 + sway;
        const y1 = y0 - L;
        const grad = g.createLinearGradient(x0, y0, x1, y1);
        grad.addColorStop(0, `rgba(${hotc},${0.85 * h})`);
        grad.addColorStop(0.5, `rgba(${base},${0.55 * h})`);
        grad.addColorStop(1, `rgba(${base},0)`);
        g.strokeStyle = grad;
        g.globalAlpha = 1;
        g.lineWidth = (2 + 2.4 * flick) * px;
        g.beginPath();
        g.moveTo(x0, y0);
        g.quadraticCurveTo(x0 + sway * 0.4, y0 - L * 0.55, x1, y1);
        g.stroke();
      }
      // iskry stúpajúce nahor
      const n = Math.round(this.embers.length * h);
      g.fillStyle = `rgb(${hotc})`;
      for (let i = 0; i < n; i++) {
        const e = this.embers[i];
        e.y += dt * (0.22 + 0.3 * e.s);
        if (e.y > 1) {
          e.y = 0;
          e.x = Math.random() * 2 - 1;
        }
        const x = cx + (e.x * 0.95 + 0.07 * Math.sin(t * 2 + e.ph)) * R;
        const y = cy + R * 0.5 - e.y * R * 2.2;
        g.globalAlpha = (1 - e.y) * 0.9 * h;
        g.beginPath();
        g.arc(x, y, (0.9 + 1.5 * e.s) * px, 0, 6.283);
        g.fill();
      }
      g.lineCap = 'butt';
    }

    /* ---------- priestor: tkanina, telo gule, hviezdy, slnko a mesiac ---------- */

    /* Tkanina priestoru: sieť sústredných kruhov a lúčov v perspektíve, ktorá sa pod entitou prehýba do jamy. */
    /* Tkanina priestoru na vlastnom plátne cez celú obrazovku: rovina v miernej perspektíve, ktorá sa pod
       entitou prehýba do jamy, a pod ňou tieň, ktorý sa od entity v kruhoch stupňuje do tmy.
       Prekresľuje sa len pri zmene (hlas, úder, farba, rozmer), v pokoji stojí. */
    _space(S, rgb, alpha, pull) {
      const sp = this.sp;
      if (!sp) return;
      // farba a hĺbka jamy sa berú po stupňoch, aby sa plátno neprekresľovalo pre nebadateľné zmeny
      const col = rgb.split(',').map((v) => Math.min(255, Math.round(v / 6) * 6)).join(',');
      const g = sp.g;
      const W = sp.w;
      const H = sp.h;
      const R = S * 0.25 * sp.k;
      const cx = sp.x + this.geo.cx * sp.k;
      const cy = sp.y + this.geo.cy * sp.k;
      const al = Math.round(clamp(alpha, 0, 1) * 50) / 50;
      const pl = Math.round(pull * 70) / 70;
      const b = this.bg;
      const dark = `${Math.round(b[0] * 0.3)},${Math.round(b[1] * 0.3)},${Math.round(b[2] * 0.3)}`;
      const vl = this.veilS;
      const vs = vl ? `${Math.round(this.veilKS * 12)},${Math.round(vl.x / 8)},${Math.round(vl.y / 8)},${Math.round(vl.rx / 8)},${Math.round(vl.ry / 8)}` : '';
      const sig = `${vs}|${col}|${al}|${pl}|${Math.round(cx)}|${Math.round(cy)}|${Math.round(R)}|${W}|${H}|${dark}`;
      if (sig === this._spSig) return;
      this._spSig = sig;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      g.clearRect(0, 0, W, H);
      if (al <= 0 || R < 4) return;
      const q = 0.3;
      const y0 = cy + R * 0.58;
      const d = R * FAB.d;
      const hy = y0 - q * d;
      const D = R * 0.72 * pl;
      const r0 = R * 0.85;
      const r1 = R * 2.4;
      // jama: strmý stred a dlhý dobeh, aby zakrivenie bolo cítiť aj ďaleko od entity
      const well = (r) => D * (0.74 / (1 + (r / r0) * (r / r0)) + 0.26 / Math.sqrt(1 + (r / r1) * (r / r1)));
      const sMin = 0.24;
      const sMax = 4.5;
      const mg = R * 0.5;
      let pxv = 0;
      let pyv = 0;
      let pok = false;
      let pvis = false;
      let down = false;
      const start = () => { pok = false; down = false; };
      const vert = (X, Z, r) => {
        const s = d / (d - Z);
        const ok = s > sMin && s < sMax && Z < d;
        const x = cx + X * s;
        const y = hy + (y0 - hy + well(r)) * s;
        const vis = ok && x > -mg && x < W + mg && y > -mg && y < H + mg;
        if (ok && pok && (vis || pvis)) {
          if (!down) g.moveTo(pxv, pyv);
          g.lineTo(x, y);
          down = true;
        } else down = false;
        pxv = x; pyv = y; pok = ok; pvis = vis;
      };
      // polomery kruhov: pri entite husto, ďalej s rastúcim rozstupom
      const radii = [];
      for (let r = 0.3; r < FAB.rMax; r += Math.max(0.11, r * FAB.grow)) radii.push(r * R);
      g.beginPath();
      for (const r of radii) {
        const n = Math.round(clamp(40 + (r / R) * 14, 48, 200));
        start();
        for (let i = 0; i <= n; i++) {
          const th = (i / n) * 6.2832;
          vert(r * Math.cos(th), r * Math.sin(th), r);
        }
      }
      // lúče: ďalej od entity sa zahusťujú, aby oká mriežky nerástli donekonečna
      const levels = [[28, 0], [28, 2.6], [56, 6.5], [112, 15]];
      for (const [cnt, from] of levels) {
        if (from > FAB.rMax) break;
        const first = radii.findIndex((r) => r >= from * R);
        if (first < 0) break;
        for (let i = 0; i < cnt; i++) {
          // nové lúče padnú presne medzi tie doterajšie
          const th = ((i + (from ? 0.5 : 0)) / cnt) * 6.2832 + 0.11;
          const cs = Math.cos(th);
          const sn = Math.sin(th);
          start();
          for (let j = first; j < radii.length; j++) {
            const r = radii[j];
            if (j > first && radii[j] - radii[j - 1] > R * 0.5) {
              const rm = (r + radii[j - 1]) / 2;
              vert(rm * cs, rm * sn, rm);
            }
            vert(r * cs, r * sn, r);
          }
        }
      }
      // sila čiar: pri entite zreteľné, do diaľky slabnú na jemnú sieť
      const grad = g.createRadialGradient(cx, y0, 0, cx, y0, R * 9);
      grad.addColorStop(0, `rgba(${col},1)`);
      grad.addColorStop(0.14, `rgba(${col},0.86)`);
      grad.addColorStop(0.3, `rgba(${col},0.5)`);
      grad.addColorStop(0.55, `rgba(${col},0.27)`);
      grad.addColorStop(1, `rgba(${col},${FAB.far})`);
      g.strokeStyle = grad;
      g.lineWidth = Math.max(0.75, (S / 520) * sp.k);
      g.lineJoin = 'round';
      g.globalAlpha = al * FAB.a;
      g.stroke();
      // v diaľke sa rovina stráca v opare
      const ya = hy + (y0 - hy) * sMin;
      const yb = hy + (y0 - hy) * 0.6;
      if (yb > 0) {
        const fade = g.createLinearGradient(0, ya, 0, yb);
        fade.addColorStop(0, 'rgba(0,0,0,0)');
        fade.addColorStop(1, 'rgba(0,0,0,1)');
        g.globalCompositeOperation = 'destination-in';
        g.globalAlpha = 1;
        g.fillStyle = fade;
        g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = 'source-over';
      }
      // pod textom čiary mriežky zoslabnú, tieň ostane
      if (vl) this._veilDraw(g, sp.x + vl.x * sp.k, sp.y + vl.y * sp.k, vl.rx * sp.k, vl.ry * sp.k, 0.86 * this.veilKS);
      // tieň tkaniny: okolo entity ostáva kruh svetla, od neho sa plocha v kruhoch stmieva smerom k textom;
      // kreslí sa pod čiary, takže mriežka v tme ostáva čitateľná
      const shade = g.createRadialGradient(cx, cy, 0, cx, cy, R * FAB.s1);
      for (let i = 0; i <= 16; i++) {
        const u = clamp(((i / 16) * FAB.s1 - FAB.s0) / (FAB.s1 - FAB.s0), 0, 1);
        shade.addColorStop(i / 16, `rgba(${dark},${(FAB.sA * Math.pow(u * u * (3 - 2 * u), 0.8)).toFixed(4)})`);
      }
      g.globalCompositeOperation = 'destination-over';
      g.globalAlpha = al;
      g.fillStyle = shade;
      g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
    }

    /* Telo gule je plyn: vnútro len jemne tmavne (na odvrátenej strane viac), prelievajú sa v ňom svetlé chumáče
       a okraj smerom k svetlu sa rozsvieti. Kreslí sa medzi zadné a predné body. */
    _bodyDisc(g, cx, cy, R, px, col, L, dirK, alpha, t) {
      if (alpha < 0.01) return;
      const b = this.bg;
      const dark = `${Math.round(b[0] * 0.5)},${Math.round(b[1] * 0.5)},${Math.round(b[2] * 0.5)}`;
      const lx = cx + L[0] * R * 0.5;
      const ly = cy + L[1] * R * 0.5;
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      let grad = g.createRadialGradient(lx, ly, R * 0.05, cx, cy, R * 1.07);
      grad.addColorStop(0, `rgba(${dark},${0.04 * alpha})`);
      grad.addColorStop(0.5, `rgba(${dark},${0.16 * alpha})`);
      grad.addColorStop(0.86, `rgba(${dark},${0.24 * alpha})`);
      grad.addColorStop(1, `rgba(${dark},0)`);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(cx, cy, R * 1.07, 0, 6.2832);
      g.fill();
      g.globalCompositeOperation = 'lighter';
      // chumáče plynu sa vo vnútri pomaly prelievajú
      for (let i = 0; i < 6; i++) {
        const a0 = t * (0.06 + 0.017 * i) * (i % 2 ? 1 : -1) + i * 1.9;
        const d0 = R * (0.2 + 0.3 * Math.abs(Math.sin(t * 0.045 + i * 2.3)));
        const gx = cx + Math.cos(a0) * d0;
        const gy = cy + Math.sin(a0) * d0 * 0.8;
        const gr = R * (0.4 + 0.12 * Math.sin(t * 0.1 + i));
        grad = g.createRadialGradient(gx, gy, 0, gx, gy, gr);
        grad.addColorStop(0, `rgba(${col},${0.06 * alpha})`);
        grad.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = grad;
        g.beginPath();
        g.arc(gx, gy, gr, 0, 6.2832);
        g.fill();
      }
      // tenká atmosféra po celom obvode
      g.strokeStyle = `rgb(${col})`;
      g.globalAlpha = 0.1 * alpha;
      g.lineWidth = 1.2 * px;
      g.beginPath();
      g.arc(cx, cy, R * 0.99, 0, 6.2832);
      g.stroke();
      if (dirK > 0.01) {
        // odlesk na osvetlenej strane a svetlý okraj smerom k svetlu
        const face = 0.35 + 0.65 * clamp(L[2] * 0.5 + 0.5, 0, 1);
        grad = g.createRadialGradient(lx, ly, 0, lx, ly, R * 0.95);
        grad.addColorStop(0, `rgba(${col},${0.15 * dirK * face * alpha})`);
        grad.addColorStop(1, `rgba(${col},0)`);
        g.globalAlpha = 1;
        g.fillStyle = grad;
        g.beginPath();
        g.arc(cx, cy, R * 0.985, 0, 6.2832);
        g.fill();
        const la = Math.atan2(L[1], L[0]);
        const flat = Math.hypot(L[0], L[1]);
        g.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          g.globalAlpha = (0.36 - 0.1 * i) * dirK * alpha * (0.35 + 0.65 * flat);
          g.lineWidth = (1.1 + 1.3 * i) * px;
          g.beginPath();
          g.arc(cx, cy, R * 0.99, la - 1.15 + 0.2 * i, la + 1.15 - 0.2 * i);
          g.stroke();
        }
        g.lineCap = 'butt';
      }
      g.fillStyle = g.strokeStyle = `rgb(${col})`;
      g.globalAlpha = 1;
    }

    /* Nočná obloha: hviezdy, ktorých svetlo entita ohýba, takže sa pri jej okraji zhusťujú a odsúvajú. */
    _stars(g, cx, cy, R, px, t, k) {
      const H = R * 1.96;
      g.globalCompositeOperation = 'lighter';
      g.fillStyle = 'rgb(232,236,255)';
      for (const s of this.stars) {
        let dx = s.x * H;
        let dy = s.y * H;
        const r = Math.hypot(dx, dy) || 1;
        if (r > H) continue;
        const rl = r + (R * R * 0.42) / r;
        if (rl > H) continue;
        dx *= rl / r;
        dy *= rl / r;
        g.globalAlpha = k * s.b * (0.25 + 0.75 * Math.abs(Math.sin(t * 0.6 * s.s + s.ph))) * clamp((H - rl) / (H * 0.12), 0, 1);
        const z = (0.8 + 1.5 * s.s) * px;
        g.fillRect(cx + dx - z / 2, cy + dy - z / 2, z, z);
      }
    }

    /* Teleso na obežnej dráhe: cez deň slnko, v noci mesiac; pri východe a západe sa prelínajú. */
    _body(g, o, R, px, t, alpha) {
      const sky = this.sky;
      if (!sky) return;
      const kz = 1 + 0.26 * (o.z / o.A);
      const size = clamp(Math.ceil((R * 0.2 * 1.3 * 2) / 16) * 16, 48, 320);
      const night = this.nightS;
      if (night < 0.98) this._sun(g, o.x, o.y, R * 0.19 * kz, this.skyVisS * (1 - night) * alpha, this.skyVeilS, sky.low || 0, t, px, size);
      if (night > 0.02) this._moon(g, o.x, o.y, R * 0.16 * kz, this.skyVisS * night * alpha, this.skyVeilS, sky.phase, sky.south, px, size);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 1;
    }

    _sun(g, x, y, r, a, veil, low, t, px, size) {
      if (a < 0.01) return;
      const lo = (v) => Math.round(v * (1 - 0.4 * low));
      const c = `255,${lo(214)},${lo(140)}`;
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 1;
      // koróna; za oblakmi je väčšia a plochejšia
      const cr = r * (3.4 + 2.4 * veil);
      let grad = g.createRadialGradient(x, y, r * 0.6, x, y, cr);
      grad.addColorStop(0, `rgba(${c},${0.55 * a * (1 - 0.4 * veil)})`);
      grad.addColorStop(0.32, `rgba(${c},${0.17 * a})`);
      grad.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, cr, 0, 6.2832);
      g.fill();
      const detail = clamp(a * (1 - veil) * 1.15, 0, 1);
      if (detail > 0.05) {
        // lúče koróny: pomaly sa otáčajú a dýchajú
        g.fillStyle = `rgb(${c})`;
        for (let i = 0; i < 12; i++) {
          const an = (i / 12) * 6.2832 + t * 0.025 + (i % 2) * 0.13;
          const len = r * (1.5 + 0.6 * Math.sin(t * 0.7 + i * 2.1) + (i % 3 === 0 ? 0.9 : 0));
          g.globalAlpha = 0.11 * detail;
          g.beginPath();
          g.moveTo(x + Math.cos(an - 0.085) * r * 0.97, y + Math.sin(an - 0.085) * r * 0.97);
          g.lineTo(x + Math.cos(an) * (r + len), y + Math.sin(an) * (r + len));
          g.lineTo(x + Math.cos(an + 0.085) * r * 0.97, y + Math.sin(an + 0.085) * r * 0.97);
          g.closePath();
          g.fill();
        }
        // protuberancie: slučky plazmy nad okrajom, otáčajú sa s povrchom
        g.strokeStyle = `rgb(255,${lo(128)},${lo(72)})`;
        g.lineCap = 'round';
        g.lineWidth = Math.max(0.8, r * 0.03);
        for (let i = 0; i < 3; i++) {
          const an = t * 0.04 + i * 2.25 + 0.6;
          const sp = 0.11 + 0.035 * i;
          const hh = r * (0.17 + 0.11 * Math.sin(t * 0.45 + i * 1.9));
          g.globalAlpha = 0.5 * detail;
          g.beginPath();
          g.moveTo(x + Math.cos(an - sp) * r * 0.97, y + Math.sin(an - sp) * r * 0.97);
          g.quadraticCurveTo(x + Math.cos(an) * (r + hh * 1.7), y + Math.sin(an) * (r + hh * 1.7), x + Math.cos(an + sp) * r * 0.97, y + Math.sin(an + sp) * r * 0.97);
          g.stroke();
        }
        g.lineCap = 'butt';
        // kotúč: okrajové stemnenie, granulácia a škvrny sa otáčajú, druhá vrstva proti nim – povrch vrie
        const tex = this._sunTex(size, low);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = detail;
        g.save();
        g.translate(x, y);
        g.rotate(t * 0.04);
        g.drawImage(tex, -r, -r, r * 2, r * 2);
        g.restore();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 0.55 * detail;
        g.save();
        g.translate(x, y);
        g.rotate(-t * 0.085);
        g.drawImage(this._sunNoiseTex(size), -r, -r, r * 2, r * 2);
        g.restore();
      }
      if (detail < 0.6) {
        // za oblakmi alebo v hmle ostane len rozmazaný svetlý kotúč
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 1;
        grad = g.createRadialGradient(x, y, 0, x, y, r * 1.6);
        grad.addColorStop(0, `rgba(255,${lo(248)},${lo(228)},${0.8 * a * (1 - detail)})`);
        grad.addColorStop(0.55, `rgba(${c},${0.35 * a * (1 - detail)})`);
        grad.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = grad;
        g.beginPath();
        g.arc(x, y, r * 1.6, 0, 6.2832);
        g.fill();
      }
    }

    _moon(g, x, y, r, a, veil, phase, south, px, size) {
      if (a < 0.01) return;
      const illum = 0.5 - 0.5 * Math.cos(6.2832 * phase);
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 1;
      // svit okolo mesiaca rastie s osvetlenou časťou; v opare je väčší a plochejší
      const hr = r * (2.8 + 2.6 * veil);
      let grad = g.createRadialGradient(x, y, r * 0.7, x, y, hr);
      grad.addColorStop(0, `rgba(214,222,250,${(0.08 + 0.24 * illum) * a})`);
      grad.addColorStop(1, 'rgba(214,222,250,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, hr, 0, 6.2832);
      g.fill();
      const detail = clamp(a * (1 - 0.85 * veil) * 1.15, 0, 1);
      if (detail > 0.05) {
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = detail;
        g.save();
        g.translate(x, y);
        if (south) g.rotate(Math.PI);
        g.drawImage(this._moonTex(size, phase), -r, -r, r * 2, r * 2);
        g.restore();
      }
      if (detail < 0.6) {
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = 1;
        grad = g.createRadialGradient(x, y, 0, x, y, r * 1.5);
        grad.addColorStop(0, `rgba(226,232,250,${0.6 * a * (0.25 + 0.75 * illum) * (1 - detail)})`);
        grad.addColorStop(1, 'rgba(226,232,250,0)');
        g.fillStyle = grad;
        g.beginPath();
        g.arc(x, y, r * 1.5, 0, 6.2832);
        g.fill();
      }
    }

    /* Predkreslený kotúč Slnka: okrajové stemnenie, granulácia, škvrny s polotieňom. Pri nízkom slnku červenie. */
    _sunTex(size, low) {
      const key = `${size}|${low.toFixed(1)}`;
      if (this._tex.sunKey === key) return this._tex.sun;
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const x = c.getContext('2d');
      const r = size / 2;
      const rnd = hudSeeded(7);
      const lo = (v) => Math.round(v * (1 - 0.4 * low));
      let grad = x.createRadialGradient(r, r, 0, r, r, r);
      grad.addColorStop(0, `rgb(255,${lo(252)},${lo(232)})`);
      grad.addColorStop(0.55, `rgb(255,${lo(238)},${lo(176)})`);
      grad.addColorStop(0.86, `rgb(255,${lo(198)},${lo(100)})`);
      grad.addColorStop(1, `rgb(238,${lo(130)},${lo(42)})`);
      x.fillStyle = grad;
      x.beginPath();
      x.arc(r, r, r * 0.985, 0, 6.2832);
      x.fill();
      x.save();
      x.clip();
      for (let i = 0; i < 460; i++) {
        const an = rnd() * 6.2832;
        const d = Math.sqrt(rnd()) * r * 0.97;
        x.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.075)' : `rgba(170,${lo(80)},0,0.075)`;
        x.beginPath();
        x.arc(r + Math.cos(an) * d, r + Math.sin(an) * d, r * (0.018 + 0.032 * rnd()), 0, 6.2832);
        x.fill();
      }
      for (const [sx, sy, sr] of [[-0.34, 0.1, 0.05], [-0.22, 0.19, 0.028], [0.36, -0.2, 0.04], [0.47, -0.12, 0.022]]) {
        const px0 = r + sx * r;
        const py0 = r + sy * r;
        grad = x.createRadialGradient(px0, py0, 0, px0, py0, sr * r * 2.3);
        grad.addColorStop(0, 'rgba(110,48,0,0.6)');
        grad.addColorStop(1, 'rgba(110,48,0,0)');
        x.fillStyle = grad;
        x.beginPath();
        x.arc(px0, py0, sr * r * 2.3, 0, 6.2832);
        x.fill();
        x.fillStyle = 'rgba(46,16,0,0.88)';
        x.beginPath();
        x.ellipse(px0, py0, sr * r, sr * r * 0.8, 0.4, 0, 6.2832);
        x.fill();
      }
      x.restore();
      this._tex.sun = c;
      this._tex.sunKey = key;
      return c;
    }

    _sunNoiseTex(size) {
      if (this._tex.noiseKey === size) return this._tex.noise;
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const x = c.getContext('2d');
      const r = size / 2;
      const rnd = hudSeeded(23);
      x.beginPath();
      x.arc(r, r, r * 0.97, 0, 6.2832);
      x.clip();
      for (let i = 0; i < 110; i++) {
        const an = rnd() * 6.2832;
        const d = Math.sqrt(rnd()) * r * 0.9;
        const br = r * (0.06 + 0.1 * rnd());
        const bx = r + Math.cos(an) * d;
        const by = r + Math.sin(an) * d;
        const grad = x.createRadialGradient(bx, by, 0, bx, by, br);
        grad.addColorStop(0, 'rgba(255,246,214,0.2)');
        grad.addColorStop(1, 'rgba(255,246,214,0)');
        x.fillStyle = grad;
        x.beginPath();
        x.arc(bx, by, br, 0, 6.2832);
        x.fill();
      }
      this._tex.noise = c;
      this._tex.noiseKey = size;
      return c;
    }

    /* Predkreslený kotúč Mesiaca: moria, jasné krátery s lúčmi, drobné krátery a skutočná fáza s popolavým svitom. */
    _moonTex(size, phase) {
      const sh = this.bg.map((v) => Math.round(v * 0.86));
      const key = `${size}|${phase.toFixed(2)}|${sh.join(',')}`;
      if (this._tex.moonKey === key) return this._tex.moon;
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const x = c.getContext('2d');
      const r = size / 2;
      const R0 = r * 0.985;
      const rnd = hudSeeded(41);
      let grad = x.createRadialGradient(r, r, 0, r, r, R0);
      grad.addColorStop(0, '#f1ecdf');
      grad.addColorStop(0.7, '#dcd6c7');
      grad.addColorStop(1, '#b4ae9f');
      x.fillStyle = grad;
      x.beginPath();
      x.arc(r, r, R0, 0, 6.2832);
      x.fill();
      x.save();
      x.clip();
      // zrno vrchovín
      for (let i = 0; i < 380; i++) {
        const an = rnd() * 6.2832;
        const d = Math.sqrt(rnd()) * R0;
        x.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(70,70,80,0.06)';
        x.beginPath();
        x.arc(r + Math.cos(an) * d, r + Math.sin(an) * d, R0 * (0.012 + 0.03 * rnd()), 0, 6.2832);
        x.fill();
      }
      // moria
      for (const [mx, my, rx, ry] of HUD_MARIA) {
        x.save();
        x.translate(r + mx * R0, r - my * R0);
        x.scale(rx * R0, ry * R0);
        grad = x.createRadialGradient(0, 0, 0, 0, 0, 1);
        grad.addColorStop(0, 'rgba(66,68,78,0.5)');
        grad.addColorStop(0.62, 'rgba(66,68,78,0.44)');
        grad.addColorStop(1, 'rgba(66,68,78,0)');
        x.fillStyle = grad;
        x.beginPath();
        x.arc(0, 0, 1, 0, 6.2832);
        x.fill();
        x.restore();
      }
      // drobné krátery: svetlý val a tmavé dno
      for (let i = 0; i < 70; i++) {
        const an = rnd() * 6.2832;
        const d = Math.sqrt(rnd()) * R0 * 0.94;
        const cr = R0 * (0.012 + 0.03 * rnd() * rnd());
        const kx = r + Math.cos(an) * d;
        const ky = r + Math.sin(an) * d;
        x.fillStyle = 'rgba(60,60,70,0.22)';
        x.beginPath();
        x.arc(kx, ky, cr, 0, 6.2832);
        x.fill();
        x.strokeStyle = 'rgba(255,255,250,0.3)';
        x.lineWidth = Math.max(0.6, cr * 0.35);
        x.beginPath();
        x.arc(kx, ky, cr, 3.6, 5.9);
        x.stroke();
      }
      // jasné krátery s lúčmi: Tycho, Koperník, Kepler, Aristarchos
      for (const [kx0, ky0, kr, rays, len] of [[-0.1, -0.68, 0.034, 11, 0.75], [-0.33, 0.16, 0.03, 8, 0.22], [-0.6, 0.13, 0.02, 6, 0.14], [-0.68, 0.4, 0.022, 0, 0]]) {
        const kx = r + kx0 * R0;
        const ky = r - ky0 * R0;
        x.strokeStyle = 'rgba(255,255,248,0.13)';
        x.lineWidth = Math.max(0.7, R0 * 0.012);
        for (let i = 0; i < rays; i++) {
          const an = (i / rays) * 6.2832 + rnd() * 0.5;
          const ll = R0 * len * (0.45 + 0.55 * rnd());
          x.beginPath();
          x.moveTo(kx, ky);
          x.lineTo(kx + Math.cos(an) * ll, ky + Math.sin(an) * ll);
          x.stroke();
        }
        grad = x.createRadialGradient(kx, ky, 0, kx, ky, kr * R0 * 2.2);
        grad.addColorStop(0, 'rgba(255,255,250,0.9)');
        grad.addColorStop(0.4, 'rgba(255,255,250,0.5)');
        grad.addColorStop(1, 'rgba(255,255,250,0)');
        x.fillStyle = grad;
        x.beginPath();
        x.arc(kx, ky, kr * R0 * 2.2, 0, 6.2832);
        x.fill();
      }
      // tmavé dná kráterov Plato a Grimaldi
      for (const [kx0, ky0, rx, ry] of [[-0.13, 0.78, 0.05, 0.028], [-0.88, -0.08, 0.03, 0.06]]) {
        x.fillStyle = 'rgba(58,60,70,0.55)';
        x.beginPath();
        x.ellipse(r + kx0 * R0, r - ky0 * R0, rx * R0, ry * R0, 0, 0, 6.2832);
        x.fill();
      }
      x.restore();
      // fáza: tieň ohraničuje okraj kotúča a elipsa terminátora; v tieni ostáva slabý popolavý svit
      const cv = Math.cos(6.2832 * phase);
      const waxing = phase < 0.5;
      x.globalCompositeOperation = 'source-atop';
      for (const [off, al] of [[0.1, 0.3], [0.05, 0.4], [0, 0.9]]) {
        const cc = clamp(cv + off, -1, 1);
        x.fillStyle = `rgba(${sh.join(',')},${al})`;
        x.beginPath();
        x.arc(r, r, R0 * 1.02, -Math.PI / 2, Math.PI / 2, waxing);
        for (let i = 0; i <= 32; i++) {
          const yy = R0 * 1.02 * (1 - (2 * i) / 32);
          const half = Math.sqrt(Math.max(0, R0 * R0 * 1.0404 - yy * yy));
          x.lineTo(r + (waxing ? cc : -cc) * half, r + yy);
        }
        x.closePath();
        x.fill();
      }
      x.globalCompositeOperation = 'source-over';
      this._tex.moon = c;
      this._tex.moonKey = key;
      return c;
    }

    static rgb(css) {
      const src = css == null ? '' : String(css).trim();
      if (!src) return null;
      const g = document.createElement('canvas').getContext('2d');
      if (!g) return null;
      // neplatnú farbu plátno ticho odmietne a nechá tú predošlú; dve rôzne východiskové farby to odhalia
      g.fillStyle = '#010203';
      g.fillStyle = src;
      const first = g.fillStyle;
      g.fillStyle = '#030201';
      g.fillStyle = src;
      if (first !== g.fillStyle) return null;
      const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(first);
      return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
    }

    /* rozlíšenie plátna: pomer bodov displeja (najviac 2) krát kvalita z regulátora plynulosti */
    scaleOf(base) {
      return Math.max(Math.min(1, base), base * (this.q || 1));
    }

    resize() {
      const r = this.c.getBoundingClientRect();
      const dpr = this.scaleOf(Math.min(window.devicePixelRatio || 1, 2));
      const w = Math.max(1, Math.round(r.width * dpr));
      const h = Math.max(1, Math.round(r.height * dpr));
      if (this.c.width !== w || this.c.height !== h) {
        this.c.width = w;
        this.c.height = h;
      }
      this._cw = this.c.clientWidth;
      this._ch = this.c.clientHeight;
      // plátno priestoru leží za celou kartou; rozlíšenie je zhora ohraničené plochou
      const sc = this.spaceC;
      if (sc) {
        const sr = sc.getBoundingClientRect();
        const sd = this.scaleOf(Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2e6 / Math.max(1, sr.width * sr.height))));
        const sw = Math.max(1, Math.round(sr.width * sd));
        const sh = Math.max(1, Math.round(sr.height * sd));
        if (sc.width !== sw || sc.height !== sh) {
          sc.width = sw;
          sc.height = sh;
        }
        this.sp = { g: this._spG || (this._spG = sc.getContext('2d')), k: sd / dpr, x: (r.left - sr.left) * sd, y: (r.top - sr.top) * sd, w: sw, h: sh };
        this._spSig = '';
      }
    }

    /* entita je hneď na svojom mieste (prvé vykreslenie, zmena veľkosti plátna); inak naň dôjde plynule */
    settle() {
      this.zoomS = this.zoom;
      this.offS[0] = this.off[0];
      this.offS[1] = this.off[1];
      this._ysp = [0, 0, 0];
      this.veilS = this.veil ? Object.assign({}, this.veil) : null;
    }

    /* závoj sa k novému textu presúva plynule */
    _veilStep(dt) {
      const dk = this.veilK - this.veilKS;
      this.veilKS = Math.abs(dk) < 0.02 ? this.veilK : this.veilKS + dk * (1 - Math.exp(-dt * 7));
      const v = this.veil;
      if (!v) {
        this.veilS = null;
        return;
      }
      const q = this.veilS || (this.veilS = Object.assign({}, v, { rx: 1, ry: 1 }));
      const k = 1 - Math.exp(-dt * 9);
      for (const key in v) {
        const d = v[key] - q[key];
        q[key] = Math.abs(d) < 0.5 ? v[key] : q[key] + d * k;
      }
    }

    _veilDraw(g, x, y, rx, ry, a) {
      if (rx < 2 || ry < 2) return;
      g.save();
      g.globalCompositeOperation = 'destination-out';
      g.globalAlpha = 1;
      g.translate(x, y);
      g.scale(rx, ry);
      const vg = g.createRadialGradient(0, 0, 0.3, 0, 0, 1);
      vg.addColorStop(0, `rgba(0,0,0,${a})`);
      vg.addColorStop(0.6, `rgba(0,0,0,${(a * 0.82).toFixed(3)})`);
      vg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = vg;
      g.fillRect(-1, -1, 2, 2);
      g.restore();
    }

    /* text pod entitou: jej oblúky a dráhy tam zoslabnú, guľa ostane celá. Dlhá odpoveď, ktorá siaha cez guľu, stlmí aj jej spodok.
       Pod diskami a popismi satelitov sa oblúky nekreslia, aby neprechádzali cez ikonu a písmo. */
    _veils(g, cx, cy, R, w, h) {
      const v = this.veilS;
      if (v) {
        g.save();
        g.beginPath();
        g.rect(0, 0, w, h);
        g.arc(cx, cy, R * 1.05, 0, 6.2832);
        g.clip('evenodd');
        this._veilDraw(g, v.x, v.y, v.rx, v.ry, 0.96 * this.veilKS);
        g.restore();
        const top = v.y - v.ry + v.pad;
        if (top < cy + R * 1.04) {
          const y0 = top - R * 0.35;
          const lg = g.createLinearGradient(0, y0, 0, top + R * 0.12);
          lg.addColorStop(0, 'rgba(0,0,0,0)');
          lg.addColorStop(1, `rgba(0,0,0,${(0.86 * this.veilKS).toFixed(3)})`);
          g.globalCompositeOperation = 'destination-out';
          g.globalAlpha = 1;
          g.fillStyle = lg;
          g.fillRect(cx - R * 1.9, y0, R * 3.8, h - y0);
        }
      }
      if (this.holes.length) {
        g.globalCompositeOperation = 'destination-out';
        g.globalAlpha = 0.9;
        g.fillStyle = '#000';
        g.beginPath();
        for (const q of this.holes) {
          g.moveTo(q[0] + q[2], q[1]);
          g.arc(q[0], q[1], q[2], 0, 6.2832);
          if (q[5] > 0) g.rect(q[3] - q[5], q[4] - q[6], 2 * q[5], 2 * q[6]);
        }
        g.fill('nonzero');
      }
    }

    /* reakcie: dotyk (vlna), prijatý povel (usporiadanie), nerozumie (zavrtenie) */
    touch(u) {
      this.fxWave = { u, t0: this.t };
    }

    confirm() {
      this.fxOk = { t0: this.t };
    }

    deny() {
      this.fxNo = { t0: this.t };
    }

    get busy() {
      return !!(this.fxWave || this.fxOk || this.fxNo || this.win || this.kick > 0 || Math.abs(this.hold - this.holdS) > 0.004);
    }

    frame(dt) {
      const g = this.g;
      const w = this.c.width;
      const h = this.c.height;
      if ((this._geoN = (this._geoN || 0) + 1) % 20 === 0 && (this.c.clientWidth !== this._cw || this.c.clientHeight !== this._ch)) this.resize();
      if (w < 4 || h < 4) return;
      this.rt += dt;
      this.holdS += (this.hold - this.holdS) * (1 - Math.exp(-dt * 5));
      if (!this.hold && this.holdS < 0.003) this.holdS = 0;
      this.kick *= Math.exp(-dt * 2.4);
      if (this.kick < 0.01) this.kick = 0;
      const hold = this.holdS;
      const kick = this.kick;
      const rt = this.rt;
      // zamrznutie: čas entity takmer stojí, ostáva mikropohyb
      const flow = 1 - 0.94 * hold;
      this.t += dt * flow;
      const t = this.t;
      const k = 1 - Math.exp(-dt * 4);
      const tg = TARGET[this.phase] || TARGET.idle;
      const p = this.p;
      for (const key in tg) p[key] += (tg[key] - p[key]) * k;
      this.lv += (this.level - this.lv) * (1 - Math.exp(-dt * 14));
      let voice = 0;
      if (this.phase === 'listening') voice = clamp(this.lv * 6, 0, 1);
      else if (this.phase === 'speaking') voice = 0.25 + 0.75 * Math.abs(Math.sin(t * 7.1) * Math.sin(t * 2.7 + 1) * Math.sin(t * 11.3 + 2));

      // práve bežiace reakcie
      let ringsScale = 1;
      let ringsAlpha = 1;
      let coreAlpha = 1;
      let coreBoost = 1;
      let brightMul = 1;
      let yaw = 0;
      let shake = 0;
      let spinAdd = 0;
      let warmFx = 0;
      let wave = null;
      let order = 0;
      if (this.fxWave) {
        const age = t - this.fxWave.t0;
        if (age > 2.4) this.fxWave = null;
        else {
          wave = { u: this.fxWave.u, front: age * 3.3, fade: Math.exp(-age * 0.9) };
          ringsScale *= 1 + 0.035 * Math.sin(age * 13) * Math.exp(-age * 3);
        }
      }
      if (this.fxOk) {
        const age = t - this.fxOk.t0;
        if (age > 1.6) this.fxOk = null;
        else {
          order = eio(env(age, 0.3, 0.75, 0.5));
          spinAdd += 2.4 * order;
          brightMul *= 1 + 0.45 * order;
          coreBoost *= 1 + order;
        }
      }
      if (this.fxNo) {
        const age = t - this.fxNo.t0;
        if (age > 2) this.fxNo = null;
        else {
          shake = age < 1.6 ? Math.sin(age * 6.283 * 2.3) * Math.exp(-age * 1.9) : 0;
          yaw += 0.75 * shake;
          ringsScale *= 1 - 0.03 * Math.abs(shake);
          warmFx = env(age, 0.1, 1.3, 0.5);
        }
      }
      // okno vychádzajúce z entity: body odletia na obrys okna
      const win = this.win && this.win.prog > 0.001 && this.win.g ? this.win : null;
      let body = 0;
      if (win) {
        body = clamp((win.prog - 0.7) / 0.3, 0, 1);
        ringsAlpha *= 1 - eo(win.prog * 1.6);
        coreAlpha *= 1 - eo(win.prog * 1.4);
      }
      // nepokoj pri hlásení
      this.moodS += (this.mood - this.moodS) * (1 - Math.exp(-dt * 2.2));
      this.tintS += (this.tint - this.tintS) * (1 - Math.exp(-dt * 2.6));
      for (let i = 0; i < 3; i++) this.moodColS[i] += (this.moodCol[i] - this.moodColS[i]) * (1 - Math.exp(-dt * 3));
      const m = this.moodS > 0.004 ? this.moodS : 0;
      const kind = this.moodKind;
      let beat = 0;
      let ping = -1;
      let jx = 0;
      let jy = 0;
      let ringJit = 0;
      let dispAdd = 0;
      let flareU = null;
      let flareK = 0;
      let sweep = null;
      let dv = 0;
      if (m) {
        if (kind.includes('A')) {
          // tep: dvojitý úder ako srdce, s rastúcou naliehavosťou rýchlejší
          const ph = (t * (0.8 + 0.85 * m)) % 1;
          const gs = (x) => Math.exp(-Math.pow(x / 0.055, 2));
          beat = clamp(gs(ph - 0.1) + 0.6 * gs(ph - 0.3), 0, 1);
          ping = (ph + 0.9) % 1;
          ringsScale *= 1 + 0.045 * m * beat;
          coreBoost *= 1 + 1.6 * m * beat;
          brightMul *= 1 + 0.3 * m * beat;
        }
        if (kind.includes('B')) {
          // chvenie: povrch sa ježí, celá entita sa trasie a preblikáva
          dispAdd = 0.11 * m;
          spinAdd += 1.2 * m;
          jx = Math.sin(t * 43) * Math.sin(t * 17.3) * 0.045 * m;
          jy = Math.sin(t * 37) * Math.sin(t * 13.1) * 0.045 * m;
          ringJit = Math.sin(t * 29) * Math.sin(t * 7.7) * 0.12 * m;
          brightMul *= 1 - 0.32 * m * Math.max(0, Math.sin(t * 21) * Math.sin(t * 5.3));
        }
        if (kind.includes('C')) {
          // rozpad: z povrchu vyšľahujú výbežky, prstence sa rozchádzajú
          spinAdd += 0.45 * m;
          dispAdd = 0.04 * m;
          if (t - this.flare.t0 > 2.3 - 1.1 * m) {
            const fa = Math.random() * 6.283;
            const fz = Math.random() * 1.2 - 0.2;
            const fr = Math.sqrt(Math.max(0, 1 - fz * fz));
            this.flare = { t0: t, u: [Math.cos(fa) * fr, Math.sin(fa) * fr, fz] };
          }
          flareU = this.flare.u;
          flareK = env(t - this.flare.t0, 0.18, 0.25, 0.9) * m;
        }
        if (kind.includes('D')) {
          // maják: po guli obieha lúč a od nej sa šíria kruhy; s naliehavosťou zrýchľuje
          spinAdd += 0.7 * m;
          this.sweepA = (this.sweepA + (0.9 + 2.6 * m) * dt) % 6.2832;
          this.pingPh = (this.pingPh + (0.3 + 0.65 * m) * dt) % 1;
          sweep = this.sweepA;
          ping = this.pingPh;
          dv = clamp(0.3 + 0.7 * m, 0, 1) * Math.min(1, m * 8);
        }
      }
      this.ang += (p.spin + spinAdd) * dt * flow;

      this.heatS += (this.heat - this.heatS) * (1 - Math.exp(-dt * 1.5));
      this.coldS += (this.cold - this.coldS) * (1 - Math.exp(-dt * 1.5));
      const fx = this.effects;
      const warmth = Math.max(p.warm, warmFx, fx ? this.heatS * 0.9 : 0);
      const ICE = [226, 246, 255];
      // zafarbenie podľa naliehavosti hlásenia
      const tint = clamp(this.tintS * (0.9 + 0.1 * (kind.includes('A') ? beat : Math.abs(Math.sin(t * 2.4)))), 0, 1);
      const mixc = (i) => {
        const v = this.accent[i] + (this.warn[i] - this.accent[i]) * warmth;
        const c = v + (ICE[i] - v) * (fx ? 0.45 * this.coldS : 0);
        return Math.round(c + (this.moodColS[i] - c) * tint);
      };
      const col = `${mixc(0)},${mixc(1)},${mixc(2)}`;
      const kz = 1 - Math.exp(-dt * 2.6);
      if (!this._ysp) this._ysp = [0, 0, 0];
      {
        // ustúpenie satelitom: rozbeh aj dobeh (kriticky tlmená pružina), aby pohyb nezačínal trhnutím
        const sp = this._ysp;
        const w0 = 7.5;
        const hdt = Math.min(dt, 0.05);
        const go = (x, to, i) => {
          sp[i] += ((to - x) * w0 * w0 - 2 * w0 * sp[i]) * hdt;
          return x + sp[i] * hdt;
        };
        this.zoomS = go(this.zoomS, this.zoom, 0);
        this.offS[0] = go(this.offS[0], this.off[0], 1);
        this.offS[1] = go(this.offS[1], this.off[1], 2);
        if (Math.abs(this.zoom - this.zoomS) < 0.0008 && Math.abs(sp[0]) < 0.004) { this.zoomS = this.zoom; sp[0] = 0; }
        if (Math.abs(this.off[0] - this.offS[0]) < 0.08 && Math.abs(sp[1]) < 0.4) { this.offS[0] = this.off[0]; sp[1] = 0; }
        if (Math.abs(this.off[1] - this.offS[1]) < 0.08 && Math.abs(sp[2]) < 0.4) { this.offS[1] = this.off[1]; sp[2] = 0; }
      }
      const dk = this._cw ? w / this._cw : 1;
      const bx = w / 2 + this.offS[0] * dk;
      const by = h / 2 + this.offS[1] * dk;
      const S = Math.min(w, h) * this.zoomS;
      const R = S * 0.25 * p.scale * (1 + 0.075 * m * beat);
      const cx = bx + R * (0.2 * shake + jx);
      const cy = by + R * jy;
      const px = S / 520;
      const Rr = R * ringsScale;
      const AL = (a, k) => clamp(a * k, 0, 1);
      this.geo = { cx: bx, cy: by, R };
      this._veilStep(dt);

      // obloha: slnko alebo mesiac podľa dňa a noci, viditeľnosť podľa počasia
      const sky = fx && this.sky ? this.sky : null;
      const ks = 1 - Math.exp(-dt * 0.9);
      this.skyVisS += (this.skyVis - this.skyVisS) * ks;
      this.skyVeilS += (this.skyVeil - this.skyVeilS) * ks;
      this.starKS += (this.starK - this.starKS) * ks;
      if (sky) {
        if (this.nightS < 0) this.nightS = sky.night ? 1 : 0;
        this.nightS += ((sky.night ? 1 : 0) - this.nightS) * (1 - Math.exp(-dt * 0.5));
        this.skyA = (this.skyA + dt * 0.15) % 6.2832;
      }
      const bodyIdx = sky ? (this.emoji ? 1 : 0) : -1;
      // obežné dráhy sú kružnice naklonené v priestore; z > 0 je bližšie k divákovi
      const orbs = [[0.5, 0.36, 0.55, 0], [-0.62, 0.3, -0.4, 2.1], [1.45, 0.22, 0.3, 4]].map(([rot0, squash, speed, ph], i) => {
        const rot = rot0 + yaw * 0.3;
        const A = Rr * 1.36;
        const a = i === bodyIdx ? this.skyA : t * speed * (1 + p.band * 2) + ph;
        const ex = Math.cos(a) * A;
        const ey = Math.sin(a) * A * squash;
        return { rot, squash, A, x: cx + ex * Math.cos(rot) - ey * Math.sin(rot), y: cy + ex * Math.sin(rot) + ey * Math.cos(rot), z: Math.sin(a) * A * Math.sqrt(1 - squash * squash) };
      });
      // svetlo: od slnka alebo mesiaca, bez oblohy zľava zhora spredu
      let L = [-0.42, -0.52, 0.744];
      let dirK = this.depth ? 0.55 : 0;
      if (sky) {
        const b = orbs[bodyIdx];
        const d = Math.hypot(b.x - cx, b.y - cy, b.z) || 1;
        L = [(b.x - cx) / d, (b.y - cy) / d, b.z / d];
        const illum = 0.5 - 0.5 * Math.cos(6.2832 * sky.phase);
        const power = 1 - this.nightS * (0.5 - 0.3 * illum);
        if (this.depth) dirK = (0.3 + 0.45 * this.skyVisS) * power;
      }
      dirK *= 1 - 0.6 * tint;
      const depthK = this.depth ? clamp(ringsAlpha, 0, 1) : 0;

      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      g.clearRect(0, 0, w, h);
      g.globalCompositeOperation = 'lighter';

      // žiara
      let grad = g.createRadialGradient(cx, cy, 0, cx, cy, R * 2.1);
      grad.addColorStop(0, `rgba(${col},${(0.2 * p.bright + voice * 0.12) * coreAlpha})`);
      grad.addColorStop(0.45, `rgba(${col},${0.06 * p.bright * coreAlpha})`);
      grad.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = grad;
      g.fillRect(cx - R * 2.1, cy - R * 2.1, R * 4.2, R * 4.2);

      // tkanina priestoru (vlastné plátno za všetkým) sa pod entitou prehýba; pri hlase a údere sa jama prehĺbi,
      // keď sa entita rozloží do okna, jama sa vyrovná
      this._space(S, col, this.depth ? 0.4 + 0.6 * depthK : 0, (1 + 0.16 * voice + 0.22 * m * beat) * (0.3 + 0.7 * depthK));

      g.strokeStyle = `rgb(${col})`;
      g.fillStyle = `rgb(${col})`;
      g.lineCap = 'butt';

      if (ringsAlpha > 0.004) {
        // vonkajšie značky
        g.lineWidth = 1 * px;
        g.globalAlpha = AL(0.3, ringsAlpha);
        g.beginPath();
        for (let i = 0; i < 72; i++) {
          const a = (i / 72) * Math.PI * 2;
          const r0 = Rr * (i % 6 === 0 ? 1.82 : 1.87);
          g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
          g.lineTo(cx + Math.cos(a) * Rr * 1.91, cy + Math.sin(a) * Rr * 1.91);
        }
        g.stroke();

        // otáčavé oblúky
        const a1 = t * 0.12 + this.ang * 0.25;
        const brk = kind.includes('C') ? m : 0;
        for (let i = 0; i < 3; i++) {
          // pri rozpade sa oblúky rozchádzajú: každý inou rýchlosťou a v inej vzdialenosti
          const a = a1 * (1 + brk * (i - 1) * 2.4) + (i * Math.PI * 2) / 3 + ringJit * (i - 1);
          const ra = Rr * 1.68 * (1 + brk * 0.07 * Math.sin(t * 2.6 + i * 2.1));
          g.globalAlpha = AL(0.7, ringsAlpha);
          g.lineWidth = 1.3 * px;
          g.beginPath();
          g.arc(cx, cy, ra, a, a + 1.25);
          g.stroke();
          g.lineWidth = 4 * px;
          g.beginPath();
          g.arc(cx, cy, ra, a + 1.33, a + 1.5);
          g.stroke();
        }
        g.globalAlpha = AL(0.4, ringsAlpha);
        g.lineWidth = 2.4 * px;
        g.setLineDash([2 * px, 9 * px]);
        g.beginPath();
        g.arc(cx, cy, Rr * 1.52, -a1 * 1.6 + ringJit * 2, -a1 * 1.6 + ringJit * 2 + Math.PI * 2);
        g.stroke();
        g.setLineDash([]);
      }

      if (m && ringsAlpha > 0.3) {
        if (ping >= 0) {
          // kruhy šíriace sa od entity
          const n = sweep != null ? 2 : 1;
          for (let i = 0; i < n; i++) {
            const f = (ping + i / n) % 1;
            g.globalAlpha = (1 - f) * (1 - f) * 0.55 * (sweep != null ? dv : m) * ringsAlpha;
            g.lineWidth = (1 + 2.2 * (1 - f)) * px;
            g.beginPath();
            g.arc(cx, cy, R * (1.02 + f * (sweep != null ? 1.25 : 1)), 0, Math.PI * 2);
            g.stroke();
          }
        }
        if (sweep != null) {
          // lúč majáka so stopou
          const span = 0.95;
          const steps = 16;
          for (let i = 0; i < steps; i++) {
            const a0 = sweep - (i / steps) * span;
            g.globalAlpha = 0.15 * dv * (1 - i / steps) * ringsAlpha;
            g.beginPath();
            g.moveTo(cx, cy);
            g.arc(cx, cy, Rr * 1.5, a0 - span / steps, a0);
            g.closePath();
            g.fill();
          }
          g.globalAlpha = 0.7 * dv * ringsAlpha;
          g.lineWidth = 1.6 * px;
          g.beginPath();
          g.moveTo(cx, cy);
          g.lineTo(cx + Math.cos(sweep) * Rr * 1.52, cy + Math.sin(sweep) * Rr * 1.52);
          g.stroke();
        }
      }

      if (sky && this.nightS > 0.02 && this.starKS > 0.02 && ringsAlpha > 0.3) this._stars(g, cx, cy, R, px, t, this.nightS * this.starKS * ringsAlpha);
      g.strokeStyle = g.fillStyle = `rgb(${col})`;
      if (ringsAlpha > 0.5) this._weather(g, cx, cy, R, px, dt * flow, t, col);

      // obežné dráhy: zadná polovica a telesá za guľou sa kreslia pred ňou, predná polovica až po nej
      let emojiAt = null;
      const drawOrbits = (front) => {
        if (ringsAlpha <= 0.004) return;
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'butt';
        orbs.forEach((o, i) => {
          g.strokeStyle = g.fillStyle = `rgb(${col})`;
          g.globalAlpha = AL(front ? 0.32 : 0.15, ringsAlpha);
          g.lineWidth = 1 * px;
          g.beginPath();
          g.ellipse(cx, cy, o.A, o.A * o.squash, o.rot, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
          g.stroke();
          if ((o.z >= 0) !== front) return;
          if (i === bodyIdx) {
            if (!front && depthK > 0.5) {
              // za guľou: mimo nej je teleso vidno naplno, cez jej plyn len tlmene
              g.save();
              g.beginPath();
              g.rect(0, 0, w, h);
              g.arc(cx, cy, R * 0.985, 0, Math.PI * 2, true);
              g.clip('evenodd');
              this._body(g, o, R, px, t, ringsAlpha);
              g.restore();
              g.save();
              g.beginPath();
              g.arc(cx, cy, R * 0.985, 0, Math.PI * 2);
              g.clip();
              this._body(g, o, R, px, t, ringsAlpha * 0.3);
              g.restore();
            } else this._body(g, o, R, px, t, ringsAlpha);
            g.globalCompositeOperation = 'lighter';
            return;
          }
          if (this.emoji && i === 0) {
            emojiAt = [o.x, o.y];
            return;
          }
          const kz = 1 + 0.3 * (o.z / o.A);
          g.globalAlpha = AL(front ? 0.95 : 0.5, ringsAlpha);
          g.beginPath();
          g.arc(o.x, o.y, 2.6 * px * kz, 0, Math.PI * 2);
          g.fill();
        });
        g.strokeStyle = g.fillStyle = `rgb(${col})`;
      };
      drawOrbits(false);

      // vlny pri počúvaní a odpovedi
      if ((voice > 0.01 || this.phase === 'listening') && ringsAlpha > 0.3) {
        for (let i = 0; i < 3; i++) {
          const f = (t * 0.55 + i / 3) % 1;
          g.globalAlpha = (1 - f) * (0.18 + voice * 0.5);
          g.lineWidth = (1 + voice * 2) * px;
          g.beginPath();
          g.arc(cx, cy, R * (1.05 + f * 0.75), 0, Math.PI * 2);
          g.stroke();
        }
      }

      // guľa z bodov (pri otvorenom okne sa kreslí na plátno cez celú obrazovku)
      let pg = g;
      let mk = 1;
      let mox = 0;
      let moy = 0;
      let rect = null;
      let per = 0;
      if (win) {
        pg = win.g;
        mk = win.k;
        mox = win.ox;
        moy = win.oy;
        rect = win.rect;
        per = 2 * (rect.w + rect.h);
        pg.setTransform(1, 0, 0, 1, 0, 0);
        pg.globalCompositeOperation = 'source-over';
        pg.globalAlpha = 1;
        pg.clearRect(0, 0, pg.canvas.width, pg.canvas.height);
        pg.globalCompositeOperation = 'lighter';
        pg.fillStyle = `rgb(${col})`;
      }
      const ang = this.ang + yaw;
      const sa = Math.sin(ang);
      const ca = Math.cos(ang);
      const tilt = 0.38;
      const st = Math.sin(tilt);
      const ct = Math.cos(tilt);
      const disp = p.disp + voice * 0.2 + (fx ? this.heatS * 0.05 : 0) + dispAdd;
      const bright = p.bright * brightMul;
      const pts = this.pts;
      const rnd = this.rnd;
      const buf = this._buf;
      const frontFlag = this._front;
      const brkC = kind.includes('C') ? m : 0;
      for (let i = 0; i < this.n; i++) {
        let x0 = pts[i * 3];
        let y0 = pts[i * 3 + 1];
        let z0 = pts[i * 3 + 2];
        if (order > 0) {
          // zoradenie do prstencov
          const y = y0 + (Math.round(y0 * 4.5) / 4.5 - y0) * order;
          const r0 = Math.hypot(x0, z0) || 1;
          const r1 = Math.sqrt(Math.max(0, 1 - y * y));
          x0 *= r1 / r0;
          z0 *= r1 / r0;
          y0 = y;
        }
        const nz = Math.sin(3.1 * x0 + t * 0.9) * Math.sin(2.3 * y0 + t * 1.3) * Math.sin(2.7 * z0 - t * 0.7);
        let rr = R * (1 + disp * nz + p.band * 0.07 * Math.sin(9 * y0 - t * 7));
        // čiastočné rozídenie: väčšina bodov sa len nadvihne, časť odletí ďalej
        if (hold > 0) rr *= 1 + hold * (0.04 + 0.52 * rnd[i] * rnd[i] * rnd[i]);
        const x1 = x0 * ca + z0 * sa;
        const z1 = -x0 * sa + z0 * ca;
        const y2 = y0 * ct - z1 * st;
        const z2 = y0 * st + z1 * ct;
        const persp = 1 + z2 * 0.22;
        const depth = (z2 + 1) / 2;
        let lift = 0;
        let shed = 0;
        if (brkC > 0 && rnd[i] < 0.03 + 0.1 * brkC) {
          // rozpad: časť bodov sa odtrháva, letí von a hasne, ďalšie ich striedajú
          shed = (t * (0.2 + 0.55 * rnd[i] * 9) + rnd[i] * 37) % 1;
          rr *= 1 + shed * (0.45 + 0.95 * brkC);
        }
        if (flareU) {
          // výbežok v smere flareU a jednotlivé body, ktoré vyskakujú z povrchu
          const fd = Math.acos(clamp(x1 * flareU[0] + y2 * flareU[1] + z2 * flareU[2], -1, 1));
          lift = flareK * Math.exp(-Math.pow(fd / 0.42, 2));
          rr *= 1 + lift * (0.3 + 0.55 * rnd[i]);
          if (rnd[i] > 0.86) rr *= 1 + 0.38 * m * Math.pow(Math.max(0, Math.sin(t * (2.5 + 40 * (1 - rnd[i])) + i)), 6);
        }
        let sx = cx + x1 * rr * persp;
        let sy = cy + y2 * rr * persp;
        let size = (0.8 + depth * 1.35) * px;
        let a = (0.15 + 0.78 * depth * depth) * bright + lift * 0.6;
        if (shed) a *= (1 - shed) * 1.25;
        if (dirK > 0) {
          // svetlo zo smeru slnka alebo mesiaca: osvetlená pologuľa svieti, odvrátená tmavne, pri odraze sa bod zaleskne
          const ndl = x1 * L[0] + y2 * L[1] + z2 * L[2];
          const lit = clamp(ndl * 0.85 + 0.3, 0, 1);
          a *= 1 - dirK + dirK * (0.22 + 0.98 * lit);
          const spec = 2 * ndl * z2 - L[2];
          if (spec > 0.82) {
            const sk = (spec - 0.82) / 0.18;
            a += 0.55 * sk * dirK;
            size *= 1 + 0.6 * sk;
          }
        }
        if (jx || jy) {
          const jit = m * R * 0.03 * rnd[i];
          sx += Math.sin(t * 50 + i * 12.9898) * jit;
          sy += Math.cos(t * 47 + i * 78.233) * jit;
        }
        if (hold > 0) {
          // mikropohyb zamrznutých bodov; hneď po rozídení sa krátko zachvejú silnejšie
          const q = hold * R * 0.0055;
          const kq = kick * hold * R * 0.014 * rnd[i];
          sx += Math.sin(rt * (1.2 + 2.2 * rnd[i]) + i * 12.9898) * q + Math.sin(rt * 43 + i * 3.7) * kq;
          sy += Math.cos(rt * (1.05 + 2.4 * rnd[i]) + i * 78.233) * q + Math.cos(rt * 39 + i * 5.1) * kq;
        }
        if (sweep != null) {
          // body, cez ktoré práve prešiel lúč, sa rozsvietia a pomaly hasnú
          const lag = (((sweep - Math.atan2(y2, x1)) % 6.2832) + 6.2832) % 6.2832;
          const lit = Math.exp(-lag / 0.7) * dv;
          a += 0.9 * lit;
          size *= 1 + 0.9 * lit;
        }
        if (wave) {
          // vlna od miesta dotyku
          const d = Math.acos(clamp(x1 * wave.u[0] + y2 * wave.u[1] + z2 * wave.u[2], -1, 1));
          const e = (d - wave.front) / 0.3;
          const wv = Math.exp(-e * e) * wave.fade;
          sx += (sx - cx) * 0.26 * wv;
          sy += (sy - cy) * 0.26 * wv;
          a += wv * 0.9;
          size *= 1 + wv * 1.2;
        }
        if (win) {
          sx = mox + sx * mk;
          sy = moy + sy * mk;
          size *= mk;
          const m = eio(clamp(win.prog * 1.45 - rnd[i] * 0.45, 0, 1));
          let d = ((i * 0.61803398875) % 1) * per;
          let tx;
          let ty;
          if (d < rect.w) { tx = rect.x + d; ty = rect.y; }
          else if ((d -= rect.w) < rect.h) { tx = rect.x + rect.w; ty = rect.y + d; }
          else if ((d -= rect.h) < rect.w) { tx = rect.x + rect.w - d; ty = rect.y + rect.h; }
          else { d -= rect.w; tx = rect.x; ty = rect.y + rect.h - d; }
          if (win.r) {
            // oblý roh okna: bod pri rohu sa pritiahne na oblúk
            const qx = clamp(tx, rect.x + win.r, rect.x + rect.w - win.r);
            const qy = clamp(ty, rect.y + win.r, rect.y + rect.h - win.r);
            if (qx !== tx && qy !== ty) {
              const dq = Math.hypot(tx - qx, ty - qy);
              tx = qx + ((tx - qx) / dq) * win.r;
              ty = qy + ((ty - qy) / dq) * win.r;
            }
          }
          sx += (tx - sx) * m;
          sy += (ty - sy) * m;
          a += (0.95 - a) * m;
          size += (2.1 * win.dpr - size) * m;
          a *= 1 - body * 0.85;
        }
        if (!win && depthK > 0) {
          // s telom gule: body sa odložia a nakreslia v dvoch priechodoch (zadné, telo, predné)
          const o4 = i * 4;
          buf[o4] = sx;
          buf[o4 + 1] = sy;
          buf[o4 + 2] = size;
          buf[o4 + 3] = a;
          frontFlag[i] = z2 >= 0 ? 1 : 0;
          continue;
        }
        if (a < 0.01) continue;
        pg.globalAlpha = a > 1 ? 1 : a;
        pg.fillRect(sx - size / 2, sy - size / 2, size, size);
      }
      if (!win && depthK > 0) {
        const pass = (front) => {
          g.globalCompositeOperation = 'lighter';
          g.fillStyle = `rgb(${col})`;
          for (let i = 0; i < this.n; i++) {
            if (frontFlag[i] !== front) continue;
            const o4 = i * 4;
            const a = buf[o4 + 3];
            if (a < 0.01) continue;
            const size = buf[o4 + 2];
            g.globalAlpha = a > 1 ? 1 : a;
            g.fillRect(buf[o4] - size / 2, buf[o4 + 1] - size / 2, size, size);
          }
        };
        pass(0);
        this._bodyDisc(g, cx, cy, R, px, col, L, dirK, depthK * coreAlpha, t);
        pass(1);
      }

      // jadro
      if (coreAlpha > 0.004) {
        const core = R * (0.42 + voice * 0.22 + 0.12 * m * beat);
        grad = g.createRadialGradient(cx, cy, 0, cx, cy, core);
        grad.addColorStop(0, `rgba(255,255,255,${clamp(0.5 * p.bright * coreAlpha * coreBoost, 0, 1)})`);
        grad.addColorStop(0.3, `rgba(${col},${clamp(0.42 * p.bright * coreAlpha * coreBoost, 0, 1)})`);
        grad.addColorStop(1, `rgba(${col},0)`);
        g.globalAlpha = 1;
        g.fillStyle = grad;
        g.beginPath();
        g.arc(cx, cy, core, 0, Math.PI * 2);
        g.fill();
      }

      drawOrbits(true);
      this._veils(g, cx, cy, R, w, h);

      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = 1;
      if (ringsAlpha > 0.5) this._fire(g, cx, cy, R, px, dt * flow, t);

      // emoji počasia obieha po prvej dráhe (voliteľné)
      if (emojiAt) {
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = ringsAlpha;
        g.font = `${Math.round(R * 0.3)}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = '#fff';
        g.fillText(this.emoji, emojiAt[0], emojiAt[1]);
      }
    }
  }

  /* ---------- satelitná funkcia: čo práve beží, obieha okolo entity na spoločnej dráhe ---------- */
  const SAT_LABEL = 'hud_satelit';
  // satelit len na pozeranie: bez tlačidiel (snímače sú také vždy, lebo sa nedajú ovládať)
  const SAT_INFO_LABEL = 'hud_satelit_info';
  const SAT_INFO_DOMAINS = new Set(['binary_sensor', 'sensor']);
  // štítok „HUD limit 20 min“ (hud_limit_20_min): po toľkých minútach behu satelit zmení farbu na výstražnú
  const SAT_LIMIT_RE = /^hud_limit_(\d+)/;
  // dráha leží tesne za otáčavými oblúkmi entity (tie sú v 1,68 polomeru gule)
  const SAT_KZ = 1.74;
  const SAT_NS = 'http://www.w3.org/2000/svg';
  const satSvg = (tag, cls) => {
    const e = document.createElementNS(SAT_NS, tag);
    if (cls) e.setAttribute('class', cls);
    return e;
  };
  const SAT_FILL = 'fill="currentColor"';
  const SAT_LINE = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  const satIcon = (body, paint, cls) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="-12 -12 24 24" aria-hidden="true" ${paint || SAT_FILL}>${body}</svg>`;
  const SAT_ICON = {
    play: satIcon('<path d="M-5.5-8.5 9 0-5.5 8.5z"/>'),
    prev: satIcon('<path d="M-8.8-8h3.2V8h-3.2zM8.8-8v16L-3.6 0z"/>'),
    next: satIcon('<path d="M5.6-8h3.2V8H5.6zM-8.8-8v16L3.6 0z"/>'),
    mute: satIcon('<path d="M-9.5-3.2h3.6L-.8-7.6V7.6L-5.9 3.2h-3.6zM3.4-3.6l6.2 7.2M9.6-3.6 3.4 3.6"/>', SAT_LINE),
    pause: satIcon('<path d="M-7.5-8.5h5v17h-5zM2.5-8.5h5v17h-5z"/>'),
    off: satIcon('<path d="M0-10.5v9.5M-6.2-6.6a9 9 0 1 0 12.4 0"/>', SAT_LINE),
    vdn: satIcon('<path d="M-8.5 0h17"/>', SAT_LINE),
    vup: satIcon('<path d="M-8.5 0h17M0-8.5v17"/>', SAT_LINE),
    dock: satIcon('<path d="M-10-1 0-10 10-1M-7-3.5V9H7V-3.5"/>', SAT_LINE),
    // obrázky do disku, keď satelit nemá vlastný (obal skladby)
    note: satIcon('<path d="M-3.5-10v12.3a4.2 4.2 0 1 0 2.6 3.9V-5.2h7V-10z"/>'),
    vac: satIcon('<g><circle r="7.4"/><circle cy="-2.2" r="2.3"/><path d="M-5.6 3.6a7.4 7.4 0 0 0 11.2 0" stroke-width="2.6"/></g>',
      'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"', 'rob'),
    heat: satIcon('<g><path d="M-6.5 9c-2.6-3.6 2.6-5.4 0-9s2.6-5.4 0-9"/><path d="M0 9c-2.6-3.6 2.6-5.4 0-9s2.6-5.4 0-9"/><path d="M6.5 9c-2.6-3.6 2.6-5.4 0-9s2.6-5.4 0-9"/></g>',
      'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"', 'hw'),
    dot: satIcon('<circle r="4.5"/>'),
    // časovač: presýpacie hodiny do ponuky, tlačidlá s minútami sú text
    tmr: satIcon('<path d="M-6.5-9.5h13M-6.5 9.5h13M-4.8-9.5c0 5 4.8 6 4.8 9.5s-4.8 4.5-4.8 9.5M4.8-9.5c0 5-4.8 6-4.8 9.5s4.8 4.5 4.8 9.5"/>', SAT_LINE),
    tm1: '<span class="tt">−1</span>', tp1: '<span class="tt">+1</span>', tp5: '<span class="tt">+5</span>',
    tx: satIcon('<path d="M-5.6-5.6 5.6 5.6M5.6-5.6-5.6 5.6"/>', SAT_LINE),
    tstop: satIcon('<path d="M-5.6-5.6 5.6 5.6M5.6-5.6-5.6 5.6"/>', SAT_LINE),
    tpause: satIcon('<path d="M-7.5-8.5h5v17h-5zM2.5-8.5h5v17h-5z"/>'),
    tplay: satIcon('<path d="M-5.5-8.5 9 0-5.5 8.5z"/>'),
    // režimy prstenca svetla: jas, teplota bielej, farba (žiarovku do disku má už okno Zapnúť / vypnúť)
    bri: satIcon('<circle r="3.5"/><path d="M0-9.6v2.5M0 7.1v2.5M-9.6 0h2.5M7.1 0h2.5M-6.8-6.8l1.8 1.8M5 5l1.8 1.8M-6.8 6.8l1.8-1.8M5-5l1.8-1.8"/>', SAT_LINE),
    temp: satIcon('<circle r="7.8"/><path d="M0-7.8a7.8 7.8 0 0 1 0 15.6z" fill="currentColor" stroke="none"/>', SAT_LINE),
    hue: satIcon('<path d="M0-9.6c3.7 4.5 6.5 7.5 6.5 11.3a6.5 6.5 0 0 1-13 0c0-3.8 2.8-6.8 6.5-11.3z"/>', SAT_LINE),
  };
  /* Druhy satelitov. Nový druh = nový riadok: trieda vzhľadu, obrázok, tlačidlá a kedy je činnosť živá.
     Texty a povely k druhu sú v _satRender a _satAct. */
  // tlačidlo ponuky: ikona ukazuje tvar, ktorý sa na danom zariadení naozaj otvorí (satelity na dráhe / korálky na vodítku)
  const MENU_ICON = {
    orbit: satIcon('<circle r="3.3" fill="currentColor" fill-opacity=".28"/><circle r="8.6" stroke-opacity=".38" stroke-dasharray="1.2 2"/>'
      + '<g fill="currentColor" stroke="none"><circle cy="-8.6" r="1.75"/><circle cx="8.18" cy="-2.66" r="1.75"/><circle cx="5.05" cy="6.96" r="1.75"/><circle cx="-5.05" cy="6.96" r="1.75"/><circle cx="-8.18" cy="-2.66" r="1.75"/></g>', SAT_LINE),
    string: satIcon('<circle cy="-6.6" r="3.6" fill="currentColor" fill-opacity=".28"/><path d="M0-3v1.6M0 2.4v1.6M0 7.6v.6" stroke-opacity=".7"/><circle cy=".4" r="1.9"/><circle cy="5.6" r="1.9"/>'
      + '<circle cy="10" r="1.3" fill="currentColor" stroke="none"/>', SAT_LINE),
  };
  const SAT_TYPES = {
    media_player: {
      cls: 't-media', glyph: 'note', buttons: ['prev', 'play', 'next', 'vdn', 'vup'], groups: [3, 2],
      active: (st, cfg, now) => st.state === 'playing' || st.state === 'buffering' || (st.state === 'paused' && now - Date.parse(st.last_changed) < cfg.pauseMs),
    },
    vacuum: { cls: 't-vac', glyph: 'vac', buttons: ['pause', 'dock'], active: (st) => st.state === 'cleaning' || st.state === 'returning' || st.state === 'paused' || st.state === 'error' },
    climate: { cls: 't-heat', glyph: 'heat', buttons: ['off'], active: (st) => st.state !== 'off' },
    // svetlo: tlačidlá si satelit skladá podľa toho, čo svetlo vie (lightModes), pozri _satMake
    light: { cls: 't-light', glyph: 'bulb', buttons: ['off'], active: (st) => st.state === 'on' },
    // zlúčené svetlá: satelit bez rozbalenia, ťuknutie otvára okno Svetlá (skladá ho _satSync, entitu nemá)
    lights: { cls: 't-lights', glyph: 'bulb', buttons: [], active: () => true },
    // časovač: čas v disku, okraj ubúda; po vypršaní (timerend, skladá ho _satSync) ostanú dve tlačidlá: +1 minúta a stíšiť
    timer: { cls: 't-timer', glyph: 'tmr', buttons: ['tm1', 'tpause', 'tp1', 'tp5', 'tx'], groups: [3, 2], active: (st) => st.state === 'active' || st.state === 'paused' },
    timerend: { cls: 't-timer t-tend', glyph: 'tmr', buttons: ['tp1', 'tstop'], active: () => true },
    other: { cls: 't-on', glyph: 'dot', buttons: ['off'], active: (st) => st.state === 'on' || st.state === 'active' || st.state === 'heating' || st.state === 'open' },
  };
  /* Svetlo. Prstenec okolo rozbaleného satelitu je oblúk, ktorý sa začína vľavo tesne nad pásom tlačidiel, ide cez vrch
     a končí vpravo (uhly: 0 = hore, v smere hodín; začiatok a rozsah si počíta _lightDial). Hodnota 0 až 1 je poloha na ňom.
     Na dráhe sa svetlo zväčšuje LIGHT_ZOOM-krát, na malej obrazovke ako ostatné satelity (disk je tam menší). */
  const LIGHT_ZOOM = 1.4;
  // na dráhe sú zbalené satelity menšie, aby entita ostala väčšia; rozbalený satelit má plnú veľkosť
  const SAT_SMALL = 0.85;
  const LIGHT_COLOR = new Set(['hs', 'xy', 'rgb', 'rgbw', 'rgbww']);
  const LIGHT_HUES = [0, 60, 120, 180, 240, 300, 360].map((h) => `hsl(${h} 78% 64%)`);
  // čo svetlo vie: jas, teplotu bielej, farbu
  const lightModes = (st) => {
    const m = (st && st.attributes && st.attributes.supported_color_modes) || [];
    const out = [];
    if (m.some((x) => x !== 'onoff')) out.push('bri');
    if (m.includes('color_temp')) out.push('temp');
    if (m.some((x) => LIGHT_COLOR.has(x))) out.push('hue');
    return out;
  };
  const lightRange = (a) => {
    const lo = Number(a && a.min_color_temp_kelvin) || 2000;
    const hi = Number(a && a.max_color_temp_kelvin) || 6500;
    return hi > lo ? [lo, hi] : [2000, 6500];
  };
  // farba bieleho svetla na obrazovke: 2000 K jantárová, okolo 4250 K smotanová, od 6500 K chladná
  const kelvinRgb = (K) => {
    const f = clamp((K - 2000) / 4500, 0, 1);
    const m = (x, y, z) => Math.round(f < 0.5 ? x + (y - x) * f * 2 : y + (z - y) * (f - 0.5) * 2);
    return `rgb(${m(255, 255, 206)},${m(176, 232, 224)},${m(100, 206, 255)})`;
  };
  /* Sviatky. sk = štátne sviatky a ďalšie dni pracovného pokoja podľa zákona č. 241/1993 Z. z. (znenie od 29. 10. 2026).
     Kľúč je mesiac-deň; Veľký piatok a Veľkonočný pondelok sa rátajú z Veľkonočnej nedele (posun v dňoch). */
  const HOLIDAYS = {
    sk: {
      '1-1': 'Deň vzniku Slovenskej republiky', '1-6': 'Zjavenie Pána (Traja králi)', '5-1': 'Sviatok práce', '5-8': 'Deň víťazstva nad fašizmom',
      '7-5': 'Sviatok svätého Cyrila a Metoda', '8-29': 'Výročie Slovenského národného povstania', '9-1': 'Deň Ústavy Slovenskej republiky',
      '9-15': 'Sedembolestná Panna Mária', '10-28': 'Deň vzniku samostatného česko-slovenského štátu', '11-1': 'Sviatok všetkých svätých',
      '11-17': 'Deň boja za slobodu a demokraciu', '12-24': 'Štedrý deň', '12-25': 'Prvý sviatok vianočný', '12-26': 'Druhý sviatok vianočný',
      easter: { '-2': 'Veľký piatok', 1: 'Veľkonočný pondelok' },
    },
  };
  // Veľkonočná nedeľa gregoriánskeho kalendára (Meeus, Jones, Butcher): [mesiac, deň]
  const easterDay = (y) => {
    const a = y % 19;
    const b = Math.floor(y / 100);
    const c = y % 100;
    const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    return [Math.floor((h + l - 7 * m + 114) / 31), ((h + l - 7 * m + 114) % 31) + 1];
  };
  // názov sviatku v daný deň, alebo prázdny reťazec
  const holidayOf = (date, set) => {
    const H = HOLIDAYS[set];
    if (!H || !(date instanceof Date) || Number.isNaN(date.getTime())) return '';
    const fix = H[`${date.getMonth() + 1}-${date.getDate()}`];
    if (fix) return fix;
    const [m, d] = easterDay(date.getFullYear());
    const diff = Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), m - 1, d)) / 86400000);
    return (H.easter && H.easter[diff]) || '';
  };
  // porovnanie verzií x.y.z: kladné, keď je a novšia než b
  const verCmp = (a, b) => {
    const num = (v) => String(v).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
    const x = num(a);
    const y = num(b);
    for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
    return 0;
  };
  /* ---------- časovač ---------- */
  const TM_RE = /^timer\.hud_casovac(_\d+)?$/;
  const TM_RUN = 'mdi:timer-sand';        // ikona pomocníka, kým časovač beží alebo zvoní (značka pre ostatné zariadenia)
  const TM_IDLE = 'mdi:timer-outline';    // voľný alebo už stíšený
  const TM_SHOW = 600000;                 // ako dlho po vypršaní ostane satelit, ak ho nikto nestíši
  const tmClock = (ms) => {
    const x = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(x / 3600);
    const m = Math.floor((x % 3600) / 60);
    const p = (n) => String(n).padStart(2, '0');
    return h ? `${h}:${p(m)}:${p(x % 60)}` : `${m}:${p(x % 60)}`;
  };
  // „0:10:00“, „1 day, 0:00:10“ → milisekundy
  const tmParse = (v) => {
    const m = /^(?:(\d+) days?, )?(\d+):(\d+):(\d+(?:\.\d+)?)$/.exec(String(v == null ? '' : v).trim());
    return m ? ((+(m[1] || 0) * 24 + +m[2]) * 3600 + +m[3] * 60 + +m[4]) * 1000 : 0;
  };
  const tmHms = (sec) => `${String(Math.floor(sec / 3600)).padStart(2, '0')}:${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')}:${String(Math.round(sec % 60)).padStart(2, '0')}`;
  // slovne: „7 minút a 42 sekúnd“; acc = 4. pád („na 1 minútu“)
  const tmSpan = (sec, sk, acc) => {
    const x = Math.max(0, Math.round(sec));
    const parts = [[Math.floor(x / 3600), 'h'], [Math.floor((x % 3600) / 60), 'm'], [x % 60, 's']].filter((p) => p[0] > 0);
    if (!parts.length) parts.push([0, 's']);
    const W = sk ? { h: [acc ? 'hodinu' : 'hodina', 'hodiny', 'hodín'], m: [acc ? 'minútu' : 'minúta', 'minúty', 'minút'], s: [acc ? 'sekundu' : 'sekunda', 'sekundy', 'sekúnd'] }
      : { h: ['hour', 'hours', 'hours'], m: ['minute', 'minutes', 'minutes'], s: ['second', 'seconds', 'seconds'] };
    const out = parts.map(([n, u]) => `${n} ${W[u][n === 1 ? 0 : n > 1 && n < 5 ? 1 : 2]}`);
    return out.length < 2 ? out[0] : `${out.slice(0, -1).join(', ')} ${sk ? 'a' : 'and'} ${out[out.length - 1]}`;
  };
  const TM_NUM = { nula: 0, jeden: 1, jedna: 1, jednu: 1, jedno: 1, dva: 2, dve: 2, tri: 3, styri: 4, pat: 5, sest: 6, sedem: 7, osem: 8, devat: 9, desat: 10, jedenast: 11, dvanast: 12, trinast: 13,
    strnast: 14, patnast: 15, sestnast: 16, sedemnast: 17, osemnast: 18, devatnast: 19, dvadsat: 20, tridsat: 30, styridsat: 40, patdesiat: 50, sestdesiat: 60, sedemdesiat: 70, osemdesiat: 80, devatdesiat: 90, sto: 100 };
  // „o 18. hodine“ je čas na hodinách, nie trvanie
  const TM_UNIT = (w) => (w === 'hodine' ? 0 : /^(h|hod|hodin\w*|hodink\w*)$/.test(w) ? 3600 : /^(m|min|minut\w*)$/.test(w) ? 60 : /^(s|sek|sekund\w*)$/.test(w) ? 1 : 0);
  const TM_NOUN = /^(casovac\w*|casomier\w*|odpocet|odpoct\w*|odpocitavan\w*)$/;
  // „na siedmu hodinu“, „do siedmej hodiny“: tiež čas na hodinách
  const TM_HOUR = /^(prv|druh|tret|stvrt|piat|siest|siedm|osm|deviat|desiat|jedenast|dvanast|trinast|strnast|patnast|sestnast|sedemnast|osemnast|devatnast|dvadsiat)(a|u|ej|iu|ia|y)$/;
  // poradie časovača: „prvý“, „druhého“, „na treťom“, „jednotku“
  const TM_ORD = [/^(prv(y|eho|emu|om|ym|u|a)|jednotk\w*)$/, /^(druh(y|eho|emu|om|ym|u|a)|dvojk\w*)$/, /^(tret(i|ieho|iemu|om|im|iu|ia)|trojk\w*)$/, /^(stvrt(y|eho|emu|om|ym|u|a)|stvork\w*)$/, /^(piat(y|eho|emu|om|ym|u|a)|patk\w*)$/, /^(siest(y|eho|emu|om|ym|u|a)|sestk\w*)$/];
  const tmOrd = (x) => TM_ORD.findIndex((r) => r.test(x || '')) + 1;
  // číslo slovom aj číslicami („dvadsať päť“, „25“, „1,5“): [hodnota, koľko slov], inak null
  const tmNum = (w, i) => {
    const x = w[i];
    if (x === undefined) return null;
    if (/^\d+(_\d+)?$/.test(x)) return [Number(x.replace('_', '.')), 1];
    if (TM_NUM[x] !== undefined) {
      const v = TM_NUM[x];
      const y = TM_NUM[w[i + 1]];
      return v >= 20 && v < 100 && y > 0 && y < 10 ? [v + y, 2] : [v, 1];
    }
    const m = /^(dvadsat|tridsat|styridsat|patdesiat|sestdesiat|sedemdesiat|osemdesiat|devatdesiat)(\w+)$/.exec(x);
    return m && TM_NUM[m[2]] > 0 && TM_NUM[m[2]] < 10 ? [TM_NUM[m[1]] + TM_NUM[m[2]], 1] : null;
  };
  // jeden úsek trvania od slova i: [sekundy, koľko slov]
  const tmSeg = (w, i) => {
    const x = w[i];
    if (/^polhodin\w*$/.test(x)) return [1800, 1];
    if (/^stvrthodin\w*$/.test(x)) return [900, 1];
    if (/^tristvrtehodin\w*$|^tristvrthodin\w*$/.test(x)) return [2700, 1];
    const next = TM_UNIT(w[i + 1] || '');
    if (x === 'pol' && next) return [next / 2, 2];
    if ((x === 'stvrt' || x === 'stvrte') && next === 3600) return [900, 2];
    if (/^tristvrt\w*$/.test(x) && next === 3600) return [2700, 2];
    if (x === 'tri' && /^stvrt\w*$/.test(w[i + 1] || '') && TM_UNIT(w[i + 2] || '') === 3600) return [2700, 3];
    const num = tmNum(w, i);
    if (num) {
      let j = i + num[1];
      let v = num[0];
      if (w[j] === 'a' && w[j + 1] === 'pol' && TM_UNIT(w[j + 2] || '')) {
        v += 0.5;
        j += 2;
      }
      const u = TM_UNIT(w[j] || '');
      if (!u) return null;
      let sec = v * u;
      j++;
      if (w[j] === 'a' && w[j + 1] === 'pol' && !TM_UNIT(w[j + 2] || '')) {
        sec += u / 2;
        j += 2;
      }
      return [sec, j - i];
    }
    // bez čísla len jednotné číslo: „minútu“, „hodina“; „zopár minút“ ani „koľko je hodín“ trvanie nie je
    const u = /^(hodin|minut|sekund)(a|u|ka|ku)$/.test(x || '') && !TM_HOUR.test(w[i - 1] || '') ? TM_UNIT(x) : 0;
    if (u) return w[i + 1] === 'a' && w[i + 2] === 'pol' && !TM_UNIT(w[i + 3] || '') ? [u * 1.5, 3] : [u, 1];
    return null;
  };
  // prvé trvanie vo vete, aj zložené („hodinu a pätnásť minút“): { sec, from, to }
  const tmDur = (w, skip) => {
    for (let i = 0; i < w.length; i++) {
      if (skip && skip.has(i)) continue;
      let g = tmSeg(w, i);
      if (!g) continue;
      let sec = 0;
      let j = i;
      while (g) {
        sec += g[0];
        j += g[1];
        const k = w[j] === 'a' ? j + 1 : j;
        g = k < w.length && !(skip && skip.has(k)) ? tmSeg(w, k) : null;
        if (g) j = k;
      }
      return { sec: Math.round(sec), from: i, to: j };
    }
    return null;
  };
  // to isté slovo v inom páde („rúru“ – „Rúra“): zhodný začiatok
  const tmSame = (a, b) => {
    const x = hudNorm(a).split(' ')[0];
    const y = hudNorm(b).split(' ')[0];
    const n = Math.max(3, Math.min(x.length, y.length) - 1);
    return x.length >= 2 && (x === y || (Math.min(x.length, y.length) >= 3 && Math.abs(x.length - y.length) <= 3 && x.slice(0, n) === y.slice(0, n)));
  };
  // číslo časovača bez názvu („Časovač 2“ → 2), inak 0
  const tmNo = (name) => Number((/^(?:casovac|timer) (\d+)$/.exec(hudNorm(name)) || [])[1]) || 0;
  // pomocné slová: na začiatku a na konci názvu sa vynechajú, pri hľadaní časovača sa nerátajú
  const TM_STOP = new Set(('mi ma nam prosim ta te si na o pre za s so k ku z zo nazvom menom nazov nazvi nazvat nazvany pomenuj pomenovat vola sa oznac oznacit oznacenim ho ju a este novy nova dalsi jeden vo v do od teraz hned ihned '
    + 'ze aby som ten to toho tomu tie tam tu casu cas tak asi zhruba priblizne okolo presne povedzme dajme nech bude trva no ok okej dobre dakujem vdaka len iba nejaky rychlo claude orb hej ahoj cislo').split(' '));
  // zdvorilosti pred samotným povelom („prosím ťa, mohol by si mi…“)
  const TM_LEAD = /^(prosim|ta|hej|ahoj|claude|orb|ok|okej|no|tak|a|mozes|mohol|mohla|by|si|mi|ma|vies|chcem|chcel|chcela|som|povedz|povedat|vediet|teraz|hned|potrebujem|potreboval|potrebovala)$/;
  const TM_SET = /^(nastav(?!en)\w*|spust\w*|zapn(i|ut|ite)|daj|dat|dajte|pust(i|it|ite)|vytvor\w*|zacn(i|ite)|zacat|pridaj|pridat|urob|sprav|odpocitaj\w*|odpocitat|odmeraj\w*|odmerat|pripomen\w*|upozorni\w*)$/;
  const TM_PREP = /^(na|v|vo|z|zo|s|so|pre|pod|nad|pri|do|od|k|ku|o|po|bez|cez|za)$/;
  /* „na rúru“, „na zelenú fazuľku“ → „rúra“, „zelená fazuľka“: 4. pád ženského rodu späť na základný tvar, lebo názov
     svieti na satelite a číta ho hlas. Ostatné slová majú v 4. páde rovnaký tvar, alebo sa nedajú spoľahlivo uhádnuť. */
  const tmNom = (r) => {
    const n = r.map((x) => hudNorm(x));
    const a = n.indexOf('a');
    if (a > 0) return [...tmNom(r.slice(0, a)), r[a], ...tmNom(r.slice(a + 1))];
    let k = n.findIndex((x) => TM_PREP.test(x));
    if (k < 0) k = n.length;
    const h = k - 1;
    if (h < 0 || n[h].length < 3 || !/u$/i.test(r[h]) || /^(tofu|tiramisu|menu|ragu|sudoku|tabu|guru|bambu|haiku|vonku|dnu|spolu|znovu|znova)$/.test(n[h])) return r;
    if (!r.slice(0, h).every((x) => /[uú]$/i.test(x))) return r;
    const E = { u: 'a', U: 'A', ú: 'á', Ú: 'Á' };
    return r.map((x, i) => (i > h ? x : x.slice(0, -1) + E[x.slice(-1)]));
  };
  // názov z vety: úseky medzi slovom časovač, trvaním a číslom, bez pomocných slov na krajoch
  const tmTitle = (raw, w, used) => {
    const out = [];
    for (let i = 0; i < w.length; i++) {
      if (used.has(i)) continue;
      let a = i;
      while (i < w.length && !used.has(i)) i++;
      let b = i;
      const lead = a === 0;         // len na začiatku vety je „nastav“ či „pripomeň“ povel; inde patrí do názvu
      const cut = (k) => TM_STOP.has(w[k]) || (lead && (TM_LEAD.test(w[k]) || TM_SET.test(w[k])));
      // po „s názvom“ a po predložkách s iným pádom sa tvar nemení
      let acc = true;
      while (a < b && cut(a)) {
        if (/^(na|pre|za)$/.test(w[a])) acc = true;
        else if (/^(k|ku|do|od|z|zo|s|so|v|vo|nazvom|menom|nazov|nazvi|nazvat|nazvany|pomenuj|pomenovat|vola|oznac|oznacit|oznacenim)$/.test(w[a])) acc = false;
        a++;
      }
      while (b > a && cut(b - 1)) b--;
      if (a < b) out.push((acc ? tmNom(raw.slice(a, b)) : raw.slice(a, b)).join(' '));
    }
    const s = out.join(' ').replace(/_/g, ',').trim();
    // zvyšok s hodinami či minútami alebo samé čísla nie sú názov
    if (s.length < 2 || !/[a-z]/i.test(hudNorm(s)) || hudNorm(s).split(' ').some((x) => x === 'hodine' || (x.length > 2 && TM_UNIT(x)))) return '';
    const c = s.length > 28 ? s.slice(0, 29).replace(/\s+\S*$/, '').slice(0, 28) : s;
    return c.charAt(0).toUpperCase() + c.slice(1);
  };
  const tmWords = (text) => {
    const raw = String(text || '').replace(/(\d)[.,](\d)/g, '$1_$2').replace(/[.,!?;:"'()\u201e\u201c\u201d]/g, ' ').replace(/\s[-\u2013\u2014]+\s/g, ' ')
      .replace(/(\d)(min|sek|hod|h|m|s)(?=\s|$)/gi, '$1 $2').replace(/\s+/g, ' ').trim().split(' ');
    return { raw, w: raw.map((x) => hudNorm(x)) };
  };
  // povel za číslom: „časovač 2 zruš“
  const TM_ACT = /^(zrus|zrusit|vypni|zastav|pozastav|pokracuj|ukonci)$/;
  // „časovač 2“, „časovač číslo dva“, „druhý časovač“: { n, from, to }, alebo null („časovač 2 vajíčka“ je názov)
  const tmRef = (w, noun, used) => {
    for (const i of noun) {
      const o = i > 0 ? tmOrd(w[i - 1]) : 0;
      if (o) return { n: o, from: i - 1, to: i };
      const sure = w[i + 1] === 'cislo' || w[i + 1] === 'c';
      const j = i + (sure ? 2 : 1);
      if (j >= w.length || used.has(j)) continue;
      const num = tmOrd(w[j]) ? [tmOrd(w[j]), 1] : tmNum(w, j);
      if (!num || !(num[0] >= 1 && num[0] <= 20) || !Number.isInteger(num[0])) continue;
      const k = j + num[1];
      if (sure || k >= w.length || used.has(k) || TM_STOP.has(w[k]) || tmNum(w, k) || TM_ACT.test(w[k])) return { n: num[0], from: i + 1, to: k };
    }
    return null;
  };
  /* ktorý z bežiacich časovačov má vo vete aspoň jedno zo slov; strict = každé. Pri rovnosti žiadny. */
  const tmFind = (list, toks, strict) => {
    let best = '';
    let top = -1;
    let tie = false;
    for (const n of list) {
      const nw = hudNorm(n).split(' ').filter((x) => !TM_NOUN.test(x) && !TM_STOP.has(x));
      const hit = toks.filter((t) => nw.some((x) => x === t || tmSame(x, t))).length;
      if (!hit || (strict && hit < toks.length)) continue;
      const sc = hit * 10 - Math.max(0, nw.length - hit);
      if (sc > top) {
        best = n;
        top = sc;
        tie = false;
      } else if (sc === top && n !== best) tie = true;
    }
    return tie ? '' : best;
  };
  /* Veta o časovači → čo sa má stať, alebo null (veta patrí asistentovi). run = názvy práve bežiacich časovačov.
     { op: open | ask | start | set | status | cancel | add | pause | resume | tick, sec, name, num, all, miss }
     Nový časovač: name = názov z vety, num = číslo z vety („druhý časovač“). Ostatné povely: name = presný názov bežiaceho,
     miss = číslo, ktoré nebeží. */
  const hudTimerQuery = (text, run) => {
    const { raw, w } = tmWords(text);
    if (!w[0] || w.length > 18) return null;
    const list = run || [];
    const any = list.length > 0;
    const noun = new Set();
    w.forEach((x, i) => { if (TM_NOUN.test(x)) noun.add(i); });
    // „minútka“ je v kuchyni časovač, ale aj 60 sekúnd: časovač je len hneď za slovesom alebo na začiatku vety
    w.forEach((x, i) => {
      if (!/^minutk\w*$/.test(x)) return;
      let j = i - 1;
      while (j >= 0 && TM_LEAD.test(w[j])) j--;
      if (j < 0 || /^(nastav|spust|zapn|zrus|vypn|zastav|pozastav|pokracuj)/.test(w[j]) || (/^(daj|dat)$/.test(w[j]) && tmDur(w, new Set([i])))) noun.add(i);
    });
    // vlastný časovač obrazovky tabletu v Home Assistantovi
    if (/\bcasovac\w* (setrica|vypnutia) obrazovky\b/.test(w.join(' '))) return null;
    const d = tmDur(w, noun);
    const used = new Set(noun);
    if (d) for (let i = d.from; i < d.to; i++) used.add(i);
    const ref = tmRef(w, noun, used);
    if (ref) for (let i = ref.from; i < ref.to; i++) used.add(i);
    const first = w.find((x, i) => !used.has(i) && !TM_LEAD.test(x)) || '';
    // „vypni tikanie“, „zapni tikanie hodín“
    if (w.length <= 6 && w.some((x) => /^tik(anie|ania|at|aj|a|ot)$/.test(x))) {
      if (/^(vypn|zrus|zastav|stis|prestan|ukonc)/.test(first)) return { op: 'tick', on: false };
      if (/^(zapn|spust|pust|daj)/.test(first)) return { op: 'tick', on: true };
      return null;
    }
    const named = noun.size > 0;
    /* ktorý časovač veta myslí: { name } (prázdne = neurčila), miss = číslo, ktoré nebeží, lost = slová, ktoré nesedia */
    const pick = (verb) => {
      const ids = w.map((x, i) => i).filter((i) => !used.has(i) && !TM_STOP.has(w[i]) && !TM_LEAD.test(w[i]) && !verb.test(w[i]));
      let no = ref ? ref.n : 0;
      if (!no && ids.length === 1) no = tmOrd(w[ids[0]]) || (tmNum(w, ids[0]) || [0])[0];
      if (no) {
        const hit = list.find((n) => tmNo(n) === no);
        return hit ? { name: hit, sure: true } : { name: '', miss: no };
      }
      if (!ids.length) return { name: '' };
      const hit = tmFind(list, ids.map((i) => { const n = tmNum(w, i); return n ? String(n[0]) : w[i]; }), !named);
      return hit ? { name: hit, sure: true } : { name: '', lost: true };
    };
    const out = (op, p, more) => Object.assign({ op, name: p.name }, p.miss ? { miss: p.miss } : {}, more);
    // koľko zostáva
    if (/^(kolko|kedy|ako|aky|ake|ktory|ktore|bezi|bezia|stav)$/.test(first) && (named || !d)) {
      const p = pick(/^(kolko|kedy|ako|dlho|aky|ake|ktory|ktore|je|su|bezi|bezia|stav|ma|maju|zostava|ostava|zostalo|ostalo|konca|koniec|konci|skonci|vyprsi|zazvoni|vsetky|vsetko|nejake|prave)$/);
      if (named) return out('status', p);
      if (any && !p.lost && !p.miss && first !== 'stav' && first !== 'aky' && (w.some((x) => /^(zostava|ostava|zostalo|ostalo|este)$/.test(x)) || (first === 'kedy' && p.sure))) return out('status', p);
      return null;
    }
    if (/^(pozastav|pauz|zapauz)/.test(first)) {
      const p = pick(/^(pozastav\w*|pauz\w*|zapauz\w*)$/);
      return named || (any && p.sure) ? out('pause', p) : null;
    }
    if (/^(pokracuj|obnov)/.test(first)) {
      const p = pick(/^(pokracuj\w*|obnov\w*)$/);
      return named || (any && p.sure) ? out('resume', p) : null;
    }
    // „vypnutie rúry“ je názov, nie povel: platí len rozkaz a neurčitok
    if (/^(zrus|zrusit|zruste|vypni|vypnut|zastav|zastavit|ukonci|ukoncit|vymaz|vymazat|stopni|stopnut|skonci|stop)$/.test(first)) {
      const p = pick(/^(zrus\w*|vypn\w*|zastav\w*|ukonc\w*|vymaz\w*|stop\w*|skonc\w*|vsetk\w*)$/);
      if (named) return out('cancel', p, { all: w.some((x) => /^vsetk/.test(x) || x === 'casovace') });
      return any && p.sure && !d && /^(zrus|ukonc)/.test(first) ? out('cancel', p) : null;
    }
    // „pridaj časovač na 5 minút“ je nový časovač; „pridaj (časovaču) 5 minút“ mení bežiaci
    const fresh = /^(pridaj|pridat)$/.test(first) && [...noun].some((i) => w[i] === 'casovac' && !TM_PREP.test(w[i - 1] || ''));
    if (d && !fresh && /^(pridaj|pridat|predlz|uber|ubrat|skrat)/.test(first)) {
      const p = pick(/^(pridaj\w*|pridat|predlz\w*|uber\w*|ubrat|skrat\w*)$/);
      if (!any || (!named && (p.lost || p.miss))) return named ? { op: 'status', name: '' } : null;
      return out('add', p, { sec: /^(uber|ubrat|skrat)/.test(first) ? -d.sec : d.sec });
    }
    if (d && named && any && /^(zmen|zmenit|prestav|prestavit|uprav|upravit)$/.test(first)) return d.sec < 1 || d.sec > 86400 ? null : out('set', pick(/^(zmen\w*|prestav\w*|uprav\w*)$/), { sec: d.sec });
    // okno: „ukáž časovač“, „otvor nastavenie časovača“
    if (named && !d && (/^(otvor|otvorit|ukaz|ukazat|zobraz|zobrazit|okno|nastaveni\w*)$/.test(first) || (w.length === 1 && w[0] === 'casovace'))) return { op: 'open' };
    // pokračovanie pozastaveného: „spusti časovač 1“
    if (named && !d && any && /^(spust|zapn|pust)/.test(first)) {
      const p = pick(TM_SET);
      if (p.sure) return out('resume', p);
    }
    // nový časovač
    if (!named && !/^(odpocitaj|odmeraj|pripomen|upozorni)/.test(first)) return null;
    if (/^(je|nie|nejde|ide|funguj\w*|nefunguj\w*|zvon\w*|nezvon\w*|netik\w*|skonc\w*|vyprs\w*|preco|co|kde|kto|ci|zavri|zatvor)$/.test(first)) return null;
    const name = tmTitle(raw, w, used);
    const num = ref ? ref.n : 0;
    if (!d) {
      const lead = w.findIndex((x, i) => !TM_LEAD.test(x) && !/^(novy|dalsi|este|jeden)$/.test(x) && !(ref && i >= ref.from && i < ref.to));
      return named && (TM_SET.test(first) || noun.has(lead)) ? { op: 'ask', name, num } : null;
    }
    return d.sec < 1 || d.sec > 86400 ? null : { op: 'start', sec: d.sec, name, num };
  };
  // veta, ktorá zjavne patrí niečomu inému než časovaču
  const TM_OTHER = /^(zapn\w*|vypn\w*|rozsviet\w*|zasviet\w*|zhasn\w*|zahas\w*|nastav\w*|stlm\w*|odtlm\w*|stis\w*|zvys\w*|zniz\w*|otvor\w*|zavri|zavriet|zatvor\w*|zatiahn\w*|vytiahn\w*|ukaz\w*|zobraz\w*|pozri|pust|pusti|pustit|prehraj\w*|hraj|povedz|precitaj|vysav\w*|povysav\w*|zamkn\w*|odomkn\w*|je|su|bude|budu|aky|aka|ake|ako|kolko|ktor\w*|kto|co|kde|kedy|preco|ci|mas|mame)$/;
  /* Odpoveď na otázku Orbu. q.kind: dur = „Na ako dlho?“ (q.name, q.num = čo už vie), which = „Ktorý myslíš?“ (q.q = čakajúci povel).
     Vráti povel ako hudTimerQuery, { op: drop } = nechať tak, { op: which } = znova sa opýtať, alebo null (veta patrí niekomu inému). */
  const hudTimerAnswer = (text, q, run) => {
    const { raw, w } = tmWords(text);
    if (!w[0]) return null;
    const list = run || [];
    const first = w.find((x) => !TM_LEAD.test(x) && !TM_STOP.has(x)) || w[0];
    const no = /^(zrus|zrusit|nic|nie|nechaj|nechajme|nechcem|stop|storno|koniec|zavri|zatvor|netreba|zabudni|dost|ziadny|ziadne|ziaden)$/.test(first);
    const noun = new Set();
    w.forEach((x, i) => { if (TM_NOUN.test(x)) noun.add(i); });
    if (q.kind === 'which') {
      if (q.q.op === 'cancel' && w.some((x) => /^(vsetk\w*|oba|obe|obidv\w*|obidve)$/.test(x))) return Object.assign({}, q.q, { all: true, name: '' });
      const ids = w.map((x, i) => i).filter((i) => !noun.has(i) && !TM_STOP.has(w[i]) && !TM_LEAD.test(w[i]) && !/^(zrus\w*|vypn\w*|zastav\w*|pozastav\w*|pokracuj\w*|pridaj\w*|uber\w*|myslim|nie|nic)$/.test(w[i]));
      const ref = tmRef(w, noun, new Set());
      const n = ref ? ref.n : w.length <= 4 && ids.length <= 1 ? tmOrd(w[ids[0]]) || (ids.length ? (tmNum(w, ids[0]) || [0])[0] : w.includes('jeden') ? 1 : 0) : 0;
      // číslo časovača; keď taký nebeží, poradie, v akom ich Orb vymenoval
      const hit = n ? list.find((x) => tmNo(x) === n) || list[n - 1] || '' : ids.length ? tmFind(list, ids.map((i) => { const m = tmNum(w, i); return m ? String(m[0]) : w[i]; }), true) : '';
      if (hit) return Object.assign({}, q.q, { name: hit, miss: 0 });
      if (no && w.length <= 4) return { op: 'drop' };
      const full = hudTimerQuery(text, run);
      if (full) return full;
      return TM_OTHER.test(first) || w.length > 6 ? null : { op: 'which', q: q.q, tries: (q.tries || 0) + 1 };
    }
    const more = (x) => Object.assign({ op: 'ask', name: q.name || '', num: q.num || 0, tries: (q.tries || 0) + 1 }, x);
    const full = hudTimerQuery(text, run);
    if (full) {
      if (full.op === 'cancel' && !full.name && !full.all) return { op: 'drop' };
      if (full.op !== 'start' && full.op !== 'ask') return full;
      return Object.assign(full.op === 'ask' ? more({}) : {}, full, { name: full.name || (full.num ? '' : q.name || ''), num: full.num || (full.name ? 0 : q.num || 0) });
    }
    let d = tmDur(w);
    if (no && !d && w.length <= 4) return { op: 'drop' };
    if (TM_OTHER.test(first) && !/^(nastav\w*|daj|dat)$/.test(first)) return null;
    if (!d) {
      // samotné číslo sú minúty: „desať“, „tak desať a pol“, „cestoviny osem“; „2 vajíčka“ je názov
      const rest = w.map((x, i) => i).filter((i) => !TM_STOP.has(w[i]) && !TM_LEAD.test(w[i]));
      const at = rest.find((i) => tmNum(w, i));
      if (at !== undefined) {
        const m = tmNum(w, at);
        const half = w[at + m[1]] === 'a' && w[at + m[1] + 1] === 'pol';
        const to = at + m[1] + (half ? 2 : 0);
        if (!rest.some((i) => i >= to)) d = { sec: Math.round((m[0] + (half ? 0.5 : 0)) * 60), from: at, to };
      } else if (w.length <= 3 && w.includes('jeden')) d = { sec: 60, from: w.indexOf('jeden'), to: w.indexOf('jeden') + 1 };
    }
    const used = new Set(noun);
    if (d) {
      if (d.sec < 1 || d.sec > 86400) return more({ again: true });
      for (let i = d.from; i < d.to; i++) used.add(i);
      const name = tmTitle(raw, w, used);
      return { op: 'start', sec: d.sec, name: name || q.name || '', num: name ? 0 : q.num || 0 };
    }
    const name = tmTitle(raw, w, used);
    if (name && w.length <= 6) return more({ name, num: 0 });
    return w.length <= 6 ? more({ again: true }) : null;
  };
  // zvonenie: tri tóny dvakrát, vyrobí sa raz (22 kHz, 16 bitov, asi 1,7 s)
  let TM_WAV = '';
  const tmWav = () => {
    if (TM_WAV) return TM_WAV;
    const R = 22050;
    const n = Math.round(R * 1.7);
    const buf = new DataView(new ArrayBuffer(44 + n * 2));
    const str = (o, x) => { for (let i = 0; i < x.length; i++) buf.setUint8(o + i, x.charCodeAt(i)); };
    str(0, 'RIFF');
    buf.setUint32(4, 36 + n * 2, true);
    str(8, 'WAVEfmt ');
    buf.setUint32(16, 16, true);
    buf.setUint16(20, 1, true);
    buf.setUint16(22, 1, true);
    buf.setUint32(24, R, true);
    buf.setUint32(28, R * 2, true);
    buf.setUint16(32, 2, true);
    buf.setUint16(34, 16, true);
    str(36, 'data');
    buf.setUint32(40, n * 2, true);
    const notes = [[0, 880], [0.16, 1108.7], [0.32, 1318.5], [0.8, 880], [0.96, 1108.7], [1.12, 1318.5]];
    for (let i = 0; i < n; i++) {
      const t = i / R;
      let v = 0;
      for (const [at, f] of notes) {
        const x = t - at;
        if (x < 0 || x > 0.58) continue;
        v += Math.min(1, x / 0.006) * Math.exp(-x * 7.5) * (Math.sin(2 * Math.PI * f * x) + 0.28 * Math.sin(4 * Math.PI * f * x) + 0.1 * Math.sin(6 * Math.PI * f * x));
      }
      buf.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v * 0.42 * Math.min(1, (n - i) / (R * 0.03)))) * 32767, true);
    }
    TM_WAV = URL.createObjectURL(new Blob([buf.buffer], { type: 'audio/wav' }));
    return TM_WAV;
  };
  /* Tikanie: dva krátke mäkké ťuky (tik vyšší, tak nižší) v pamäti zvukovej karty; WebAudio, aby telefón neukazoval prehrávač. */
  const TM_TICK = { ctx: null, buf: null, idle: 0 };
  const tmTickCtx = () => {
    const g = TM_TICK;
    if (g.ctx && g.ctx.state !== 'closed') return g;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      g.ctx = new AC();
      const R = g.ctx.sampleRate;
      g.buf = [[2350, 3900, 760], [1850, 3100, 610]].map((f) => {
        const n = Math.round(R * 0.06);
        const b = g.ctx.createBuffer(1, n, R);
        const d = b.getChannelData(0);
        for (let i = 0; i < n; i++) {
          const t = i / R;
          d[i] = Math.min(1, t / 0.0006) * (0.55 * Math.exp(-t * 260) * Math.sin(2 * Math.PI * f[0] * t) + 0.22 * Math.exp(-t * 420) * Math.sin(2 * Math.PI * f[1] * t) + 0.3 * Math.exp(-t * 110) * Math.sin(2 * Math.PI * f[2] * t));
        }
        return b;
      });
    } catch (e) {
      g.ctx = null;
      return null;
    }
    return g;
  };
  const satType = (c) => {
    const d = c.type || String(c.entity).split('.')[0];
    return d === 'water_heater' ? 'climate' : SAT_TYPES[d] ? d : 'other';
  };
  // najmenší posun stredu obdĺžnika (polovice hw × hh) v smere (tx, ty), pri ktorom sa nedotkne kruhu s polomerom g okolo počiatku
  const satClear = (tx, ty, hw, hh, g) => {
    let lo = 0;
    let hi = g + hw + hh;
    for (let i = 0; i < 14; i++) {
      const m = (lo + hi) / 2;
      const dx = Math.max(Math.abs(m * tx) - hw, 0);
      const dy = Math.max(Math.abs(m * ty) - hh, 0);
      if (dx * dx + dy * dy >= g * g) hi = m;
      else lo = m;
    }
    return hi;
  };
  /* Stred popisu voči stredu dráhy. Popis sa vlečie za satelitom po dotyčnici (text ostáva vodorovne)
     a ak by rohom zasiahol do prstencov entity, odsunie sa od stredu. c, sn = kosínus a sínus uhla satelitu. */
  const satLabel = (c, sn, Ro, hw, hh, P) => {
    const lam = satClear(sn, -c, hw, hh, P.g);
    let lx = c * Ro + sn * lam;
    let ly = sn * Ro - c * lam;
    const inner = Ro - P.rf;
    for (let i = 0; i < 3; i++) {
      const nx = clamp(0, lx - hw, lx + hw);
      const ny = clamp(0, ly - hh, ly + hh);
      const d = Math.hypot(nx, ny);
      if (d >= inner) break;
      const l = Math.hypot(lx, ly) || 1;
      lx += (lx / l) * (inner - d + 0.5);
      ly += (ly / l) * (inner - d + 0.5);
    }
    return [lx, ly];
  };
  // Rozbalený satelit: disk je SAT_ZOOM-krát väčší a cez jeho spodok ide pás tlačidiel v jednom riadku.
  const SAT_ZOOM = 2;
  // šírka pásu: tlačidlá 36, medzera 5, medzi skupinami deliaca čiarka (9 navyše), okraj 12 (všetko × u)
  const satBeltW = (u, nb, ng) => nb * 36 * u + (nb - 1) * 5 * u + (ng - 1) * 9 * u + 24 * u;
  // vzdialenosť bodu od obdĺžnika so stredom (rx, ry) a polovicami hw × hh
  const satGap = (rx, ry, hw, hh, px, py) => Math.hypot(Math.max(Math.abs(px - rx) - hw, 0), Math.max(Math.abs(py - ry) - hh, 0));
  // Kam so zväčšeným diskom a pásom. (x, y) = stred zbaleného disku s polomerom rd, (cx, cy, R) = entita, zone = polomer jej oblúkov,
  // box = voľná plocha {L, T, R, B} alebo null, bhw × bhh = polovice pásu, lh = výška popisu vnútri disku, lo = jeho zvislý posun od stredu,
  // obst = obdĺžniky [stred x, stred y, polovica šírky, polovica výšky], ktoré musia ostať voľné (tlačidlo ponuky, hláška hore).
  // Ideál: disk rastie smerom od entity, takže jeho vnútorný okraj ostane, kde bol. Keď tam nie je miesto, hľadá sa najbližšie
  // miesto vo voľnej ploche, kde disk ani pás neprekryjú entitu. Pás smie vybočiť zo stredu disku, kým cezeň stále prechádza.
  // Vracia { x, y } stred disku, bo = vodorovný posun pásu, by = zvislý posun stredu pásu, RB = polomer disku.
  // ex = o koľko presahuje disk to, čo je okolo neho (prstenec svetla); s ním sa počíta pri okrajoch, entite a prekážkach.
  // zm = koľkokrát disk narastie (bez neho SAT_ZOOM).
  const satZoom = (x, y, rd, cx, cy, R, zone, box, u, bhw, bhh, lh, lo, obst, ex, zm) => {
    const RB = rd * (zm || SAT_ZOOM);
    const RX = RB + (ex || 0);
    const by = Math.max(RB * 0.66, lo + lh / 2 + 4 * u + bhh);
    const low = Math.max(RB, by + bhh);
    const pad = 3 * u;
    const d = Math.hypot(x - cx, y - cy) || 1;
    const ix = x + ((x - cx) / d) * (RX - rd);
    const iy = y + ((y - cy) / d) * (RX - rd);
    const slack = Math.max(0, bhw - RB * 0.55);
    const at = (px, py, hard) => {
      if (box && hard && (px - RX < box.L + pad || px + RX > box.R - pad || py - RX < box.T + pad || py + low > box.B - pad)) return null;
      for (const o of obst) if (satGap(o[0], o[1], o[2], o[3], px, py) < RX + 6 * u) return null;
      // pás: v strede disku; inak tam, kde ostane vo voľnej ploche a mimo entity
      let lo = -slack;
      let hi = slack;
      if (box) {
        lo = Math.max(lo, box.L + pad + bhw - px);
        hi = Math.min(hi, box.R - pad - bhw - px);
        if (lo > hi) {
          if (hard) return null;
          lo = hi = clamp((box.L + box.R) / 2 - px, -slack, slack);
        }
      }
      const over = (bo) => {
        for (const o of obst) if (Math.abs(px + bo - o[0]) < bhw + o[2] + 4 * u && Math.abs(py + by - o[1]) < bhh + o[3] + 4 * u) return 1e6;
        return Math.max(0, R + 8 * u - satGap(px + bo, py + by, bhw, bhh, cx, cy));
      };
      let bo = clamp(0, lo, hi);
      let k = over(bo);
      if (k > 0) {
        for (let v = lo; v <= hi + 0.01; v += Math.max(3 * u, (hi - lo) / 24 || 1)) {
          const kv = over(v);
          if (kv < k - 0.01 || (Math.abs(kv - k) <= 0.01 && Math.abs(v) < Math.abs(bo))) {
            k = kv;
            bo = v;
          }
        }
      }
      if (k >= 1e6) return null;
      const dc = Math.hypot(px - cx, py - cy);
      const kd = Math.max(0, R + RX + 6 * u - dc);
      // do otáčavých oblúkov okolo entity disk radšej nezasahuje, ale smie
      const kz = Math.max(0, zone + RX - dc);
      return { x: px, y: py, bo, cost: (px - ix) * (px - ix) + (py - iy) * (py - iy) + 40 * (k * k + kd * kd) + 5 * kz * kz + 0.05 * bo * bo };
    };
    let best = at(ix, iy, true);
    if (!best || best.cost > 1) {
      const span = 1.7 * RB + 40 * u;
      const step = 6 * u;
      for (let dy = -span; dy <= span; dy += step) {
        for (let dx = -span; dx <= span; dx += step) {
          const c = dx * dx + dy * dy;
          if (best && c >= best.cost) continue;
          const r = at(ix + dx, iy + dy, true);
          if (r && (!best || r.cost < best.cost)) best = r;
        }
      }
    }
    if (!best) {
      // voľná plocha je na celú zostavu primalá: aspoň disk ostane v nej
      const px = box ? clamp(ix, box.L + pad + RX, Math.max(box.L + pad + RX, box.R - pad - RX)) : ix;
      const py = box ? clamp(iy, box.T + pad + RX, Math.max(box.T + pad + RX, box.B - pad - low)) : iy;
      best = at(px, py, false) || { x: px, y: py, bo: 0 };
    }
    return { x: best.x, y: best.y, bo: best.bo, by, RB };
  };
  const satBack = (x) => {
    const v = clamp(x, 0, 1) - 1;
    return 1 + 2.70158 * v * v * v + 1.70158 * v * v;
  };
  const satTurn = (d) => ((((d + 180) % 360) + 360) % 360) - 180;   // najkratší rozdiel dvoch uhlov v stupňoch
  // rozmery satelitu v pixeloch pre mierku u: polomer disku a tlačidla, vonkajší okraj disku, medzera medzi stredom disku a popisom
  const satParams = (u) => {
    const rd = 34 * u;
    return { rd, rb: 18 * u, rf: rd + 12 * u, g: rd + 14 * u };
  };

  /* ---------- druhá vrstva: ponuka pre toho, kto nehovorí ---------- */
  // stavy, ktoré sa v prehľade oblasti rátajú ako beh
  const AR_ON = new Set(['on', 'playing', 'cleaning', 'heating', 'heat', 'cool', 'open', 'active']);
  const MENU_LABEL = 'hud_prepinac';
  // zámky a alarm sa do ponuky nedostanú ani so štítkom
  const MENU_NEVER = new Set(['lock', 'alarm_control_panel']);
  const MENU_ON = new Set(['on', 'open', 'opening', 'playing', 'heat', 'cool', 'heat_cool', 'auto', 'dry', 'fan_only', 'cleaning']);
  const GUIDE_ST = { state: 'on', attributes: {} };
  const WX_LINE = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  const WX_SUN = '<circle r="4.2"/><path d="M0-10v2.2M0 7.8V10M-10 0h2.2M7.8 0H10M-7.1-7.1l1.6 1.6M5.5 5.5l1.6 1.6M-7.1 7.1l1.6-1.6M5.5-5.5l1.6-1.6"/>';
  const wxCloud = (dx, dy, k) => `<path transform="translate(${dx} ${dy}) scale(${k})" d="M-6.5 4.5a3.8 3.8 0 0 1-.3-7.6 5.3 5.3 0 0 1 10.2-.4 3.9 3.9 0 0 1 .9 8z" fill="var(--hud-bg)"/>`;
  const WX_BOLT = '<path d="M1.5 2.5-2 7h3.4L-.8 11.5"/>';
  const WX_WIND = '<path d="M-9-3.5H1a3 3 0 1 0-3-3M-9 1.5H6a3 3 0 1 1-3 3M-9 6.5h7"/>';
  const WX_ICON = {
    sunny: WX_SUN,
    'clear-night': '<path d="M-3.4-8.4A8.9 8.9 0 1 0 5.5 6.2 10 10 0 0 1-3.4-8.4z"/>',
    partlycloudy: `<g transform="translate(4.6 -4.6) scale(.6)">${WX_SUN}</g>${wxCloud(-1.5, 2.6, 0.95)}`,
    cloudy: wxCloud(0, 0, 1.2),
    fog: '<path d="M-8-5H8M-10 0H5M-5 5h15"/>',
    rainy: `${wxCloud(0, -3, 1)}<path d="M-4 5l-1.4 4M.5 5l-1.4 4M5 5 3.6 9"/>`,
    pouring: `${wxCloud(0, -3.5, 1)}<path d="M-5.5 4l-2 6M-1.5 4l-2 6M2.5 4l-2 6M6.5 4l-2 6"/>`,
    snowy: `${wxCloud(0, -3, 1)}<path d="M-4.5 6.5v.1M0 9.5v.1M4.5 6.5v.1" stroke-width="2.8"/>`,
    'snowy-rainy': `${wxCloud(0, -3, 1)}<path d="M-4 5l-1.4 4M5 5 3.6 9"/><path d="M.4 7.5v.1" stroke-width="2.8"/>`,
    hail: `${wxCloud(0, -3, 1)}<circle cx="-4.5" cy="7" r="1.3"/><circle cx="0" cy="9.3" r="1.3"/><circle cx="4.5" cy="7" r="1.3"/>`,
    lightning: `${wxCloud(0, -3.5, 1)}${WX_BOLT}`,
    'lightning-rainy': `${wxCloud(0, -3.5, 1)}${WX_BOLT}<path d="M-5 4.5l-1.4 4M6 4.5l-1.4 4"/>`,
    windy: WX_WIND,
    'windy-variant': WX_WIND,
    exceptional: '<path d="M0-9 9.5 8h-19zM0-3v5.5M0 5.5v.1"/>',
  };
  const wxIcon = (cond) => satIcon(WX_ICON[cond] || WX_ICON.cloudy, WX_LINE);
  // farba teploty na pruhoch predpovede: mráz do modra, teplo do oranžova
  const WX_STOPS = [[-12, [134, 178, 226]], [0, [176, 214, 232]], [12, [236, 208, 170]], [24, [238, 166, 96]], [34, [228, 104, 78]]];
  const wxTempCol = (v) => {
    let i = 0;
    while (i < WX_STOPS.length - 2 && v > WX_STOPS[i + 1][0]) i++;
    const [t0, c0] = WX_STOPS[i];
    const [t1, c1] = WX_STOPS[i + 1];
    const k = clamp((v - t0) / (t1 - t0), 0, 1);
    return `rgb(${c0.map((c, j) => Math.round(c + (c1[j] - c) * k)).join(',')})`;
  };
  Object.assign(SAT_ICON, {
    wx: satIcon(WX_ICON.partlycloudy, SAT_LINE),
    cam: satIcon('<path d="M-9.5-5H4v10h-13.5zM4-1.2l6-3.5v9.4l-6-3.5"/>', SAT_LINE),
    lib: satIcon('<path d="M-8.5-8v16M-4-8v16M.5-7.4 6.6 8M-10.5 8H9.5"/>', WX_LINE),
    back: satIcon('<path d="M3.5-8-4.5 0l8 8"/>', WX_LINE),
    person: satIcon('<circle cy="-4" r="4"/><path d="M-8 9.5a8 8 0 0 1 16 0"/>', WX_LINE),
    disc: satIcon('<circle r="9"/><circle r="2.4"/>', WX_LINE),
    radio: satIcon('<path d="M-9-2.5H9v11H-9zM-6.5-2.5 6-9"/><circle cx="-3.5" cy="3" r="2.6"/><path d="M3 1.5h3M3 5h3"/>', WX_LINE),
    bulb: satIcon('<path d="M-4.5 3.5a6.5 6.5 0 1 1 9 0c-1 1-1.5 2-1.5 3.5h-6c0-1.5-.5-2.5-1.5-3.5zM-2.5 10.5h5"/>', WX_LINE),
    plug: satIcon('<path d="M-4-10.5v5M4-10.5v5M-7-5.5H7v3.5a7 7 0 0 1-14 0zM0 5v5.5"/>', WX_LINE),
    blind: satIcon('<path d="M-9-9.5H9M-7-9.5v19M7-9.5v19M-7-4.5H7M-7 .5H7M-7 5.5H7M-7 9.5H7"/>', WX_LINE),
  });
  const GUIDE_GLYPH = { music: 'note', switch: 'off', vacuum: 'vac', weather: 'wx', cameras: 'cam', timer: 'tmr' };
  SAT_TYPES.guide = { cls: 't-guide', glyph: 'dot', buttons: [], active: () => true };

  /* ---------- kamery: čím obraz práve ide a ovládanie otáčania ---------- */
  // prejde aj tieňové stromy vložených prvkov Home Assistanta
  const deepAll = (root, sel, out = []) => {
    if (!root) return out;
    const scope = root.shadowRoot || root;
    for (const n of scope.querySelectorAll('*')) {
      if (n.matches(sel)) out.push(n);
      if (n.shadowRoot) deepAll(n, sel, out);
    }
    return out;
  };
  /* Spôsob prenosu živého obrazu: 'WebRTC', 'HLS', 'MJPEG', alebo '' kým obraz nebeží. */
  const camKind = (node) => {
    if (!node) return '';
    const shown = (n) => n.getClientRects().length > 0;
    for (const v of deepAll(node, 'video')) {
      if (!shown(v) || v.readyState < 2 || !v.videoWidth) continue;
      const root = v.getRootNode();
      const tag = root && root.host ? root.host.localName : '';
      return /web-?rtc/.test(tag) ? 'WebRTC' : /hls/.test(tag) ? 'HLS' : 'video';
    }
    const imgs = node.localName === 'img' ? [node] : deepAll(node, 'img');
    for (const i of imgs) if (shown(i) && i.naturalWidth > 0 && /camera_proxy_stream/.test(i.currentSrc || i.src || '')) return 'MJPEG';
    return '';
  };
  /* Hovor cez kameru: prehrávač Home Assistanta (od 2026.11) vie poslať mikrofón späť do kamery.
     Vráti prvok prúdu (má toggleMicrophone) a prehrávač WebRTC (jeho microphoneState: off, connecting, on, denied). */
  const camTalkParts = (node) => {
    const stream = deepAll(node, 'ha-camera-stream').find((n) => typeof n.toggleMicrophone === 'function') || null;
    const player = deepAll(node, 'ha-web-rtc-player').find((n) => typeof n.toggleMicrophone === 'function') || null;
    return { stream, player };
  };
  const TALK_ICON = {
    mic: satIcon('<path d="M0-9.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM-6.6-2a6.6 6.6 0 0 0 13.2 0M0 4.6v4.9"/>', SAT_LINE, 'i-mic'),
    off: satIcon('<path d="M0-9.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM-6.6-2a6.6 6.6 0 0 0 13.2 0M0 4.6v4.9M-9-9.5 9 9.5"/>', SAT_LINE, 'i-off'),
  };
  const CAM_X = satIcon('<path d="M-7-7 7 7M7-7-7 7"/>', SAT_LINE);
  const PTZ_ICON = {
    left: satIcon('<path d="M4-8-4 0l8 8"/>', SAT_LINE),
    right: satIcon('<path d="M-4-8 4 0l-8 8"/>', SAT_LINE),
    up: satIcon('<path d="M-8 4 0-4l8 8"/>', SAT_LINE),
    down: satIcon('<path d="M-8-4 0 4l8-8"/>', SAT_LINE),
    zoom_in: satIcon('<path d="M-8 0h16M0-8v16"/>', SAT_LINE),
    zoom_out: satIcon('<path d="M-8 0h16"/>', SAT_LINE),
  };
  const PTZ_KEYS = /^ptz_(preset|left|right|up|down|stop|zoom_in|zoom_out)$/;

  /* ---------- karta ---------- */
  class HudCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._watch = new Map();
      this._last = {};
      this._minute = [];
      this._built = false;
      this._phase = 'idle';
      this._run = 0;
      this._subs = [];
      this._cams = [];
    }

    static getStubConfig() {
      return { lines: [] };
    }

    setConfig(config) {
      if (!config || typeof config !== 'object') throw new Error('hud-card: chýba konfigurácia');
      if (config.lines != null && !Array.isArray(config.lines)) throw new Error('hud-card: "lines" musí byť zoznam viet');
      this._config = config;
      this._built = false;
      if (this._hass) {
        this._build();
        this._update(true);
      }
    }

    set hass(hass) {
      this._hass = hass;
      if (!this._config) return;
      if (!this._built) this._build();
      else if (hass.entities !== this._entsSeen) this._syncLabels();
      this._update(false);
      if (this._camLive && this._camLive.setHass) this._camLive.setHass(hass);
      if (this._winRefresh) this._winRefresh();
    }

    getCardSize() {
      return 12;
    }

    connectedCallback() {
      // zmena veľkosti karty alebo množstva údajov → prepočet mierky (mimo samotného pozorovateľa, aby sa necyklil)
      this._ro = new ResizeObserver(() => {
        if (this._rq) return;
        this._rq = requestAnimationFrame(() => {
          this._rq = 0;
          this._resize();
        });
      });
      this._watchInfo();
      this._timer = setInterval(() => this._onTick(), 1000);
      this._syncColors();
      this._refreshStatus();
      this._resize();
      this._loop();
      // kiosk: lišta HA sa môže vykresliť až po karte, preto prvé sekundy častejšie
      let boot = 0;
      clearInterval(this._kioskBoot);
      this._kioskBoot = setInterval(() => {
        this._kioskSync();
        if (++boot >= 25) clearInterval(this._kioskBoot);
      }, 200);
      this._kioskSync();
    }

    disconnectedCallback() {
      if (this._ro) this._ro.disconnect();
      this._ro = null;
      cancelAnimationFrame(this._rq);
      this._rq = 0;
      clearInterval(this._timer);
      cancelAnimationFrame(this._raf);
      this._raf = null;
      this._abort();
      this._closeCam(false);
      clearInterval(this._kioskBoot);
      clearTimeout(this._kioskTimer);
      this._kioskPause = false;
      this._kioskForce = false;
      this._kioskSync();
      this._tmQuiet();
      clearTimeout(this._tmTo);
      this._tmTo = 0;
    }

    /* ---------- kiosk: horná lišta a bočné menu Home Assistanta sú skryté, kým je karta na obrazovke ----------
       Nič sa neukladá. Režim kiosku HA (od 2026.1) aj skrytá lišta platia len v tomto načítaní stránky
       a pri odchode z dashboardu sa vrátia. */
    _kioskWanted() {
      const q = new URLSearchParams(window.location.search);
      if (q.has('nokiosk') || q.has('edit')) return false;   // pri úprave dashboardu lišta ostáva
      const els = this._kioskEls();
      if (els && els.root.lovelace && els.root.lovelace.editMode) return false;
      if (q.has('kiosk')) return true;
      const c = this._config ? this._config.kiosk : undefined;
      if (c === false || c === 'off') return false;
      const user = String((this._hass && this._hass.user && this._hass.user.name) || '').toLowerCase();
      if (Array.isArray(c)) return c.some((u) => String(u).toLowerCase() === user);
      if (c === 'fully') return !!window.fully;
      if (c === 'auto') return !!window.fully || user === 'kiosk';
      return true;   // predvolené: na každom zariadení a pod každým účtom
    }

    /* hui-root (koreň dashboardu) a jeho lišta: od karty nahor cez tieňové korene */
    _kioskEls() {
      let n = this;
      for (let i = 0; i < 30 && n; i++) {
        const root = n.getRootNode();
        if (!(root instanceof ShadowRoot)) break;
        if (root.host.localName === 'hui-root') return { root: root.host, header: root.querySelector('.header') };
        n = root.host;
      }
      return null;
    }

    _kioskSync() {
      const want = this.isConnected && !this._kioskPause && (this._kioskForce || this._kioskWanted());
      if (want) {
        HUD_KIOSK.owner = this;
        // bočné menu: režim kiosku HA; ak ho HA medzitým zrušil, zapne sa znova
        if (!this._kioskOn || (this._hass && this._hass.kioskMode === false)) {
          this._kioskOn = true;
          window.dispatchEvent(new CustomEvent('hass-kiosk-mode', { detail: { enable: true } }));
        }
        const els = this._kioskEls();
        if (els) {
          this._kioskRoot = els.root;
          if (els.root.style.getPropertyValue('--header-height') !== '0px') els.root.style.setProperty('--header-height', '0px');
          if (els.header && els.header.style.display !== 'none') els.header.style.setProperty('display', 'none');
        }
        return;
      }
      if (!this._kioskOn) return;
      this._kioskOn = false;
      // novšia karta na tom istom dashboarde si skrytie drží sama
      if (HUD_KIOSK.owner && HUD_KIOSK.owner !== this && HUD_KIOSK.owner.isConnected && HUD_KIOSK.owner._kioskOn) return;
      if (HUD_KIOSK.owner === this) HUD_KIOSK.owner = null;
      window.dispatchEvent(new CustomEvent('hass-kiosk-mode', { detail: { enable: false } }));
      const root = this._kioskRoot;
      this._kioskRoot = null;
      if (root) {
        root.style.removeProperty('--header-height');
        const header = root.shadowRoot && root.shadowRoot.querySelector('.header');
        if (header) header.style.removeProperty('display');
      }
    }

    /* úzka obrazovka alebo trvalo skrytý panel: bočné menu je zásuvka, ktorú treba vysunúť */
    _menuIsDrawer() {
      return (this._hass && this._hass.dockedSidebar === 'always_hidden') || (window.matchMedia && window.matchMedia('(max-width: 870px)').matches);
    }

    /* povel „otvor mi menu“ / „zavri menu“ */
    _kioskMenu(show, byVoice) {
      const toggle = (open) => this.dispatchEvent(new CustomEvent('hass-toggle-menu', { bubbles: true, composed: true, detail: { open } }));
      clearTimeout(this._kioskTimer);
      if (show) {
        this._kioskForce = false;
        this._kioskPause = true;
        this._kioskSync();
        if (this._menuIsDrawer()) toggle(true);
        // po chvíli sa obrazovka vráti do pôvodného stavu sama
        this._kioskTimer = setTimeout(() => this._kioskMenu(false, false), HUD_MENU_SECONDS * 1000);
      } else {
        // povel „skry“ platí aj tam, kde sa inak neskrýva (mobil, počítač), do odchodu z dashboardu
        if (byVoice) this._kioskForce = true;
        if (this._menuIsDrawer()) toggle(false);
        this._kioskPause = false;
        this._kioskSync();
      }
    }

    /* Paleta: téma + jednotlivé farby z nastavenia. */
    _palette() {
      const c = this._config || {};
      const base = THEMES[c.theme] || THEMES[DEFAULT_THEME];
      const pal = {};
      for (const k of Object.keys(THEME_VARS)) {
        const own = c[k] && !(!c.theme && LEGACY_COLORS[k] && String(c[k]).toLowerCase() === LEGACY_COLORS[k]) ? c[k] : null;
        pal[k] = own || base[k];
      }
      if (c.background && !c.background2) pal.background2 = c.background;
      return pal;
    }

    /* Farby entity. Home Assistant kartu postaví skôr, než ju vloží do stránky, a vtedy prehliadač
       jej štýly ešte nepozná. Preto sa farba berie z nastavení a po vložení do stránky sa prečíta znova. */
    _syncColors() {
      const orb = this._orb;
      if (!orb) return;
      const c = this._config || {};
      const cs = this.isConnected ? getComputedStyle(this) : null;
      const pick = (name, cfg, def) => (cs && Orb.rgb(cs.getPropertyValue(name))) || Orb.rgb(cfg) || def;
      const pal = this._palette();
      orb.accent = pick('--hud-accent', pal.accent, [54, 227, 255]);
      orb.warn = pick('--hud-warn', pal.warn, [255, 181, 71]);
      orb.bg = pick('--hud-bg', pal.background, [44, 35, 28]);
      this._lvCol = {
        notice: pick('--hud-l2', pal.notice, [255, 210, 74]),
        serious: pick('--hud-l3', pal.serious, [255, 138, 58]),
        alert: pick('--hud-alert', pal.alert, [255, 77, 94]),
      };
    }

    get _lang() {
      return (this._hass && this._hass.locale && this._hass.locale.language) || 'sk';
    }
    get _t() {
      return /^(sk|cs)/.test(this._lang) ? TEXT.sk : TEXT.en;
    }

    _bind(id, fn) {
      if (!id) return;
      if (!this._watch.has(id)) this._watch.set(id, []);
      this._watch.get(id).push(fn);
    }

    _update(force) {
      const states = this._hass.states;
      for (const [id, fns] of this._watch) {
        const st = states[id];
        if (!force && id in this._last && this._last[id] === st) continue;
        this._last[id] = st;
        for (const fn of fns) {
          try {
            fn(st);
          } catch (e) {
            console.error('hud-card', id, e);
          }
        }
      }
      // sledované entity stavovej hlášky (z nastavenia aj zo štítkov)
      let changed = force;
      for (const a of this._alerts || []) {
        const st = states[a.entity];
        if (this._alertSeen.get(a.entity) !== st) {
          this._alertSeen.set(a.entity, st);
          changed = true;
        }
      }
      if (changed) this._refreshStatus();
      this._satSync(force);
    }

    /* čo karta sleduje kvôli mierke: seba a časti s údajmi (pribudne riadok, zalomí sa veta → prepočet) */
    _watchInfo() {
      const ro = this._ro;
      if (!ro) return;
      ro.disconnect();
      ro.observe(this);
      if (this._hud) ro.observe(this._hud);
      if (this._infoEl) {
        ro.observe(this._infoEl);
        for (const ch of this._infoEl.children) ro.observe(ch);
      }
    }

    /* okraje v pixeloch: t/r/b/l = odstup obsahu vnútri karty, sat/sar/sab/sal = lišty systému a výrez kamery */
    _insets() {
      const z = { t: 0, r: 0, b: 0, l: 0, sat: 0, sar: 0, sab: 0, sal: 0 };
      if (!this._insEl || !this._insEl.isConnected) return z;
      const cs = getComputedStyle(this._insEl);
      const n = (v) => parseFloat(v) || 0;
      return { t: n(cs.paddingTop), r: n(cs.paddingRight), b: n(cs.paddingBottom), l: n(cs.paddingLeft),
        sat: n(cs.marginTop), sar: n(cs.marginRight), sab: n(cs.marginBottom), sal: n(cs.marginLeft) };
    }

    /* Celá obrazovka: ak je karta na obrazovke sama (lišta aj menu HA sú skryté) a zariadenie má stavový riadok,
       výrez kamery alebo lištu gest, pozadie sa roztiahne aj pod ne a obsah dostane odstup. Vráti true pri zmene. */
    _fullSync() {
      if (!this._hud || this.hasAttribute('scroll')) return false;
      const c = this._config || {};
      let full = false;
      if (this.isConnected && !c.height && c.fullscreen !== false) {
        const ins = this._insets();
        if (ins.sat + ins.sab + ins.sal + ins.sar > 0.5) {
          const r = this.getBoundingClientRect();
          full = r.width > 0 && r.left <= ins.sal + 1.5 && r.right >= window.innerWidth - ins.sar - 1.5 && r.top + window.scrollY <= ins.sat + 1.5;
        }
      }
      if (full === this.hasAttribute('full')) return false;
      this.toggleAttribute('full', full);
      return true;
    }

    /* Mierka: všetko sa má zmestiť na jednu obrazovku. Karta skúša mierku od najväčšej rozumnej nadol,
       kým nič nepreteká. Posúvanie ostáva len pre okná, kde by písmo vyšlo nečitateľne malé. */
    _resize() {
      const hud = this._hud;
      if (!hud) return;
      if (!this.clientWidth) return;
      // klávesnica zmenšila stránku: kým sa píše, mierka ostáva, inak by sa zmenšilo aj písmo v okne. Okno sa do výšky zmestí posúvaním.
      const field = this._typing();
      if (field && this._szW === this.clientWidth && hud.clientHeight < this._szH) {
        this._camDirty = true;
        field.scrollIntoView({ block: 'nearest' });
        return;
      }
      // režim posúvania mení výšku karty, preto sa pred meraním dostupnej výšky vypne
      if (this.hasAttribute('scroll')) {
        this.removeAttribute('scroll');
        hud.classList.remove('scroll');
      }
      this._fullSync();
      const ins = this._insets();
      const H = hud.clientHeight || 740;
      this._szW = this.clientWidth;
      this._szH = H;
      const w = Math.max(1, hud.clientWidth - ins.l - ins.r);
      const h = Math.max(1, H - ins.t - ins.b);
      // pod sebou: obrazovka na výšku; úzke okno naležato (malý telefón) ostáva v dvoch stĺpcoch
      const stack = w / h < 0.9 || (w < 640 && w / h < 1.25);
      hud.classList.toggle('stack', stack);
      const info = this._infoEl;
      const setU = (v) => {
        hud.style.setProperty('--u', `${v.toFixed(4)}px`);
        // --uf = tá istá mierka pod druhým menom: rozbalený satelit sa k nej vracia, keď má vrstva satelitov --u zmenšené
        hud.style.setProperty('--uf', `${v.toFixed(4)}px`);
      };
      // O koľko pixelov obsah preteká. Meria sa samotné rozloženie, nie celá karta: okno kamery ani okno Obsluha
      // ležia nad ním a mierku nesmú meniť.
      const main = this._mainEl;
      const over = () => {
        if (!main || !info) return hud.scrollHeight - hud.clientHeight;
        if (stack) return main.getBoundingClientRect().bottom - (hud.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(hud).paddingBottom) || 0));
        // text rozhovoru leží nad entitou a mierku nemení
        return info.scrollHeight - info.clientHeight;
      };
      const shrink = (u) => {
        for (let i = 0; i < 7; i++) {
          const o = over();
          if (o <= 1) break;
          u *= (h / (h + o)) * 0.992;
          setU(u);
          this._balanceChips();
        }
        return u;
      };
      let scroll = false;
      let u;
      if (!stack) {
        // dva stĺpce: šírka určuje strop (čas sa musí zmestiť do stĺpca), výška návrhovú mierku.
        // Na nízkych obrazovkách sa písmo drží čo najbližšie k návrhovej veľkosti a ustupuje entita.
        const uw = w / 860;
        u = Math.min(uw, Math.max(h / 740, Math.min(1, h / 478)));
        setU(u);
        this._balanceChips();
        u = shrink(u);
        if (over() > 1 && u < 0.4) scroll = true;
      } else {
        // jeden stĺpec: začne sa od šírky a zmenšuje sa, kým sa všetko nezmestí na výšku
        const uw = Math.min(w / 420, 2.2);
        u = uw;
        setU(u);
        this._balanceChips();
        u = shrink(u);
        if (over() > 1 || u < Math.min(0.5, uw)) {
          scroll = true;
        } else if (u > 1.15) {
          // veľká obrazovka na výšku: písmo je už dosť veľké, voľné miesto dostane entita
          setU(Math.max(1.15, u * 0.88));
          this._balanceChips();
        }
        if (scroll) {
          setU(Math.min(uw, 1.4));
          this._balanceChips();
        }
      }
      if (scroll) this.removeAttribute('full');
      this.toggleAttribute('scroll', scroll);
      hud.classList.toggle('scroll', scroll);
      this._camDirty = true;
      this._satLayout(true);
    }

    /* Miesto entity: stred priestoru, v ktorom sa ukazuje. Vedľa údajov je to stred výšky obrazovky a stred medzi koncom
       údajov a pravým okrajom; pod sebou stred medzi horným riadkom a hodinami. Miesto ani veľkosť nezávisia od satelitov,
       rozhovoru ani dĺžky odpovede. Veľkosť je najväčšia, pri ktorej sa okolo entity zmestí dráha satelitov a pod ňu
       dvojriadková odpoveď (na nízkej obrazovke smie odpoveď siahnuť cez spodok gule). Rozmery sú v súradniciach .stage. */
    _place() {
      const o = this._orb;
      const hud = this._hud;
      if (!o || !hud || !this._stageEl) return null;
      const tall = hud.classList.contains('stack') && !hud.classList.contains('scroll');
      o.resize();
      const stage = this._stageEl.getBoundingClientRect();
      const hudR = hud.getBoundingClientRect();
      let cv = o.c.getBoundingClientRect();
      if (!cv.width || !cv.height || !hudR.width) return this._pl || null;
      const u = parseFloat(hud.style.getPropertyValue('--uf')) || 1;
      const ins = this._insets();
      const stack = hud.classList.contains('stack');
      const scroll = hud.classList.contains('scroll');
      const size = `${Math.round(hudR.width)}|${Math.round(hudR.height)}|${u.toFixed(3)}|${stack}`;
      let L = hudR.left + ins.l + 8 * u;
      const Rr = hudR.right - ins.r - 8 * u;
      let T = hudR.top + ins.t + 6 * u;
      let B = hudR.bottom - ins.b - 10 * u;
      let cx = (hudR.left + ins.l + hudR.right - ins.r) / 2;
      let cy = (hudR.top + ins.t + hudR.bottom - ins.b) / 2;
      if (stack) {
        T = Math.max(T, stage.top - 12 * u);
        B = this._infoEl.getBoundingClientRect().top - 4 * u;
        cy = (stage.top + B) / 2;
      } else {
        const rg = document.createRange();
        let m = L;
        for (const e of this._infoEl.querySelectorAll('.day,.time,.date,.line,.ctitle,.chip')) {
          rg.selectNodeContents(e);
          const r = rg.getBoundingClientRect();
          if (r.width && r.right > m) m = r.right;
        }
        // drobná zmena dĺžky údajov (teplota, počasie) entitou nehýbe
        const q = this._pl;
        if (q && q.size === size && Math.abs(q.m - m) < 26 * u && m < q.m + 10 * u) m = q.m;
        this._plM = m;
        L = m + 18 * u;
        cx = (L + Rr) / 2;
        if (scroll) {
          T = Math.max(T, stage.top);
          B = stage.bottom;
          cy = (T + B) / 2;
        }
      }
      const hw = Math.max(40 * u, (Rr - L) / 2);
      const up = cy - T;
      const dn = B - cy;
      const sm = stack || scroll || hw < 300 * u;
      const P = sm ? { rd: 25 * u, rb: 18 * u, rf: 33 * u, g: 32 * u } : satParams(u * SAT_SMALL);
      // najväčšia dráha: disk aj popis ostanú na obrazovke a pod horným riadkom
      const roof = stack ? stage.top - 2 * u : T + 4 * u;
      const far = Math.max(40 * u, Math.min(hw - (sm ? 38 : 46) * u, cy - roof - P.rd, dn - P.rd - 5 * u));
      // kde sa začína text (v polomeroch gule od stredu): pod jamou, ktorú entita prehýba v mriežke (jej dno je v 1,27 polomeru),
      // aby ju nápis nezakryl
      const kt = sm ? 1.5 : 1.56;
      // nápis stavu sa zmestí medzi jamu a dráhu; na malej obrazovke dráha cezeň prechádza a nápis satelitu uhne
      const w2 = 50 * u;
      const ring = sm ? 1e9 : (Math.sqrt(Math.max(1, (far - P.rd - 2 * u) ** 2 - w2 * w2)) - 13 * u) / kt;
      let low = (dn - 102 * u) / 1.28;
      if (low < 70 * u) low = Math.min(70 * u, (dn - 76 * u) / 1.25);
      // pod sebou odpoveď pokračuje cez údaje (tie stmavnú), nad nimi stačí miesto na nápis stavu
      if (stack) low = (dn - 22 * u) / kt;
      const R = Math.max(18 * u, Math.min(hw / 2.02, up / 1.9, ring, low, 0.2 * Math.min(hudR.height - ins.t - ins.b, 1400)));
      // Plátno entity nesmie orezať jej žiaru ani svit slnka či mesiaca (siahajú do 2,3 polomeru): je to štvorec okolo nej,
      // najviac po okraj karty. Na telefóne celá karta, lebo pri odpovedi sa entita presúva a rastie.
      const wr = o.c.parentElement.getBoundingClientRect();
      const ext = 2.35 * R;
      const bx0 = Math.floor(tall ? hudR.left : Math.max(hudR.left, cx - ext));
      const bx1 = Math.ceil(tall ? hudR.right : Math.min(hudR.right, cx + ext));
      // malá obrazovka: pri ponuke na vodítku entita vystúpi nahor, preto plátno na celú výšku
      const by0 = Math.floor(sm ? hudR.top : Math.max(hudR.top, cy - ext));
      const by1 = Math.ceil(tall ? hudR.bottom : Math.min(hudR.bottom, cy + ext));
      const box = `${bx0 - Math.round(wr.left)}|${by0 - Math.round(wr.top)}|${bx1 - bx0}|${by1 - by0}`;
      if (box !== this._cvBox) {
        this._cvBox = box;
        const q = box.split('|');
        ['--cl', '--ct', '--cw', '--ch'].forEach((k, i) => hud.style.setProperty(k, `${q[i]}px`));
      }
      o.resize();
      cv = o.c.getBoundingClientRect();
      const Rb = Math.min(cv.width, cv.height) * 0.25;
      const Ro = Math.max(R + P.rd + 8 * u, Math.min(SAT_KZ * R + 41 * u, far));
      // lup: nad horným satelitom je miesto na popis; inak je popis pod diskom všade
      const pl = { size, m: this._plM || 0, u, sm, kt, P, R, z: R / Rb, hw, up, Ro, lup: cy - Ro - P.rd - 30 * u >= roof, stack, far, full: tall, mid: (hudR.top + ins.t + hudR.bottom - ins.b) / 2 - stage.top,
        tb: (stack && !scroll ? hudR.bottom - ins.b - 10 * u : B) - stage.top,
        L: L - stage.left, Rr: Rr - stage.left, T: T - stage.top, B: B - stage.top, cx: cx - stage.left, cy: cy - stage.top,
        nx: cv.left + cv.width / 2 - stage.left, ny: cv.top + cv.height / 2 - stage.top,
        base: { x: cv.left - stage.left, y: cv.top - stage.top }, k: o.c.width / cv.width, cw: o._cw, ch: o._ch };
      this._pl = pl;
      hud.style.setProperty('--gx', `${(((cx - hudR.left) / hudR.width) * 100).toFixed(1)}%`);
      hud.style.setProperty('--gy', `${(((cy - hudR.top) / hudR.height) * 100).toFixed(1)}%`);
      return pl;
    }

    /* Text rozhovoru: v osi entity, začína sa tesne pod guľou. Keď sa odpoveď pod ňu nezmestí, posunie sa nahor
       cez spodok gule. */
    _talkPlace() {
      const pl = this._pl;
      const hud = this._hud;
      const o = this._orb;
      if (!pl || !hud || !o || !this._talkEl) return;
      const talk = this._talkEl;
      const u = pl.u;
      const menu = !!this._menuOn;
      // text má prednosť pred satelitmi, kým sa hovorí a kým je na obrazovke odpoveď
      this._talkOn = !menu && (this._phase !== 'idle' || !this._replyEl.classList.contains('hint') || !!this._heardEl.textContent);
      hud.style.setProperty('--tx', `${pl.cx.toFixed(1)}px`);
      hud.style.setProperty('--tw', `${Math.min(2 * pl.hw, (menu ? 250 : 620) * u).toFixed(1)}px`);
      const th = talk.offsetHeight;
      // Telefón: kým karta odpovedá, entita s textom zaberie celú obrazovku. Entita narastie a presunie sa do jej stredu (vyššie,
      // ak je odpoveď dlhá), text je v dolnej polovici obrazovky cez údaje, ktoré stmavnú. Pri počúvaní sa nič nehýbe.
      const ans = pl.full && this._talkOn && this._phase !== 'listening' && this._phase !== 'thinking' && !this._replyEl.classList.contains('hint') && !!this._replyEl.textContent;
      const v = { cy: pl.cy, R: pl.R, Ro: pl.Ro, lup: pl.lup };
      // otvorená ponuka: entita je rozídená a nápis je medzi ňou a satelitmi
      let top = Math.min(pl.cy + (menu && !pl.sm ? Math.min(pl.kt, 1.27) : pl.kt) * pl.R, pl.tb - th);
      if (ans) {
        // entita v hornej polovici obrazovky, text v dolnej: v strede miesta medzi jej oblúkmi a spodkom
        v.R = Math.max(pl.R, pl.hw / 1.8);
        v.cy = Math.max(pl.cy, pl.mid - 0.62 * v.R);
        const ring = v.cy + 1.62 * v.R;
        top = Math.min(Math.max(ring + 6 * u, (ring + pl.tb - th) / 2), pl.tb - th);
        // veľmi dlhá odpoveď: entita jej ustúpi nahor
        if (top < v.cy + pl.kt * v.R) v.cy = Math.max(pl.T + 1.62 * v.R, top - pl.kt * v.R);
        v.Ro = Math.max(v.R + pl.P.rd + 6 * u, Math.min(SAT_KZ * v.R + 41 * u, pl.hw - 38 * u));
        v.lup = true;
      }
      hud.classList.toggle('tdim', ans);
      hud.style.setProperty('--ty', `${top.toFixed(1)}px`);
      this._pv = v;
      const G = this._satGeo;
      if (!G || G.mode === 'orbit') {
        o.zoom = pl.z * (v.R / pl.R);
        o.off = [pl.cx - pl.nx, v.cy - pl.ny];
      }
      if (G && G.mode === 'orbit') {
        G.s = o.zoom;
        G.off = o.off;
        G.RoT = v.Ro;
        G.lup = v.lup;
      }
      let w = 0;
      const rg = document.createRange();
      for (const e of talk.children) {
        rg.selectNodeContents(e);
        w = Math.max(w, rg.getBoundingClientRect().width);
      }
      this._tk = { top, h: th, w };
      const k = pl.k;
      const pad = 22 * u;
      o.veil = hud.classList.contains('cmenu') || !th ? null : { x: (pl.cx - pl.base.x) * k, y: (top + th / 2 - pl.base.y) * k, rx: (w / 2 + 46 * u) * k, ry: (th / 2 + pad) * k, pad: pad * k };
      this._satKey = '';
    }

    /* čipy, ktoré sa nezmestia do jedného riadku, sa rozdelia do rovnako dlhých riadkov (5 → 3 + 2, nie 4 + 1) */
    _balanceChips() {
      for (const box of this.shadowRoot.querySelectorAll('.chips')) {
        box.classList.remove('bal');
        const kids = Array.from(box.children);
        if (kids.length < 3) continue;
        const rows = new Set(kids.map((k) => k.offsetTop)).size;
        if (rows < 2) continue;
        box.classList.add('bal');
        let cols = Math.ceil(kids.length / rows);
        box.style.setProperty('--cols', String(cols));
        while (cols > 1 && box.scrollWidth > box.clientWidth + 1) box.style.setProperty('--cols', String(--cols));
        if (box.scrollWidth > box.clientWidth + 1) box.classList.remove('bal');
      }
    }

    _onTick() {
      this._kioskSync();
      if (this._fullSync()) this._resize();
      if (!this._built || document.hidden) return;
      const now = new Date();
      // okno Obsluha ukazuje aj skutočný výkon na tomto zariadení
      if (this._svcTick) this._svcTick();
      this._menuBtnSync();
      const m = now.getMinutes();
      if (m !== this._lastMinute) {
        this._lastMinute = m;
        for (const fn of this._minute) fn(now);
      }
      if (this._satCfg) this._satTick();
    }

    /* Regulátor plynulosti. Meria skutočný odstup vykreslených snímok po oknách (45 snímok alebo 1,5 s).
     * Rozhoduje stredná hodnota okna, takže jedno zaváhanie nič nespustí. Keď zariadenie dve okná po sebe nestíha
     * (viac než polovica snímok mešká), plátna sa začnú kresliť v nižšom rozlíšení (krok 0,8, najmenej 0,6).
     * Ak to nepomôže aspoň o desatinu, príčina nie je v kreslení: rozlíšenie sa vráti a 5 minút sa neznižuje
     * (po ďalšom neúspechu 10, 20 … najviac 60 minút).
     * Keď má zariadenie dlhšie rezervu (asi 20 s), rozlíšenie sa skúsi vrátiť; po neúspechu čaká dlhšie. */
    _govern(gap, target) {
      const Q = this._q || (this._q = { scale: 1, gaps: [], sum: 0, slow: 0, ok: 0, fps: 0, raiseAfter: 14, noLower: 0, raised: 0, judged: false, verify: 0, before: 0, from: 1, t0: performance.now() });
      if (gap > 1500 || gap <= 0) return;                 // prestávka (skrytá stránka, prepnutie) sa neráta
      Q.gaps.push(gap);
      Q.sum += gap;
      if (Q.gaps.length < 45 && (Q.sum < 1500 || Q.gaps.length < 4)) return;
      const g = Q.gaps.sort((x, y) => x - y);
      const mid = g[g.length >> 1];
      Q.fps = (1000 * g.length) / Q.sum;
      Q.gaps = [];
      Q.sum = 0;
      const now = performance.now();
      if (now - Q.t0 < 8000) return;                      // rozbeh stránky (načítanie HA, písma) sa neposudzuje
      // najslabšie okno od posledného zavretia prehľadu: ukáže, čo karta zvládala pri hlase, ponuke či kamerách
      Q.min = Q.min ? Math.min(Q.min, Q.fps) : Q.fps;
      if (this._config.adaptive === false) {
        if (Q.scale !== 1) this._quality(1);
        return;
      }
      if (Q.verify > 0) {
        // prvé okno po zmene rozlíšenia sa neráta (zmena veľkosti plátna sama niečo stojí)
        if (--Q.verify > 0) return;
        if (mid > Q.before * 0.9) {
          // nepomohlo: späť, ďalší pokus o 5 minút, po každom ďalšom neúspechu o dvojnásobok (najviac hodinu)
          this._quality(Q.from);
          Q.block = Math.min(3600000, (Q.block || 150000) * 2);
          Q.noLower = now + Q.block;
        } else Q.block = 0;
        Q.slow = 0;
        Q.ok = 0;
        return;
      }
      if (mid > target * 1.3) {
        Q.slow++;
        Q.ok = 0;
      } else if (mid < target * 1.12) {
        Q.ok++;
        Q.slow = 0;
      } else {
        Q.slow = 0;
        Q.ok = 0;
      }
      if (Q.slow >= 2 && Q.scale > 0.6 && now >= Q.noLower) {
        if (Q.raised && !Q.judged && now - Q.raised < 15000) {
          // posledné zvýšenie bolo predčasné: nabudúce sa čaká dvakrát dlhšie (najviac 5 minút)
          Q.raiseAfter = Math.min(200, Q.raiseAfter * 2);
          Q.judged = true;
        } else if (!Q.raised || now - Q.raised > 600000) Q.raiseAfter = 14;
        Q.before = mid;
        Q.from = Q.scale;
        Q.verify = 2;
        Q.slow = 0;
        this._quality(Math.max(0.6, Q.scale * 0.8));
      } else if (Q.ok >= Q.raiseAfter && Q.scale < 1) {
        Q.ok = 0;
        Q.raised = now;
        Q.judged = false;
        this._quality(Math.min(1, Q.scale / 0.8));
      }
    }

    _quality(scale) {
      const Q = this._q;
      if (!Q || !this._orb || Math.abs(scale - Q.scale) < 0.001) return;
      Q.scale = scale > 0.995 ? 1 : scale;
      this._orb.q = Q.scale;
      this._orb.resize();
      this._camDirty = true;
      // zmena veľkosti plátno vymaže: hneď sa prekreslí, aby entita ani na snímku nezmizla
      this._camStep(performance.now());
      this._orb.frame(0);
      this._satLayout(true);
    }

    _perfText() {
      const Q = this._q;
      const fps = Q && Q.fps ? Math.round(Q.fps) : null;
      const min = Q && Q.min ? Math.round(Q.min) : null;
      return this._t.perf(fps == null ? '–' : fps, Math.round((Q ? Q.scale : 1) * 100), fps != null && min != null && min < fps ? min : null);
    }

    _loop() {
      let last = performance.now();
      let drawn = last;
      let acc = 0;
      const step = (now) => {
        if (!this.isConnected) return;
        this._raf = requestAnimationFrame(step);
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        if (!this._orb || document.hidden) return;
        acc += dt;
        const camActive = this._camLayer && !this._camLayer.hidden;
        const calm = this._config && this._config.animations === false && this._phase === 'idle' && !this._orb.busy && !camActive && !this._satBusy;
        const interval = calm ? 1 / 4 : 1 / 31;
        if (acc < interval) return;
        this._camStep(now);
        this._orb.frame(calm ? acc * 0.25 : acc);
        this._satFrame(acc);
        acc = 0;
        if (!calm) this._govern(now - drawn, interval * 1000);
        drawn = now;
      };
      cancelAnimationFrame(this._raf);
      this._raf = requestAnimationFrame(step);
    }

    /* ---------- formátovanie ---------- */
    _num(v, decimals) {
      const n = Number(v);
      if (!Number.isFinite(n)) return null;
      const d = decimals != null ? decimals : Number.isInteger(n) || Math.abs(n) >= 100 ? 0 : 1;
      return new Intl.NumberFormat(this._lang, { minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
    }

    _stateText(st) {
      if (unavailable(st)) return '—';
      const n = Number(st.state);
      if (st.state !== '' && Number.isFinite(n)) {
        let unit = st.attributes.unit_of_measurement || '';
        let v = n;
        let dec = Number.isInteger(n) ? 0 : 1;
        if (unit === 'W' && Math.abs(n) >= 1000) {
          v = n / 1000;
          unit = 'kW';
          dec = 2;
        } else if (unit === 'W') dec = 0;
        return `${this._num(v, dec)}${unit ? ' ' + unit : ''}`;
      }
      try {
        if (this._hass.formatEntityState) return this._hass.formatEntityState(st);
      } catch (e) { /* staršia verzia HA */ }
      return st.state;
    }

    _ref(id, attr, filter) {
      const st = this._hass.states[id];
      if (!st) return '?';
      // kalendár má v atribútoch aj najbližšiu budúcu udalosť; veta má hovoriť o dnešku, takže mimo bežiacej udalosti nič (|next = aj budúca)
      if (attr && id.charCodeAt(0) === 99 && id.startsWith('calendar.') && filter !== 'next' && st.state !== 'on'
        && (attr === 'message' || attr === 'description' || attr === 'location')) return '';
      let out;
      if (attr) {
        const raw = st.attributes[attr];
        if (raw == null || raw === '') out = '—';
        else if (typeof raw === 'number') out = this._num(raw, Number.isInteger(raw) ? 0 : 1);
        else out = String(raw);
      } else out = this._stateText(st);
      if (filter === 'lower') out = out.toLowerCase();
      else if (filter === 'plug') out = isActive(st) ? '⚡' : '';
      else if (filter === 'map') {
        const raw = attr ? st.attributes[attr] : st.state;
        const map = this._config.translate || {};
        out = raw != null && map[raw] != null ? String(map[raw]) : out.toLowerCase();
      } else if (filter === 'days' || filter === 'time') {
        const src = attr ? st.attributes[attr] : st.state;
        const d = new Date(String(src).replace(' ', 'T'));
        if (Number.isNaN(d.getTime())) return out;
        if (filter === 'time') return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const day = new Date(d);
        day.setHours(0, 0, 0, 0);
        const n = Math.round((day - today) / 86400000);
        out = n >= 0 ? this._dayText(n) : d.toLocaleDateString(this._lang, { day: 'numeric', month: 'numeric' });
      }
      return out;
    }

    /* priemer číselných hodnôt; nedostupné a nečíselné sa vynechajú */
    _avg(refs, decimals) {
      let sum = 0;
      let n = 0;
      for (const r of refs) {
        const st = this._hass.states[r.id];
        if (!st || unavailable(st)) continue;
        const raw = r.attr ? st.attributes[r.attr] : st.state;
        const v = Number(raw);
        if (raw == null || raw === '' || !Number.isFinite(v)) continue;
        sum += v;
        n++;
      }
      return n ? this._num(sum / n, decimals) : '—';
    }

    _dayText(n) {
      return n === 0 ? this._t.today : n === 1 ? this._t.tomorrow : this._t.inDays(n);
    }

    _level(id) {
      const th = (this._config.thresholds || {})[id];
      const st = this._hass.states[id];
      const n = Number(st && st.state);
      if (!th || unavailable(st) || !Number.isFinite(n)) return '';
      if ((th.alert_below != null && n <= th.alert_below) || (th.alert_above != null && n >= th.alert_above)) return 'alert';
      if ((th.warn_below != null && n <= th.warn_below) || (th.warn_above != null && n >= th.warn_above)) return 'warn';
      return '';
    }

    async _loadCountdowns(cfg, box) {
      if (!this._hass.callApi || !cfg.entity) return;
      const items = (cfg.items || []).map((x) => (typeof x === 'string' ? { match: x, name: x } : { match: x.match || x.name, name: x.name || x.match })).filter((x) => x.match);
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date(start.getTime() + (Number(cfg.days) || 365) * 86400000);
      let events;
      try {
        events = await this._hass.callApi('GET', `calendars/${cfg.entity}?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`);
      } catch (e) {
        console.warn('hud-card: kalendár', cfg.entity, e);
        return;
      }
      const now = new Date();
      const m = /^(\d{1,2}):(\d{2})/.exec(String(cfg.drop_today_from || ''));
      const dropToday = !!m && now.getHours() * 60 + now.getMinutes() >= Number(m[1]) * 60 + Number(m[2]);
      const rows = [];
      for (const it of items) {
        let best = null;
        for (const ev of events || []) {
          if (String(ev.summary || '').trim().toLowerCase() !== String(it.match).toLowerCase()) continue;
          const s = ev.start || {};
          const d = s.date ? new Date(`${s.date}T00:00:00`) : new Date(s.dateTime || s);
          if (Number.isNaN(d.getTime())) continue;
          d.setHours(0, 0, 0, 0);
          const n = Math.round((d - start) / 86400000);
          if (n < 0 || (n === 0 && dropToday)) continue;
          if (best == null || n < best) best = n;
        }
        if (best != null) rows.push({ name: it.name, n: best });
      }
      rows.sort((a, b) => a.n - b.n);
      box.textContent = '';
      for (const r of rows) {
        const chip = el('div', 'chip' + (r.n <= 1 ? ' soon' : ''));
        chip.append(el('span', 'k', r.name), el('span', 'v', this._dayText(r.n)));
        box.append(chip);
      }
      const title = box.previousElementSibling;
      if (title && title.classList.contains('ctitle')) title.hidden = !rows.length;
    }

    /* ---------- satelitná funkcia ----------
       Čo v dome práve beží (hudba, vysávač, kúrenie sauny, čokoľvek so štítkom), vyletí z entity na vodítku
       a obieha okolo nej po spoločnej dráhe. Popis ostáva vodorovne a vlečie sa za satelitom; tlačidlá sa
       po ťuknutí rozbalia do dvoch radov pozdĺž dráhy pred ním. Kým satelity bežia, entita im ustúpi
       (zmenší sa a posunie), aby sa dráha zmestila medzi údaje, okraj obrazovky a text rozhovoru. */
    _satSetup(wrap) {
      const c = this._config.satellites;
      this._sats = new Map();
      this._satSeen = new Map();
      this._satHold = new Map();
      this._satCands = [];
      this._satGeo = null;
      this._satGeoLast = null;
      this._satMode = '';
      this._satRowN = 0;
      this._satAng = 38;
      this._satSpd = 0;
      this._satSeq = 0;
      this._satTouchT = 0;
      this._satScanT = 0;
      this._satBusy = false;
      this._satKey = '';
      // poradie satelitov na dráhe a uhol prvého z nich; gk = podpis zhromaždenia nad textom (prázdny = krúžia)
      this._satRank = [];
      this._satBase = 0;
      this._satGk = '';
      this._satCfg = null;
      this._satEl = null;
      cancelAnimationFrame(this._satRq);
      this._satRq = 0;
      this._tmInit();
      if (c === false) return;
      const o = c && typeof c === 'object' ? c : {};
      const lower = (m) => Object.fromEntries(Object.entries(m || {}).map(([k, v]) => [String(k).toLowerCase(), v]));
      this._satCfg = {
        media: o.media === undefined ? 'auto' : o.media,
        lights: o.lights === undefined ? 'auto' : o.lights,
        lightsGroup: o.lights_group === false ? 0 : clamp(Math.round(o.lights_group == null ? 2 : Number(o.lights_group) || 0), 0, 99),
        label: o.label === undefined ? SAT_LABEL : o.label,
        infoLabel: o.info_label === undefined ? SAT_INFO_LABEL : o.info_label,
        readonly: new Set([].concat(o.readonly || []).map(String)),
        limits: o.limits && typeof o.limits === 'object' ? o.limits : {},
        entities: (o.entities || []).map(asEnt).filter((x) => x.entity),
        period: o.period == null ? 240 : Math.max(0, Number(o.period) || 0),
        pauseMs: (o.pause_minutes == null ? 10 : Math.max(0, Number(o.pause_minutes) || 0)) * 60000,
        volStep: clamp(Number(o.volume_step) || 3, 1, 20) / 100,
        max: clamp(Math.round(Number(o.max) || 6), 1, 6),
        rooms: lower(o.rooms),
        names: o.names || {},
      };
      const box = el('div', 'sats');
      box.hidden = true;
      const sv = satSvg('svg', 'sv');
      sv.setAttribute('aria-hidden', 'true');
      this._satOrbit = satSvg('circle', 'so');
      sv.append(this._satOrbit);
      box.append(sv);
      this._satHead = el('div', 'shead', this._t.guideK);
      this._satFoot = el('div', 'sfoot', this._t.menuFoot);
      box.append(this._satHead, this._satFoot);
      this._satSv = sv;
      this._satEl = box;
      wrap.after(box);
      this._reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      this._satScan();
    }

    /* čo sa môže stať satelitom: entity z nastavenia, entity so štítkom a prehrávače Music Assistanta */
    _satScan() {
      const sc = this._satCfg;
      if (!sc || !this._hass) return;
      const states = this._hass.states || {};
      const ents = this._hass.entities || {};
      const list = new Map();
      const add = (id, cfg) => {
        if (id && !list.has(id)) list.set(id, Object.assign({ entity: id }, cfg || {}));
      };
      for (const e of sc.entities) add(e.entity, e);
      if (Array.isArray(sc.media)) for (const m of sc.media.map(asEnt)) add(m.entity, m);
      if (sc.label) {
        for (const id in ents) {
          const ls = ents[id] && ents[id].labels;
          if (ls && (ls.includes(sc.label) || (sc.infoLabel && ls.includes(sc.infoLabel)))) add(id);
        }
      } else if (sc.infoLabel) {
        for (const id in ents) {
          const ls = ents[id] && ents[id].labels;
          if (ls && ls.includes(sc.infoLabel)) add(id);
        }
      }
      if (sc.media === 'auto' || sc.media === true) {
        for (const id in states) {
          if (id.charCodeAt(0) !== 109 || !id.startsWith('media_player.')) continue;
          const a = states[id] && states[id].attributes;
          if (a && (a.mass_player_type || a.app_id === 'music_assistant')) add(id);
        }
      }
      for (const id of this._tmIds()) add(id);
      // svetlá: všetky, ktoré nie sú v Home Assistantovi skryté, alebo len vymenované
      if (sc.lights === 'auto' || sc.lights === true) {
        for (const id in states) {
          if (id.charCodeAt(0) !== 108 || !id.startsWith('light.')) continue;
          if (ents[id] && ents[id].hidden) continue;
          add(id);
        }
      } else if (Array.isArray(sc.lights)) for (const m of sc.lights.map(asEnt)) if (String(m.entity).startsWith('light.')) add(m.entity, m);
      for (const c of list.values()) {
        const ls = (ents[c.entity] && ents[c.entity].labels) || [];
        c.ro = c.readonly === true || sc.readonly.has(c.entity) || SAT_INFO_DOMAINS.has(c.entity.split('.')[0])
          || (!!sc.infoLabel && ls.includes(sc.infoLabel));
        let lim = Number(c.limit != null ? c.limit : sc.limits[c.entity]);
        if (!(lim > 0)) {
          for (const l of ls) {
            const m = SAT_LIMIT_RE.exec(l);
            if (m) {
              lim = Number(m[1]);
              break;
            }
          }
        }
        c.lim = lim > 0 ? lim : 0;
      }
      this._satCands = Array.from(list.values());
    }

    _satTick() {
      const now = Date.now();
      // nový časovač (aj z iného zariadenia) má vyletieť hneď, nie až pri ďalšom prehľadaní entít
      const tms = this._tmIds().join();
      if (now - this._satScanT > 5000 || tms !== this._tmKnown) {
        this._tmKnown = tms;
        this._satScanT = now;
        this._satScan();
      }
      // rozbalené ovládanie sa po chvíli bez dotyku samo zbalí
      if (this._satTouchT && now - this._satTouchT > 12000) this._satCollapse();
      // ponuka bez dotyku sa po chvíli sama zavrie
      if (this._menuOn && !this._camOpen && now - this._menuT > this._menuCfg.secs * 1000) this._menuClose();
      this._satSync(true);
    }

    _satSync(force) {
      if (!this._satCfg || !this._satEl || !this._hass) return;
      const states = this._hass.states;
      let dirty = !!force;
      for (const c of this._satCands) {
        const st = states[c.entity];
        if (this._satSeen.get(c.entity) !== st) {
          this._satSeen.set(c.entity, st);
          dirty = true;
        }
      }
      if (!dirty) return;
      const now = Date.now();
      this._tmWatch(now);
      const act = [];
      for (const c of this._satCands) {
        const st = states[c.entity];
        if (unavailable(st)) continue;
        const hold = this._satHold.get(c.entity);
        if (hold) {
          // po „vypnúť“ sa satelit zasunie hneď; ak stav ostal rovnaký aj po chvíli, vráti sa
          if (hold.st === st && now < hold.until) continue;
          this._satHold.delete(c.entity);
        }
        const type = satType(c);
        if (type === 'timer' && this._tmEnd(c.entity, st, now)) act.push({ c, st, type: 'timerend' });
        else if (SAT_TYPES[type].active(st, this._satCfg, now)) act.push({ c, st, type });
      }
      // jedna fronta hudby = jeden satelit (skupina a jej členovia hrajú to isté)
      const byQ = new Map();
      for (const a of act) {
        if (a.type !== 'media_player') continue;
        const q = a.st.attributes.active_queue || a.c.entity;
        if (!byQ.has(q)) byQ.set(q, []);
        byQ.get(q).push(a);
      }
      const drop = new Set();
      for (const arr of byQ.values()) {
        if (arr.length < 2) continue;
        const solo = arr.filter((a) => a.st.attributes.mass_player_type !== 'group');
        const keep = solo.length === 1 ? solo[0] : arr.find((a) => a.st.attributes.mass_player_type === 'group') || arr[0];
        for (const a of arr) if (a !== keep) drop.add(a);
      }
      let pool = act.filter((a) => !drop.has(a));
      // od lightsGroup zapnutých svetiel sú svetlá jeden satelit; jeho okno ukáže každé zvlášť
      const gl = this._satCfg.lightsGroup;
      if (gl > 0) {
        const lit = pool.filter((a) => a.type === 'light');
        if (lit.length >= Math.max(2, gl)) {
          const ids = lit.map((a) => a.c.entity);
          pool = pool.filter((a) => a.type !== 'light');
          pool.push({ c: { entity: 'lights:on', lights: ids }, st: { state: 'on', attributes: {}, last_changed: lit[0].st.last_changed }, type: 'lights' });
        }
      }
      // plná dráha: svetlá ustúpia ostatným činnostiam, najprv tie, ktoré na dráhe ešte nie sú
      if (pool.length > this._satCfg.max) {
        const lights = pool.filter((a) => a.type === 'light' || a.type === 'lights')
          .sort((a, b) => (this._sats.has(a.c.entity) ? 0 : 1) - (this._sats.has(b.c.entity) ? 0 : 1));
        const out = new Set(lights.slice(Math.max(0, lights.length - (pool.length - this._satCfg.max))));
        pool = pool.filter((a) => !out.has(a));
      }
      // satelity, ktoré už bežia, držia svoje miesto; nové sa pridávajú za ne. Časovač má na plnej dráhe prednosť: niekto naň čaká.
      const rank = (a) => (pool.length > this._satCfg.max && a.type.startsWith('timer') ? -1 : this._sats.has(a.c.entity) ? 0 : 1);
      let list = pool
        .sort((a, b) => rank(a) - rank(b))
        .slice(0, this._satCfg.max);
      // otvorená ponuka: namiesto bežiacich činností vystúpia vodiace satelity
      if (this._menuOn) list = this._menuGuides().map((g) => ({ c: { entity: `guide:${g}`, guide: g }, st: GUIDE_ST, type: 'guide' }));
      const want = new Set(list.map((a) => a.c.entity));
      let changed = false;
      let fresh = 0;
      for (const s of this._sats.values()) {
        if (!s.gone && !want.has(s.id)) {
          s.gone = true;
          this._satOpen(s, false);
          changed = true;
        }
      }
      for (const a of list) {
        let s = this._sats.get(a.c.entity);
        // časovač po vypršaní (aj späť po +1 minúte): iné tlačidlá, to isté miesto na dráhe
        let was = null;
        if (s && s.type !== a.type) {
          was = { off: s.off, a: s.a, seq: s.seq };
          this._satOpen(s, false);
          s.el.remove();
          s.g.remove();
          this._sats.delete(s.id);
          s = null;
        }
        if (s && s.gone) {
          s.gone = false;
          changed = true;
        }
        if (!s) {
          s = this._satMake(a.c, a.type, a.st);
          if (was) Object.assign(s, was);
          if (a.type === 'guide') s.dl = fresh++ * 0.085;
          changed = true;
        }
        if (a.type === 'lights') s.cfg = a.c;
        if (a.type !== 'guide') {
          const ro = !!a.c.ro;
          if (s.ro !== ro) {
            s.ro = ro;
            s.el.classList.toggle('ro', ro);
            if (ro) {
              this._satOpen(s, false);
              s.disc.removeAttribute('aria-expanded');
            } else s.disc.setAttribute('aria-expanded', String(s.open));
            s.sig = '';
          }
          s.lim = a.c.lim || 0;
        }
        this._satRender(s, a.st);
      }
      if (changed) this._satLayout(false);
      this._tmAfter();
    }

    _satMake(c, type, st) {
      const T = SAT_TYPES[type];
      const t = this._t;
      // svetlo: tlačidlá režimov len vtedy, keď je z čoho vyberať; jediný režim (jas) má prstenec bez tlačidla
      const modes = type === 'light' ? lightModes(st) : null;
      const blist = modes ? (modes.length > 1 ? modes : []).concat('off') : T.buttons;
      const groups = modes ? (modes.length > 1 ? [modes.length, 1] : null) : T.groups;
      const node = el('div', `sat ${T.cls}`);
      const disc = el('button', 'sd');
      disc.type = 'button';
      disc.setAttribute('aria-expanded', 'false');
      disc.innerHTML = '<svg class="sr" viewBox="0 0 100 100" aria-hidden="true"><circle class="tr" cx="50" cy="50" r="47"/><circle class="pr" cx="50" cy="50" r="47" pathLength="100"/></svg>';
      const gl = el('span', 'gl');
      gl.innerHTML = SAT_ICON[(type === 'guide' && GUIDE_GLYPH[c.guide]) || T.glyph];
      const img = el('img');
      img.alt = '';
      img.hidden = true;
      img.draggable = false;
      img.addEventListener('load', () => {
        img.hidden = false;
        gl.hidden = true;
      });
      img.addEventListener('error', () => {
        img.hidden = true;
        gl.hidden = false;
      });
      let eq = null;
      if (type === 'media_player') {
        eq = el('canvas', 'se');
        disc.prepend(eq);
      }
      disc.append(gl, img);
      disc.style.transform = 'scale(0)';
      const lab = el('div', 'sl');
      lab.style.opacity = '0';
      const kEl = el('span', 'k');
      const tEl = el('span', 't');
      const sEl = el('span', 's');
      // .n = názov zbaleného satelitu (jediný riadok), .t = titulok rozbaleného
      const nEl = el('span', 't n');
      lab.append(kEl, nEl, tEl, sEl);
      const bbox = el('div', 'sbs');
      const bar = el('div', 'sbb');
      // deliace čiarky medzi skupinami tlačidiel (prehrávač: skladby | hlasitosť)
      const seps = [];
      for (let i = 1; i < (groups || []).length; i++) {
        const sp = el('i');
        seps.push(sp);
        bar.append(sp);
      }
      bbox.append(bar);
      const s = {
        id: c.entity, type, cfg: c, el: node, disc, gl, img, eq, lab, kEl, tEl, sEl, pr: disc.querySelector('.pr'), btns: [], bar, seps,
        ro: false, lim: 0, a: 0, e: 0, open: false, gone: false, off: null, offT: 0, lw: 0, lh: 0, sig: '', pic: '', run: true, vol: null, volT: 0, eqT: 0, eqPx: 0, extra: null,
        seq: ++this._satSeq,
        groups, modes, mode: modes && modes.length ? modes[0] : '', dial: null, dv: null, dvT: 0, col: '', sendT: 0, sendTo: 0,
      };
      for (const a of blist) {
        const b = el('button', a === 'play' || a === 'pause' || a === 'tpause' || a === 'tstop' ? 'sbn pri' : 'sbn');
        b.type = 'button';
        b.tabIndex = -1;
        b.innerHTML = SAT_ICON[a];
        b.setAttribute('aria-label', t.satBtn[a]);
        const rec = { a, el: b, icon: a };
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          this._satAct(s, rec);
        });
        s.btns.push(rec);
        bbox.append(b);
      }
      // vodítko: jemná žiara, čiara, bodky tečúce k entite a uzol na jej povrchu
      const g = satSvg('g', T.cls);
      s.g = g;
      s.sg = satSvg('line', 'sg');
      s.st = satSvg('line', 'st');
      s.sn = satSvg('circle', 'sn');
      g.append(s.sg, s.st, s.sn);
      s.fl = el('div', 'sfl');
      s.fl.append(el('i'));
      s.fl.hidden = true;
      node.prepend(s.fl);
      g.style.opacity = '0';
      this._satSv.append(g);
      // ťuknutie na satelit patrí satelitu, nie hlasu
      const stop = (e) => e.stopPropagation();
      node.addEventListener('click', stop);
      node.addEventListener('pointerdown', stop);
      const toggle = (e) => {
        e.stopPropagation();
        this._satToggle(s);
      };
      disc.addEventListener('click', toggle);
      lab.addEventListener('click', toggle);
      node.append(disc, lab, bbox);
      s.nEl = nEl;
      if (type !== 'guide') node.classList.add('nm');
      if (modes && modes.length) node.append(this._lightMake(s));
      this._satEl.append(node);
      this._sats.set(s.id, s);
      this._satKey = '';
      return s;
    }

    /* ---- svetlo ---- */

    /* Prstenec svetla: oblúk (farby píše _lightPaint), dve zaoblené čiapočky na koncoch, guľôčka s hodnotou
       a neviditeľný široký oblúk, ktorý berie dotyk. Rozmery a polohu píše _lightDial podľa rozbaleného disku. */
    _lightMake(s) {
      const root = el('div', 'sdl');
      const arc = el('i', 'da');
      const c0 = el('i', 'dc');
      const c1 = el('i', 'dc');
      const svg = satSvg('svg', 'dh');
      svg.setAttribute('aria-hidden', 'true');
      const hit = satSvg('path', 'dp');
      svg.append(hit);
      const bead = el('button', 'db nov');
      bead.type = 'button';
      bead.tabIndex = -1;
      bead.setAttribute('role', 'slider');
      bead.setAttribute('aria-valuemin', '0');
      bead.setAttribute('aria-valuemax', '100');
      bead.title = this._t.satDial;
      root.append(arc, c0, c1, svg, bead);
      const D = { root, arc, c0, c1, svg, hit, bead, key: '', sig: '', v: null, cx: 0, cy: 0, rr: null, u: 1, drag: null, from: 255, span: 210 };
      s.dial = D;
      s.el.classList.add('dial');
      const stop = (e) => e.stopPropagation();
      hit.addEventListener('click', stop);
      hit.addEventListener('pointerdown', (e) => {
        if (!s.open || s.ro || (e.button != null && e.button > 0)) return;
        e.stopPropagation();
        e.preventDefault();
        D.drag = e.pointerId;
        try {
          hit.setPointerCapture(e.pointerId);
        } catch (_) { /* staršie prehliadače: ťahanie skončí pri opustení oblúka */ }
        this._lightDrag(s, e, false);
      });
      hit.addEventListener('pointermove', (e) => {
        if (D.drag === e.pointerId) this._lightDrag(s, e, false);
      });
      hit.addEventListener('pointerup', (e) => {
        if (D.drag !== e.pointerId) return;
        D.drag = null;
        this._lightDrag(s, e, true);
      });
      hit.addEventListener('pointercancel', (e) => {
        if (D.drag !== e.pointerId) return;
        D.drag = null;
        this._lightFlush(s);
      });
      bead.addEventListener('click', stop);
      bead.addEventListener('keydown', (e) => {
        if (!s.open || s.ro) return;
        const step = s.mode === 'hue' ? 15 / 360 : 0.05;
        const cur = D.v == null ? (s.mode === 'bri' ? 0.5 : 0) : D.v;
        let v = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = cur + step;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = cur - step;
        else if (e.key === 'Home') v = 0;
        else if (e.key === 'End') v = 1;
        if (v == null) return;
        e.preventDefault();
        e.stopPropagation();
        this._lightSet(s, s.mode, clamp(v, 0, 1), true);
      });
      return root;
    }

    /* Čo svetlo práve robí, v polohách prstenca 0 až 1 (null = neplatí: biele svetlo nemá farbu a naopak).
       Krátko po zásahu prstom platí to, čo nastavil prst, aby guľôčka neskákala späť, kým svetlo odpovie. */
    _lightInfo(s, st) {
      const t = this._t;
      const a = st.attributes || {};
      const [lo, hi] = lightRange(a);
      const b = Number(a.brightness);
      let bri = a.brightness != null && Number.isFinite(b) ? clamp(b / 255, 0, 1) : null;
      const K0 = Number(a.color_temp_kelvin);
      let temp = a.color_mode === 'color_temp' && K0 > 0 ? clamp((K0 - lo) / (hi - lo), 0, 1) : null;
      let hue = null;
      let sat = 100;
      if (LIGHT_COLOR.has(a.color_mode) && Array.isArray(a.hs_color)) {
        hue = ((((Number(a.hs_color[0]) || 0) % 360) + 360) % 360) / 360;
        sat = Number(a.hs_color[1]);
        if (!Number.isFinite(sat)) sat = 100;
      }
      const d = s.dv && Date.now() - s.dvT < 3000 ? s.dv : null;
      if (d) {
        if (d.bri != null) bri = d.bri;
        if (d.temp !== undefined) temp = d.temp;
        if (d.hue !== undefined) {
          hue = d.hue;
          if (d.hue != null) sat = d.sat;
        }
      }
      let tone = '';
      let tk = '';
      let col = '';
      if (temp != null) {
        const K = lo + temp * (hi - lo);
        tk = K < 3000 ? 'warm' : K < 4500 ? 'neutral' : 'cool';
        tone = t.lightTone[tk];
        col = kelvinRgb(K);
      } else if (hue != null) {
        const h = hue * 360;
        if (sat < 12) tk = 'white';
        tone = sat < 12 ? t.lightTone.white : t.lightHue[h < 15 || h >= 345 ? 0 : h < 45 ? 1 : h < 70 ? 2 : h < 160 ? 3 : h < 200 ? 4 : h < 255 ? 5 : h < 290 ? 6 : 7];
        col = `hsl(${Math.round(h)} ${Math.round(Math.min(72, sat * 0.8))}% 70%)`;
      }
      return { bri, temp, hue, sat, pct: bri == null ? null : Math.max(1, Math.round(bri * 100)), tone, tk, col };
    }

    /* Druhý riadok popisu. Rozbalený satelit hovorí, čo nastavuje prstenec; zbalený dáva súhrn (jas a odtieň),
       svetlo bez nastavení ako dlho svieti. */
    _lightSub(s, L, st) {
      const t = this._t;
      const up = (x) => (x ? x.charAt(0).toUpperCase() + x.slice(1) : x);
      if (s.open && s.dial) {
        // do disku sa zmestí jedno krátke slovo: Teplá, Neutrálna, Studená, názov farby
        if (s.mode === 'bri') return L.pct != null ? t.satBri(L.pct) : t.satBtn.bri;
        if (s.mode === 'temp') return L.temp != null ? t.lightShort[L.tk] : t.lightShort.temp;
        return L.hue != null ? (L.tk ? t.lightShort[L.tk] : up(L.tone)) : t.lightShort.hue;
      }
      if (s.modes && s.modes.length) return [L.pct != null ? `${L.pct} %` : '', L.tone].filter(Boolean).join(' · ');
      const min = Math.max(0, (Date.now() - Date.parse(st.last_changed)) / 60000);
      return min >= 1 ? this._dur(min) : t.justNow;
    }

    // satelit aj jeho vodítko žiaria farbou svetla; bez farby ostáva farba karty
    _lightTint(s, col) {
      if (s.col === col) return;
      s.col = col;
      for (const e of [s.el, s.g]) {
        if (col) e.style.setProperty('--sc', col);
        else e.style.removeProperty('--sc');
      }
    }

    /* Farby prstenca podľa režimu, zvýraznené tlačidlo režimu a poloha guľôčky. */
    _lightPaint(s, L, st) {
      const D = s.dial;
      const t = this._t;
      const m = s.mode;
      const v = m === 'bri' ? L.bri : m === 'temp' ? L.temp : L.hue;
      for (const b of s.btns) {
        if (b.a === 'off') continue;
        const on = b.a === m;
        b.el.classList.toggle('pri', on);
        b.el.setAttribute('aria-pressed', String(on));
      }
      const SC = 'var(--sc)';
      const DIM = 'color-mix(in srgb,var(--sc) 30%,transparent)';
      const SPAN = D.span;
      let stops;
      let c0;
      let c1;
      if (m === 'bri') {
        const a = ((v || 0) * SPAN).toFixed(1);
        stops = `${SC} 0deg,${SC} ${a}deg,${DIM} ${a}deg,${DIM} ${SPAN.toFixed(1)}deg`;
        c0 = v > 0 ? SC : DIM;
        c1 = v >= 0.995 ? SC : DIM;
      } else if (m === 'temp') {
        const [lo, hi] = lightRange(st.attributes);
        const cs = [0, 1, 2, 3, 4].map((i) => kelvinRgb(lo + (i / 4) * (hi - lo)));
        stops = cs.map((c, i) => `${c} ${((i * SPAN) / 4).toFixed(1)}deg`).join(',');
        c0 = cs[0];
        c1 = cs[4];
      } else {
        stops = LIGHT_HUES.map((c, i) => `${c} ${((i * SPAN) / 6).toFixed(1)}deg`).join(',');
        c0 = LIGHT_HUES[0];
        c1 = LIGHT_HUES[6];
      }
      const bg = `conic-gradient(from ${D.from.toFixed(1)}deg,${stops},transparent ${SPAN.toFixed(1)}deg)`;
      if (bg !== D.sig) {
        D.sig = bg;
        D.arc.style.background = bg;
        D.c0.style.background = c0;
        D.c1.style.background = c1;
      }
      D.v = v;
      D.bead.setAttribute('aria-label', `${t.satBtn[m]}. ${t.satDial}`);
      D.bead.setAttribute('aria-valuenow', v == null ? '0' : String(Math.round(v * 100)));
      D.bead.setAttribute('aria-valuetext', this._lightSub({ open: true, dial: D, mode: m }, L, st));
      this._lightBead(s);
    }

    _lightBead(s) {
      const D = s.dial;
      D.bead.classList.toggle('nov', D.v == null);
      if (D.v == null || D.rr == null) return;
      const a = ((D.from + D.span * D.v) * Math.PI) / 180;
      const h = 7.5 * D.u;
      D.bead.style.transform = `translate(${(D.cx + D.rr * Math.sin(a) - h).toFixed(1)}px,${(D.cy - D.rr * Math.cos(a) - h).toFixed(1)}px)`;
    }

    /* Prstenec okolo rozbaleného disku v jednej snímke: (X, Y) = stred disku, r = jeho polomer, phi = o aký uhol pod
       vodorovnou osou disku sa oblúk na oboch stranách končí (tesne nad pásom). Prepisuje sa len pri zmene. */
    _lightDial(s, X, Y, r, u, op, phi) {
      const D = s.dial;
      D.root.style.opacity = op;
      const rr = r + 10 * u;
      const key = `${X.toFixed(1)}|${Y.toFixed(1)}|${rr.toFixed(1)}|${phi.toFixed(3)}`;
      if (key === D.key) return;
      D.key = key;
      const pd = (phi * 180) / Math.PI;
      const turn = Math.abs(D.span - (180 + 2 * pd)) > 0.05;
      D.from = 270 - pd;
      D.span = 180 + 2 * pd;
      D.cx = X;
      D.cy = Y;
      D.rr = rr;
      D.u = u;
      const th = 6.5 * u;
      const box = 2 * rr + th;
      D.arc.style.width = `${box.toFixed(1)}px`;
      D.arc.style.height = `${box.toFixed(1)}px`;
      D.arc.style.transform = `translate(${(X - box / 2).toFixed(1)}px,${(Y - box / 2).toFixed(1)}px)`;
      D.arc.style.setProperty('--dr', `${rr.toFixed(1)}px`);
      D.arc.style.setProperty('--dt', `${th.toFixed(1)}px`);
      const at = (deg, rad) => {
        const a = (deg * Math.PI) / 180;
        return [rad * Math.sin(a), -rad * Math.cos(a)];
      };
      [[D.c0, D.from], [D.c1, D.from + D.span]].forEach(([c, deg]) => {
        const [x, y] = at(deg, rr);
        c.style.width = `${th.toFixed(1)}px`;
        c.style.height = `${th.toFixed(1)}px`;
        c.style.transform = `translate(${(X + x - th / 2).toFixed(1)}px,${(Y + y - th / 2).toFixed(1)}px)`;
      });
      // dotyk: široký neviditeľný oblúk, posunutý von, aby stred disku ostal na zbalenie satelitu
      const rh = rr + 4 * u;
      const hw = 18 * u;
      const S = 2 * (rh + hw);
      const [ax, ay] = at(D.from, rh);
      const [bx, by] = at(D.from + D.span, rh);
      D.svg.setAttribute('width', S.toFixed(1));
      D.svg.setAttribute('height', S.toFixed(1));
      D.svg.setAttribute('viewBox', `0 0 ${S.toFixed(1)} ${S.toFixed(1)}`);
      D.svg.style.transform = `translate(${(X - S / 2).toFixed(1)}px,${(Y - S / 2).toFixed(1)}px)`;
      D.hit.setAttribute('d', `M${(S / 2 + ax).toFixed(1)} ${(S / 2 + ay).toFixed(1)}A${rh.toFixed(1)} ${rh.toFixed(1)} 0 1 1 ${(S / 2 + bx).toFixed(1)} ${(S / 2 + by).toFixed(1)}`);
      D.hit.setAttribute('stroke-width', (2 * hw).toFixed(1));
      // iný rozsah oblúka: farby treba rozložiť nanovo
      const st = turn && this._hass && this._hass.states[s.id];
      if (st) this._lightPaint(s, this._lightInfo(s, st), st);
      else this._lightBead(s);
    }

    // prst na prstenci: uhol od stredu disku je poloha na oblúku; v medzere dole platí bližší koniec
    _lightDrag(s, e, final) {
      const r = s.disc.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < 4) {
        if (final) this._lightFlush(s);
        return;
      }
      const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
      const D = s.dial;
      let v = ((((deg - D.from) % 360) + 360) % 360) / D.span;
      if (v > 1) v = v < (1 + 360 / D.span) / 2 ? 1 : 0;
      this._lightSet(s, s.mode, v, final);
    }

    /* Nová hodnota z prstenca. Obraz sa zmení hneď, svetlu sa počas ťahania posiela najviac raz za 280 ms
       a po pustení ešte posledná hodnota. */
    _lightSet(s, mode, v, final) {
      const st = this._hass && this._hass.states[s.id];
      if (!st || s.ro) return;
      this._lightDv(s, st, mode, v);
      this._satTouchT = Date.now();
      // len to, čo sa mení pod prstom; celý popis sa prepíše pri najbližšej zmene stavu
      const L = this._lightInfo(s, st);
      s.sEl.textContent = this._lightSub(s, L, st);
      this._lightTint(s, L.col);
      this._lightPaint(s, L, st);
      s.sig = '';
      this._lightQueue(s, final);
    }

    /* Hodnota, ktorú práve nastavil prst (satelit aj riadok okna Svetlá): x nesie dv, dvT, dvMode.
       Tri sekundy platí namiesto stavu svetla, aby sa ovládač nevracal, kým svetlo odpovie. */
    _lightDv(x, st, mode, v) {
      const now = Date.now();
      const d = x.dv && now - x.dvT < 3000 ? x.dv : {};
      if (mode === 'bri') d.bri = Math.max(0.01, v);
      else if (mode === 'temp') {
        d.temp = v;
        d.hue = null;
      } else {
        const a = st.attributes || {};
        const cs = LIGHT_COLOR.has(a.color_mode) && Array.isArray(a.hs_color) ? Number(a.hs_color[1]) : 0;
        // sýtosť ostáva, akú svetlo malo; z bielej a z bledých odtieňov sa prechádza na plnú farbu
        if (d.sat == null) d.sat = cs >= 40 ? cs : 100;
        d.hue = v;
        d.temp = null;
      }
      x.dv = d;
      x.dvT = now;
      x.dvMode = mode;
    }

    // počas ťahania najviac jeden povel za 280 ms, po pustení (final) posledná hodnota hneď
    _lightQueue(x, final) {
      if (x.sendTo) {
        clearTimeout(x.sendTo);
        x.sendTo = 0;
      }
      const wait = 280 - (Date.now() - (x.sendT || 0));
      if (final || wait <= 0) this._lightSend(x);
      else x.sendTo = setTimeout(() => this._lightSend(x), wait);
    }

    // svetlá, ktoré svietia a patria na satelity (rovnaký výber ako _satSync), zoradené podľa miestnosti a mena
    _lightsLit() {
      const out = [];
      for (const c of this._satCands || []) {
        if (satType(c) !== 'light') continue;
        const st = this._hass.states[c.entity];
        if (unavailable(st) || st.state !== 'on') continue;
        out.push(c.entity);
      }
      return out;
    }

    /* Okno Svetlá: každé zapnuté svetlo je riadok s jedným posuvníkom a vypínačom. Vedľa vypínača sú tlačidlá posuvníkov, ktoré
       svetlo má (jas, teplota bielej, farba); ťuknutie vymení posuvník v riadku za zvolený. Svetlo vypnuté v okne ostáva
       v zozname, kým je okno otvorené. */
    _winLights() {
      const t = this._t;
      const { frame, body } = this._winShell('lights', t.winLights);
      body.classList.add('wlights');
      const note = frame.querySelector('.camhead .n');
      const cands = new Map((this._satCands || []).map((c) => [c.entity, c]));
      const rows = new Map();
      const call = (service, data) => {
        try {
          const p = this._hass.callService('light', service, data);
          if (p && p.catch) p.catch((e) => console.warn('hud-card: svetlo', data.entity_id, e));
        } catch (e) {
          console.warn('hud-card: svetlo', data.entity_id, e);
        }
      };
      const range = (label, mode, row) => {
        const inp = el('input');
        inp.type = 'range';
        inp.min = mode === 'bri' ? '1' : '0';
        inp.max = '100';
        inp.step = '1';
        inp.setAttribute('aria-label', label);
        const set = (final) => {
          const st = this._hass.states[row.id];
          if (!st) return;
          this._winTouch();
          this._lightDv(row, st, mode, Number(inp.value) / 100);
          paintRow(row);
          this._lightQueue(row, final);
          // keď hodnota spod prsta prestane platiť (3 s), riadok ukáže, čo svetlo naozaj robí
          if (final) setTimeout(() => this._winRefresh === paint && paintRow(row), 3100);
        };
        inp.addEventListener('input', () => set(false));
        inp.addEventListener('change', () => set(true));
        inp.addEventListener('click', (e) => e.stopPropagation());
        return inp;
      };
      const paintRow = (row) => {
        const st = this._hass.states[row.id];
        const on = !!st && st.state === 'on';
        const L = st ? this._lightInfo(row, st) : null;
        row.el.classList.toggle('off', !on);
        row.el.style.setProperty('--c', on && L && L.col ? L.col : 'var(--hud-accent)');
        for (const m of row.modes) {
          const inp = row.inp[m];
          const v = !L ? null : m === 'bri' ? L.pct : L[m] == null ? null : Math.round(L[m] * 100);
          // vypnuté svetlo hodnoty nehlási: posuvník ostane tam, kde bol
          if (on || v != null) inp.classList.toggle('nv', v == null);
          if (v == null || !(on || row.dv)) continue;
          inp.value = String(v);
          if (m === 'bri') inp.style.setProperty('--p', `${v}%`);
          else inp.setAttribute('aria-valuetext', this._lightSub({ open: true, dial: true, mode: m }, L, st));
        }
        // hodnota patrí k posuvníku, ktorý je v riadku: percentá jasu, odtieň bielej alebo názov farby
        let txt = '';
        if (!on) txt = t.lightIsOff;
        else if (row.mode === 'bri') txt = L.pct != null ? `${L.pct} %` : '';
        else if (row.mode) txt = this._lightSub({ open: true, dial: true, mode: row.mode }, L, st);
        row.lp.textContent = txt;
        if (row.lx) {
          const min = st ? Math.max(0, (Date.now() - Date.parse(st.last_changed)) / 60000) : 0;
          const dur = on ? t.lightFor(min >= 1 ? this._dur(min) : t.justNow) : '';
          row.lx.textContent = dur;
          row.du.textContent = `${row.room ? ' · ' : ''}${dur || t.lightIsOff}`;
        }
        row.lo.setAttribute('aria-pressed', String(on));
        row.lo.setAttribute('aria-label', `${t.lightToggle(on)}: ${row.name}`);
      };
      // zvolený posuvník nahradí ten, ktorý je v riadku, a zvýraznenie prejde k jeho tlačidlu
      const pick = (row, mode) => {
        row.mode = mode;
        for (const m of row.modes) {
          const on = m === mode;
          row.inp[m].classList.toggle('hid', !on);
          if (!row.btn[m]) continue;
          row.btn[m].classList.toggle('on', on);
          row.btn[m].setAttribute('aria-pressed', String(on));
        }
        if (row.seg) row.seg.style.setProperty('--at', String(row.modes.indexOf(mode)));
        paintRow(row);
      };
      const addRow = (id) => {
        const st = this._hass.states[id];
        if (!st) return;
        const c = cands.get(id) || { entity: id };
        const modes = lightModes(st);
        const name = c.name || this._menuName(id, st.attributes.friendly_name);
        const row = { id, name, room: this._satArea(id) || '', dv: null, dvT: 0, dvMode: '', sendT: 0, sendTo: 0, modes, mode: modes[0] || '', inp: {}, btn: {} };
        const r = el('div', `lrow${modes.length ? '' : ' one'}${c.ro ? ' ro' : ''}`);
        const ln = el('span', 'ln', name);
        const sm = el('small', '', row.room);
        ln.append(sm);
        r.append(el('i', 'ld'), ln);
        if (modes.length) {
          const box = el('div', 'lsl lt');
          for (const m of modes) {
            const inp = range(`${t.satBtn[m]}: ${name}`, m, row);
            inp.className = `m-${m}`;
            let cs = null;
            if (m === 'temp') {
              const [lo2, hi2] = lightRange(st.attributes);
              cs = [0, 1, 2, 3, 4].map((i) => kelvinRgb(lo2 + (i / 4) * (hi2 - lo2)));
            } else if (m === 'hue') cs = LIGHT_HUES;
            if (cs) inp.style.setProperty('--trk', `linear-gradient(to right,${cs.join(',')})`);
            row.inp[m] = inp;
            box.append(inp);
          }
          r.append(box);
        } else {
          // svetlo bez nastavení: namiesto posuvníka ako dlho svieti (v úzkom okne pri názve)
          row.lx = el('span', 'lx lt');
          row.du = el('span', 'du');
          sm.append(row.du);
          r.append(row.lx);
        }
        row.lp = el('span', 'lp');
        const lb = el('div', 'lb');
        // svetlo s jediným posuvníkom ani svetlo len na pozeranie nemá čo prepínať
        const nb = modes.length > 1 && !c.ro ? modes.length : 0;
        if (nb) {
          row.seg = el('div', 'lseg');
          row.seg.setAttribute('role', 'group');
          row.seg.setAttribute('aria-label', name);
          row.seg.append(el('i'));
          for (const m of modes) {
            const mb = el('button');
            mb.type = 'button';
            mb.innerHTML = SAT_ICON[m];
            mb.setAttribute('aria-label', `${t.satBtn[m]}: ${name}`);
            mb.addEventListener('click', (e) => {
              e.stopPropagation();
              this._winTouch();
              pick(row, m);
            });
            row.btn[m] = mb;
            row.seg.append(mb);
          }
          lb.append(row.seg);
        }
        row.lb = 40 + (nb ? 42 * nb + 8 : 0);
        r.style.setProperty('--lb', String(row.lb));
        const lo = el('button', 'lo');
        lo.type = 'button';
        lo.innerHTML = SAT_ICON.off;
        lo.addEventListener('click', (e) => {
          e.stopPropagation();
          this._winTouch();
          const cur = this._hass.states[id];
          const on = !!cur && cur.state === 'on';
          // rozpracovaná hodnota z posuvníka sa už neposiela
          if (row.sendTo) {
            clearTimeout(row.sendTo);
            row.sendTo = 0;
          }
          row.dv = null;
          call(on ? 'turn_off' : 'turn_on', { entity_id: id });
        });
        row.lo = lo;
        lb.append(lo);
        r.append(row.lp, lb);
        row.el = r;
        rows.set(id, row);
        list.append(r);
        pick(row, row.mode);
        this._camDirty = true;
      };
      const list = el('div', 'llist');
      const foot = el('div', 'lfoot');
      const all = el('button', 'wchip on', t.lightsAllOff);
      all.type = 'button';
      all.addEventListener('click', (e) => {
        e.stopPropagation();
        const ids = Array.from(rows.keys()).filter((id) => {
          const st = this._hass.states[id];
          return st && st.state === 'on' && !(cands.get(id) || {}).ro;
        });
        for (const row of rows.values()) {
          if (row.sendTo) clearTimeout(row.sendTo);
          row.sendTo = 0;
          row.dv = null;
        }
        if (ids.length) call('turn_off', { entity_id: ids });
        this._closeCam();
      });
      foot.append(all);
      body.append(list, foot);
      const order = (ids) => ids.slice().sort((x, y) => {
        const rx = this._satArea(x) || '\uffff';
        const ry = this._satArea(y) || '\uffff';
        return rx.localeCompare(ry, 'sk') || String(x).localeCompare(String(y));
      });
      const paint = () => {
        // svetlo zapnuté medzičasom inde pribudne na koniec zoznamu
        for (const id of order(this._lightsLit())) if (!rows.has(id)) addRow(id);
        let n = 0;
        let wide = 40;
        for (const row of rows.values()) {
          paintRow(row);
          wide = Math.max(wide, row.lb);
          const st = this._hass.states[row.id];
          if (st && st.state === 'on') n++;
        }
        if (note) note.textContent = t.lightsOn(n);
        list.style.setProperty('--lbm', String(wide));
        // v jednom riadku musí na názov a posuvník ostať aspoň 330 jednotiek, inak ide posuvník pod názov
        const nw = body.clientWidth > 0 && body.clientWidth < (518 + wide) * (parseFloat(this._hud.style.getPropertyValue('--u')) || 1);
        if (nw !== body.classList.contains('nw')) {
          body.classList.toggle('nw', nw);
          this._camDirty = true;
        }
      };
      paint();
      this._winRefresh = paint;
      this._camDirty = true;
      // šírku okna pozná až po vykreslení: úzke rozloženie riadkov sa rozhodne vtedy
      requestAnimationFrame(() => {
        if (this._winRefresh === paint) paint();
      });
    }

    /* ---------- časovač ----------
       Odpočet drží Home Assistant v pomocníkoch timer.hud_casovac_N, karta ho len ukazuje a ovláda. Názov („Cestoviny“) je meno
       pomocníka; jeho ikona je značka pre ostatné zariadenia: presýpacie hodiny = beží alebo ešte zvoní, obrys = voľný či stíšený. */
    _tmInit() {
      const o = this._config.timers;
      clearTimeout(this._tmTo);
      this._tmTo = 0;
      if (this._tmAudio) this._tmQuiet();
      this._tmSeen = new Map();      // posledný videný beh: ikona a čas konca
      this._tmGone = new Map();      // stíšené na tomto zariadení
      this._tmTidy = new Map();      // upratanie mena po skončení
      this._tmEnds = [];
      this._tmRing = null;
      this._tmSkew = 0;
      this._tmDlg = null;            // otázka Orbu, ktorá čaká na odpoveď hlasom
      this._tmCfg = null;
      if (o === false || this._config.satellites === false) return;
      const c = o && typeof o === 'object' ? o : {};
      this._tmCfg = { max: clamp(Math.round(Number(c.max) || 4), 1, 6), sound: c.sound !== false, tick: c.tick !== false, entities: new Set([].concat(c.entities || []).map(String).filter((x) => x.startsWith('timer.'))) };
    }

    _tmAdmin() {
      const h = this._hass;
      return !!(h && h.user && h.user.is_admin && typeof h.callWS === 'function');
    }

    _tmOn(id) {
      return !!this._tmCfg && (TM_RE.test(id) || this._tmCfg.entities.has(id));
    }

    _tmIds() {
      if (!this._tmCfg || !this._hass) return [];
      const out = [];
      for (const id in this._hass.states) if (id.charCodeAt(0) === 116 && id.startsWith('timer.') && this._tmOn(id)) out.push(id);
      return out.sort();
    }

    // meno časovača; pomocník bez vlastného názvu („HUD časovač 2“) je „Časovač 2“
    _tmName(st) {
      const n = String((st && st.attributes && st.attributes.friendly_name) || '').trim();
      const m = /^HUD časovač(?: (\d+))?$/i.exec(n);
      return n && !m ? n : this._t.tmName + (m && m[1] ? ` ${m[1]}` : '');
    }

    /* Označenie nového časovača: zadaný názov, inak „Časovač“ s číslom z povelu alebo s najnižším voľným. Názov, ktorý už beží,
       dostane číslo („Cestoviny 2“), aby sa dali rozoznať očami aj hlasom. */
    _tmFree(name, num) {
      const t = this._t;
      const busy = new Set();
      for (const id of this._tmIds()) {
        const st = this._hass.states[id];
        if (st.state !== 'idle' || this._tmEnds.some((e) => e.id === id)) busy.add(hudNorm(this._tmName(st)));
      }
      let own = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 28).trim();
      if (hudNorm(own) === hudNorm(t.tmName)) own = '';
      if (own && !busy.has(hudNorm(own))) return own;
      const base = own || t.tmName;
      if (!own && num > 0 && !busy.has(hudNorm(`${base} ${num}`))) return `${base} ${num}`;
      let n = own ? 2 : 1;
      while (busy.has(hudNorm(`${base} ${n}`))) n++;
      return `${base} ${n}`;
    }

    // koľko ostáva (ms), z čoho (s) a aká časť
    _tmLeft(st) {
      const a = (st && st.attributes) || {};
      const total = tmParse(a.duration);
      let ms = 0;
      if (st && st.state === 'active') ms = Date.parse(a.finishes_at) - (Date.now() - this._tmSkew);
      else if (st && st.state === 'paused') ms = tmParse(a.remaining);
      if (!Number.isFinite(ms)) ms = 0;
      ms = Math.max(0, ms);
      return { ms, total: total / 1000, f: total > 0 ? clamp(ms / total, 0, 1) : 1 };
    }

    _tmRunning() {
      const out = [];
      for (const id of this._tmIds()) {
        const st = this._hass.states[id];
        if (st.state === 'active' || st.state === 'paused') out.push({ id, st, name: this._tmName(st), ms: this._tmLeft(st).ms });
      }
      return out.sort((a, b) => a.ms - b.ms);
    }

    /* Vypršal a ešte ho nikto nestíšil? Rozhoduje Home Assistant: last_transition „finished“ (zrušený má „cancelled“). */
    _tmEnd(id, st, now) {
      if (!st || st.state !== 'idle' || !this._tmOn(id)) return false;
      const a = st.attributes || {};
      if (a.last_transition !== 'finished' || !(now - this._tmSkew - Date.parse(st.last_changed) < TM_SHOW)) return false;
      if (this._tmGone.get(id) === st.last_changed) return false;
      const seen = this._tmSeen.get(id);
      // bežal s iným menom ako značkou (účet bez práv správcu): platí, že sme jeho koniec videli
      return a.icon === TM_RUN || (!!seen && seen.icon !== TM_RUN);
    }

    /* Pri každej zmene stavu a raz za sekundu: zapamätá si bežiace, zistí vypršané, spustí a ukončí zvonenie. */
    _tmWatch(now) {
      if (!this._tmCfg) return;
      const ends = [];
      let ring = null;
      for (const id of this._tmIds()) {
        const st = this._hass.states[id];
        const a = st.attributes || {};
        const seen = this._tmSeen.get(id);
        if (st.state === 'active' || st.state === 'paused') {
          if (seen && seen.st !== st) {
            // hodiny zariadenia, ktoré sa od HA líšia o viac než 3 s: odpočet sa posunie
            const d = Date.now() - Date.parse(st.last_updated);
            if (Number.isFinite(d)) this._tmSkew = Math.abs(d) > 3000 && Math.abs(d) < 43200000 ? d : 0;
          }
          this._tmSeen.set(id, { st, icon: a.icon, live: true });
          this._tmTidy.delete(id);
          continue;
        }
        if (this._tmEnd(id, st, now)) {
          const e = { id, name: this._tmName(st), since: st.last_changed };
          ends.push(e);
          /* Zvoní ten, ktorého beh táto stránka videla (aj keď spala a o konci sa dozvie až po prebudení), a tiež ten, čo skončil pred
             chvíľou: tablet sa pri konci mohol zobudiť a stránku načítať nanovo. Pri neskoršom otvorení karty ostáva už len obraz. */
          if (seen ? seen.live : now - this._tmSkew - Date.parse(st.last_changed) < 60000) {
            if (seen) seen.live = false;
            else this._tmSeen.set(id, { st, icon: a.icon, live: false });
            ring = e;
          }
        } else if (a.icon === TM_RUN && this._tmAdmin() && a.editable !== false) {
          // skončený alebo zrušený s menom z minula: po chvíli vrátiť pôvodné meno a značku
          const at = this._tmTidy.get(id);
          if (at === undefined) this._tmTidy.set(id, now + 1500);
          else if (at && now >= at) {
            this._tmTidy.set(id, 0);
            this._tmLabel(id, '').catch(() => {});
          }
        }
      }
      const sig = ends.map((e) => `${e.id}@${e.since}@${e.name}`).join('|');
      const was = this._tmSig || '';
      this._tmEnds = ends;
      if (ring) this._tmStartRing(ring, now);
      if (sig !== was) {
        this._tmSig = sig;
        this._refreshStatus();
        if (!ends.length) {
          this._tmQuiet();
          if (this._phase === 'idle') this._showHint();
        }
      }
    }

    _tmStartRing(e, now) {
      const quiet = this._quietOn();
      this._tmRing = { id: e.id, until: now + (quiet ? 30000 : 60000), next: 0, quiet };
      if (this._menuOn) this._menuClose();
      // okno by satelit zakrylo; obraz kamery a hovor ostávajú
      if (this._camOpen && !this._camLive && !this._talkBusy()) this._closeCam();
      if (this._phase === 'idle') this._say(this._t.tmUpSay(e.name));
      try {
        if (window.fully) {
          if (window.fully.stopScreensaver) window.fully.stopScreensaver();
          if (window.fully.turnScreenOn) window.fully.turnScreenOn();
        }
      } catch (x) { /* rozhranie Fully nie je zapnuté */ }
      this._tmOpenEnd = e.id;
      this._tmChime();
    }

    /* Po zosúladení satelitov: vypršaný sa sám rozbalí, časy sa prepíšu. */
    _tmAfter() {
      if (!this._tmCfg) return;
      if (this._tmOpenEnd) {
        const x = this._sats.get(this._tmOpenEnd);
        if (x && x.type === 'timerend' && !x.gone && !this._menuOn) {
          this._tmOpenEnd = '';
          for (const o of this._sats.values()) this._satOpen(o, o === x);
          this._satTouchT = 0;      // sám sa nezbalí
          if (this._satMode === 'row') this._satRefit();
        }
      }
      this._tmPaint();
    }

    /* Každú sekundu presne na celej sekunde: text v disku, v rozbalenom satelite, v okne a dĺžka okraja. */
    _tmPaint() {
      clearTimeout(this._tmTo);
      this._tmTo = 0;
      if (!this._tmCfg || !this._sats || !this._hass) return;
      let next = 0;
      const due = (ms) => {
        const d = ms % 1000 || 1000;
        if (!next || d < next) next = d;
      };
      for (const s of this._sats.values()) {
        if (s.gone || (s.type !== 'timer' && s.type !== 'timerend')) continue;
        const st = this._hass.states[s.id];
        if (!st) continue;
        const end = s.type === 'timerend';
        const L = end ? { ms: 0, f: 1 } : this._tmLeft(st);
        const x = tmClock(L.ms);
        if (s.tmx !== x) {
          s.tmx = x;
          if (!s.tmEl) {
            s.gl.textContent = '';
            s.tmEl = el('span', 'tmx');
            s.gl.append(s.tmEl);
          }
          s.tmEl.textContent = x;
          s.tmEl.className = `tmx${x.length > 5 ? ' l' : x.length > 4 ? ' m' : ''}`;
          s.sEl.textContent = x;
          s.sEl.hidden = false;
          s.sEl.classList.toggle('l', x.length > 5);
        }
        s.pr.style.strokeDasharray = `${(L.f * 100).toFixed(1)} 100`;
        if (st.state === 'active' && L.ms > 0) due(L.ms);
      }
      // tikanie udáva časovač, ktorý skončí prvý; ťuk zaznie spolu so zmenou sekundy na displeji
      const lead = this._tmTickOn() ? this._tmRunning().find((x) => x.st.state === 'active' && x.ms > 0) : null;
      if (lead) {
        due(lead.ms);
        const sec = Math.ceil(lead.ms / 1000);
        if (sec !== this._tmTickS) {
          const go = this._tmTickS != null;
          this._tmTickS = sec;
          if (go) this._tmTick(sec);
        }
      } else this._tmTickS = null;
      if (this._tmWin) due(this._tmWin() || 1000);
      if (next && !document.hidden) this._tmTo = setTimeout(() => this._tmPaint(), next + 20);
    }

    /* ---------- zvonenie ---------- */
    // prvý dotyk stránky odomkne prehrávanie zvuku
    _tmPrime() {
      if (this._tmTickOn()) {
        const g = tmTickCtx();
        if (g && g.ctx.state === 'suspended' && this._tmRunning().length) g.ctx.resume().catch(() => {});
      }
      if (!this._tmCfg || !this._tmCfg.sound || this._tmAudio) return;
      try {
        this._tmAudio = new Audio(tmWav());
        this._tmAudio.preload = 'auto';
      } catch (e) { /* bez zvuku */ }
    }

    // tikanie na tomto zariadení (vypínač v okne Časovač)
    _tmTickOn() {
      if (!this._tmCfg || !this._tmCfg.tick) return false;
      if (this._tmTickV == null) {
        this._tmTickV = true;
        try { this._tmTickV = localStorage.getItem('hud-card-tick') !== '0'; } catch (e) { /* bez úložiska */ }
      }
      return this._tmTickV;
    }

    _tmTickSet(on) {
      this._tmTickV = on;
      try { localStorage.setItem('hud-card-tick', on ? '1' : '0'); } catch (e) { /* bez úložiska */ }
      if (on) this._tmPrime();
      this._tmPaint();
    }

    _tmTick(sec) {
      // mikrofón by tikanie počul, odpoveď a hovor by rušilo; v noci ticho
      if (this._tmRing || (this._phase !== 'idle' && this._phase !== 'accept') || this._talkBusy() || document.hidden || this._quietOn()) return;
      const now = performance.now();
      if (now - (this._tmTickT || 0) < 700) return;
      this._tmTickT = now;
      const g = tmTickCtx();
      if (!g) return;
      clearTimeout(g.idle);
      g.idle = setTimeout(() => {
        if (g.ctx && g.ctx.state === 'running') g.ctx.suspend().catch(() => {});
      }, 3000);
      if (g.ctx.state !== 'running') {
        g.ctx.resume().catch(() => {});
        return;
      }
      try {
        const src = g.ctx.createBufferSource();
        const vol = g.ctx.createGain();
        src.buffer = g.buf[sec & 1];
        // jemne; posledných 10 sekúnd o kúsok výraznejšie
        vol.gain.value = (sec <= 10 ? 0.3 : 0.15) * clamp(this._voiceVol() / 100, 0.4, 1);
        src.connect(vol);
        vol.connect(g.ctx.destination);
        src.start();
      } catch (e) {
        console.warn('hud-card: tikanie', e);
      }
    }

    _tmChime() {
      clearTimeout(this._tmBell);
      const r = this._tmRing;
      if (!r) return;
      const now = Date.now();
      if (now > r.until) {
        this._tmRing = null;
        return;
      }
      // počas počúvania, čítania odpovede a hovoru cez zvonček chvíľu počká
      const busy = this._phase === 'listening' || this._phase === 'speaking' || this._talkBusy();
      if (this._tmCfg.sound && !busy) {
        this._tmPrime();
        const a = this._tmAudio;
        if (a) {
          try {
            a.volume = r.quiet ? 0.16 : clamp(this._voiceVol() / 100, 0.4, 1);
          } catch (e) { /* zariadenie hlasitosť zvuku nemení */ }
          try {
            a.currentTime = 0;
            const p = a.play();
            if (p && p.catch) p.catch((e) => console.warn('hud-card: zvonenie časovača', e && e.name));
          } catch (e) {
            console.warn('hud-card: zvonenie časovača', e);
          }
        }
        r.n = (r.n || 0) + 1;
      }
      this._tmBell = setTimeout(() => this._tmChime(), busy ? 700 : r.quiet ? 4200 : 2600);
    }

    _tmQuiet() {
      clearTimeout(this._tmBell);
      this._tmRing = null;
      if (this._tmAudio) {
        try { this._tmAudio.pause(); } catch (e) { /* ignore */ }
      }
    }

    /* Stíšiť: tu hneď, na ostatných zariadeniach cez značku pomocníka (ikonu). */
    _tmSilence(id) {
      const ids = id ? [id] : this._tmEnds.map((e) => e.id);
      for (const x of ids) {
        const st = this._hass.states[x];
        if (!st) continue;
        this._tmGone.set(x, st.last_changed);
        if (this._tmAdmin() && st.attributes.editable !== false && st.attributes.icon === TM_RUN) {
          this._tmTidy.set(x, 0);
          this._tmLabel(x, '').catch((e) => console.warn('hud-card: časovač', x, e));
        }
      }
      if (!this._tmRing || ids.includes(this._tmRing.id)) this._tmQuiet();
      this._satSync(true);
    }

    /* Ťuknutie kamkoľvek počas zvonenia ho len stíši (nespustí hlas ani nezavrie okno). Keď už nezvoní, zhasne ho a pokračuje. */
    _tmTap(e) {
      if (!this._tmEnds || !this._tmEnds.length) return;
      const path = e.composedPath ? e.composedPath() : [];
      for (const s of this._sats.values()) if (s.type === 'timerend' && !s.gone && path.includes(s.el)) return;
      const loud = !!this._tmRing;
      this._tmSilence();
      if (loud) {
        e.stopPropagation();
        e.preventDefault();
      }
    }

    /* ---------- povely pre Home Assistant ---------- */
    _tmCall(id, service, data) {
      return Promise.resolve(this._hass.callService('timer', service, Object.assign({ entity_id: id }, data || {})));
    }

    // meno a značka pomocníka; name '' = pôvodné meno, voľný
    async _tmLabel(id, name) {
      const obj = id.slice(6);
      const m = /_(\d+)$/.exec(obj);
      const own = name || (TM_RE.test(id) ? `HUD časovač${m ? ` ${m[1]}` : ''}` : '');
      if (!own && !name) return;
      await this._hass.callWS({ type: 'timer/update', timer_id: obj, name: own, icon: name === '' ? TM_IDLE : TM_RUN, restore: true });
    }

    // miesto pre nový časovač: { id } = voľný pomocník, { make } = číslo ďalšieho, ktorý treba založiť. Chyby: full, admin.
    _tmSlot() {
      const now = Date.now();
      const ids = this._tmIds().filter((id) => TM_RE.test(id));
      const id = ids.find((x) => this._hass.states[x].state === 'idle' && !this._tmEnd(x, this._hass.states[x], now));
      if (id) return { id };
      if (ids.length >= this._tmCfg.max) {
        // plno, ale niektorý už len svieti: jeho miesto sa uvoľní
        const e = this._tmEnds.find((x) => ids.includes(x.id));
        if (!e) throw new Error('full');
        return { id: e.id, end: true };
      }
      if (!this._tmAdmin()) throw new Error('admin');
      let n = 1;
      while (ids.includes(`timer.hud_casovac_${n}`)) n++;
      return { make: n };
    }

    /* Nový časovač: voľný pomocník, alebo sa založí ďalší. Chyby: full, admin, inak dôvod z HA. */
    async _tmStart(sec, name, num) {
      const slot = this._tmSlot();
      if (slot.end) this._tmGone.set(slot.id, this._hass.states[slot.id].last_changed);
      const label = this._tmFree(name, num);
      let id = slot.id;
      if (!id) {
        const r = await this._hass.callWS({ type: 'timer/create', name: `HUD časovač ${slot.make}`, icon: TM_IDLE, restore: true });
        id = `timer.${r.id}`;
      }
      this._tmTidy.delete(id);
      await this._tmCall(id, 'start', { duration: tmHms(sec) });
      // značka a meno až po štarte: voľný pomocník so značkou by na iných zariadeniach vyzeral ako vypršaný
      const st = this._hass.states[id];
      if (this._tmAdmin() && !(st && st.attributes.editable === false)) {
        await this._hass.callWS({ type: 'timer/update', timer_id: id.slice(6), name: label, icon: TM_RUN, restore: true })
          .catch((e) => console.warn('hud-card: názov časovača', e));
      }
      this._satScanT = 0;
      if (this._satCfg) this._satTick();
      return id;
    }

    _tmErr(e) {
      const t = this._t;
      const m = e && e.message;
      return m === 'full' ? t.tmFull(this._tmCfg.max) : m === 'admin' ? t.tmAdmin : t.tmFail;
    }

    async _tmChange(id, sec) {
      const st = this._hass.states[id];
      if (sec < 0 && this._tmLeft(st).ms / 1000 + sec < 5) throw new Error('short');
      await this._tmCall(id, 'change', { duration: `${sec < 0 ? '-' : ''}${tmHms(Math.abs(sec))}` });
    }

    _tmBtn(s, st, a, dismiss) {
      const id = s.id;
      const fail = (e) => {
        if (e && e.message === 'short') return;
        console.warn('hud-card: časovač', id, e);
        if (this._phase === 'idle') this._say(this._t.tmActFail);
      };
      if (a === 'tstop') this._tmSilence(id);
      else if (s.type === 'timerend') {
        // +1 minúta po vypršaní: ten istý pomocník aj meno
        this._tmQuiet();
        this._tmCall(id, 'start', { duration: '00:01:00' }).catch(fail);
      } else if (a === 'tx') {
        this._tmCall(id, 'cancel').catch(fail);
        dismiss();
      } else if (a === 'tpause') this._tmCall(id, st.state === 'paused' ? 'start' : 'pause').catch(fail);
      else this._tmChange(id, a === 'tm1' ? -60 : a === 'tp5' ? 300 : 60).catch(fail);
    }

    /* ---------- hlas ---------- */
    async _tmVoice(q, run) {
      const t = this._t;
      clearTimeout(this._guard);
      this._continue = false;
      this._tmDlg = null;
      let text = '';
      let speech = '';
      let ask = null;
      let ok = true;
      const list = this._tmRunning();
      const hit = q.name ? list.filter((x) => x.name === q.name) : list;
      const span = (ms) => tmSpan(Math.ceil(ms / 1000), t === TEXT.sk);
      const left = (id) => this._tmLeft(this._hass.states[id]).ms;
      const hm = (ms) => {
        const d = new Date(Date.now() + ms);
        return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
      };
      const set = async (x) => {
        await this._tmCall(x.id, 'start', { duration: tmHms(q.sec) });
        return t.tmStarted(x.name, span(q.sec * 1000), hm(q.sec * 1000));
      };
      if (q.op === 'drop' || q.op === 'open') {
        // nechať tak; alebo len okno, čo beží, je v ňom vidieť
        if (q.op === 'open') this._winTimer();
        this._say(q.op === 'open' ? t.tmName : t.tmDrop);
        return this._done();
      }
      if (q.op === 'ask' && q.tries > 2) return this._tmByHand(q);
      try {
        if (q.op === 'tick') {
          this._tmTickSet(q.on);
          text = t.tmTickSay(q.on);
        } else if (q.op === 'start') {
          // „nastav časovač 1 na 15 minút“: kým Časovač 1 beží, mení sa jeho čas
          const same = q.num ? list.find((x) => tmNo(x.name) === q.num) : null;
          if (same) text = await set(same);
          else {
            const label = this._tmFree(q.name, q.num);
            await this._tmStart(q.sec, label);
            text = t.tmStarted(label, span(q.sec * 1000), hm(q.sec * 1000));
          }
        } else if (q.op === 'ask') {
          // plno alebo chýba účet správcu: povie sa hneď, nie až po odpovedi
          if (!(q.num && list.some((x) => tmNo(x.name) === q.num))) this._tmSlot();
          const n = q.name || (q.num ? `${t.tmName} ${q.num}` : '');
          text = q.again ? t.tmAgain : t.tmAsk(n);
          speech = q.again ? t.tmAgain : t.tmAskSay(n);
          ask = { kind: 'dur', name: q.name || '', num: q.num || 0, tries: q.tries || 0 };
        } else if (!list.length) text = t.tmNone;
        else if (q.miss) {
          ok = false;
          text = t.tmMiss(q.miss, list.map((x) => x.name).join(', '));
        } else if (q.op === 'which' && q.tries > 1) {
          ok = false;
          text = t.tmWhichNo;
        } else if (q.op === 'status') text = (hit.length ? hit : list).map((x) => t.tmLeft(x.name, span(x.ms), x.st.state === 'paused')).join(' ');
        else if (q.op === 'cancel' && q.all) {
          await Promise.all(list.map((x) => this._tmCall(x.id, 'cancel')));
          text = list.length > 1 ? t.tmAllCancelled : t.tmCancelled(list[0].name);
        } else if (q.op === 'which' || hit.length !== 1) {
          // ktorý z viacerých: Orb sa opýta a počúva odpoveď
          const l = hit.length ? hit : list;
          if (l.length < 2) {
            // medzitým ostal jediný: radšej nič nerobiť, než zrušiť nesprávny
            ok = false;
            text = t.tmWhichNo;
          } else {
            text = t.tmWhich(l.map((x) => `${x.name} (${tmClock(x.ms)})`).join(', '));
            speech = t.tmOr(l.map((x) => x.name));
            ask = { kind: 'which', q: q.op === 'which' ? q.q : q, tries: q.tries || 0 };
          }
        } else {
          const x = hit[0];
          if (q.op === 'cancel') {
            await this._tmCall(x.id, 'cancel');
            text = t.tmCancelled(x.name);
          } else if (q.op === 'set') text = await set(x);
          else if (q.op === 'add') {
            if (x.st.state === 'paused') await this._tmCall(x.id, 'start');
            await this._tmChange(x.id, q.sec);
            text = t.tmChanged(x.name, span(x.ms + q.sec * 1000));
          } else if (q.op === 'pause') {
            if (x.st.state === 'active') await this._tmCall(x.id, 'pause');
            text = t.tmPausedSay(x.name, span(x.ms));
          } else if (q.op === 'resume') {
            if (x.st.state === 'paused') await this._tmCall(x.id, 'start');
            text = t.tmResumed(x.name, span(left(x.id) || x.ms));
          }
        }
      } catch (e) {
        ok = false;
        ask = null;
        const m = e && e.message;
        if (m !== 'full' && m !== 'admin' && m !== 'short') console.warn('hud-card: časovač', e);
        text = m === 'short' ? t.tmShort : q.op === 'start' || q.op === 'ask' ? this._tmErr(e) : t.tmActFail;
        speech = '';
      }
      if (run !== this._run) return;
      if (!ok) {
        this._mood = 'fail';
        this._orb.deny();
        this._setPhase('idle');
      } else {
        if (!ask) this._orb.confirm();
        this._setPhase('accept');
      }
      if (ask) {
        // po dohovorení otázky karta sama počúva ďalej (ako pri doplňujúcej otázke asistenta)
        ask.text = text;
        this._tmDlg = ask;
        this._continue = true;
      }
      return this._tell(text, speech || text, run);
    }

    /* Odpoveď neprišla alebo jej Orb nerozumie: časovač sa dá nastaviť ťuknutím. Otvorené okno (kamera pri zvončeku) ostáva. */
    _tmByHand(q) {
      this._abort();
      this._mood = null;
      this._setPhase('idle');
      this._showHint();
      if (!this._camOpen) this._winTimer({ name: q.name, num: q.num });
    }

    /* ---------- okno Časovač ---------- */
    _winTimer(pre) {
      const t = this._t;
      const { frame, body, token } = this._winShell('timer', t.tmName);
      body.classList.add('wtimer');
      const note = frame.querySelector('.camhead .n');
      const live = () => this._camToken === token;
      let min = clamp(Math.round(Number(pre && pre.min) || 10), 1, 600);
      let name = (pre && pre.name) || '';
      const num0 = (pre && pre.num) || 0;
      const A = el('div');
      const B = el('div');
      body.append(A, B);
      const secA = this._winSec(A, t.tmNew);
      const secB = this._winSec(B, t.tmRun);
      const big = el('div', 'tmbig');
      const num = el('b');
      num.setAttribute('aria-live', 'polite');
      const step = (dir) => {
        const u = dir > 0 ? (min < 10 ? 1 : min < 60 ? 5 : 15) : min <= 10 ? 1 : min <= 60 ? 5 : 15;
        min = clamp(dir > 0 ? Math.floor(min / u) * u + u : Math.ceil(min / u) * u - u, 1, 600);
        paintNew();
      };
      const pm = (label, icon, dir) => {
        const b = el('button');
        b.type = 'button';
        b.innerHTML = SAT_ICON[icon];
        b.setAttribute('aria-label', label);
        b.addEventListener('click', () => step(dir));
        return b;
      };
      big.append(pm(t.tmLess, 'vdn', -1), num, pm(t.tmMore, 'vup', 1));
      const mins = el('div', 'wchips tmmins');
      for (const m of [1, 3, 5, 10, 15, 20, 30]) {
        const c = el('button', 'wchip', String(m));
        c.type = 'button';
        c._m = m;
        c.setAttribute('aria-label', `${m} ${t.tmMin}`);
        c.addEventListener('click', () => {
          min = m;
          paintNew();
        });
        mins.append(c);
      }
      // názov je ľubovoľný a nepovinný; sivý text v poli hovorí, ako sa časovač bude volať bez neho
      const field = el('input', 'wfind tmname');
      field.type = 'text';
      field.maxLength = 28;
      field.value = name;
      field.autocomplete = 'off';
      field.spellcheck = false;
      field.setAttribute('autocapitalize', 'sentences');
      field.enterKeyHint = 'done';
      field.setAttribute('aria-label', t.tmLabel);
      field.addEventListener('input', () => {
        this._winTouch();
        name = field.value.trim();
      });
      field.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter') field.blur();
      });
      const go = el('button', 'wbtn');
      go.type = 'button';
      const msg = el('div', 'tmmsg');
      const gob = el('div', 'tmgo');
      gob.append(go);
      secA.append(big, mins, field, gob, msg);
      const paintNew = () => {
        num.textContent = String(min);
        num.append(el('small', '', t.tmMin));
        for (const c of mins.children) c.classList.toggle('on', c._m === min);
        go.textContent = t.tmGo(`${min} ${t.tmMin}`);
      };
      let busy = false;
      go.addEventListener('click', () => {
        if (busy) return;
        busy = true;
        msg.textContent = '';
        this._tmStart(min * 60, name, num0).then(() => {
          // okno aj ponuka sa zavrú, nech je vidieť, ako satelit vyletí
          if (live()) this._closeCam();
          if (this._menuOn) this._menuClose();
          if (this._orb) this._orb.confirm();
        }).catch((e) => {
          console.warn('hud-card: časovač', e);
          msg.textContent = this._tmErr(e);
          this._camDirty = true;
        }).then(() => { busy = false; });
      });
      const rows = el('div');
      const tip = el('div', 'tmtip', t.tmTip);
      secB.append(rows, tip);
      let sw = null;
      const paintTick = () => {
        if (!sw) return;
        const on = this._tmTickOn();
        sw.classList.toggle('on', on);
        sw.setAttribute('aria-checked', String(on));
        sw.querySelector('i').textContent = on ? t.tmTickOn : t.tmTickOff;
      };
      if (this._tmCfg.tick) {
        sw = el('button', 'svsw');
        sw.type = 'button';
        sw.setAttribute('role', 'switch');
        const st = el('span', 't');
        st.append(el('b', '', t.tmTick), el('i'));
        sw.append(st, el('span', 'sw'));
        sw.addEventListener('click', () => {
          this._tmTickSet(!this._tmTickOn());
          paintTick();
        });
        secB.append(sw);
        paintTick();
      }
      const map = new Map();
      const mkRow = (id) => {
        const r = el('div', 'tmrow');
        const ic = el('span');
        ic.innerHTML = '<svg class="sr" viewBox="0 0 100 100" aria-hidden="true"><circle class="tr" cx="50" cy="50" r="42"/><circle class="pr" cx="50" cy="50" r="42" pathLength="100"/></svg>';
        const n = el('span', 'n');
        const v = el('span', 'v');
        const mk = (fn) => {
          const b = el('button');
          b.type = 'button';
          b.addEventListener('click', () => {
            const st = this._hass.states[id];
            if (st) fn(st);
          });
          return b;
        };
        const warn = (e) => console.warn('hud-card: časovač', id, e);
        const p = mk((st) => this._tmCall(id, st.state === 'paused' ? 'start' : 'pause').catch(warn));
        const x = mk((st) => (st.state === 'idle' ? this._tmSilence(id) : this._tmCall(id, 'cancel').catch(warn)));
        x.innerHTML = SAT_ICON.tx;
        r.append(ic, n, v, p, x);
        return { el: r, pr: ic.querySelector('.pr'), n, v, p, x, sig: '' };
      };
      /* prepíše bežiace; vracia ms do najbližšej celej sekundy */
      const paint = () => {
        if (!live()) {
          this._tmWin = null;
          return 0;
        }
        const run = this._tmRunning();
        const ph = t.tmPh(this._tmFree('', num0));
        if (field.placeholder !== ph) field.placeholder = ph;
        const ids = new Set(run.map((x) => x.id));
        for (const [id, r] of map) if (!ids.has(id)) {
          r.el.remove();
          map.delete(id);
          this._camDirty = true;
        }
        let next = 0;
        run.forEach((x, i) => {
          let r = map.get(x.id);
          if (!r) {
            r = mkRow(x.id);
            map.set(x.id, r);
            this._camDirty = true;
          }
          if (rows.children[i] !== r.el) rows.insertBefore(r.el, rows.children[i] || null);
          const L = this._tmLeft(x.st);
          const pd = x.st.state === 'paused';
          const e = new Date(Date.now() + L.ms);
          const sig = `${x.name}|${pd}|${x.st.attributes.finishes_at}`;
          if (r.sig !== sig) {
            r.sig = sig;
            r.n.textContent = x.name;
            r.n.append(el('small', '', pd ? t.tmPaused : t.tmEndAt(`${e.getHours()}:${String(e.getMinutes()).padStart(2, '0')}`)));
            r.p.innerHTML = SAT_ICON[pd ? 'tplay' : 'tpause'];
            r.p.setAttribute('aria-label', `${pd ? t.satBtn.tplay : t.satBtn.tpause}: ${x.name}`);
            r.x.setAttribute('aria-label', `${t.satBtn.tx}: ${x.name}`);
          }
          const c = tmClock(L.ms);
          if (r.v.textContent !== c) r.v.textContent = c;
          r.pr.style.strokeDasharray = `${(L.f * 100).toFixed(1)} 100`;
          if (!pd && L.ms > 0) next = Math.min(next || 1000, L.ms % 1000 || 1000);
        });
        tip.hidden = !run.length && body.classList.contains('nw');
        secB.hidden = tip.hidden && !sw;
        secB.firstChild.hidden = !run.length;
        paintTick();
        if (note) note.textContent = run.length ? t.tmCount(run.length) : '';
        body.classList.toggle('nw', body.clientWidth > 0 && body.clientWidth < 560 * (parseFloat(this._hud.style.getPropertyValue('--u')) || 1));
        return next;
      };
      paintNew();
      paint();
      this._tmWin = paint;
      this._winRefresh = () => this._tmPaint();
      this._camDirty = true;
      requestAnimationFrame(() => {
        if (live()) this._tmPaint();
      });
    }

    _lightSend(s) {
      s.sendTo = 0;
      const st = this._hass && this._hass.states[s.id];
      const d = s.dv;
      const mode = s.dvMode;
      if (!st || !d || !mode) return;
      s.sendT = Date.now();
      let data;
      if (mode === 'bri') data = { brightness_pct: clamp(Math.round(d.bri * 100), 1, 100) };
      else if (mode === 'temp') {
        const [lo, hi] = lightRange(st.attributes);
        data = { color_temp_kelvin: clamp(Math.round((lo + d.temp * (hi - lo)) / 50) * 50, lo, hi) };
      } else data = { hs_color: [Math.round(d.hue * 360) % 360, Math.round(d.sat)] };
      const sent = JSON.stringify(data);
      if (sent === s.sent && Date.now() - (s.sentT || 0) < 3000) return;
      s.sent = sent;
      s.sentT = Date.now();
      try {
        const p = this._hass.callService('light', 'turn_on', Object.assign({ entity_id: s.id }, data));
        if (p && p.catch) p.catch((e) => console.warn('hud-card: svetlo', s.id, e));
      } catch (e) {
        console.warn('hud-card: svetlo', s.id, e);
      }
    }

    // čakajúca hodnota: odoslať hneď (koniec ťahania mimo oblúka), alebo zahodiť (svetlo sa vypína)
    _lightFlush(s, drop) {
      if (!s.sendTo) return;
      clearTimeout(s.sendTo);
      s.sendTo = 0;
      if (!drop) this._lightSend(s);
    }

    _satDrop(s) {
      if (s.sendTo) clearTimeout(s.sendTo);
      s.el.remove();
      s.g.remove();
      this._sats.delete(s.id);
      this._satKey = '';
      this._satLayout(false);
    }

    _satArea(id) {
      const h = this._hass;
      const e = h.entities && h.entities[id];
      const dev = e && e.device_id && h.devices && h.devices[e.device_id];
      const aid = e && (e.area_id || (dev && dev.area_id));
      return aid && h.areas && h.areas[aid] ? h.areas[aid].name || '' : '';
    }

    /* vysávač: snímače miestnosti a priebehu z toho istého zariadenia (alebo z nastavenia room / progress) */
    _satVacExtra(s) {
      if (s.extra) return s.extra;
      const ents = this._hass.entities || {};
      const me = ents[s.id];
      const out = { room: s.cfg.room || '', progress: s.cfg.progress || '' };
      if (me && me.device_id && (!out.room || !out.progress)) {
        for (const id in ents) {
          const e = ents[id];
          if (!e || e.device_id !== me.device_id || !id.startsWith('sensor.')) continue;
          const key = e.translation_key || '';
          if (!out.room && (key === 'current_room' || /current_room$/.test(id))) out.room = id;
          if (!out.progress && (key === 'cleaning_progress' || /cleaning_progress$/.test(id))) out.progress = id;
        }
      }
      s.extra = out;
      return out;
    }

    _satRender(s, st) {
      const t = this._t;
      if (s.type === 'guide') {
        // vodiaci satelit ponuky: „Chcem“ + čo
        const title = t.guide[s.cfg.guide] || '';
        if (s.sig === title) return;
        s.sig = title;
        s.kEl.textContent = t.guideK;
        s.tEl.textContent = title;
        s.sEl.hidden = true;
        s.el.classList.add('run');
        s.pr.style.strokeDasharray = '100 100';
        s.disc.removeAttribute('aria-expanded');
        s.disc.setAttribute('aria-label', `${t.guideK} ${title}`);
        this._satMeasure(s);
        this._satKey = '';
        return;
      }
      const a = st.attributes || {};
      const name = s.cfg.name || this._satCfg.names[s.id] || '';
      const fname = a.friendly_name || s.id;
      let k = '';
      let title = '';
      let sub = '';
      let pic = '';
      let p = null;
      let run = true;
      let over = false;
      let xs = '';
      let LI = null;
      // názov zbaleného satelitu; prázdny = rovnaký ako titulok
      let short = '';
      if (s.type === 'media_player') {
        run = st.state !== 'paused';
        const where = this._satArea(s.id) || String(name || fname).split(/\s+/)[0];
        k = `${t.satMusic} · ${run ? where : t.satPaused}`;
        title = a.media_title || name || fname;
        // keď hrá viac prehrávačov, názov povie aj kde
        let many = 0;
        for (const o of this._sats.values()) if (!o.gone && o.type === 'media_player') many++;
        short = (run ? t.satPlaying : t.satPausedT) + (many > 1 ? ` · ${where}` : '');
        sub = a.media_artist || a.media_album_name || (a.media_title ? name || fname : '');
        if (s.volT && Date.now() - s.volT < 1800) sub = t.satVolume(Math.round(s.vol * 100));
        pic = a.entity_picture_local || a.entity_picture || '';
        const d = Number(a.media_duration);
        if (d > 0 && a.media_position != null) {
          let pos = Number(a.media_position) || 0;
          const at = Date.parse(a.media_position_updated_at);
          if (run && Number.isFinite(at)) pos += (Date.now() - at) / 1000;
          p = clamp(pos / d, 0, 1);
        }
      } else if (s.type === 'vacuum') {
        short = t.satVac;
        run = st.state === 'cleaning' || st.state === 'returning';
        k = t.satVac;
        const verb = t.vacState[st.state] || st.state;
        title = name ? `${name} ${verb}` : verb.charAt(0).toUpperCase() + verb.slice(1);
        const ex = this._satVacExtra(s);
        const bits = [];
        const room = ex.room && this._hass.states[ex.room];
        if (!unavailable(room) && room.state) {
          const key = String(room.state).toLowerCase();
          bits.push(this._satCfg.rooms[key] || t.rooms[key] || room.state);
        }
        const prog = ex.progress && this._hass.states[ex.progress];
        const pv = prog && !unavailable(prog) ? Number(prog.state) : NaN;
        if (Number.isFinite(pv) && pv > 0) {
          bits.push(`${Math.round(pv)} %`);
          p = clamp(pv / 100, 0, 1);
        }
        sub = bits.join(' · ');
      } else if (s.type === 'climate') {
        k = name || fname;
        const cur = Number(a.current_temperature);
        const goal = Number(a.temperature);
        title = a.current_temperature != null && Number.isFinite(cur) ? `${this._num(cur, 0)} °C` : this._stateText(st);
        sub = a.temperature != null && Number.isFinite(goal) ? t.satTarget(`${this._num(goal, 0)} °C`) : '';
        if (a.current_temperature != null && a.temperature != null && Number.isFinite(cur) && goal > 0) p = clamp(cur / goal, 0, 1);
      } else if (s.type === 'lights') {
        // zlúčené svetlá: počet v názve, dieliky prstenca podľa farby a jasu každého svetla
        const parts = [];
        for (const id of s.cfg.lights || []) {
          const ls = this._hass.states[id];
          if (!ls) continue;
          const L = this._lightInfo({ dv: null, dvT: 0 }, ls);
          parts.push([L.col || 'var(--hud-accent)', L.bri == null ? 1 : Math.max(0.06, L.bri)]);
        }
        title = `${t.satLights} · ${parts.length}`;
        xs = parts.map((x) => `${x[0]}@${x[1].toFixed(2)}`).join(';');
        if (s.segSig !== xs) {
          s.segSig = xs;
          if (!s.seg) {
            s.seg = el('i', 'sgr');
            s.disc.append(s.seg);
          }
          const step = 360 / Math.max(1, parts.length);
          const gap = Math.min(7, step * 0.16);
          const stops = [];
          parts.forEach(([c, f], i) => {
            const a0 = i * step + gap / 2;
            const a1 = (i + 1) * step - gap / 2;
            const am = a0 + (a1 - a0) * f;
            stops.push(`transparent ${(i * step).toFixed(1)}deg ${a0.toFixed(1)}deg`, `${c} ${a0.toFixed(1)}deg ${am.toFixed(1)}deg`,
              `color-mix(in srgb,${c} 28%,transparent) ${am.toFixed(1)}deg ${a1.toFixed(1)}deg`, `transparent ${a1.toFixed(1)}deg ${((i + 1) * step).toFixed(1)}deg`);
          });
          s.seg.style.background = `conic-gradient(${stops.join(',')})`;
        }
      } else if (s.type === 'light') {
        LI = this._lightInfo(s, st);
        const where = this._satArea(s.id);
        // dlhý názov miestnosti stojí v prvom riadku sám, krátky za slovom Svetlo
        k = where ? (where.length <= 10 ? `${t.satLight} · ${where}` : where) : t.satLight;
        // názov ako v okne Zapnúť / vypnúť (vlastný z nastavenia, inak meno entity bez „Switch 2“)
        title = s.cfg.name || this._menuName(s.id, fname);
        if (LI.pct != null) p = LI.bri;
        sub = this._lightSub(s, LI, st);
        xs = `${s.mode}|${s.open}|${LI.col}|${LI.temp == null ? 'x' : LI.temp.toFixed(3)}|${LI.hue == null ? 'x' : LI.hue.toFixed(3)}`;
      } else if (s.type === 'timer' || s.type === 'timerend') {
        // čas v disku a okraj prepisuje každú sekundu _tmPaint; tu sa mení len názov, stav a tlačidlá
        const end = s.type === 'timerend';
        const L = this._tmLeft(st);
        short = this._tmName(st);
        title = end ? t.tmUp : short;
        run = !end && st.state === 'active';
        p = end ? 1 : L.f;
        sub = tmClock(end ? 0 : L.ms);
        xs = `${end}|${L.total}`;
        s.el.classList.toggle('hold', st.state === 'paused');
      } else {
        k = t.satOn;
        title = name || fname;
        const min = Math.max(0, (Date.now() - Date.parse(st.last_changed)) / 60000);
        sub = min >= 1 ? this._dur(min) : t.justNow;
        // beží dlhšie, než má: satelit zmení farbu a povie to
        if (s.lim > 0 && min >= s.lim) {
          over = true;
          k = t.satLong;
          sub = t.satOver(this._dur(min), s.lim);
        }
      }
      if (!short) short = title;
      const tm = s.type === 'timer' || s.type === 'timerend';
      const sig = [k, title, tm ? '' : sub, pic, p == null || tm ? 'x' : Math.round(p * 250), run, st.state, over, s.ro, xs, short].join('|');
      if (sig === s.sig) return;
      s.sig = sig;
      s.run = run;
      s.kEl.textContent = k;
      s.tEl.textContent = title;
      // na malej obrazovke sa názov s 15 až 17 znakmi zmestí o stupeň menším písmom namiesto troch bodiek
      s.tEl.classList.toggle('lng', title.length >= 15 && title.length <= 17);
      s.nEl.textContent = short;
      s.nEl.classList.toggle('lng', short.length >= 15 && short.length <= 17);
      s.sEl.textContent = sub;
      s.sEl.hidden = !sub;
      if (pic !== s.pic) {
        s.pic = pic;
        if (pic) s.img.src = /^(https?:|data:|blob:)/.test(pic) || !this._hass.hassUrl ? pic : this._hass.hassUrl(pic);
        else {
          s.img.removeAttribute('src');
          s.img.hidden = true;
          s.gl.hidden = false;
        }
      }
      s.el.classList.toggle('spin', p == null && run);
      s.el.classList.toggle('run', run);
      s.el.classList.toggle('over', over);
      s.g.classList.toggle('over', over);
      if (LI) {
        this._lightTint(s, LI.col);
        if (s.dial) this._lightPaint(s, LI, st);
      }
      s.pr.style.strokeDasharray = p == null ? '22 100' : `${(p * 100).toFixed(1)} 100`;
      s.pr.style.strokeOpacity = p == null && !run ? '0' : '';
      s.disc.setAttribute('aria-label', `${title}${sub ? ', ' + sub : ''}${s.ro ? '' : `. ${t.satOpen}`}`);
      // tlačidlá, ktoré podľa stavu menia význam: prehrať ↔ pozastaviť
      for (const b of s.btns) {
        let icon = b.a;
        let say = t.satBtn[b.a];
        if (b.a === 'play' && (st.state === 'playing' || st.state === 'buffering')) {
          icon = 'pause';
          say = t.satBtn.pause;
        } else if (b.a === 'pause' && st.state === 'paused') {
          icon = 'play';
          say = t.satBtn.resume;
        } else if (b.a === 'tpause' && st.state === 'paused') {
          icon = 'tplay';
          say = t.satBtn.tplay;
        }
        if (icon !== b.icon) {
          b.icon = icon;
          b.el.innerHTML = SAT_ICON[icon];
          b.el.setAttribute('aria-label', say);
        }
        const bit = b.a === 'prev' ? 16 : b.a === 'next' ? 32 : 0;
        // pozastavenému časovaču Home Assistant čas meniť nedovolí
        const na = (!!bit && !(Number(st.attributes.supported_features) & bit)) || (s.type === 'timer' && st.state === 'paused' && (b.a === 'tm1' || b.a === 'tp1' || b.a === 'tp5'));
        if (na !== !!b.na) {
          b.na = na;
          b.el.classList.toggle('na', na);
          b.el.setAttribute('aria-disabled', String(na));
        }
      }
      // popis sa ukladá vedľa disku podľa svojej skutočnej veľkosti
      this._satMeasure(s);
      this._satKey = '';
    }

    /* Veľkosť popisu vedľa disku. V rozbalenom satelite je popis vnútri disku (užší, bez prvého riadka): zmeria sa
       v oboch podobách, aby po zbalení sadol na svoje miesto. */
    _satMeasure(s) {
      const inside = !!s.zIn;
      const cls = inside && s.el.classList.contains('open');
      const zin = s.el.classList.contains('zin');
      const mw = s.lab.style.maxWidth;
      if (inside) {
        s.el.classList.remove('open', 'zin');
        s.lab.style.maxWidth = '';
      }
      s.lw = s.lab.offsetWidth;
      s.lh = s.lab.offsetHeight;
      if (inside) {
        s.el.classList.toggle('open', cls);
        s.el.classList.toggle('zin', zin);
        s.lab.style.maxWidth = mw;
        s.lhIn = s.lab.offsetHeight || s.lh;
        s.zp = null;
      }
    }

    _satOpen(s, on) {
      if (s.open === on) return;
      s.open = on;
      // na dráhe má rozbalený satelit plnú mierku: disk si do prvej snímky rozbaľovania podrží zbalenú veľkosť
      if (on && !s.zIn && this._satMode === 'orbit') {
        const w = s.disc.offsetWidth;
        if (w) {
          s.disc.style.width = `${w}px`;
          s.disc.style.height = `${w}px`;
        }
      }
      s.el.classList.toggle('open', on);
      s.disc.setAttribute('aria-expanded', String(on));
      for (const b of s.btns) b.el.tabIndex = on ? 0 : -1;
      if (s.type === 'light') {
        if (s.dial) s.dial.bead.tabIndex = on ? 0 : -1;
        // rozbalený popis hovorí, čo práve nastavuje prstenec; zbalený je zasa súhrn
        const st = this._hass && this._hass.states[s.id];
        if (st && !s.gone) {
          s.sig = '';
          this._satRender(s, st);
        }
      }
    }

    _satToggle(s) {
      if (s.type === 'guide') return this._menuPick(s.cfg.guide);
      if (s.type === 'lights') {
        this._satCollapse();
        return this._winLights();
      }
      if (s.ro) {
        // len na pozeranie: disk krátko zareaguje; ovládanie nemá, ale otvorí prehľad svojej oblasti
        s.disc.classList.remove('nod');
        void s.disc.offsetWidth;
        s.disc.classList.add('nod');
        const aid = this._areaOf(s.id);
        if (aid && this._hass.areas && this._hass.areas[aid]) this._winArea(aid);
        return;
      }
      const on = !s.open;
      for (const o of this._sats.values()) this._satOpen(o, o === s && on);
      this._satTouchT = on ? Date.now() : 0;
      if (this._satMode === 'row') this._satRefit();
    }

    _satCollapse() {
      if (!this._sats) return;
      let was = false;
      for (const s of this._sats.values()) {
        if (s.open) was = true;
        this._satOpen(s, false);
      }
      this._satTouchT = 0;
      if (was && this._satMode === 'row') this._satRefit();
    }

    /* Obdĺžniky, ktoré rozbalený satelit nesmie prekryť: tlačidlo ponuky a text hlášky hore (v súradniciach vrstvy satelitov). */
    _satObst() {
      const out = [];
      const sr = this._stageEl.getBoundingClientRect();
      for (const e of [this._menuBtn, this._statusTxt]) {
        if (!e || e.hidden) continue;
        const r = e.getBoundingClientRect();
        if (r.width && r.height) out.push([r.left + r.width / 2 - sr.left, r.top + r.height / 2 - sr.top, r.width / 2, r.height / 2]);
      }
      return out;
    }

    /* Jedna snímka rozbaleného satelitu (s.e = 0 až 1): disk rastie na dvojnásobok a odsúva sa od entity, popis vojde
       dovnútra a cez spodok disku sa rozloží pás tlačidiel. (x, y) = stred zbaleného disku, (lcx, lcy) = stred popisu vonku.
       Vracia stred a polomer disku v tejto snímke, podľa nich sa kreslí vodítko. */
    _satZoomDraw(s, x, y, lcx, lcy, o) {
      const { cx, cy, R, P, snap } = o;
      // rozbalený satelit sa ráta v plnej mierke, aj keď sú zbalené na dráhe menšie (o.ks)
      const u = o.uf || o.u;
      const rb = 18 * u;
      const rd = P.rd;
      const nb = s.btns.length;
      const groups = s.groups || SAT_TYPES[s.type].groups || [nb];
      const bhw = satBeltW(u, nb, groups.length) / 2;
      const bhh = rb + 5 * u;
      const small = !!o.small;
      // svetlo na dráhe rastie menej (okolo neho je ešte prstenec); na malej obrazovke je disk menší, tam rastie ako ostatné
      const zm = (s.type === 'light' && !small ? LIGHT_ZOOM : SAT_ZOOM) / (o.ks || 1);
      const RB = rd * zm;
      // veľký disk (dráha): hore zmenšený obrázok, popis v strede; malý disk: len popis, kúsok nad stredom
      const lo = small ? -0.08 * RB : 0;
      if (!s.zIn) {
        s.zIn = true;
        s.el.classList.add('zin');
        s.lab.style.maxWidth = `${((small ? 1.82 : 1.86) * RB - 2 * u).toFixed(1)}px`;
        s.lhIn = s.lab.offsetHeight || s.lh;
      }
      const bq = o.box;
      // prstenec svetla s guľôčkou presahuje disk
      const ex = s.dial ? 18 * u : s.type === 'timer' || s.type === 'timerend' ? 10 * u : 0;
      const zk = `${x.toFixed(1)}|${y.toFixed(1)}|${cx.toFixed(0)}|${cy.toFixed(0)}|${R.toFixed(0)}|${u}|${rd}|${s.lhIn}|${nb}|${ex}|${zm}|${bq ? `${bq.L.toFixed(0)},${bq.T.toFixed(0)},${bq.R.toFixed(0)},${bq.B.toFixed(0)}` : ''}`;
      if (!s.zp || s.zp.k !== zk) s.zp = Object.assign({ k: zk }, satZoom(x, y, rd, cx, cy, R, o.zone || 0, bq, u, bhw, bhh, s.lhIn, lo, this._satObst(), ex, zm));
      const z = s.zp;
      const ez = s.e * s.e * (3 - 2 * s.e);
      const ek = satBack(s.e);
      const r = rd * (1 + (zm - 1) * ez);
      const X = x + (z.x - x) * ez;
      const Y = y + (z.y - y) * ez;
      const D = `${(2 * r).toFixed(1)}px`;
      s.disc.style.width = D;
      s.disc.style.height = D;
      s.disc.style.transform = `translate(${snap(X - r)}px,${snap(Y - r)}px) scale(${o.pop.toFixed(3)})`;
      // popis: z miesta vedľa disku do jeho stredu (šírku určuje disk, preto sa stred kladie percentami)
      s.lab.style.transform = `translate(${snap(lcx + (z.x - lcx) * ez)}px,${snap(lcy + (z.y + lo - lcy) * ez)}px) translate(-50%,-50%)`;
      // pás vyrastie zo stredu disku na svoje miesto
      const op = clamp(s.e * o.fade * 1.5, 0, 1).toFixed(3);
      const bx = z.x + z.bo;
      const by = z.y + z.by;
      const mx = X + (bx - X) * ek;
      const my = Y + (by - Y) * ek;
      const grow = clamp(ek, 0, 1.06);
      s.bar.style.width = `${(2 * bhw).toFixed(1)}px`;
      s.bar.style.height = `${(2 * bhh).toFixed(1)}px`;
      s.bar.style.transform = `translate(${snap(mx - bhw)}px,${snap(my - bhh)}px) scale(${(0.3 + 0.7 * grow).toFixed(3)})`;
      s.bar.style.opacity = op;
      let i = 0;
      let ox = -bhw + 12 * u + rb;
      groups.forEach((n, gi) => {
        if (gi > 0) {
          // deliaca čiarka uprostred širšej medzery
          const sp = s.seps[gi - 1];
          if (sp) sp.style.left = `${(bhw + ox - rb - 7.5 * u).toFixed(1)}px`;
        }
        for (let k = 0; k < n && i < nb; k++, i++) {
          const b = s.btns[i].el;
          b.style.transform = `translate(${snap(X + (bx + ox - X) * ek - rb)}px,${snap(Y + (by - Y) * ek - rb)}px) scale(${(0.4 + 0.6 * s.e).toFixed(3)})`;
          b.style.opacity = op;
          ox += 41 * u;
        }
        ox += 9 * u;
      });
      // oblúk prstenca sa končí tesne nad pásom: o koľko pod vodorovnou osou disku, určuje poloha pásu
      if (s.dial) this._lightDial(s, X, Y, r, u, op, Math.asin(clamp((z.by - bhh - 1.5 * u) / (RB + 10 * u), 0.09, 0.6)));
      return { X, Y, r, belt: [bx, by, bhw, bhh] };
    }

    /* satelit je znova zbalený: veľkosť disku a šírku popisu určuje zasa štýl, pás zmizne */
    _satZoomEnd(s) {
      s.zIn = false;
      s.el.classList.remove('zin');
      s.bOn = false;
      s.disc.style.width = '';
      s.disc.style.height = '';
      s.lab.style.maxWidth = '';
      s.bar.style.opacity = '0';
      for (const b of s.btns) b.el.style.opacity = '0';
      if (s.dial) {
        s.dial.root.style.opacity = '0';
        s.dial.key = '';
      }
    }

    // riadok satelitov je v toku karty: po zmene treba prepočítať mierku
    _satRefit() {
      if (this._satRq) return;
      this._satRq = requestAnimationFrame(() => {
        this._satRq = 0;
        this._resize();
      });
    }

    _satAct(s, b) {
      const st = this._hass && this._hass.states[s.id];
      if (!st || s.ro || b.na) return;
      this._satTouchT = Date.now();
      b.el.classList.add('hot');
      setTimeout(() => b.el.classList.remove('hot'), 260);
      const call = (domain, service, data) => {
        try {
          const p = this._hass.callService(domain, service, Object.assign({ entity_id: s.id }, data || {}));
          if (p && p.catch) p.catch((e) => console.warn('hud-card: satelit', s.id, e));
        } catch (e) {
          console.warn('hud-card: satelit', s.id, e);
        }
      };
      const dismiss = () => {
        this._satHold.set(s.id, { st, until: Date.now() + 5000 });
        s.gone = true;
        this._satOpen(s, false);
        this._satLayout(false);
      };
      if (s.type === 'timer' || s.type === 'timerend') {
        this._tmBtn(s, st, b.a, dismiss);
      } else if (s.type === 'media_player') {
        if (b.a === 'play') call('media_player', 'media_play_pause');
        else if (b.a === 'prev') call('media_player', 'media_previous_track');
        else if (b.a === 'next') call('media_player', 'media_next_track');
        else {
          const now = Date.now();
          const v = Number(st.attributes.volume_level);
          const cur = s.vol != null && now - s.volT < 4000 ? s.vol : Number.isFinite(v) ? v : 0.1;
          s.vol = clamp(Math.round((cur + (b.a === 'vup' ? 1 : -1) * this._satCfg.volStep) * 100) / 100, 0, 1);
          s.volT = now;
          call('media_player', 'volume_set', { volume_level: s.vol });
          this._satRender(s, st);
        }
      } else if (s.type === 'vacuum') {
        if (b.a === 'pause') call('vacuum', st.state === 'paused' ? 'start' : 'pause');
        else call('vacuum', 'return_to_base');
      } else if (s.type === 'light') {
        if (b.a === 'off') {
          this._lightFlush(s, true);
          call('light', 'turn_off');
          dismiss();
        } else if (s.mode !== b.a) {
          s.mode = b.a;
          s.sig = '';
          this._satRender(s, st);
        }
      } else if (s.type === 'climate') {
        call(s.id.split('.')[0], 'turn_off');
        dismiss();
      } else {
        call('homeassistant', 'turn_off');
        dismiss();
      }
    }

    /* Ponuka na malej obrazovke (string): satelity navlečené na vodítku pod entitou, popisy striedavo vpravo a vľavo.
       Len tu entita ustúpi: posunie sa nahor a ak treba, zmenší sa, aby sa ponuka zmestila pod ňu. */
    _satString(pl, n) {
      const u = pl.u;
      const stage = this._stageEl.getBoundingClientRect();
      const hudR = this._hud.getBoundingClientRect();
      const ins = this._insets();
      const Rb = pl.R;
      let rd = 25 * u;
      const head = 34 * u;
      const foot = 30 * u;
      // spodok: koniec karty, pri posúvanej karte koniec viditeľnej obrazovky
      const Bh = Math.min(hudR.bottom, window.innerHeight || hudR.bottom) - ins.b - 8 * u - stage.top;
      const out = (z) => 1.72 * Rb * z + 6 * u;            // od stredu entity po začiatok vodítka
      const need = (p) => head + rd + (n - 1) * p + rd + foot;
      const top0 = Math.max(0, pl.T);                      // vyššie entita nevystúpi
      // najväčšia entita, pri ktorej sa ponuka zmestí pod ňu; ak treba, entita sa posunie nahor
      const place = (z, p) => {
        const cy = Math.min(pl.cy, Bh - need(p) - out(z));
        return cy >= top0 + 1.78 * Rb * z ? cy : null;
      };
      let pitch = 68 * u;
      let z = 1;
      let cy = place(1, pitch);
      if (cy == null) {
        for (const p of [68, 60, 54, 48]) {
          pitch = p * u;
          if (place(0.55, pitch) != null) break;
        }
        if (place(0.55, pitch) == null) {
          // veľmi nízka obrazovka: entita čo najmenšia, korálky sa zmenšia tak, aby sa neprekrývali
          z = 0.5;
          cy = top0 + 1.78 * Rb * z;
          pitch = clamp((Bh - cy - out(z) - head + 6 * u) / n, 34 * u, 48 * u);
          rd = (pitch - 6 * u) / 2;
        } else {
          let lo = 0.55;
          let hi = 1;
          for (let i = 0; i < 9; i++) {
            const m = (lo + hi) / 2;
            if (place(m, pitch) != null) lo = m;
            else hi = m;
          }
          z = lo;
          cy = place(z, pitch);
          // hustejšie navlečené korálky sú o kúsok menšie, aby sa nedotýkali
          rd = Math.min(rd, (pitch - 6 * u) / 2);
        }
      }
      // šírka popisov: čo ostane po stranách vodítka
      const side = Math.min(pl.cx - (hudR.left + ins.l + 8 * u - stage.left), hudR.right - ins.r - 8 * u - stage.left - pl.cx);
      return { mode: 'string', u, s: z * pl.z, off: [pl.cx - pl.nx, cy - pl.ny], base: pl.base, k: pl.k, cw: pl.cw, ch: pl.ch,
        P: { rd, rb: 18 * u, pitch, head, foot, lw: clamp(side - rd - 14 * u, 70 * u, 190 * u) } };
    }

    /* Dráha satelitov okolo entity. sm = malá obrazovka: menší disk v plnej mierke; inak sú zbalené satelity zmenšené (ks). */
    _satRing(pl) {
      const ks = pl.sm ? 1 : SAT_SMALL;
      return { mode: 'orbit', sm: pl.sm, lup: pl.lup, u: pl.u * ks, uf: pl.u, ks, s: pl.z, Ro: pl.Ro, P: pl.P, off: [pl.cx - pl.nx, pl.cy - pl.ny], base: pl.base, k: pl.k, cw: pl.cw, ch: pl.ch,
        box: { L: pl.L, T: pl.T, R: pl.Rr, B: pl.B } };
    }

    _satLayout(fromResize) {
      const box = this._satEl;
      const o = this._orb;
      if (!o || !this._hud) return;
      const pl = !fromResize && this._pl && o.c.clientWidth === this._pl.cw && o.c.clientHeight === this._pl.ch ? this._pl : this._place();
      if (!pl) return;
      if (!box) {
        this._talkPlace();
        this._orbSettle(pl);
        return;
      }
      const live = [];
      for (const s of this._sats.values()) if (!s.gone) live.push(s);
      const hud = this._hud;
      let geo = null;
      if (live.length) {
        geo = this._menuOn && pl.sm ? this._satString(pl, live.length) : this._satRing(pl);
        // rozloženie tej istej obrazovky: dráha pokračuje z terajšieho polomeru
        const was = this._satGeo;
        if (was && was.mode === 'orbit' && geo.mode === 'orbit' && this._plKey === `${pl.cw}|${pl.ch}|${pl.size}`) geo.Ro = was.Ro;
        box.style.setProperty('--u', geo.ks && geo.ks !== 1 ? `${geo.u.toFixed(4)}px` : '');
      }
      this._satGeo = geo;
      if (geo) this._satGeoLast = geo;
      // satelit, ktorý sa práve zasúva, dobehne v poslednom rozložení
      const shown = geo || (this._sats.size ? this._satGeoLast : null);
      const mode = shown ? shown.mode : '';
      const prev = this._satMode;
      this._satMode = mode;
      box.hidden = !this._sats.size;
      // všetky režimy kladú satelity cez tok karty; trieda orbit = absolútne rozloženie
      box.classList.toggle('orbit', !!mode);
      const osm = mode === 'orbit' && !!shown.sm;
      box.classList.toggle('cmp', osm || mode === 'string');
      box.classList.toggle('osm', osm);
      box.classList.toggle('string', mode === 'string');
      hud.classList.toggle('osm', !!geo && osm);
      if (mode === 'string') box.style.setProperty('--slw', `${shown.P.lw.toFixed(1)}px`);
      box.classList.toggle('tight', mode === 'string' && shown.P.pitch < 63 * shown.u);
      box.style.setProperty('--sdz', mode === 'string' ? `${(2 * shown.P.rd).toFixed(1)}px` : '');
      // ponuka na malej obrazovke leží cez údaje: tie na chvíľu ustúpia
      hud.classList.toggle('cmenu', !!geo && geo.mode === 'string' && !!this._menuOn);
      if (geo) geo.dq = Math.min(window.devicePixelRatio || 1, 3);
      else o.holes = [];
      if (geo && mode === 'string') {
        o.zoom = geo.s;
        o.off = geo.off;
      }
      // ponuka na dráhe: keď by rada pod nápisom zasahovala do satelitov, ostane len nápis
      hud.classList.remove('mshort');
      this._talkPlace();
      if (geo && mode === 'orbit' && this._menuOn && this._tk) {
        const q = this._tk;
        const hit = live.some((s, i) => {
          const a = ((this._satAng + (i * 360) / live.length) * Math.PI) / 180;
          return satGap(pl.cx, q.top + q.h / 2, q.w / 2, q.h / 2, pl.cx + Math.cos(a) * geo.Ro, pl.cy + Math.sin(a) * geo.Ro) < geo.P.rd + 3 * geo.u;
        });
        if (hit) {
          hud.classList.add('mshort');
          this._talkPlace();
        }
      }
      this._orbSettle(pl);
      if (mode !== prev) {
        // dráha a vodítko ponuky počítajú polohy každé inak: satelity začnú odznova z entity
        for (const s of this._sats.values()) {
          for (const e of [s.el, s.disc, s.lab, s.bar].concat(s.btns.map((b) => b.el), s.dial ? [s.dial.root] : [])) {
            e.style.transform = '';
            e.style.opacity = '';
            e.style.pointerEvents = '';
          }
          // polohy zapíše až najbližšia snímka: dovtedy satelit nie je vidno (inak by na okamih svietil v rohu vrstvy)
          s.disc.style.transform = 'scale(0)';
          s.lab.style.opacity = '0';
          s.zp = null;
          if (s.dial) s.dial.key = '';
          if (s.zIn) this._satZoomEnd(s);
          s.eqPx = 0;
          s.bOn = s.e > 0 || s.open;
          s.px = null;
          s.py = null;
          s.tx = null;
          s.up = null;
          s.fd = 1;
          s.lft = false;
          s.lab.classList.remove('lft');
        }
      }
      if (!box.hidden) {
        for (const s of this._sats.values()) this._satMeasure(s);
        if (this._satHead) {
          this._satHead._w = this._satHead.offsetWidth;
          this._satHead._h = this._satHead.offsetHeight;
          this._satFoot._w = this._satFoot.offsetWidth;
        }
      }
      this._satKey = '';
    }

    /* po zmene veľkosti plátna sa entita nekĺže zo starého miesta, rovno stojí na novom */
    _orbSettle(pl) {
      const key = `${pl.cw}|${pl.ch}|${pl.size}`;
      if (key === this._plKey) return;
      this._plKey = key;
      this._orb.settle();
    }

    /* Uhly satelitov na dráhe. V tichu sú rozložené rovnomerne a krúžia. Kým má text prednosť (gath), zhromaždia sa na hornom
       oblúku: poradie ostane, aby sa cestou neprekrížili a neprešli cez text. fi = uhol od najnižšieho bodu dráhy v smere obehu. */
    _satSlots(live, ang, G, cy, gath) {
      const n = live.length;
      const fi = (s) => (((ang + s.off - 90) % 360) + 360) % 360;
      if (gath) {
        const P = G.P;
        const u = G.u;
        // disk aj popis pod ním musia ostať nad textom
        const room = P.rd + (G.sm ? 36 : 40) * u;
        const lim = Math.round(Math.asin(clamp((this._tk.top - this._pv.cy - room) / (G.RoT || G.Ro), -0.8, 0.95)) * 57.2958);
        const key = `${lim}|${live.map((s) => s.id).join()}`;
        if (key !== this._satGk) {
          this._satGk = key;
          const from = 90 - lim;
          const ord = live.map((s) => ({ s, f: s.off == null ? 180 : fi(s) })).sort((a, b) => a.f - b.f);
          const d = n > 1 ? Math.min(360 / n, (180 + 2 * lim) / (n - 1), 90) : 0;
          ord.forEach((x, i) => {
            x.s.gf = n === 1 ? clamp(x.f, from, 360 - from) : 180 + (i - (n - 1) / 2) * d;
          });
          this._satRank = ord.map((x) => x.s.id);
          // popisy sa vedľa seba nezmestia: ostanú len disky
          this._satMute = n > 1 && G.sm && (d / 57.2958) * G.Ro < 72 * u;
        }
        for (const s of live) {
          s.offT = s.gf + 90 - ang;
          if (s.off == null) s.off = s.offT;
          s.dOff = s.gf - fi(s);
        }
        return;
      }
      if (this._satGk) {
        // koniec rozhovoru: rovnomerné rozloženie, ktoré je k terajším miestam najbližšie
        this._satGk = '';
        this._satMute = false;
        let sum = 0;
        for (const s of live) sum += fi(s);
        this._satBase = sum / n - ((n - 1) * 180) / n + 90 - ang;
      }
      const menu = this._menuOn;
      if (!menu && (this._satRank.length !== n || live.some((s) => !this._satRank.includes(s.id)))) {
        const has = new Set(live.map((s) => s.id));
        this._satRank = this._satRank.filter((id) => has.has(id));
        for (const s of live) if (!this._satRank.includes(s.id)) this._satRank.push(s.id);
      }
      live.forEach((s, i) => {
        s.offT = menu ? (i * 360) / n : this._satBase + (this._satRank.indexOf(s.id) * 360) / n;
        if (s.off == null) s.off = s.offT;
        s.dOff = satTurn(s.offT - s.off);
      });
    }

    /* jeden krok animácie ponuky na malej obrazovke (string); satelity z dráhy sa pritom zasunú do entity */
    _satFrameCompact(dt, G, live, anim) {
      const S = this._sats;
      const o = this._orb;
      if (this._satGeo && (o._cw !== G.cw || o._ch !== G.ch)) {
        this._satLayout(true);
        return;
      }
      const u = G.u;
      const P = G.P;
      const rd = P.rd;
      const cx = G.base.x + o.geo.cx / G.k;
      const cy = G.base.y + o.geo.cy / G.k;
      const R = o.geo.R / G.k;
      const string = G.mode === 'string';
      const n = live.length;
      const ease = 1 - Math.exp(-dt * 8);
      this._satOrbit.style.opacity = '0';
      o.holes = [];
      let busy = false;
      const y0 = cy + 1.72 * R + 6 * u;                 // začiatok vodítka ponuky
      live.forEach((s, i) => {
        s.ix = i;
        s.cm = 'string';
        s.side = i % 2 ? -1 : 1;
        s.tx = cx;
        s.ty = y0 + P.head + rd + i * P.pitch;
      });
      const key = `${G.mode}|${cx.toFixed(1)}|${cy.toFixed(1)}|${R.toFixed(1)}|${n}`;
      const all = key !== this._satKey;
      let prevY = cy + R * 1.01;                        // string: kde končí predchádzajúci úsek vodítka
      let lastY = y0 + P.head;
      const dq = G.dq || 1;
      const snap = (v) => Math.round(v * dq) / dq;
      for (const s of S.values()) {
        const ta = s.gone ? 0 : 1;
        let moved = all;
        if (ta && s.dl > 0 && anim) {
          s.dl -= dt;
          busy = true;
        } else if (s.a !== ta) {
          s.a = anim ? clamp(s.a + Math.sign(ta - s.a) * dt * (ta ? 1.3 : 2.8), 0, 1) : ta;
          busy = true;
          moved = true;
        }
        const te = s.open ? 1 : 0;
        if (s.e !== te) {
          s.e = anim ? clamp(s.e + Math.sign(te - s.e) * dt * 3.6, 0, 1) : te;
          busy = true;
          moved = true;
        }
        if (s.gone && s.a <= 0) {
          this._satDrop(s);
          busy = true;
          continue;
        }
        if (s.tx == null) {
          // zasúva sa satelit z dráhy: stiahne sa do entity
          s.tx = cx;
          s.ty = cy;
          s.cm = 'in';
        }
        // plynulý presun na miesto
        if (s.px == null || !anim) {
          s.px = s.tx;
          s.py = s.ty;
        } else if (Math.abs(s.tx - s.px) > 0.3 || Math.abs(s.ty - s.py) > 0.3) {
          s.px += (s.tx - s.px) * ease;
          s.py += (s.ty - s.py) * ease;
          busy = true;
          moved = true;
        } else {
          s.px = s.tx;
          s.py = s.ty;
        }
        const isStr = s.cm === 'string';
        if (!moved) {
          if (isStr && !s.gone) {
            prevY = s.py + rd + 4 * u;
            lastY = s.py;
          }
          continue;
        }
        const a = s.a;
        const grow = eo(a / 0.6);
        const pop = satBack((a - 0.22) / 0.5);
        const fade = clamp((a - 0.5) / 0.5, 0, 1);
        let x = s.px;
        let y = s.py;
        let x1;
        let y1;
        let x2;
        let y2;
        const lw = s.lw;
        const lh = s.lh;
        const left = isStr && s.side < 0;
        if (s.lft !== left) {
          s.lft = left;
          s.lab.classList.toggle('lft', left);
        }
        if (isStr) {
          // korálka vyjde z povrchu entity a skĺzne po vodítku na svoje miesto
          const ys = cy + R;
          y = ys + (s.py - ys) * eo(a / 0.85);
          x1 = x;
          x2 = x;
          y1 = s.gone || s.ix === 0 ? cy + R * 1.01 : prevY;
          y2 = y - rd - 4 * u;
          if (!s.gone) {
            prevY = y + rd + 4 * u;
            lastY = y;
          }
        } else {
          // vysunutie z povrchu entity smerom na miesto
          const d0 = Math.hypot(s.px - cx, s.py - cy) || 1;
          const sx = cx + ((s.px - cx) / d0) * R;
          const sy = cy + ((s.py - cy) / d0) * R;
          x = sx + (s.px - sx) * grow;
          y = sy + (s.py - sy) * grow;
        }
        const lx = isStr ? (left ? x - rd - 12 * u - lw : x + rd + 12 * u) : x - lw / 2;
        const ly = isStr ? y - lh / 2 : y + rd + 6 * u;
        if (s.bOn || s.zIn) this._satZoomEnd(s);
        s.disc.style.transform = `translate(${snap(x - rd)}px,${snap(y - rd)}px) scale(${pop.toFixed(3)})`;
        s.lab.style.transform = `translate(${snap(lx)}px,${snap(ly)}px)`;
        if (!isStr) {
          const d = Math.hypot(x - cx, y - cy) || 1;
          const ux = (x - cx) / d;
          const uy = (y - cy) / d;
          const r2 = Math.max(R * 1.01, d - rd - 7 * u);
          x1 = cx + ux * R * 1.01;
          y1 = cy + uy * R * 1.01;
          x2 = cx + ux * r2;
          y2 = cy + uy * r2;
        }
        const line = !isStr || (y2 > y1 + 1 && !s.gone);
        for (const ln of [s.sg, s.st]) {
          ln.setAttribute('x1', x1.toFixed(1));
          ln.setAttribute('y1', y1.toFixed(1));
          ln.setAttribute('x2', x2.toFixed(1));
          ln.setAttribute('y2', y2.toFixed(1));
        }
        this._satFlow(s, x2, y2, x1, y1, !isStr && grow >= 1 && s.run && anim);
        s.sn.setAttribute('cx', x1.toFixed(1));
        s.sn.setAttribute('cy', y1.toFixed(1));
        s.sn.setAttribute('r', (isStr && s.ix > 0 ? 0 : 3 * u).toFixed(1));
        s.g.style.opacity = (line ? clamp(a * 4, 0, 1) : 0).toFixed(3);
        s.lab.style.opacity = fade.toFixed(3);
      }
      if (this._satFocus) {
        this._satFocus = false;
        this._satEl.classList.remove('focus');
      }
      // štítok „Chcem“ na vodítku a rada pod poslednou korálkou
      const hd = this._satHead;
      if (hd) {
        const ft = this._satFoot;
        let ha = 0;
        if (string) for (const s of live) ha = Math.max(ha, clamp((s.a - 0.5) / 0.5, 0, 1));
        if (ha > 0) {
          // štítok a rada sa prepisujú len pri zmene polohy
          const th = `translate(${snap(cx - hd._w / 2)}px,${snap(y0 + P.head / 2 - hd._h / 2 - 3 * u)}px)`;
          const tf = `translate(${snap(cx - ft._w / 2)}px,${snap(lastY + rd + 9 * u)}px)`;
          if (hd._tr !== th) {
            hd._tr = th;
            hd.style.transform = th;
          }
          if (ft._tr !== tf) {
            ft._tr = tf;
            ft.style.transform = tf;
          }
        }
        const op = ha.toFixed(2);
        if (hd.style.opacity !== op) {
          hd.style.opacity = op;
          ft.style.opacity = op;
        }
      }
      this._satKey = busy ? '' : key;
      this._satBusy = busy;
    }

    /* jeden krok animácie: vysunutie, rozbalenie, obeh a polohy všetkých častí */
    _satFrame(dt) {
      const S = this._sats;
      if (!S || !S.size) {
        this._satBusy = false;
        if (this._satNear) {
          this._satNear = false;
          this._orb.veilK = 1;
          this._hud.classList.remove('near');
        }
        return;
      }
      const G = this._satGeo || this._satGeoLast;
      if (!G) return;
      const cfg = this._satCfg;
      const anim = this._config.animations !== false && !this._reduce;
      const orbit = G.mode === 'orbit';
      const live = [];
      let open = false;
      for (const s of S.values()) {
        if (s.gone) continue;
        live.push(s);
        if (s.open) open = true;
      }
      // obeh: stojí, kým je niektorý satelit rozbalený, aby tlačidlá neutekali spod prsta
      // pod otvoreným oknom obeh stojí tiež: nie je ho vidieť a matné sklo by sa prepočítavalo zbytočne
      // polomer dráhy sa mení plynule spolu s entitou
      if (orbit && G.RoT != null && G.Ro !== G.RoT) {
        G.Ro = !anim || Math.abs(G.RoT - G.Ro) < 0.3 ? G.RoT : G.Ro + (G.RoT - G.Ro) * (1 - Math.exp(-dt * 5));
        this._satKey = '';
      }
      // kým má text prednosť, satelity stoja nad ním
      const gath = orbit && !open && !!this._talkOn && !!this._tk;
      const want = orbit && anim && cfg.period > 0 && !open && !gath && !this._menuOn && !this._camOpen ? 1 : 0;
      this._satSpd += (want - this._satSpd) * (1 - Math.exp(-dt * 2.5));
      if (!want && this._satSpd < 0.004) this._satSpd = 0;
      if (cfg.period > 0 && this._satSpd) this._satAng = (this._satAng + (360 / cfg.period) * this._satSpd * dt) % 360;
      if (!orbit) return this._satFrameCompact(dt, G, live, anim);
      let busy = false;
      let cx = 0;
      let cy = 0;
      let R = 0;
      const u = G.u;
      const P = G.P;
      if (orbit) {
        const o = this._orb;
        if (this._satGeo && (o._cw !== G.cw || o._ch !== G.ch)) {
          this._satLayout(true);
          return;
        }
        cx = G.base.x + o.geo.cx / G.k;
        cy = G.base.y + o.geo.cy / G.k;
        R = o.geo.R / G.k;
        const sig = `${cx.toFixed(1)}|${cy.toFixed(1)}|${G.Ro.toFixed(1)}`;
        if (sig !== this._satOrbSig) {
          this._satOrbSig = sig;
          this._satOrbit.setAttribute('cx', cx.toFixed(1));
          this._satOrbit.setAttribute('cy', cy.toFixed(1));
          this._satOrbit.setAttribute('r', G.Ro.toFixed(1));
        }
        this._satOrbit.style.opacity = live.length ? '1' : '0';
      }
      // obeh je pomalý: uhol sa zaokrúhli na krok jedného pixela displeja, takže polohy sa prepisujú len pri skutočnom posune
      const dq = G.dq || 1;
      const snap = (v) => Math.round(v * dq) / dq;
      const stepDeg = 57.29578 / (dq * G.Ro);
      const angQ = Math.round(this._satAng / stepDeg) * stepDeg;
      // nič sa nehýbe (stojaci obeh, žiadna animácia): polohy sa neprepisujú
      const key = `${angQ.toFixed(3)}|${cx.toFixed(1)}|${cy.toFixed(1)}|${R.toFixed(1)}|${live.length}`;
      const n = live.length;
      const D = Math.PI / 180;
      if (orbit && n) this._satSlots(live, angQ, G, cy, gath);
      for (const s of S.values()) {
        const ta = s.gone ? 0 : 1;
        let moved = key !== this._satKey;
        if (ta && s.dl > 0 && anim) {
          // vodiace satelity vystupujú jeden po druhom
          s.dl -= dt;
          busy = true;
        } else if (s.a !== ta) {
          s.a = anim ? clamp(s.a + Math.sign(ta - s.a) * dt * (ta ? 0.95 : 2.6), 0, 1) : ta;
          busy = true;
          moved = true;
        }
        const te = s.open ? 1 : 0;
        if (s.e !== te) {
          s.e = anim ? clamp(s.e + Math.sign(te - s.e) * dt * 3.6, 0, 1) : te;
          busy = true;
          moved = true;
        }
        if (s.gone && s.a <= 0) {
          this._satDrop(s);
          busy = true;
          continue;
        }
        const grow = eo(s.a / 0.5);
        const pop = satBack((s.a - 0.38) / 0.42);
        const fade = clamp((s.a - 0.72) / 0.28, 0, 1);
        if (!orbit) {
          if (moved) s.el.style.opacity = fade.toFixed(3);
          continue;
        }
        if (s.off == null) s.off = 0;
        const dOff = s.gone ? 0 : s.dOff;
        if (Math.abs(dOff) > 0.05) {
          s.off += anim ? dOff * (1 - Math.exp(-dt * 2.2)) : dOff;
          busy = true;
          moved = true;
        }
        if (s.eq && !G.sm) this._satEq(s, dt, anim && s.run && !s.open && s.e <= 0, P, u);
        if (!moved) continue;
        const th = (angQ + s.off) * D;
        const c = Math.cos(th);
        const sn = Math.sin(th);
        const x = cx + c * G.Ro;
        const y = cy + sn * G.Ro;
        const hw = s.lw / 2;
        const hh = s.lh / 2;
        let lx;
        let ly;
        if (G.sm) {
          // malá obrazovka: popis je pod diskom, na hornom oblúku nad ním, ak je tam miesto. Strany sa vymenia, kým popis nevidno.
          if (s.up == null) s.up = G.lup && sn < -0.35;
          const up = G.lup && (s.up ? sn < -0.28 : sn < -0.42);
          // pod najnižším bodom dráhy nemusí byť na popis miesto (začínajú sa tam údaje)
          const out = !s.up && cy + sn * G.Ro + P.rd + 5 * u + 2 * hh > G.box.B;
          const to = up === s.up && !this._satMute && !out ? 1 : 0;
          if (s.fd == null) s.fd = 1;
          if (s.fd !== to) {
            s.fd = anim ? clamp(s.fd + Math.sign(to - s.fd) * dt * 5, 0, 1) : to;
            busy = true;
          }
          if (up !== s.up && s.fd === 0) s.up = up;
          lx = clamp(c * G.Ro, G.box.L - cx + hw, Math.max(G.box.L - cx + hw, G.box.R - cx - hw));
          ly = sn * G.Ro + (s.up ? -1 : 1) * (P.rd + 6 * u + hh);
        } else {
          // popis sa vlečie za satelitom po dotyčnici; text ostáva vodorovne
          s.fd = 1;
          [lx, ly] = satLabel(c, sn, G.Ro, hw, hh, P);
          // dlhý názov pri kraji neutečie z obrazovky
          lx = clamp(lx, G.box.L - cx + hw, Math.max(G.box.L - cx + hw, G.box.R - cx - hw));
        }
        // poloha voči stredu dráhy
        s.ox = c * G.Ro;
        s.oy = sn * G.Ro;
        s.olx = lx;
        s.oly = ly;
        // rozbalený satelit: dvojnásobný disk s popisom vnútri a pásom tlačidiel; zbalený sa prepisuje len pri pohybe
        const nb = s.btns.length;
        let X = x;
        let Y = y;
        let rr = P.rd;
        if (nb && s.e > 0) {
          s.bOn = true;
          const zr = this._satZoomDraw(s, x, y, cx + lx, cy + ly, { cx, cy, R, u, P, snap, pop, fade, small: G.sm, box: G.box, zone: G.sm ? 0 : G.Ro - P.rf, uf: G.uf, ks: G.ks });
          X = zr.X;
          Y = zr.Y;
          rr = zr.r;
          s.belt = zr.belt;
        } else {
          if (s.bOn || s.zIn) this._satZoomEnd(s);
          s.disc.style.transform = `translate(${snap(x - P.rd)}px,${snap(y - P.rd)}px) scale(${pop.toFixed(3)})`;
          s.lab.style.transform = `translate(${snap(cx + lx - hw)}px,${snap(cy + ly - hh)}px)`;
        }
        s.X = X;
        s.Y = Y;
        s.rr = rr;
        s.lab.style.opacity = (fade * (s.e > 0 ? Math.max(s.fd, s.e) : s.fd)).toFixed(3);
        // vodítko z povrchu entity k okraju disku
        const dd = Math.hypot(X - cx, Y - cy) || 1;
        const vx = (X - cx) / dd;
        const vy = (Y - cy) / dd;
        const r1 = R * 1.01;
        const r2 = r1 + Math.max(0, dd - rr - 9 * u - r1) * grow;
        const x1 = cx + vx * r1;
        const y1 = cy + vy * r1;
        const x2 = cx + vx * r2;
        const y2 = cy + vy * r2;
        for (const ln of [s.sg, s.st]) {
          ln.setAttribute('x1', x1.toFixed(1));
          ln.setAttribute('y1', y1.toFixed(1));
          ln.setAttribute('x2', x2.toFixed(1));
          ln.setAttribute('y2', y2.toFixed(1));
        }
        this._satFlow(s, x2, y2, x1, y1, grow >= 1 && s.run && anim);
        s.sn.setAttribute('cx', x1.toFixed(1));
        s.sn.setAttribute('cy', y1.toFixed(1));
        s.sn.setAttribute('r', (3 * u).toFixed(1));
        s.g.style.opacity = clamp(s.a * 4, 0, 1).toFixed(3);
      }
      // kým je jeden satelit rozbalený, ostatné ustúpia do pozadia (zväčšený disk môže siahať k susedovi)
      let focus = false;
      for (const s of live) if (s.open) focus = true;
      if (focus !== this._satFocus) {
        this._satFocus = focus;
        this._satEl.classList.toggle('focus', focus);
      }
      if (orbit) {
        this._satClear(live, G, cx, cy);
        // štítok a rada ponuky z vodítka sem nepatria
        if (this._satHead && this._satHead.style.opacity > 0) {
          this._satHead.style.opacity = '0';
          this._satFoot.style.opacity = '0';
        }
      }
      this._satKey = busy ? '' : key;
      this._satBusy = busy;
    }

    /* Kresba entity a nápis uhnú satelitom: pod diskom a popisom sa oblúky nekreslia, a keď satelit (alebo jeho zväčšený disk
       s pásom tlačidiel) prechádza cez nápis v strede, nápis na chvíľu zoslabne. */
    _satClear(live, G, cx, cy) {
      const o = this._orb;
      const k = G.k;
      const holes = [];
      const q = this._tk;
      const ty = q ? q.top + q.h / 2 : 0;
      let near = false;
      for (const s of live) {
        if (s.X == null || s.a < 0.45) continue;
        const open = s.e > 0;
        const lab = !open && s.fd > 0.5 && s.a > 0.8;
        holes.push([(s.X - G.base.x) * k, (s.Y - G.base.y) * k, (s.rr + 3 * G.u) * k, (cx + s.olx - G.base.x) * k, (cy + s.oly - G.base.y) * k, lab ? (s.lw / 2 + 3 * G.u) * k : 0, (s.lh / 2 + G.u) * k]);
        if (!q || this._talkOn || this._menuOn) continue;
        if (satGap(cx, ty, q.w / 2, q.h / 2, s.X, s.Y) < s.rr - G.u) near = true;
        if (lab && Math.abs(s.olx) < s.lw / 2 + q.w / 2 && Math.abs(cy + s.oly - ty) < s.lh / 2 + q.h / 2) near = true;
        const b = s.belt;
        if (open && b && Math.abs(b[0] - cx) < b[2] + q.w / 2 && Math.abs(b[1] - ty) < b[3] + q.h / 2) near = true;
      }
      o.holes = holes;
      if (near !== this._satNear) {
        this._satNear = near;
        o.veilK = near ? 0.1 : 1;
        this._hud.classList.toggle('near', near);
      }
    }

    /* bodky tečúce po vodítku od satelitu k entite: pásik leží na vodítku, jeho posun beží mimo skriptu */
    _satFlow(s, xa, ya, xb, yb, on) {
      const f = s.fl;
      if (!on) {
        if (!f.hidden) f.hidden = true;
        return;
      }
      const dx = xb - xa;
      const dy = yb - ya;
      const w = Math.hypot(dx, dy).toFixed(1);
      if (f._w !== w) {
        f._w = w;
        f.style.width = `${w}px`;
      }
      const tr = `translate(${xa.toFixed(1)}px,${ya.toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
      if (f._tr !== tr) {
        f._tr = tr;
        f.style.transform = tr;
      }
      if (f.hidden) f.hidden = false;
    }

    /* hudba: krátke čiarky okolo obrázka, ktoré tepú, kým hrá */
    _satEq(s, dt, on, P, u) {
      const cv = s.eq;
      const half = P.rd + 14 * u;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const px = Math.max(2, Math.round(half * 2 * dpr));
      if (s.eqPx !== px) {
        s.eqPx = px;
        cv.width = px;
        cv.height = px;
        s.eqG = cv.getContext('2d');
        s.eqOn = null;
        s.eqCol = getComputedStyle(s.el).getPropertyValue('--sc').trim() || '#ecd0aa';
      }
      if (!on) {
        if (s.eqOn !== false) {
          s.eqOn = false;
          s.eqG.clearRect(0, 0, px, px);
        }
        return;
      }
      s.eqT += dt;
      if (s.eqOn === true && s.eqT < 0.06) return;
      s.eqOn = true;
      const t = (s.eqClock = (s.eqClock || 0) + s.eqT);
      s.eqT = 0;
      const g = s.eqG;
      const k = px / (half * 2);
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, half * 2, half * 2);
      g.strokeStyle = s.eqCol;
      g.globalAlpha = 0.55;
      g.lineWidth = 1.3 * u;
      g.beginPath();
      const n = 48;
      const r0 = P.rd + 9 * u;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const v = 0.5 + 0.5 * Math.sin(t * 5.1 + i * 1.7) * Math.sin(t * 2.3 + i * 0.6);
        const r1 = r0 + (1.2 + 3.6 * v * v) * u;
        g.moveTo(half + Math.cos(a) * r0, half + Math.sin(a) * r0);
        g.lineTo(half + Math.cos(a) * r1, half + Math.sin(a) * r1);
      }
      g.stroke();
    }

    /* ---------- druhá vrstva: ponuka pre toho, kto nehovorí (tlačidlo vpravo hore) ---------- */
    _menuSetup() {
      const m = this._config.menu;
      this._menuOn = false;
      this._menuT = 0;
      this._winKind = null;
      this._winRefresh = null;
      this._menuCfg = null;
      if (this._orb) this._orb.hold = 0;
      if (m === false || !this._satCfg) return;
      const o = m && typeof m === 'object' ? m : {};
      const mu = o.music && typeof o.music === 'object' ? o.music : {};
      this._menuCfg = {
        items: (Array.isArray(o.items) && o.items.length ? o.items : ['music', 'switch', 'vacuum', 'weather', 'cameras', 'timer']).filter((k) => GUIDE_GLYPH[k]),
        secs: clamp(Number(o.seconds) || 20, 8, 120),
        winSecs: clamp(Number(o.window_seconds) || 60, 15, 600),
        label: o.switch_label === undefined ? MENU_LABEL : o.switch_label,
        switches: (o.switches || []).map(asEnt).filter((x) => x.entity),
        names: o.names || {},
        music: o.music === false ? null : { player: mu.player || '', startVol: mu.start_volume == null ? {} : mu.start_volume, max: clamp(Math.round(Number(mu.max) || 12), 3, 30),
          user: mu.username === false || mu.username === '' ? false : mu.username == null ? null : String(mu.username).trim() },
        vacuum: o.vacuum === false ? null : typeof o.vacuum === 'string' ? o.vacuum : '',
      };
    }

    /* tlačidlo ponuky: ukáže sa, keď má ponuka čo ponúknuť; ikona podľa rozloženia, ktoré sa na tejto obrazovke otvorí */
    _menuBtnSync() {
      const b = this._menuBtn;
      if (!b || !this._hud) return;
      const can = !!this._menuCfg && this._menuGuides().length > 0;
      if (b.hidden === can) b.hidden = !can;
      if (!can) return;
      const hud = this._hud;
      const kind = this._menuOn && this._satMode ? (this._satMode === 'orbit' ? 'orbit' : 'string')
        : this._pl && !this._pl.sm ? 'orbit' : 'string';
      if (b._kind !== kind) {
        b._kind = kind;
        b.innerHTML = MENU_ICON[kind];
      }
      const on = !!this._menuOn;
      if (b._on !== on) {
        b._on = on;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      }
      const busy = !on && (!!this._camOpen || (this._phase !== 'idle' && this._phase !== 'error'));
      if (b._busy !== busy) {
        b._busy = busy;
        b.classList.toggle('busy', busy);
      }
    }

    /* čo ponuka práve vie ponúknuť */
    _menuGuides() {
      const mc = this._menuCfg;
      if (!mc || !this._hass) return [];
      const st = this._hass.states;
      const ok = {
        music: () => !!mc.music && this._menuPlayers().length > 0,
        switch: () => this._menuSwitches().length > 0,
        vacuum: () => !!this._menuVacuum(),
        weather: () => !!(this._config.weather && st[this._config.weather]),
        cameras: () => !!(this._cams && this._cams.length),
        timer: () => !!this._tmCfg && (this._tmAdmin() || this._tmIds().length > 0),
      };
      return mc.items.filter((k) => ok[k]());
    }

    _menuOpen() {
      const items = this._menuGuides();
      const orb = this._orb;
      if (!items.length) {
        orb.hold = 0;
        return;
      }
      this._menuOn = true;
      this._menuT = Date.now();
      // entita sa čiastočne rozíde, zneistí a zamrzne
      orb.hold = 1;
      orb.kick = 1;
      try { if (navigator.vibrate) navigator.vibrate(14); } catch (e) { /* bez vibrácie */ }
      this._satCollapse();
      this._satAng = items.length % 2 ? 270 : 270 - 180 / items.length;
      this._hud.classList.add('menu');
      this._phaseEl.textContent = this._t.menuPhase;
      this._heardEl.textContent = '';
      this._replyEl.textContent = this._t.menuHint;
      this._replyEl.classList.add('hint');
      this._replyEl.classList.remove('long');
      this._refit();
      this._satSync(true);
      this._menuBtnSync();
    }

    _menuClose() {
      if (!this._menuOn) return;
      this._menuOn = false;
      if (this._orb) this._orb.hold = 0;
      this._hud.classList.remove('menu');
      this._setPhase(this._phase);
      if (this._phase === 'idle' || this._phase === 'error') this._showHint();
      this._satSync(true);
      this._menuBtnSync();
    }

    _menuPick(kind) {
      this._menuT = Date.now();
      if (kind === 'music') this._winMusic();
      else if (kind === 'switch') this._winSwitch();
      else if (kind === 'vacuum') this._winVacuum();
      else if (kind === 'weather') this._winWeather();
      else if (kind === 'timer') this._winTimer();
      else if (kind === 'cameras') {
        this._openGrid();
        this._winKind = 'cameras';
      }
    }

    _menuName(id, fname) {
      const mc = this._menuCfg;
      const own = (mc && mc.names[id]) || (this._satCfg && this._satCfg.names[id]);
      if (own) return own;
      return String(fname || id).replace(/^switch\s+\d+\s+/i, '').replace(/\s+switch$/i, '').trim() || id;
    }

    /* ---------- okná ponuky (rovnaký rám ako okno kamery) ---------- */
    _winShell(kind, title, label) {
      const secs = this._menuCfg ? this._menuCfg.winSecs : 60;
      const { frame, bar, token } = this._camShell(title, label || '', secs);
      this._winKind = kind;
      frame.classList.add('win');
      const body = el('div', 'winbody');
      // ťuknutie do obsahu okno nezavrie a nanovo odpočíta čas
      body.addEventListener('click', (e) => {
        e.stopPropagation();
        this._winTouch();
      });
      body.addEventListener('pointerdown', () => this._winTouch());
      // aj posúvanie dlhého zoznamu (koliesko, zotrvačnosť) nanovo odpočíta čas, najviac raz za sekundu
      let st = 0;
      body.addEventListener('scroll', () => {
        const now = Date.now();
        if (now - st < 1000) return;
        st = now;
        this._winTouch();
      }, { passive: true });
      frame.append(body, bar);
      return { frame, body, token };
    }

    _winTouch() {
      this._menuT = Date.now();
      if (this._camOpen && this._camTimer) this._camExtend({});
    }

    _winSec(body, title) {
      const s = el('div', 'wsec');
      if (title) s.append(el('div', 'wh', title));
      body.append(s);
      return s;
    }

    _winTile(o) {
      const b = el('button', 'wtile');
      b.type = 'button';
      const th = el('span', 'th');
      th.innerHTML = SAT_ICON[o.glyph] || SAT_ICON.dot;
      if (o.image && /^(https?:|data:|\/)/.test(o.image)) {
        const img = new Image();
        img.alt = '';
        img.onload = () => th.replaceChildren(img);
        img.src = o.image.charAt(0) === '/' && this._hass.hassUrl ? this._hass.hassUrl(o.image) : o.image;
      }
      const tx = el('span', 'tx');
      const nm = el('span', 'nm', o.name);
      const sb = el('span', 'sb', o.sub || '');
      sb.hidden = !o.sub;
      tx.append(nm, sb);
      b.append(th, tx);
      b._sb = sb;
      if (o.onTap) b.addEventListener('click', () => o.onTap(b));
      return b;
    }

    /* ----- Chcem prehrať hudbu ----- */
    _menuPlayers() {
      const out = [];
      const states = this._hass.states;
      for (const id in states) {
        if (id.charCodeAt(0) !== 109 || !id.startsWith('media_player.')) continue;
        const st = states[id];
        const a = st.attributes || {};
        if (!(a.mass_player_type || a.app_id === 'music_assistant') || st.state === 'unavailable') continue;
        out.push({ id, name: this._menuName(id, a.friendly_name), group: a.mass_player_type === 'group' ? 1 : 0 });
      }
      return out.sort((p, q) => p.group - q.group || p.name.localeCompare(q.name, 'sk'));
    }

    /* Za koho sa karta pýta Music Assistanta. MA vedie obľúbené (a filtre zdrojov) pre každého svojho používateľa zvlášť;
       bez mena odpovedá za predvolený účet, ktorý môže mať obľúbené iné než ten, kto sa pozerá.
       menu.music.username: nezadané = prihlásený používateľ HA · text = meno v MA · false = bez mena. */
    _maWho() {
      const cfg = this._menuCfg && this._menuCfg.music ? this._menuCfg.music.user : false;
      const who = cfg === false ? '' : cfg || (this._hass.user && this._hass.user.name) || '';
      if (this._maAsk !== who) {
        // iný používateľ alebo nastavenie: skúša sa odznova a staré zoznamy neplatia
        this._maAsk = who;
        this._maUser = who || null;
        this._lib = null;
        this._libAll = null;
      }
      return this._maUser;
    }

    /* get_library za používateľa; keď ho MA nepozná (alebo integrácia meno ešte nevie prijať), pýta sa ďalej bez mena */
    async _maLibrary(data) {
      if (!this._maEntry) {
        const players = this._menuPlayers();
        if (!players.length) throw new Error('bez prehrávača');
        const reg = await this._hass.callWS({ type: 'config/entity_registry/get', entity_id: players[0].id });
        this._maEntry = reg && reg.config_entry_id;
      }
      const call = async (extra) => {
        const r = await this._hass.callWS({
          type: 'call_service', domain: 'music_assistant', service: 'get_library',
          service_data: Object.assign({ config_entry_id: this._maEntry }, data, extra), return_response: true,
        });
        return ((r && r.response && r.response.items) || []).filter((i) => i && i.uri && i.name);
      };
      const user = this._maWho();
      if (!user) return call({});
      let err = null;
      try { return await call({ username: user }); } catch (e) { err = e; }
      // s menom to nešlo: ak to bez mena ide, chyba bola v mene a ďalej sa pýtame bez neho; inak MA neodpovedá vôbec
      const items = await call({});
      if (this._maAsk === user) this._maUser = null;
      console.warn(`hud-card: Music Assistant nepozná používateľa „${user}“, pýtam sa bez mena`, err && (err.message || err));
      return items;
    }

    async _menuLib() {
      const now = Date.now();
      this._maWho();
      if (this._lib && now - this._lib.t < 600000) return this._lib;
      if (!this._menuPlayers().length) throw new Error('bez prehrávača');
      const get = (media_type) => this._maLibrary({ media_type, favorite: true, limit: 50, order_by: 'play_count_desc' });
      // rádiá prvé: podľa nich sa prípadne zistí, že meno MA nepozná, a playlisty sa už pýtajú správne
      const radios = await get('radio');
      const playlists = await get('playlist');
      return (this._lib = { t: now, radios, playlists });
    }

    async _winMusic() {
      const t = this._t;
      const mc = this._menuCfg.music;
      const { body, token } = this._winShell('music', t.winMusic);
      const players = this._menuPlayers();
      let saved = '';
      try { saved = localStorage.getItem('hud-card-player') || ''; } catch (e) { /* bez úložiska */ }
      const has = (id) => players.find((p) => p.id === id);
      const playing = (id) => { const st = this._hass.states[id]; return !!st && (st.state === 'playing' || st.state === 'buffering'); };
      let target = (has(mc.player) || players.find((p) => playing(p.id)) || has(saved) || players[0]).id;
      const chips = el('div', 'wchips');
      this._winSec(body, t.winWhere).append(chips);
      const paint = () => {
        for (const b of chips.children) {
          b.classList.toggle('on', b.dataset.id === target);
          b.classList.toggle('play', playing(b.dataset.id));
          b.setAttribute('aria-pressed', String(b.dataset.id === target));
        }
      };
      for (const p of players) {
        const b = el('button', 'wchip', p.name);
        b.type = 'button';
        b.dataset.id = p.id;
        b.addEventListener('click', () => {
          target = p.id;
          try { localStorage.setItem('hud-card-player', p.id); } catch (e) { /* bez úložiska */ }
          paint();
        });
        chips.append(b);
      }
      paint();
      this._winRefresh = paint;
      const wait = el('div', 'wnote', t.winLoading);
      body.append(wait);
      let lib = null;
      try { lib = await this._menuLib(); } catch (e) { console.warn('hud-card: knižnica hudby', e); }
      if (this._camToken !== token) return;
      wait.remove();
      if (!lib) {
        body.append(el('div', 'wnote', t.winMusicErr));
        this._camDirty = true;
        return;
      }
      // obľúbené a celá knižnica sa striedajú v tom istom okne; výber prehrávača ostáva hore
      const fav = el('div', 'wfav');
      const box = el('div', 'wlib');
      box.hidden = true;
      body.append(fav, box);
      if (!lib.radios.length && !lib.playlists.length) fav.append(el('div', 'wnote', t.winNoMusic));
      const grid = (title, items, type) => {
        if (!items.length) return;
        const g = el('div', 'wgrid');
        this._winSec(fav, title).append(g);
        for (const it of items.slice(0, mc.max)) {
          g.append(this._winTile({ name: it.name, image: it.image, glyph: type === 'radio' ? 'radio' : 'note', onTap: (tile) => this._menuPlay(it, type, target, tile) }));
        }
      };
      grid(t.winRadios, lib.radios, 'radio');
      grid(t.winPlaylists, lib.playlists, 'playlist');
      const more = el('button', 'wbtn ghost wmore');
      more.type = 'button';
      more.innerHTML = SAT_ICON.lib;
      more.append(el('span', '', t.winLibrary));
      more.addEventListener('click', () => this._winLibrary({ body, fav, box, token, target: () => target }));
      fav.append(more);
      this._camDirty = true;
    }

    /* položky jedného druhu z knižnice Music Assistanta (najviac 500), podľa názvu */
    async _libItems(type) {
      const now = Date.now();
      this._maWho();
      const all = this._libAll || (this._libAll = {});
      if (all[type] && now - all[type].t < 600000) return all[type].items;
      const items = await this._maLibrary({ media_type: type, limit: 500, order_by: 'sort_name' });
      (this._libAll || (this._libAll = {}))[type] = { t: now, items };
      return items;
    }

    /* Celá knižnica v okne hudby: záložky podľa druhu, hľadanie, ťuknutie prehrá na zvolenom prehrávači.
       Dlaždice sa kreslia po dávkach, ako sa zoznam posúva, aby sa naraz nenačítavali stovky obrázkov. */
    _winLibrary(o) {
      const t = this._t;
      const { body, fav, box, token } = o;
      const TYPES = ['playlist', 'album', 'artist', 'track', 'radio'];
      const GLYPH = { playlist: 'note', album: 'disc', artist: 'person', track: 'note', radio: 'radio' };
      fav.hidden = true;
      box.hidden = false;
      box.textContent = '';
      body.scrollTop = 0;
      const bar = el('div', 'wlbar');
      const back = el('button', 'wchip wback');
      back.type = 'button';
      back.innerHTML = SAT_ICON.back;
      back.append(el('span', '', t.winBack));
      const tabs = el('div', 'wtabs');
      bar.append(back, tabs);
      const find = el('input', 'wfind');
      find.type = 'search';
      find.placeholder = t.winFind;
      find.setAttribute('aria-label', t.winFind);
      find.autocomplete = 'off';
      find.enterKeyHint = 'search';
      const list = el('div', 'wsec');
      box.append(bar, find, list);
      let type = this._libTab && TYPES.includes(this._libTab) ? this._libTab : TYPES[0];
      let seq = 0;
      let io = null;
      const stop = () => {
        if (io) io.disconnect();
        io = null;
      };
      const sub = (it) => {
        const ar = (it.artists || []).map((a) => a && a.name).filter(Boolean).join(', ');
        return type === 'track' || type === 'album' ? ar : '';
      };
      const show = async () => {
        const my = ++seq;
        stop();
        for (const b of tabs.children) {
          b.classList.toggle('on', b.dataset.type === type);
          b.setAttribute('aria-pressed', String(b.dataset.type === type));
        }
        list.replaceChildren(el('div', 'wnote', t.winLoading));
        let items = null;
        try { items = await this._libItems(type); } catch (e) { console.warn('hud-card: knižnica hudby', e); }
        if (this._camToken !== token || my !== seq) return;
        if (!items) {
          list.replaceChildren(el('div', 'wnote', t.libErr));
          this._camDirty = true;
          return;
        }
        const q = hudNorm(find.value).trim();
        const hit = q ? items.filter((it) => hudNorm(`${it.name} ${(it.artists || []).map((a) => (a && a.name) || '').join(' ')} ${(it.album && it.album.name) || ''}`).includes(q)) : items;
        if (!hit.length) {
          list.replaceChildren(el('div', 'wnote', t.libNone));
          this._camDirty = true;
          return;
        }
        const g = el('div', 'wgrid');
        const end = el('div', 'wlend');
        list.replaceChildren(g, end);
        let n = 0;
        const add = () => {
          const kind = type;
          for (const it of hit.slice(n, n + 60)) {
            g.append(this._winTile({
              name: it.version ? `${it.name} (${it.version})` : it.name, sub: sub(it), image: it.image, glyph: GLYPH[kind],
              onTap: (tile) => this._menuPlay(it, kind, o.target(), tile),
            }));
          }
          n = Math.min(hit.length, n + 60);
          if (n >= hit.length) stop();
        };
        add();
        if (n < hit.length) {
          if (typeof IntersectionObserver === 'function') {
            io = new IntersectionObserver((es) => {
              if (es.some((e) => e.isIntersecting)) add();
            }, { root: body, rootMargin: '300px' });
            io.observe(end);
          } else while (n < hit.length) add();
        }
        this._camDirty = true;
      };
      for (const ty of TYPES) {
        const b = el('button', 'wchip', t.libTabs[ty]);
        b.type = 'button';
        b.dataset.type = ty;
        b.addEventListener('click', () => {
          type = ty;
          this._libTab = ty;
          body.scrollTop = 0;
          show();
        });
        tabs.append(b);
      }
      let deb = 0;
      find.addEventListener('input', () => {
        this._winTouch();
        clearTimeout(deb);
        deb = setTimeout(show, 180);
      });
      find.addEventListener('keydown', (e) => {
        e.stopPropagation();
        if (e.key === 'Enter') find.blur();
      });
      back.addEventListener('click', () => {
        stop();
        clearTimeout(deb);
        seq++;
        box.hidden = true;
        box.textContent = '';
        fav.hidden = false;
        body.scrollTop = 0;
        this._camDirty = true;
      });
      show();
    }

    async _menuPlay(item, type, player, tile) {
      const st = this._hass.states[player];
      const sv = this._menuCfg.music.startVol;
      const vol = typeof sv === 'number' ? sv : sv && sv[player];
      tile.classList.remove('err');
      tile.classList.add('busy');
      try {
        // štart na tichšej hlasitosti, len keď na prehrávači práve nič nehrá
        if (vol != null && st && st.state !== 'playing' && st.state !== 'buffering') {
          await this._hass.callService('media_player', 'volume_set', { entity_id: player, volume_level: clamp(Number(vol) / 100, 0, 1) });
        }
        const data = { entity_id: player, media_id: item.uri, media_type: type, enqueue: 'replace' };
        // meno z nastavenia ide aj do prehrania (história a filtre zdrojov toho používateľa), ak ho MA pozná; inak si používateľa priradí HA samo
        if (this._menuCfg.music.user && this._maUser === this._menuCfg.music.user) data.username = this._maUser;
        await this._hass.callService('music_assistant', 'play_media', data);
      } catch (e) {
        console.warn('hud-card: prehranie', e);
        tile.classList.remove('busy');
        tile.classList.add('err');
        return;
      }
      this._orb.confirm();
      this._closeCam(undefined, 'done');
    }

    /* ----- Chcem zapnúť / vypnúť ----- */
    _menuSwitches() {
      const mc = this._menuCfg;
      const ents = this._hass.entities || {};
      const states = this._hass.states;
      const seen = new Map();
      const add = (id, cfg) => {
        if (MENU_NEVER.has(id.split('.')[0]) || seen.has(id) || !states[id]) return;
        seen.set(id, Object.assign({ entity: id }, cfg || {}));
      };
      for (const s of mc.switches) add(s.entity, s);
      if (mc.label) {
        for (const id in ents) {
          const ls = ents[id] && ents[id].labels;
          if (ls && ls.includes(mc.label)) add(id);
        }
      }
      return Array.from(seen.values());
    }

    /* koľkokrát sa entita za 14 dní zapla: podľa toho sa radia dlaždice */
    async _menuUsage(ids) {
      const now = Date.now();
      if (this._use && now - this._use.t < 1800000 && ids.every((id) => id in this._use.n)) return this._use.n;
      const n = Object.fromEntries(ids.map((id) => [id, 0]));
      try {
        const res = await this._hass.callWS({
          type: 'history/history_during_period', start_time: new Date(now - 14 * 86400000).toISOString(), entity_ids: ids,
          minimal_response: true, no_attributes: true, significant_changes_only: false,
        });
        for (const id of ids) {
          let prev = null;
          for (const r of (res && res[id]) || []) {
            const s = r.s != null ? r.s : r.state;
            if (prev != null && s !== prev && MENU_ON.has(s)) n[id]++;
            prev = s;
          }
        }
        this._use = { t: now, n };
      } catch (e) {
        console.warn('hud-card: história použitia', e);
      }
      return n;
    }

    async _winSwitch() {
      const t = this._t;
      const { body, token } = this._winShell('switch', t.winSwitch);
      const list = this._menuSwitches();
      const ids = list.map((s) => s.entity);
      // krátko sa počká na históriu, aby dlaždice po vykreslení neposkakovali
      const use = await Promise.race([this._menuUsage(ids), new Promise((res) => setTimeout(() => res(null), 700))]) || {};
      if (this._camToken !== token) return;
      const info = list.map((s) => {
        const a = (this._hass.states[s.entity] || {}).attributes || {};
        return { id: s.entity, d: s.entity.split('.')[0], name: s.name || this._menuName(s.entity, a.friendly_name), room: this._satArea(s.entity) || t.winOther, n: use[s.entity] || 0, dc: a.device_class };
      });
      const byUse = (p, q) => q.n - p.n || p.name.localeCompare(q.name, 'sk');
      const tiles = [];
      const glyph = (x) => (x.d === 'light' ? 'bulb' : x.d === 'cover' ? 'blind' : x.d === 'switch' && x.dc !== 'switch' ? 'plug' : 'off');
      const act = (x) => {
        const st = this._hass.states[x.id];
        if (!st) return;
        if (x.d === 'cover') this._hass.callService('cover', st.state === 'closed' || st.state === 'closing' ? 'open_cover' : 'close_cover', { entity_id: x.id });
        else this._hass.callService('homeassistant', 'toggle', { entity_id: x.id });
      };
      // posuvný pás: jedna miestnosť = jeden stĺpec; prechádza sa ťahom do strany alebo záložkou
      const tabs = el('div', 'wtabs');
      const slide = el('div', 'wslide');
      const pages = [];
      const smooth = this._config.animations !== false && !this._reduce;
      const page = (title, items) => {
        const p = el('section', 'wpage');
        const col = el('div', 'wcol');
        p.append(el('div', 'wh', title), col);
        for (const x of items) {
          const tile = this._winTile({ name: x.name, glyph: glyph(x), sub: ' ', onTap: () => act(x) });
          // v Home Assistantovi sa použije ikona entity (aj vlastná), inde vstavaný znak
          if (customElements.get('ha-state-icon')) {
            const ic = document.createElement('ha-state-icon');
            tile.querySelector('.th').replaceChildren(ic);
            tile._ic = ic;
          }
          tiles.push([x, tile]);
          col.append(tile);
        }
        const tab = el('button', 'wchip', title);
        tab.type = 'button';
        tab.addEventListener('click', () => slide.scrollTo({ left: p.offsetLeft, behavior: smooth ? 'smooth' : 'auto' }));
        tabs.append(tab);
        slide.append(p);
        pages.push({ p, tab });
      };
      const top = info.filter((x) => x.n > 0).sort(byUse).slice(0, 4);
      if (info.length > 6 && top.length >= 2) page(t.winTop, top);
      const rooms = new Map();
      for (const x of info) {
        if (!rooms.has(x.room)) rooms.set(x.room, []);
        rooms.get(x.room).push(x);
      }
      const sum = (arr) => arr.reduce((s, x) => s + x.n, 0);
      for (const [room, arr] of Array.from(rooms.entries()).sort((p, q) => (p[0] === t.winOther) - (q[0] === t.winOther) || sum(q[1]) - sum(p[1]) || p[0].localeCompare(q[0], 'sk'))) page(room, arr.sort(byUse));
      body.append(tabs, slide);
      // zvýraznená je záložka miestnosti, ktorá stojí na začiatku pásu
      let raf = 0;
      const mark = () => {
        raf = 0;
        let cur = pages[0];
        for (const pg of pages) if (pg.p.offsetLeft <= slide.scrollLeft + 12) cur = pg;
        for (const pg of pages) {
          const on = pg === cur;
          if (pg.tab.classList.contains('on') === on) continue;
          pg.tab.classList.toggle('on', on);
          if (on && tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: pg.tab.offsetLeft - tabs.clientWidth / 2 + pg.tab.offsetWidth / 2, behavior: smooth ? 'smooth' : 'auto' });
        }
        // všetko sa zmestí vedľa seba: záložky netreba
        tabs.hidden = slide.scrollWidth <= slide.clientWidth + 2;
      };
      slide.addEventListener('scroll', () => {
        this._menuT = Date.now();
        if (!raf) raf = requestAnimationFrame(mark);
      }, { passive: true });
      const paint = () => {
        for (const [x, tile] of tiles) {
          const st = this._hass.states[x.id];
          const na = !st || st.state === 'unavailable' || st.state === 'unknown';
          const on = !na && (x.d === 'cover' ? st.state !== 'closed' : st.state === 'on');
          const sig = `${na}|${on}|${st && st.state}`;
          if (tile._sig === sig) continue;
          tile._sig = sig;
          if (tile._ic && st) {
            tile._ic.hass = this._hass;
            tile._ic.stateObj = st;
          }
          tile.classList.toggle('na', na);
          tile.classList.toggle('on', on);
          tile.classList.toggle('off', !on);
          tile.setAttribute('aria-pressed', String(on));
          tile._sb.textContent = st ? (this._hass.formatEntityState ? this._hass.formatEntityState(st) : st.state) : '';
        }
      };
      paint();
      mark();
      this._winRefresh = paint;
      this._camDirty = true;
    }

    /* ----- Chcem vysávať ----- */
    _menuVacuum() {
      const mc = this._menuCfg;
      if (!mc || mc.vacuum === null) return '';
      const st = this._hass.states;
      if (mc.vacuum && st[mc.vacuum]) return mc.vacuum;
      for (const c of this._satCands || []) if (c.entity.startsWith('vacuum.') && st[c.entity] && st[c.entity].state !== 'unavailable') return c.entity;
      for (const id in st) if (id.charCodeAt(0) === 118 && id.startsWith('vacuum.') && st[id].state !== 'unavailable') return id;
      return '';
    }

    /* miestnosti vysávača priradené k oblastiam HA (nastavuje sa pri entite vysávača) */
    async _menuRooms(id) {
      if (this._vacMap && this._vacMap.id === id && Date.now() - this._vacMap.t < 600000) return this._vacMap.rooms;
      let rooms = [];
      try {
        const reg = await this._hass.callWS({ type: 'config/entity_registry/get', entity_id: id });
        const map = (reg && reg.options && reg.options.vacuum && reg.options.vacuum.area_mapping) || {};
        const areas = this._hass.areas || {};
        rooms = Object.keys(map).filter((a) => map[a] && map[a].length).map((a) => ({ id: a, name: (areas[a] && areas[a].name) || a }))
          .sort((p, q) => p.name.localeCompare(q.name, 'sk'));
        this._vacMap = { id, t: Date.now(), rooms };
      } catch (e) {
        console.warn('hud-card: miestnosti vysávača', e);
      }
      return rooms;
    }

    async _winVacuum() {
      const t = this._t;
      const id = this._menuVacuum();
      const { body, token } = this._winShell('vacuum', t.winVacuum);
      const st0 = this._hass.states[id];
      const canArea = !!(st0 && Number(st0.attributes.supported_features) & 16384);
      const rooms = canArea ? await this._menuRooms(id) : [];
      if (this._camToken !== token) return;
      const picked = new Set();
      const note = el('div', 'wxsay');
      body.append(note);
      const secRooms = this._winSec(body, rooms.length ? t.winRooms : '');
      const chips = el('div', 'wchips');
      secRooms.append(chips);
      const row = el('div', 'wrow');
      body.append(row);
      const btn = (label, glyph, ghost, fn) => {
        const b = el('button', ghost ? 'wbtn ghost' : 'wbtn');
        b.type = 'button';
        b.innerHTML = SAT_ICON[glyph];
        b.append(el('span', '', label));
        b.addEventListener('click', fn);
        return b;
      };
      const call = (service, data) => this._hass.callService('vacuum', service, Object.assign({ entity_id: id }, data || {}));
      let sig = '';
      const paint = () => {
        const st = this._hass.states[id];
        if (!st) return;
        const run = st.state === 'cleaning' || st.state === 'returning' || st.state === 'paused';
        const next = `${st.state}|${[...picked].join(',')}`;
        if (next === sig) return;
        sig = next;
        const state = this._hass.formatEntityState ? this._hass.formatEntityState(st) : st.state;
        note.textContent = `${this._menuName(id, st.attributes.friendly_name)}: ${state}`;
        secRooms.hidden = run || !rooms.length;
        for (const b of chips.children) {
          b.classList.toggle('on', picked.has(b.dataset.id));
          b.setAttribute('aria-pressed', String(picked.has(b.dataset.id)));
        }
        row.textContent = '';
        if (run) {
          if (st.state === 'paused') row.append(btn(t.winResume, 'play', false, () => call('start')));
          else if (st.state === 'cleaning') row.append(btn(t.winPause, 'pause', false, () => call('pause')));
          row.append(btn(t.winDock, 'dock', true, () => call('return_to_base')));
        } else {
          row.append(btn(picked.size ? t.winSel(picked.size) : t.winAll, 'play', false, async () => {
            try {
              if (picked.size) await call('clean_area', { cleaning_area_id: [...picked] });
              else await call('start');
            } catch (e) {
              console.warn('hud-card: vysávanie', e);
              note.textContent = t.winVacErr;
              return;
            }
            this._orb.confirm();
            this._closeCam(undefined, 'done');
          }));
        }
        this._camDirty = true;
      };
      for (const r of rooms) {
        const b = el('button', 'wchip', r.name);
        b.type = 'button';
        b.dataset.id = r.id;
        b.addEventListener('click', () => {
          if (picked.has(r.id)) picked.delete(r.id);
          else picked.add(r.id);
          paint();
        });
        chips.append(b);
      }
      paint();
      this._winRefresh = paint;
    }

    /* ----- Chcem predpoveď počasia (otvára sa aj pri hlasovej predpovedi) ----- */
    /* ---------- prehľad oblasti: čo v nej beží, ako bežalo posledných 10 dní a čo sa stráži ---------- */
    _areaOf(id) {
      const h = this._hass;
      const e = h.entities && h.entities[id];
      const dev = e && e.device_id && h.devices && h.devices[e.device_id];
      return (e && (e.area_id || (dev && dev.area_id))) || '';
    }

    /* Oblasť podľa vypočutej vety. Slová názvu sa porovnávajú kmeňom (čistička, čističku, čističky).
       Povel na ovládanie („vypni dúchadlo čističky“) sem nepatrí, ten ide asistentovi. */
    _areaByVoice(n) {
      const words = n.split(' ').filter(Boolean);
      if (!words.length || /^(zapn|vypn|rozsviet|zasviet|zazn|zhasn|zahas|nastav|stlm|odtlm|spust|zastav|pust)/.test(n)) return null;
      const ask = /\b(ukaz|zobraz|pozri|otvor|prehlad|stav|ako je|co robi|co je s|v poriadku|funguje|bezi)/.test(n);
      if (!ask && words.length > 2) return null;
      for (const a of this._areaList()) {
        const parts = hudNorm(a.name).split(' ').filter((w) => w.length >= 3).map((w) => (w.length >= 5 ? w.slice(0, -1) : w));
        if (parts.length && parts.every((p) => words.some((w) => w.startsWith(p)))) return a;
      }
      return null;
    }

    /* veta o oblasti do odpovede: čo sa práve hlási, inak že je všetko v poriadku */
    _areaLine(a) {
      const rows = this._alertRows();
      const act = [];
      (this._alerts || []).forEach((x, i) => {
        if (rows[i] && rows[i].active && this._areaOf(x.entity) === a.id) act.push(rows[i]);
      });
      act.sort((x, y) => LEVELS[y.level] - LEVELS[x.level]);
      return `${a.name}: ${act.length ? act.map((r) => r.text).join(', ') : this._t.arOkSay}.`;
    }

    /* oblasti so satelitom len na pozeranie: k nim sa dá otvoriť prehľad */
    _areaList() {
      const out = new Map();
      const areas = (this._hass && this._hass.areas) || {};
      for (const c of this._satCands || []) {
        if (!c.ro) continue;
        const aid = this._areaOf(c.entity);
        if (!aid || !areas[aid]) continue;
        if (!out.has(aid)) out.set(aid, { id: aid, name: areas[aid].name || aid, run: [] });
        out.get(aid).run.push(c);
      }
      return Array.from(out.values());
    }

    async _areaHistory(ids, mid) {
      const now = Date.now();
      const key = `${ids.join(',')}|${mid[0]}`;
      if (this._arH && this._arH.key === key && now - this._arH.t < 60000) return this._arH.data;
      const res = await this._hass.callWS({
        type: 'history/history_during_period', start_time: new Date(mid[0]).toISOString(), entity_ids: ids,
        minimal_response: true, no_attributes: true, significant_changes_only: false,
      });
      const data = {};
      for (const id of ids) {
        const rows = [];
        for (const r of (res && res[id]) || []) {
          const st = r.s != null ? r.s : r.state;
          const tm = r.lu != null ? r.lu * 1000 : r.lc != null ? r.lc * 1000 : Date.parse(r.last_changed || r.last_updated);
          if (Number.isFinite(tm)) rows.push([Math.max(tm, mid[0]), st]);
        }
        data[id] = rows;
      }
      this._arH = { key, t: now, data };
      return data;
    }

    /* z histórie stavov: úseky behu, minúty a počet spustení po dňoch */
    _areaStats(rows, mid, now) {
      const days = mid.length - 1;
      const iv = [];
      let onAt = null;
      for (const [tm, st] of rows) {
        const on = AR_ON.has(st);
        if (on && onAt == null) onAt = tm;
        else if (!on && onAt != null) {
          if (tm > onAt) iv.push([onAt, tm]);
          onAt = null;
        }
      }
      if (onAt != null) iv.push([onAt, now]);
      const perMin = new Array(days).fill(0);
      const perN = new Array(days).fill(0);
      const dayOf = (x) => {
        let i = 0;
        while (i < days - 1 && x >= mid[i + 1]) i++;
        return i;
      };
      for (const [a, b] of iv) {
        if (a > mid[0]) perN[dayOf(a)]++;
        let x = a;
        while (x < b) {
          const i = dayOf(x);
          const end = Math.min(b, i === days - 1 ? b : mid[i + 1]);
          perMin[i] += (end - x) / 60000;
          x = end;
        }
      }
      return { iv, perMin, perN, last: iv.length ? iv[iv.length - 1] : null, open: onAt != null };
    }

    async _winArea(aid) {
      const t = this._t;
      const h = this._hass;
      const area = h.areas && h.areas[aid];
      if (!area) return;
      const { frame, body, token } = this._winShell('area', area.name || aid, t.winArea);
      frame.classList.add('ar');
      const run = (this._satCands || []).filter((c) => this._areaOf(c.entity) === aid).slice(0, 4);
      const lang = (h.locale && h.locale.language) || 'sk';
      const tm = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' });
      const dow = new Intl.DateTimeFormat(lang, { weekday: 'short' });
      const dm = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'numeric' });
      const DAYS = 10;
      const d0 = new Date();
      d0.setHours(0, 0, 0, 0);
      const mid = [];
      for (let i = DAYS - 1; i >= -1; i--) mid.push(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() - i).getTime());
      const stEl = el('div', 'arst');
      const grid = el('div', 'argrid');
      const watchSec = el('div', 'wsec');
      const lamps = el('div', 'arlamps');
      watchSec.append(el('div', 'wh', t.arWatch), lamps);
      body.append(stEl, grid, watchSec);
      let hist = null;
      const ids = run.map((c) => c.entity);
      const num = (v, d) => v.toFixed(d).replace('.', t === TEXT.sk ? ',' : '.');
      const when = (x) => {
        const d = new Date(x);
        const day = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
        const pre = day === mid[DAYS - 1] ? t.arTodayAt : day === mid[DAYS - 2] ? t.arYesterday : dm.format(d);
        return `${pre} ${tm.format(d)}`;
      };
      let last = '';
      const paint = () => {
        if (this._camToken !== token) return;
        const hs = this._hass;
        const now = Date.now();
        // ----- stráženie: kontrolky oblasti
        const rows = this._alertRows();
        const mine = [];
        (this._alerts || []).forEach((a, i) => {
          if (rows[i] && this._areaOf(a.entity) === aid) mine.push(rows[i]);
        });
        // stav domu sa mení niekoľkokrát za sekundu: okno sa prekreslí len pri zmene svojich údajov alebo po minúte
        const sig = [Math.floor(now / 60000), hist ? 1 : hist === false ? 2 : 0]
          .concat(ids.map((id) => { const x = hs.states[id]; return x ? `${x.state}@${x.last_changed}` : '-'; }), mine.map((r) => `${r.active}${r.level}${r.since}`)).join('|');
        if (sig === last) return;
        last = sig;
        const act = mine.filter((r) => r.active).sort((x, y) => LEVELS[y.level] - LEVELS[x.level]);
        stEl.className = `arst${act.length ? ` l-${act[0].level}` : ''}`;
        stEl.replaceChildren(el('span', 'd'), el('span', 'x', act.length ? act.map((r) => `${r.text}${r.since ? ` · ${this._since(r.since)}` : ''}`).join('  ·  ') : t.arOk(mine.length)));
        lamps.replaceChildren(...mine.map((r) => {
          const lp = el('span', r.active ? `arlamp on l-${r.level}` : 'arlamp');
          lp.append(el('i'), el('span', '', r.active ? r.text : r.label));
          return lp;
        }));
        watchSec.hidden = !mine.length;
        // ----- čo v oblasti beží
        grid.replaceChildren(...run.map((c) => {
          const st = hs.states[c.entity];
          const a = (st && st.attributes) || {};
          const name = c.name || this._satCfg.names[c.entity] || a.friendly_name || c.entity;
          const on = !!st && !unavailable(st) && AR_ON.has(st.state);
          const S = hist && hist[c.entity] ? this._areaStats(hist[c.entity], mid, now) : null;
          const since = S && S.open && S.last ? S.last[0] : st ? Date.parse(st.last_changed) : now;
          const min = Math.max(0, (now - since) / 60000);
          const over = on && c.lim > 0 && min >= c.lim;
          const card = el('div', `wxcard arc${on ? ' on' : ''}${over ? ' over' : ''}`);
          const head = el('div', 'arh');
          const chip = unavailable(st) ? t.noSignal : on ? `${over ? t.arLong : t.arRun} · ${min >= 1 ? this._dur(min) : t.justNow}` : t.arIdle;
          head.append(el('span', 'n', name), el('span', 'c', chip));
          card.append(head);
          if (!S) {
            card.append(el('div', 'arf', hist === false ? t.arNoHist : t.winLoading));
            return card;
          }
          const days = mid.length - 1;
          const total = S.perMin.reduce((x, y) => x + y, 0);
          const dense = total / days >= 120;
          // ----- dnes a posledný beh
          const f = el('div', 'arf');
          const tn = S.perN[days - 1];
          const tmn = S.perMin[days - 1];
          const b = el('b', '', dense ? `${num(tmn / 60, 1)} h` : `${tn}×`);
          f.append(`${t.arToday} `, b, dense ? ` · ${tn}×` : tn ? ` · ${Math.round(tmn)} min` : '');
          if (!dense && S.last) f.append(`   ·   ${t.arLast} ${when(S.last[0])}${S.open ? '' : `, ${Math.max(1, Math.round((S.last[1] - S.last[0]) / 60000))} min`}`);
          card.append(f);
          // ----- pás posledných 24 hodín
          card.append(el('div', 'ark', t.arDay));
          const t0 = now - 86400000;
          let svg = '';
          for (const [x, y] of S.iv) {
            if (y <= t0) continue;
            const l = (Math.max(x, t0) - t0) / 86400;
            const w = Math.max(3.2, (Math.min(y, now) - Math.max(x, t0)) / 86400);
            svg += `<rect class="on" x="${l.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="24"/>`;
          }
          const ax = el('div', 'arax');
          const first = new Date(t0);
          first.setMinutes(0, 0, 0);
          first.setHours(Math.ceil((first.getHours() + 1) / 6) * 6);
          for (let x = first.getTime(); x < now; x += 6 * 3600000) {
            const p = (x - t0) / 864000;
            if (p < 9 || p > 88) continue;
            svg += `<line class="tk" x1="${(p * 10).toFixed(1)}" y1="0" x2="${(p * 10).toFixed(1)}" y2="24"/>`;
            const lb = el('span', '', tm.format(new Date(x)));
            lb.style.left = `${p.toFixed(2)}%`;
            ax.append(lb);
          }
          ax.append(el('span', 'l', tm.format(new Date(t0))), el('span', 'r', t.arNow));
          const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          sv.setAttribute('class', 'arstripe');
          sv.setAttribute('viewBox', '0 0 1000 24');
          sv.setAttribute('preserveAspectRatio', 'none');
          sv.innerHTML = svg;
          card.append(sv, ax);
          // ----- stĺpce po dňoch: riedke behy počtom spustení, dlhé behy hodinami
          card.append(el('div', 'ark', dense ? t.arHours(days) : t.arStarts(days)));
          const vals = dense ? S.perMin.map((m) => m / 60) : S.perN;
          const max = Math.max(1, ...vals);
          const bars = el('div', 'arbars');
          vals.forEach((v, i) => {
            const col = el('div', `b${i === days - 1 ? ' td' : ''}${v ? '' : ' z'}`);
            const bar = el('i');
            bar.style.height = `${Math.round((v / max) * 62)}%`;
            col.append(el('span', 'v', v ? (dense ? num(v, 1) : String(v)) : ''), bar, el('span', 'd', dow.format(new Date(mid[i] + 43200000)).replace('.', '')));
            bars.append(col);
          });
          card.append(bars);
          return card;
        }));
        this._camDirty = true;
      };
      paint();
      this._winRefresh = paint;
      try {
        hist = ids.length ? await this._areaHistory(ids, mid) : {};
      } catch (e) {
        console.warn('hud-card: história oblasti', e);
        hist = false;
      }
      if (this._camToken !== token) return;
      paint();
    }

    async _winWeather(o) {
      const t = this._t;
      const entity = this._config.weather;
      const opt = o || {};
      const { frame, body, token } = this._winShell('weather', t.winWeather);
      frame.classList.add('wx');
      let daily = opt.daily;
      let hourly = opt.hourly;
      const pick = (r) => ((((r && r.response) || {})[entity]) || {}).forecast || [];
      const get = (type) => this._hass.callWS({ type: 'call_service', domain: 'weather', service: 'get_forecasts', service_data: { type }, target: { entity_id: entity }, return_response: true });
      const wait = el('div', 'wnote', t.winLoading);
      if (!daily) body.append(wait);
      try {
        const [d, h] = await Promise.all([daily ? null : get('daily'), hourly && hourly.length ? null : get('hourly').catch(() => null)]);
        if (d) daily = pick(d);
        if (h) hourly = pick(h);
      } catch (e) {
        console.warn('hud-card: predpoveď', e);
      }
      if (this._camToken !== token) return;
      wait.remove();
      const st = this._hass.states[entity];
      const a = (st && st.attributes) || {};
      const tr = this._config.translate || {};
      const word = (c) => tr[c] || c || '';
      const ok = (v) => v != null && v !== '' && !Number.isNaN(Number(v));
      const deg = (v) => (ok(v) ? `${Math.round(Number(v))}°` : '–');
      const num = (v, d) => (ok(v) ? Number(v).toFixed(d || 0).replace('.', ',') : '–');
      const icon = (c, cls) => {
        const i = el('span', cls || 'ic');
        i.innerHTML = wxIcon(c);
        return i;
      };
      const lang = (this._hass.locale && this._hass.locale.language) || 'sk';
      const tm = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' });
      const dow = new Intl.DateTimeFormat(lang, { weekday: 'short' });
      const days = (daily || []).filter((f) => f && !Number.isNaN(Date.parse(f.datetime))).slice(0, 7);
      if (opt.say) body.append(el('div', 'wxsay', opt.say));
      if (!days.length) {
        body.append(el('div', 'wnote', t.wxErr));
        this._camDirty = true;
        return;
      }
      const grid = el('div', 'wxgrid');
      const colA = el('div', 'wxcol');
      const colB = el('div', 'wxcol');
      grid.append(colA, colB);
      body.append(grid);
      const windUnit = a.wind_speed_unit || 'km/h';
      const arrow = (bearing) => {
        const i = el('span', 'ar');
        i.innerHTML = satIcon('<path d="M0 8V-8M-5-3 0-8l5 5"/>', WX_LINE);
        i.style.transform = `rotate(${(Number(bearing) + 180) % 360}deg)`;
        return i;
      };
      // ----- teraz: veľká teplota, stav a dnešný rozsah
      const card = el('div', 'wxcard wxnow');
      const ts = this._config.weather_temp && this._hass.states[this._config.weather_temp];
      const temp = ts && !unavailable(ts) ? Number(ts.state) : a.temperature;
      const cond = st ? st.state : days[0].condition;
      const cd = st && this._hass.formatEntityState && !tr[cond] ? this._hass.formatEntityState(st) : word(cond);
      const main = el('div', 'mn');
      const txt = el('div', 'tx');
      const rng = el('div', 'rg');
      rng.append(el('span', 'up', `▲ ${deg(days[0].temperature)}`), el('span', 'dw', `▼ ${deg(days[0].templow)}`));
      txt.append(el('div', 'cd', cd), rng);
      main.append(icon(cond), el('div', 'tp', deg(temp)), txt);
      card.append(main);
      // ----- údaje okolo: vlhkosť, vietor, tlak, zrážky, slnko
      const facts = el('div', 'wxfacts');
      const fact = (label, value, unit, extra) => {
        const d = el('div', 'wxf');
        const v = el('span', 'v', value);
        if (unit) v.append(el('small', '', ` ${unit}`));
        if (extra) v.append(extra);
        d.append(el('b', '', label), v);
        facts.append(d);
      };
      if (ok(a.humidity)) fact(t.wxHum, num(a.humidity), '%');
      if (ok(a.wind_speed)) {
        let extra = null;
        if (ok(a.wind_bearing)) {
          extra = el('span', 'dir');
          extra.append(arrow(a.wind_bearing), document.createTextNode(t.wxDirs[Math.round(Number(a.wind_bearing) / 45) % 8]));
        }
        fact(t.wxWindNow, num(a.wind_speed), windUnit, extra);
      }
      if (ok(a.pressure)) fact(t.wxPres, num(a.pressure), a.pressure_unit || 'hPa');
      fact(t.wxRainDay, num(Math.max(0, Number(days[0].precipitation) || 0), 1), a.precipitation_unit || 'mm');
      const sun = this._hass.states[this._config.sun || 'sun.sun'];
      const sunAt = (k) => (sun && sun.attributes && !Number.isNaN(Date.parse(sun.attributes[k])) ? tm.format(new Date(sun.attributes[k])) : '');
      if (sunAt('next_rising')) fact(t.wxRise, sunAt('next_rising'));
      if (sunAt('next_setting')) fact(t.wxSet, sunAt('next_setting'));
      card.append(facts);
      colA.append(card);
      // ----- najbližších 24 hodín: krivka teploty, zrážky po hodinách
      const nowMs = Date.now();
      const hrs = (hourly || []).filter((f) => f && Date.parse(f.datetime) >= nowMs - 3600000 && ok(f.temperature)).slice(0, 24);
      if (hrs.length >= 6) {
        const N = hrs.length;
        const tv = hrs.map((f) => Number(f.temperature));
        const max = Math.max(...tv);
        const min = Math.min(...tv);
        const span = Math.max(2, max - min);
        const yOf = (v) => 34 + ((max - v) / span) * 34;
        const xOf = (i) => ((i + 0.5) / N) * 1000;
        const pts = tv.map((v, i) => [xOf(i), yOf(v)]);
        // hladká krivka cez body (Catmull-Rom → Bézier)
        let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(2)}`;
        for (let i = 0; i < N - 1; i++) {
          const p0 = pts[Math.max(0, i - 1)];
          const p1 = pts[i];
          const p2 = pts[i + 1];
          const p3 = pts[Math.min(N - 1, i + 2)];
          d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(2)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(2)} ${p2[0].toFixed(1)} ${p2[1].toFixed(2)}`;
        }
        const rain = hrs.map((f) => Math.max(0, Number(f.precipitation) || 0));
        const rmax = Math.max(1.5, ...rain);
        const ticks = hrs.map((f, i) => (i % 3 === 0 ? `M${xOf(i).toFixed(1)} 24V86` : '')).join('');
        const bars = rain.map((r, i) => (r > 0 ? `<rect x="${(xOf(i) - 0.32 * (1000 / N)).toFixed(1)}" width="${(0.64 * (1000 / N)).toFixed(1)}" y="${(86 - Math.max(1.2, (r / rmax) * 11)).toFixed(2)}" height="${Math.max(1.2, (r / rmax) * 11).toFixed(2)}"/>` : '')).join('');
        const sec = el('div', 'wxcard');
        const cap = el('div', 'wxcap');
        cap.append(el('span', '', t.wxHours), el('span', 'lg', t.wxLegend));
        const ch = el('div', 'wxc');
        ch.innerHTML = `<svg class="a" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L${pts[N - 1][0].toFixed(1)} 86L${pts[0][0].toFixed(1)} 86Z"/></svg>`
          + `<svg class="l" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path class="tk" d="${ticks}"/><path class="bs" d="M0 86H1000"/>${bars}<path class="ln" d="${d}"/></svg>`;
        hrs.forEach((f, i) => {
          const dt = new Date(f.datetime);
          const x = `${((i + 0.5) / N) * 100}%`;
          if (i % 3 === 0) {
            const ic = icon(f.condition, 'ci');
            const lab = el('span', 'cv', deg(f.temperature));
            const dot = el('i', i === 0 ? 'cd now' : 'cd');
            const time = el('span', 'ct', i === 0 ? t.wxNow : tm.format(dt));
            ic.style.left = lab.style.left = dot.style.left = time.style.left = x;
            lab.style.top = dot.style.top = `${yOf(tv[i])}%`;
            ch.append(ic, dot, lab, time);
          }
          // polnoc: zvislá čiara s dňom, ktorý sa začína
          if (i > 0 && dt.getHours() === 0) {
            const m = el('span', 'cm', dow.format(dt).replace('.', ''));
            m.style.left = `${(i / N) * 100}%`;
            ch.append(m);
          }
        });
        sec.append(cap, ch);
        colA.append(sec);
      }
      // ----- najbližšie dni: rozsah teplôt na spoločnej stupnici, zrážky a vietor
      const today = new Date();
      const d0 = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
      const off = (f) => {
        const dd = new Date(f.datetime);
        return Math.round((new Date(dd.getFullYear(), dd.getMonth(), dd.getDate()).getTime() - d0) / 86400000);
      };
      const focus = new Set(Array.isArray(opt.focus) ? opt.focus : []);
      const all = [];
      for (const f of days) {
        if (ok(f.temperature)) all.push(Number(f.temperature));
        if (ok(f.templow)) all.push(Number(f.templow));
      }
      const gmax = Math.max(...all);
      const gmin = Math.min(...all);
      const gs = Math.max(1, gmax - gmin);
      const list = el('div', 'wxcard wxdays');
      const dcap = el('div', 'wxcap');
      dcap.append(el('span', '', t.wxDays), el('span', 'lg', `${t.wxRain} · ${t.wxWind(windUnit)}`));
      list.append(dcap);
      for (const f of days) {
        const k = off(f);
        const hi = Number(f.temperature);
        const lo = ok(f.templow) ? Number(f.templow) : hi;
        const row = el('div', focus.has(k) ? 'wxr on' : 'wxr');
        row.title = word(f.condition);
        const bar = el('span', 'br');
        const fill = el('i');
        fill.style.left = `${((lo - gmin) / gs) * 100}%`;
        fill.style.width = `${Math.max(4, ((hi - lo) / gs) * 100)}%`;
        fill.style.background = `linear-gradient(90deg,${wxTempCol(lo)},${wxTempCol(hi)})`;
        bar.append(fill);
        const r = Math.max(0, Number(f.precipitation) || 0);
        const rn = el('span', r > 0 ? 'rn' : 'rn no', r > 0 ? num(r, r < 10 ? 1 : 0) : '–');
        const wd = el('span', 'wd');
        if (ok(f.wind_bearing)) wd.append(arrow(f.wind_bearing));
        wd.append(document.createTextNode(num(f.wind_speed)));
        row.append(el('span', 'dn', k === 0 ? t.wxToday : k === 1 ? t.wxTomorrow : dow.format(new Date(f.datetime)).replace('.', '')), icon(f.condition),
          el('span', 'lo', ok(f.templow) ? deg(lo) : ''), bar, el('span', 'hi', deg(hi)), rn, wd);
        list.append(row);
      }
      colB.append(list);
      this._camDirty = true;
    }

    /* ---------- stavba ---------- */
    _build() {
      const c = this._config;
      const root = this.shadowRoot;
      this._abort();
      this._watch.clear();
      this._last = {};
      this._minute = [];
      root.textContent = '';

      if (c.height) this.style.setProperty('--hud-height', c.height);
      else this.style.removeProperty('--hud-height');
      // ručný odstup od okrajov obrazovky (pre prehliadač, ktorý výrez kamery ani lišty systému nehlási)
      for (const side of ['top', 'right', 'bottom', 'left']) {
        const v = c.insets && c.insets[side];
        if (v || v === 0) this.style.setProperty('--hud-inset-' + side, typeof v === 'number' ? v + 'px' : String(v));
        else this.style.removeProperty('--hud-inset-' + side);
      }
      const pal = this._palette();
      for (const k of Object.keys(THEME_VARS)) this.style.setProperty(THEME_VARS[k], pal[k]);

      const style = el('style');
      style.textContent = CSS;
      const hud = el('div', 'hud p-idle');
      hud.tabIndex = 0;
      hud.setAttribute('role', 'button');
      this._hud = hud;
      hud.classList.toggle('noglass', this._config.glass === false);

      // horná lišta: stavová hláška (ťuknutím sa otvorí prehľad)
      const top = el('header', 'top');
      const status = el('button', 'status l-ok');
      status.type = 'button';
      this._statusTxt = el('span', 'txt');
      this._quietEl = el('span', 'qm');
      this._quietEl.innerHTML = SAT_ICON.mute;
      this._quietEl.hidden = true;
      status.append(el('span', 'dot'), this._statusTxt, this._quietEl);
      // tlačidlo ručnej ponuky (druhá vrstva satelitov) pre toho, kto nehovorí
      const mb = el('button', 'mbtn');
      mb.type = 'button';
      mb.hidden = true;
      mb.setAttribute('aria-label', this._t.menuBtn);
      mb.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this._menuOn) return this._menuClose();
        if (this._camOpen || (this._phase !== 'idle' && this._phase !== 'error')) return;
        this._menuOpen();
      });
      this._menuBtn = mb;
      top.append(status, mb);
      this._statusEl = status;
      this._entsSeen = this._hass.entities;
      this._labelLv = this._scanLabels();
      this._alertSeen = new Map();
      this._alertTop = null;
      this._buildAlertList();
      this._minute.push(() => this._refreshStatus());
      this._minute.push(() => this._quietSync());
      this._quietSync();
      if (this._uaModel === undefined) {
        this._uaModel = '';
        try {
          const ud = navigator.userAgentData;
          if (ud && ud.getHighEntropyValues) ud.getHighEntropyValues(['model']).then((v) => { this._uaModel = (v && v.model) || ''; }).catch(() => {});
        } catch (e) { /* prehliadač model neprezradí */ }
      }
      status.addEventListener('click', (e) => {
        e.stopPropagation();
        this._openPanel();
      });

      // ľavá časť: deň, čas, dátum, vety
      const info = el('section', 'info');
      this._infoEl = info;
      const clock = el('div', 'clock');
      const day = el('div', 'day');
      const time = el('div', 'time');
      const date = el('div', 'date');
      clock.append(day, time, date);
      info.append(clock);
      this._minute.push((now) => {
        day.textContent = `${c.day_prefix ? c.day_prefix + ' ' : ''}${now.toLocaleDateString(this._lang, { weekday: 'long' })}`;
        time.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        date.textContent = c.date_style === 'numeric'
          ? `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()}`
          : now.toLocaleDateString(this._lang, { day: 'numeric', month: 'long', year: 'numeric' });
      });

      const lines = (c.lines || []).filter((l) => typeof l === 'string' && l.trim());
      const hset = c.holidays === false ? '' : typeof c.holidays === 'string' ? c.holidays : 'sk';
      if (lines.length || HOLIDAYS[hset]) {
        const box = el('div', 'lines');
        if (HOLIDAYS[hset]) {
          // sviatok: veta nad ostatnými, len v deň sviatku
          const row = el('div', 'line hol');
          const hb = el('b');
          row.append(document.createTextNode(`${this._t.holiday} `), hb, document.createTextNode('.'));
          row.hidden = true;
          const solo = !lines.length;
          if (solo) box.hidden = true;
          this._minute.push((now) => {
            const name = holidayOf(now || new Date(), hset);
            if (hb.textContent !== name) hb.textContent = name;
            row.hidden = !name;
            if (solo) box.hidden = !name;
          });
          box.append(row);
        }
        const REF = '[a-z_]+\\.[a-z0-9_]+(?::[A-Za-z0-9_]+)?';
        const RE = new RegExp(`\\{(${REF}(?:\\s*\\+\\s*${REF})*)(?:\\|([a-z0-9]+))?\\}`, 'g');
        for (const src of lines) {
          const row = el('div', 'line');
          let pos = 0;
          let m;
          RE.lastIndex = 0;
          while ((m = RE.exec(src))) {
            if (m.index > pos) row.append(document.createTextNode(src.slice(pos, m.index)));
            const b = el('b');
            const refs = m[1].split('+').map((r) => { const [id, attr] = r.trim().split(':'); return { id, attr }; });
            const filter = m[2];
            const avg = /^avg(\d)?$/.exec(filter || '');
            if (refs.length > 1 || avg) {
              // viac hodnôt spojených znakom + sa spriemeruje: |avg na jedno desatinné miesto, |avg0 na celé číslo
              const dec = avg && avg[1] != null ? Number(avg[1]) : 1;
              const paint = () => { b.textContent = this._avg(refs, dec); };
              for (const r of refs) this._bind(r.id, paint);
            } else {
              const { id, attr } = refs[0];
              const cal = !!attr && id.startsWith('calendar.');
              const paint = () => {
                const v = this._ref(id, attr, filter);
                b.textContent = v;
                b.className = attr || filter === 'plug' ? (filter === 'plug' ? 'warn' : '') : this._level(id);
                // kalendár dnes nič nemá (na sviatok nikto nemá meniny): celá veta sa skryje
                if (cal) {
                  b._blank = v === '';
                  row.hidden = Array.from(row.querySelectorAll('b')).some((x) => x._blank);
                }
              };
              this._bind(id, paint);
              if (filter === 'days') this._minute.push(paint);
            }
            row.append(b);
            pos = m.index + m[0].length;
          }
          if (pos < src.length) row.append(document.createTextNode(src.slice(pos)));
          box.append(row);
        }
        info.append(box);
      }

      if (c.countdowns && c.countdowns.entity) {
        // nadpis sa ukáže, až keď je pod ním čo ukázať
        if (c.countdowns.title) {
          const title = el('div', 'ctitle', String(c.countdowns.title));
          title.hidden = true;
          info.append(title);
        }
        const box = el('div', 'chips count');
        info.append(box);
        let first = true;
        this._minute.push((now) => {
          if (first || now.getMinutes() === 0) this._loadCountdowns(c.countdowns, box);
          first = false;
        });
      }

      const chipCfg = (c.chips || []).map(asEnt).filter((x) => x.entity);
      if (chipCfg.length) {
        const chips = el('div', 'chips');
        for (const cfg of chipCfg) {
          const chip = el('div', 'chip');
          const k = el('span', 'k');
          const v = el('span', 'v');
          chip.append(k, v);
          this._bind(cfg.entity, (st) => {
            k.textContent = cfg.name || (st && st.attributes.friendly_name) || cfg.entity;
            v.textContent = cfg.attribute ? this._ref(cfg.entity, cfg.attribute) : this._stateText(st);
          });
          chips.append(chip);
        }
        info.append(chips);
      }

      // pravá časť: entita a rozhovor
      const stage = el('section', 'stage');
      const wrap = el('div', 'orbwrap');
      const canvas = el('canvas');
      wrap.append(canvas);
      const talk = el('div', 'talk');
      this._phaseEl = el('div', 'phase');
      this._heardEl = el('div', 'heard');
      this._replyEl = el('div', 'reply hint');
      talk.append(this._phaseEl, this._heardEl, this._replyEl);
      this._talkEl = talk;
      this._pl = null;
      this._tk = null;
      this._talkOn = false;
      this._plKey = '';
      this._cvBox = '';
      this._satNear = false;
      this._satMute = false;
      stage.append(wrap, talk);
      this._satSetup(wrap);
      this._menuSetup();

      const main = el('div', 'main');
      main.append(info, stage);
      this._mainEl = main;
      this._stageEl = stage;
      const space = el('canvas', 'space');
      this._insEl = el('i', 'ins');
      hud.append(space, top, main);
      root.append(style, hud, this._insEl);

      this._orb = new Orb(canvas);
      this._orb.spaceC = space;
      this._syncColors();

      this._orb.effects = c.weather_effects !== false;
      // priestor: tieňovanie a tkanina (depth), slnko a mesiac na obežnej dráhe (sky)
      this._orb.depth = c.depth !== false;
      this._orb.sky = null;
      if (c.sky !== false && c.weather_effects !== false) {
        const sunId = c.sun || 'sun.sun';
        const skyUpdate = () => {
          const st = this._hass && this._hass.states[sunId];
          const now = new Date();
          let night;
          let elev = NaN;
          if (!unavailable(st)) {
            night = st.state === 'below_horizon';
            elev = Number(st.attributes.elevation);
          } else {
            // bez entity slnka sa deň odhadne z hodín
            const hh = now.getHours() + now.getMinutes() / 60;
            night = hh < 6.5 || hh >= 18.5;
          }
          const lat = this._hass && this._hass.config ? Number(this._hass.config.latitude) : 48;
          this._orb.sky = { night, low: night || !Number.isFinite(elev) ? 0 : clamp(1 - elev / 22, 0, 1), phase: hudMoonPhase(now), south: lat < 0 };
        };
        skyUpdate();
        this._bind(sunId, skyUpdate);
        this._minute.push(skyUpdate);
      }
      if (c.weather) {
        const icons = Object.assign({}, WEATHER_ICONS, c.weather_icons || {});
        const warm = Number(c.weather_warm != null ? c.weather_warm : 25);
        const hot = Math.max(warm + 1, Number(c.weather_hot != null ? c.weather_hot : 32));
        const coldAt = Number(c.weather_cold != null ? c.weather_cold : 0);
        const setTemp = (v) => {
          const n = Number(v);
          const ok = v != null && v !== '' && Number.isFinite(n);
          this._orb.heat = ok && n >= warm ? 0.4 + 0.6 * clamp((n - warm) / (hot - warm), 0, 1) : 0;
          this._orb.cold = ok && n <= coldAt ? 0.4 + 0.6 * clamp((coldAt - n) / 10, 0, 1) : 0;
        };
        this._bind(c.weather, (st) => {
          if (unavailable(st)) this._orb.setWeather(null, '');
          else this._orb.setWeather(st.state, c.weather_emoji === true ? icons[st.state] || '' : '', Number(st.attributes.cloud_coverage));
          if (!c.weather_temp) setTemp(st && st.attributes.temperature);
        });
        if (c.weather_temp) this._bind(c.weather_temp, (st) => setTemp(unavailable(st) ? null : st.state));
      }

      // kamery: na povel aj automaticky podľa spúšťačov
      this._fly = el('canvas', 'fly');
      this._fly.hidden = true;
      hud.append(this._fly);
      this._camAnim = null;
      this._camProg = 0;
      this._camGeo = null;
      this._camLayer = el('div', 'camlayer');
      this._camLayer.hidden = true;
      this._camLayer.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this._talkBusy()) return;
        this._closeCam();
      });
      /* Klávesnica na obrazovke zakryje spodok: okno s poľom, do ktorého sa píše, ide k hornému okraju a po dopísaní späť.
         Pohne sa, až keď je prst hore a ťuknutie dobehlo: inak by sa pole či tlačidlo pod prstom posunulo a ťuknutie by okno zavrelo. */
      const lay = this._camLayer;
      lay.addEventListener('pointerdown', () => { this._ptrDown = true; }, true);
      for (const k of ['pointerup', 'pointercancel']) lay.addEventListener(k, () => { this._ptrDown = false; }, true);
      const settle = (ms) => {
        clearTimeout(this._typeTo);
        this._typeTo = setTimeout(() => {
          if (this._ptrDown) return settle(ms);
          const on = !!this._typing();
          if (lay.classList.contains('typing') === on) return;
          lay.classList.toggle('typing', on);
          this._camDirty = true;
        }, ms);
      };
      lay.addEventListener('focusin', () => settle(120));
      lay.addEventListener('focusout', () => settle(300));
      hud.append(this._camLayer);

      this._cams = (c.cameras || []).map(asEnt).filter((x) => x.entity).map((x, i) => Object.assign({ number: i + 1 }, x));
      for (const cam of this._cams) {
        const triggers = [].concat(cam.trigger || []).filter(Boolean);
        for (const id of triggers) {
          const key = `${cam.entity}|${id}`;
          this._bind(id, (st) => {
            if (!st) return;
            const on = st.state === 'on';
            const prev = HUD_TRIG.get(key);
            HUD_TRIG.set(key, on);
            // okno sa otvorí pri zapnutí spúšťača, aj keď ho karta uvidí zapnutý hneď prvýkrát (tablet sa práve prebudil)
            if (!on || prev === true) return;
            if (this._camOpen && this._camCur === cam.entity) this._camExtend(cam, cam.title);
            else if (this._talkBusy()) this._talkNext = { cam, t: Date.now() };
            else this._openCam(cam, cam.title);
          });
        }
      }

      hud.addEventListener('pointerdown', () => {
        const a = this._config.assist || {};
        if (a.mode === 'dialog' || !Recorder.supported) return;
        try { Recorder.graph(); } catch (e) { /* ignore */ }
      }, { passive: true });
      hud.addEventListener('click', (e) => this._tmTap(e), true);
      hud.addEventListener('pointerdown', () => this._tmPrime(), { passive: true, capture: true });
      hud.addEventListener('click', (e) => {
        if (this._menuOn) {
          // ťuknutie mimo satelitu ponuku zavrie
          this._menuClose();
          return;
        }
        this._satCollapse();
        this._touch(e);
        this._tap();
      });
      hud.addEventListener('keydown', (e) => {
        if (e.target !== hud) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this._touch(null);
          this._tap();
        }
      });

      this._built = true;
      this._lastMinute = -1;
      this._setPhase('idle');
      this._showHint();
      this._refreshStatus();
      this._watchInfo();
      this._resize();
      this._onTick();
      this._orb.frame(0.016);
    }

    /* ---------- stavová hláška ---------- */
    /* Každá sledovaná entita má úroveň: info (len oznam), warn (upozornenie), alert (poplach).
       Hláška hore ukáže, čo je práve aktívne, a zafarbí sa podľa najvyššej úrovne. */
    /* entity, ktorým štítok v Home Assistantovi určuje stupeň (pri viacerých štítkoch platí najvyšší) */
    _scanLabels() {
      const c = this._config;
      const out = new Map();
      if (c.status_labels === false) return out;
      const byLabel = {};
      const map = Object.assign({}, LEVEL_LABELS, c.status_labels || {});
      for (const lv in map) if (LEVELS[lv] && map[lv]) byLabel[map[lv]] = lv;
      const ents = (this._hass && this._hass.entities) || {};
      for (const id in ents) {
        const ls = ents[id] && ents[id].labels;
        if (!ls || !ls.length) continue;
        let best = null;
        for (const l of ls) {
          const lv = byLabel[l];
          if (lv && (!best || LEVELS[lv] > LEVELS[best])) best = lv;
        }
        if (best) out.set(id, best);
      }
      return out;
    }

    /* zoznam sledovaných entít: najprv tie z nastavenia, potom ostatné so štítkom */
    _buildAlertList() {
      const list = (this._config.alerts || []).map(asEnt).filter((a) => a.entity);
      const seen = new Set(list.map((a) => a.entity));
      for (const id of this._labelLv.keys()) if (!seen.has(id)) list.push({ entity: id });
      this._alerts = list;
    }

    /* štítky sa zmenili za behu (napríklad ich správca priradil ďalšej entite) */
    _syncLabels() {
      this._entsSeen = this._hass.entities;
      const next = this._scanLabels();
      const sig = (m) => Array.from(m).map((x) => x.join('=')).sort().join(',');
      if (sig(next) === sig(this._labelLv || new Map())) return;
      this._labelLv = next;
      this._buildAlertList();
      this._refreshStatus();
    }

    _dur(min) {
      if (min < 60) return `${Math.floor(min)} min`;
      if (min < 1440) return `${Math.floor(min / 60)} h`;
      return `${Math.floor(min / 1440)} d`;
    }

    /* Každá sledovaná entita má stupeň: info (oznam), notice (upozornenie), serious (výstraha), alert (poplach).
       Stupeň určí štítok, inak nastavenie, inak typ entity. Upozornenie, ktoré trvá, prejde po čase na výstrahu. */
    _alertRows() {
      const t = this._t;
      const c = this._config;
      const escMin = c.escalate_minutes != null ? Number(c.escalate_minutes) : 30;
      const rows = [];
      for (const a of this._alerts || []) {
        const st = this._hass.states[a.entity];
        const dom = String(a.entity).split('.')[0];
        const dc = st && st.attributes.device_class;
        const level = this._labelLv.get(a.entity) || LEVEL_ALIAS[String(a.level || '').toLowerCase()]
          || (dom === 'alarm_control_panel' || dom === 'siren' || SAFETY.has(dc) ? 'alert' : CALM.has(dom) ? 'info' : 'notice');
        const label = a.label || (st && st.attributes.friendly_name) || a.name || a.entity;
        const row = { level, label, active: false, text: a.name || label, since: st && st.last_changed, state: '' };
        if (!st) row.state = t.missing;
        else if (unavailable(st)) {
          // výpadok senzora: pri výstrahe a poplachu sa hlási ako upozornenie, inde len na požiadanie
          const mode = String(a.unavailable || (LEVELS[level] >= 3 ? 'notice' : 'ignore')).toLowerCase();
          row.state = t.noSignal;
          if (mode !== 'ignore') {
            row.active = true;
            row.level = LEVEL_ALIAS[mode] || 'notice';
            row.text = `${label} ${t.noSignal}`;
          }
        } else {
          row.active = a.when != null ? [].concat(a.when).map(String).includes(st.state) : isActive(st);
          row.state = this._stateText(st);
          if (row.active && !a.name) row.text = dom === 'binary_sensor' && dc === 'problem' ? label : `${label}: ${String(row.state).toLowerCase()}`;
          if (row.active && row.level === 'notice') {
            // stupňovanie po čase
            const after = a.after != null ? Number(a.after) : escMin;
            const min = (Date.now() - new Date(st.last_changed).getTime()) / 60000;
            if (after > 0 && min >= after) {
              row.level = 'serious';
              row.dur = this._dur(min);
            }
          }
        }
        rows.push(row);
      }
      for (const e of this._tmEnds || []) rows.push({ level: 'notice', label: t.tmName, active: true, text: t.tmUpRow(e.name), since: e.since, state: '' });
      return rows;
    }

    _refreshStatus() {
      if (!this._statusEl || !this._hass || !this._alerts) return;
      const t = this._t;
      const c = this._config;
      const act = this._alertRows().filter((r) => r.active).sort((x, y) => LEVELS[y.level] - LEVELS[x.level]);
      const level = act.length ? act[0].level : 'ok';
      const text = act.length
        ? `${act.length > 1 ? `${t.count(act.length)}  ·  ` : ''}${act.map((r) => (r.dur ? `${r.text} ${r.dur}` : r.text)).join('  ·  ')}`
        : c.ok_text || t.ok;
      this._statusEl.className = `status l-${level}`;
      this._statusEl.setAttribute('aria-label', `${t.statusTitle}: ${text}`);
      this._statusTxt.textContent = text;
      this._hud.classList.toggle('l-alert', level === 'alert');
      const rank = LEVELS[level] || 0;
      const orb = this._orb;
      if (orb) {
        // nepokoj entity podľa najvyššieho stupňa
        const un = UNREST[level];
        const quiet = c.unrest === false || c.animations === false;
        orb.mood = un && !quiet ? un[0] : 0;
        orb.tint = un ? un[1] : 0;
        if (un) orb.moodKind = un[2];
        if (un && this._lvCol && this._lvCol[level]) orb.moodCol = this._lvCol[level];
        // pribudlo upozornenie, výstraha alebo poplach: entita sa krátko rozvlní
        if (this._alertTop != null && rank > this._alertTop && rank >= 2) orb.touch([0, 0, 1]);
      }
      this._alertTop = rank;
    }

    _since(iso) {
      const d = new Date(iso);
      if (!iso || Number.isNaN(d.getTime())) return '';
      const min = Math.floor((Date.now() - d.getTime()) / 60000);
      if (min < 1) return this._t.justNow;
      if (min < 60) return `${min} min`;
      const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      return d.toDateString() === new Date().toDateString() ? `${this._t.since} ${hm}` : `${this._t.since} ${d.getDate()}.${d.getMonth() + 1}. ${hm}`;
    }

    /* ---------- tichý režim: odpovede len písomne ----------
       Rozvrh z nastavenia (quiet: { from: '22:00', to: '07:00' }, quiet: false = bez rozvrhu). Ručné prepnutie sa pamätá
       na tomto zariadení a platí do najbližšej hranice rozvrhu; bez rozvrhu dovtedy, kým ho niekto neprepne späť. */
    _quietCfg() {
      const q = this._config.quiet;
      if (q === false) return null;
      const hm = (v, d) => {
        const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(v == null ? '' : v).trim());
        return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : d;
      };
      const o = q && typeof q === 'object' ? q : {};
      const from = hm(o.from, 22 * 60);
      const to = hm(o.to, 7 * 60);
      return from === to ? null : { from, to };
    }

    _quietAuto(d) {
      const c = this._quietCfg();
      if (!c) return false;
      const m = d.getHours() * 60 + d.getMinutes();
      return c.from < c.to ? m >= c.from && m < c.to : m >= c.from || m < c.to;
    }

    /* najbližšia hranica rozvrhu po čase d */
    _quietNext(d) {
      const c = this._quietCfg();
      if (!c) return null;
      let best = null;
      for (const m of [c.from, c.to]) {
        const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(m / 60), m % 60, 0, 0);
        if (x.getTime() <= d.getTime()) x.setDate(x.getDate() + 1);
        if (!best || x < best) best = x;
      }
      return best;
    }

    _quietMan(d) {
      if (this._quietM === undefined) {
        this._quietM = null;
        try {
          const o = JSON.parse(localStorage.getItem('hud-card-quiet') || 'null');
          if (o && typeof o.on === 'boolean') this._quietM = { on: o.on, until: Number(o.until) || 0 };
        } catch (e) { /* bez úložiska */ }
      }
      const o = this._quietM;
      if (o && o.until && d.getTime() >= o.until) {
        this._quietM = null;
        try { localStorage.removeItem('hud-card-quiet'); } catch (e) { /* bez úložiska */ }
        return null;
      }
      return o;
    }

    _quietOn(d) {
      const now = d || new Date();
      const o = this._quietMan(now);
      return o ? o.on : this._quietAuto(now);
    }

    /* kedy sa terajší stav sám zmení („7:00“), alebo '' keď sa sám nezmení */
    _quietUntil() {
      const now = new Date();
      const cur = this._quietOn(now);
      const o = this._quietMan(now);
      let t = now;
      for (let i = 0; i < 4; i++) {
        const nx = this._quietNext(t);
        if (!nx) return '';
        const st = o && (!o.until || nx.getTime() < o.until) ? o.on : this._quietAuto(nx);
        if (st !== cur) return `${nx.getHours()}:${String(nx.getMinutes()).padStart(2, '0')}`;
        t = nx;
      }
      return '';
    }

    _quietSet(on) {
      const now = new Date();
      const nx = this._quietNext(now);
      // voľba zhodná s rozvrhom nepotrebuje výnimku
      this._quietM = on === this._quietAuto(now) ? null : { on, until: nx ? nx.getTime() : 0 };
      try {
        if (this._quietM) localStorage.setItem('hud-card-quiet', JSON.stringify(this._quietM));
        else localStorage.removeItem('hud-card-quiet');
      } catch (e) { /* bez úložiska */ }
      this._quietSync();
    }

    _quietSync() {
      const on = this._quietOn();
      if (this._quietEl && this._quietEl.hidden === on) {
        this._quietEl.hidden = !on;
        this._quietEl.setAttribute('aria-label', this._t.quietName);
      }
      if (on !== this._quietWas) {
        const was = this._quietWas;
        this._quietWas = on;
        if (was !== undefined && this._svcQuiet) this._svcQuiet();
      }
    }

    /* ---------- obslužné okno (po ťuknutí na stavovú hlášku) ----------
       Hore len to, čo práve niečo hlási; zoznam všetkého stráženého sa rozbalí na požiadanie. Pod tým posledné udalosti
       za 24 hodín, oblasti so satelitmi len na pozeranie, tichý režim a hlasitosť, a obsluha tohto zariadenia. */
    _svcOpen() {
      return !!this._camOpen && this._winKind === 'service';
    }

    _openPanel() {
      this._winService();
    }

    _closePanel() {
      if (this._svcOpen()) this._closeCam();
    }

    /* hlasitosť hovorených odpovedí na tomto zariadení, 0 až 100 */
    _voiceVol() {
      if (this._vol == null) {
        this._vol = 100;
        try {
          const v = Number(localStorage.getItem('hud-card-voice-vol'));
          if (localStorage.getItem('hud-card-voice-vol') != null && Number.isFinite(v)) this._vol = clamp(Math.round(v), 0, 100);
        } catch (e) { /* bez úložiska */ }
      }
      return this._vol;
    }

    /* Zariadenie Fully Kiosk, na ktorom karta práve beží (podľa rozhrania Fully alebo podľa modelu v popise prehliadača),
       a jeho entita jasu obrazovky. Na inom zariadení (telefón) vráti null a jas sa neponúka. */
    _fullyBright() {
      const h = this._hass;
      if (!h || !h.devices || !h.entities) return null;
      const devs = Object.values(h.devices).filter((d) => d && (d.identifiers || []).some((i) => i && i[0] === 'fully_kiosk'));
      if (!devs.length) return null;
      let dev = null;
      try {
        const id = window.fully && window.fully.getDeviceId ? String(window.fully.getDeviceId()) : '';
        if (id) dev = devs.find((d) => d.identifiers.some((i) => i[0] === 'fully_kiosk' && String(i[1]) === id)) || null;
      } catch (e) { /* rozhranie Fully nie je zapnuté */ }
      if (!dev) {
        const ua = `${navigator.userAgent || ''} ${this._uaModel || ''}`;
        const hit = devs.filter((d) => d.model && String(d.model).length >= 4 && ua.includes(String(d.model)));
        if (hit.length === 1) dev = hit[0];
      }
      if (!dev) return null;
      const mine = Object.values(h.entities).filter((e) => e && e.device_id === dev.id && String(e.entity_id).startsWith('number.'));
      const ent = mine.find((e) => e.translation_key === 'screen_brightness')
        || mine.find((e) => /(screen_brightness|jas_obrazovky)$/.test(e.entity_id) && !/(screensaver|setric)/.test(e.entity_id));
      return ent && h.states[ent.entity_id] ? ent.entity_id : null;
    }

    /* čo sa dialo za posledných 24 hodín: skončené hlásenia a behy satelitov len na pozeranie, najnovšie prvé */
    async _svcEvents() {
      const now = Date.now();
      if (this._svcEv && now - this._svcEv.t < 60000) return this._svcEv.list;
      const t = this._t;
      const h = this._hass;
      const src = new Map();
      for (const a of this._alerts || []) if (h.states[a.entity]) src.set(a.entity, { alert: a });
      for (const c of this._satCands || []) if (c.ro && h.states[c.entity] && !src.has(c.entity)) src.set(c.entity, { sat: c });
      const ids = Array.from(src.keys());
      if (!ids.length) return (this._svcEv = { t: now, list: [] }).list;
      const from = now - 86400000;
      const res = await h.callWS({
        type: 'history/history_during_period', start_time: new Date(from).toISOString(), entity_ids: ids,
        minimal_response: true, no_attributes: true, significant_changes_only: false,
      });
      const list = [];
      for (const id of ids) {
        const x = src.get(id);
        const st = h.states[id];
        const dom = id.split('.')[0];
        const dc = st.attributes.device_class;
        const on = (v) => v !== 'unavailable' && v !== 'unknown' && (x.alert ? (x.alert.when != null ? [].concat(x.alert.when).map(String).includes(v) : ACTIVE.has(v)) : AR_ON.has(v));
        const label = x.alert ? (x.alert.label || st.attributes.friendly_name || x.alert.name || id) : (x.sat.name || (this._satCfg && this._satCfg.names[id]) || st.attributes.friendly_name || id);
        const text = (v) => {
          if (x.alert && x.alert.name) return x.alert.name;
          if (dom === 'binary_sensor' && dc === 'problem') return label;
          if (x.sat) return `${label}: ${t.arRun.toLowerCase()}`;
          let say = v;
          try { if (h.formatEntityState) say = h.formatEntityState(st, v); } catch (e) { /* staršia verzia HA */ }
          return `${label}: ${String(say).toLowerCase()}`;
        };
        const mine = [];
        let at = null;
        let was = '';
        for (const r of (res && res[id]) || []) {
          const v = r.s != null ? r.s : r.state;
          const tm = r.lu != null ? r.lu * 1000 : r.lc != null ? r.lc * 1000 : Date.parse(r.last_changed || r.last_updated);
          if (!Number.isFinite(tm)) continue;
          if (on(v)) {
            if (at == null) {
              at = Math.max(tm, from);
              was = v;
            }
          } else if (at != null) {
            if (tm - at >= 20000) mine.push({ t0: at, t1: tm, text: text(was) });
            at = null;
          }
        }
        // čo ešte trvá, je hore medzi upozorneniami; čo sa deje stále dookola (dúchadlo), by zoznam zahltilo
        if (mine.length <= 6) list.push(...mine);
      }
      list.sort((a, b) => b.t1 - a.t1);
      const d0 = new Date();
      d0.setHours(0, 0, 0, 0);
      const hm = (x) => { const d = new Date(x); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
      for (const e of list) {
        const min = (e.t1 - e.t0) / 60000;
        e.when = `${e.t0 >= d0.getTime() ? t.svcToday : t.svcYday} ${hm(e.t0)} · ${min < 1 ? t.svcShort : this._dur(min)}`;
      }
      this._svcEv = { t: now, list };
      return list;
    }

    /* ---------- prístup AI: voľba „Len na čítanie“ servera MCP ----------
       Čo smú AI aplikácie (Claude) v dome meniť, určuje voľba read_only integrácie mcp_server. Nemá entitu ani akciu,
       mení sa formulárom nastavení integrácie, ktorý smie otvoriť len správca. Karta ho otvorí, prečíta alebo prepne
       jedinú hodnotu a ostatné polia vráti tak, ako ich dostala. Inému účtu sa prepínač vôbec neukáže. */
    _mcpCan() {
      const h = this._hass;
      return !!(h && h.user && h.user.is_admin && typeof h.callApi === 'function');
    }

    _mcpDrop(id) {
      try {
        const p = this._hass.callApi('DELETE', `config/config_entries/options/flow/${id}`);
        if (p && p.catch) p.catch(() => {});
      } catch (e) { /* formulár zanikne sám */ }
    }

    async _mcpForm() {
      const h = this._hass;
      if (!this._mcpCan()) return null;
      if (!this._mcpEntry) {
        const list = await h.callWS({ type: 'config_entries/get', domain: 'mcp_server' });
        const e = (Array.isArray(list) ? list : []).find((x) => x && x.domain === 'mcp_server' && x.state === 'loaded' && x.supports_options !== false);
        if (!e) return null;
        this._mcpEntry = e.entry_id;
      }
      const form = await h.callApi('POST', 'config/config_entries/options/flow', { handler: this._mcpEntry });
      if (!form || !form.flow_id) return null;
      const fields = form.type === 'form' && Array.isArray(form.data_schema) ? form.data_schema.filter((f) => f && typeof f.name === 'string') : [];
      const val = (f) => (f.description && f.description.suggested_value !== undefined ? f.description.suggested_value : f.default);
      const ro = fields.find((f) => f.name === 'read_only');
      if (!ro || typeof val(ro) !== 'boolean') {
        // iná verzia HA, než akú karta pozná: nič nehádať
        this._mcpDrop(form.flow_id);
        return null;
      }
      return { id: form.flow_id, fields, val, on: val(ro) };
    }

    /* Čo AI aplikácia na hlavnej adrese servera MCP (/api/mcp) práve naozaj dostane: all = počet nástrojov, write = koľko z nich
       niečo mení. Home Assistant zoznam skladá pri každej požiadavke nanovo, takže odpoveď platí hneď po prepnutí. */
    async _mcpTools() {
      const res = await this._hass.callApi('POST', 'mcp', { jsonrpc: '2.0', id: 1, method: 'tools/list' }, { Accept: 'application/json' });
      const list = res && res.result && Array.isArray(res.result.tools) ? res.result.tools : null;
      if (!list) throw new Error('mcp: zoznam nástrojov nie je dostupný');
      let write = 0;
      for (const x of list) if (!(x && x.annotations && x.annotations.readOnlyHint === true)) write++;
      return { all: list.length, write };
    }

    /* true = len na čítanie, false = AI smie meniť, null = nedá sa zistiť.
       Prvý raz sa formulárom overí, že voľba v tejto verzii HA vôbec je; potom stačí jedna požiadavka na zoznam nástrojov. */
    async _mcpRead() {
      if (this._mcpRo && Date.now() - this._mcpRo.t < 15000) return this._mcpRo.on;
      if (!this._mcpCan()) return null;
      let formOn = null;
      if (!this._mcpHas) {
        const f = await this._mcpForm();
        if (!f) return null;
        this._mcpDrop(f.id);
        this._mcpHas = true;
        formOn = f.on;
      }
      let n = null;
      try { n = await this._mcpTools(); } catch (e) { /* hlavná adresa neodpovedá: rozhodne formulár */ }
      if (!n && formOn == null) {
        const f = await this._mcpForm();
        if (!f) return null;
        this._mcpDrop(f.id);
        formOn = f.on;
      }
      // rozhoduje účinok: keď AI nedostane nič, čím by menila, je to len na čítanie
      const on = n ? n.write === 0 : formOn;
      this._mcpRo = n ? { t: Date.now(), on, all: n.all, write: n.write } : { t: Date.now(), on };
      return on;
    }

    async _mcpSet(on) {
      this._mcpRo = null;
      const f = await this._mcpForm();
      if (!f) throw new Error('mcp: formulár nie je dostupný');
      if (f.on === on) this._mcpDrop(f.id);
      else {
        const data = {};
        for (const x of f.fields) {
          const v = f.val(x);
          if (v !== undefined) data[x.name] = v;
        }
        data.read_only = on;
        let res;
        try {
          res = await this._hass.callApi('POST', `config/config_entries/options/flow/${f.id}`, data);
        } catch (e) {
          this._mcpDrop(f.id);
          throw e;
        }
        if (!res || res.type !== 'create_entry') {
          if (res && res.flow_id) this._mcpDrop(res.flow_id);
          throw new Error('mcp: Home Assistant zmenu neprijal');
        }
      }
      this._mcpHas = true;
      // Overenie účinku: čo AI teraz naozaj dostane. Po zmene sa server MCP načítava znova a chvíľu neodpovedá, preto pár pokusov.
      let n = null;
      for (let i = 0; i < 6 && !n; i++) {
        try {
          n = await this._mcpTools();
        } catch (e) {
          await new Promise((r) => setTimeout(r, 350));
        }
      }
      if (!n) {
        // zoznam sa prečítať nedá: platí to, čo Home Assistant práve prijal
        this._mcpRo = { t: Date.now(), on };
        return on;
      }
      const eff = n.write === 0;
      this._mcpRo = { t: Date.now(), on: eff, all: n.all, write: n.write };
      if (eff !== on) throw new Error('mcp: zmena sa v zozname nástrojov neprejavila');
      return eff;
    }

    /* entita aktualizácie tejto karty v obchode HA (Marketplace, staršie HACS) */
    _updEntity() {
      const st = this._hass.states;
      if (st['update.hud_card']) return 'update.hud_card';
      for (const k of Object.keys(st)) if (k.startsWith('update.') && /hud[-_ ]?card/i.test(`${k} ${st[k].attributes.title || ''} ${st[k].attributes.release_url || ''}`)) return k;
      return '';
    }

    /* verzia karty na tomto zariadení a či už Home Assistant nemá novšiu (stačí načítať znova) */
    _svcVersion() {
      const t = this._t;
      const st = this._hass.states;
      const id = this._updEntity();
      const inst = id ? String(st[id].attributes.installed_version || '').replace(/^v/i, '') : '';
      const newer = !!inst && verCmp(inst, VERSION) > 0;
      return { old: newer, text: `${t.svcVer(VERSION)}${newer ? ` · ${t.svcOld(inst)}` : inst ? ` · ${t.svcCurrent}` : ''}` };
    }

    _pageReload() {
      window.location.reload();
    }

    _updCan() {
      const h = this._hass;
      return !!(h && h.user && h.user.is_admin && typeof h.callWS === 'function' && typeof h.callService === 'function' && this._updEntity());
    }

    /* Aktualizácia karty jedným ťuknutím (len správca). Obchod HA si údaje o repozitári obnovuje len občas, preto sa najprv vyžiada
       obnovenie (to isté, čo v obchode „Aktualizovať informácie“), potom sa porovnajú verzie a novšia sa nainštaluje akciou
       update.install. Výsledok sa overí z obchodu: akcia pri neznámej entite chybu nehlási.
       step(kind, version) hlási priebeh; vracia { done: 'installed' | 'current' | 'reload', version }. */
    async _cardUpdate(step) {
      const h = this._hass;
      const id = this._updEntity();
      const bare = (v) => String(v == null ? '' : v).replace(/^v/i, '');
      if (!id) throw new Error('store');
      const reg = await h.callWS({ type: 'config/entity_registry/get', entity_id: id });
      const repo = reg && reg.unique_id != null ? String(reg.unique_id) : '';
      const dom = reg && (reg.platform === 'marketplace' || reg.platform === 'hacs') ? reg.platform : '';
      if (!repo || !dom) throw new Error('store');
      step('check');
      await h.callWS({ type: `${dom}/repository/refresh`, repository: repo });
      const info = async () => {
        try {
          const r = await h.callWS({ type: `${dom}/repository/info`, repository_id: repo });
          if (r && r.installed_version != null && r.available_version != null) return { inst: String(r.installed_version), avail: String(r.available_version) };
        } catch (e) { /* obchod príkaz nepozná: stačia atribúty entity */ }
        const a = (this._hass.states[id] || {}).attributes || {};
        return { inst: String(a.installed_version || ''), avail: String(a.latest_version || '') };
      };
      const v = await info();
      if (!v.inst || !v.avail) throw new Error('store');
      // novšia v obchode nie je (staršiu karta sama neinštaluje): ostáva zistiť, či toto zariadenie nebeží na staršej
      if (verCmp(bare(v.avail), bare(v.inst)) <= 0) return { done: verCmp(bare(v.inst), VERSION) > 0 ? 'reload' : 'current', version: bare(v.inst) };
      step('install', bare(v.avail));
      await h.callService('update', 'install', { entity_id: id, version: v.avail });
      for (let i = 0; i < 20; i++) {
        const now = await info();
        if (bare(now.inst) === bare(v.avail)) return { done: 'installed', version: bare(v.avail) };
        await new Promise((r) => setTimeout(r, 500));
      }
      throw new Error('verify');
    }

    _winService() {
      const t = this._t;
      if (this._menuOn) this._menuClose();
      const { body, token } = this._winShell('service', t.svcTitle, '');
      body.classList.add('svc');
      const grid = el('div', 'svcg');
      const A = el('div', 'svcol');
      const B = el('div', 'svcol');
      grid.append(A, B);
      body.append(grid);
      const live = () => this._camToken === token;
      const hmOf = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };

      // ----- upozornenia: len to, čo práve niečo hlási
      const secA = this._winSec(A, t.svcAlerts);
      const boxA = el('div', 'svlist');
      secA.append(boxA);
      let open = false;
      let sigA = '';
      const alerts = () => {
        const rows = this._alertRows();
        const act = rows.filter((r) => r.active).sort((x, y) => LEVELS[y.level] - LEVELS[x.level]);
        const sig = `${open}|${Math.floor(Date.now() / 60000)}|${rows.map((r) => `${r.active ? 1 : 0}${r.level}${r.text}${r.active ? r.since : r.state}`).join('|')}`;
        if (sig === sigA) return;
        sigA = sig;
        const out = [];
        const more = el('button', 'svmore', `${t.svcWatch(rows.length)} ${open ? '‹' : '›'}`);
        more.type = 'button';
        more.setAttribute('aria-expanded', String(open));
        more.addEventListener('click', (e) => {
          e.stopPropagation();
          open = !open;
          alerts();
          this._camDirty = true;
        });
        for (const r of act) {
          const row = el('div', `svrow on l-${r.level}`);
          row.append(el('span', 'd'), el('span', 'n', r.text), el('span', 's', this._since(r.since)));
          out.push(row);
        }
        if (!act.length) {
          const okRow = el('div', 'svok');
          okRow.append(el('span', 'd'), el('span', '', rows.length ? t.svcOk : t.noWatch));
          if (rows.length) okRow.append(more);
          out.push(okRow);
        } else if (rows.length > act.length) {
          more.classList.add('alone');
          out.push(more);
        }
        if (open) {
          for (const r of rows) {
            if (r.active) continue;
            const row = el('div', 'svrow');
            row.append(el('span', 'd'), el('span', 'n', r.label), el('span', 's', r.state));
            out.push(row);
          }
        }
        boxA.replaceChildren(...out);
      };

      // ----- posledné udalosti
      const secE = this._winSec(A, t.svcEvents);
      const boxE = el('div', 'svlist');
      boxE.append(el('div', 'svnote', t.winLoading));
      secE.append(boxE);
      this._svcEvents().then((list) => {
        if (!live()) return;
        if (!list.length) boxE.replaceChildren(el('div', 'svnote', t.svcNoEvents));
        else {
          boxE.replaceChildren(...list.slice(0, 5).map((e) => {
            const row = el('div', 'svrow');
            row.append(el('span', 'd'), el('span', 'n', e.text), el('span', 's', e.when));
            return row;
          }));
        }
        this._camDirty = true;
      }).catch((e) => {
        console.warn('hud-card: posledné udalosti', e);
        if (live()) boxE.replaceChildren(el('div', 'svnote', t.svcEvErr));
      });

      // ----- oblasti so satelitmi len na pozeranie (napríklad Čistička): stav v riadkoch a vstup do prehľadu
      const boxR = el('div', 'svcol');
      A.append(boxR);
      let sigR = '';
      const areas = () => {
        const hs = this._hass;
        const list = this._areaList();
        const rows = this._alertRows();
        const now = Date.now();
        const sig = `${Math.floor(now / 60000)}|${list.map((a) => a.run.map((c) => { const x = hs.states[c.entity]; return x ? `${x.state}@${x.last_changed}` : '-'; }).join(',')).join('|')}|${rows.map((r) => (r.active ? r.text : '')).join('')}`;
        if (sig === sigR) return;
        sigR = sig;
        boxR.replaceChildren(...list.map((a) => {
          const sec = el('div', 'wsec');
          sec.append(el('div', 'wh', a.name));
          const tile = el('button', 'svtile');
          tile.type = 'button';
          const tx = el('span', 't');
          for (const c of a.run.slice(0, 4)) {
            const st = hs.states[c.entity];
            const name = c.name || this._satCfg.names[c.entity] || (st && st.attributes.friendly_name) || c.entity;
            const on = !!st && !unavailable(st) && AR_ON.has(st.state);
            const min = st ? Math.max(0, (now - Date.parse(st.last_changed)) / 60000) : 0;
            const over = on && c.lim > 0 && min >= c.lim;
            const line = el('span');
            const say = el(on ? 'em' : 'span', over ? 'w' : '', !st || unavailable(st) ? t.noSignal : on ? (over ? t.arLong : t.arRun).toLowerCase() : t.arIdle.toLowerCase());
            line.append(el('b', '', name), ' · ', say);
            if (st && !unavailable(st)) line.append(on ? ` · ${min >= 1 ? this._dur(min) : t.justNow}` : ` · ${t.svcSince(hmOf(st.last_changed))}`);
            tx.append(line);
          }
          const act = [];
          (this._alerts || []).forEach((x, i) => {
            if (rows[i] && rows[i].active && this._areaOf(x.entity) === a.id) act.push(rows[i].text);
          });
          if (act.length) tx.append(el('span', 'w', act.join(' · ')));
          tile.append(tx, el('span', 'go', `${t.svcOverview} ›`));
          tile.setAttribute('aria-label', t.arOpen(a.name));
          tile.addEventListener('click', (e) => {
            e.stopPropagation();
            this._winArea(a.id);
          });
          sec.append(tile);
          return sec;
        }));
      };

      // ----- hlas: tichý režim a hlasitosť odpovedí
      const secV = this._winSec(B, t.svcVoice);
      const sw = el('button', 'svsw');
      sw.type = 'button';
      sw.setAttribute('role', 'switch');
      const swT = el('span', 't');
      const swN = el('b', '', t.quietName);
      const swS = el('i');
      swT.append(swN, swS);
      sw.append(swT, el('span', 'sw'));
      const quiet = () => {
        const on = this._quietOn();
        const hm = this._quietUntil();
        sw.classList.toggle('on', on);
        sw.setAttribute('aria-checked', String(on));
        swS.textContent = on ? t.quietOn(hm) : t.quietOff(hm);
      };
      sw.addEventListener('click', (e) => {
        e.stopPropagation();
        this._quietSet(!this._quietOn());
        quiet();
      });
      const slider = (label, value, onInput, onDone, min = 0) => {
        const row = el('label', 'svsl');
        const inp = el('input');
        inp.type = 'range';
        inp.min = String(min);
        inp.max = '100';
        inp.step = '5';
        inp.setAttribute('aria-label', label);
        const out = el('span');
        const show = (v) => {
          inp.style.setProperty('--p', `${v}%`);
          out.textContent = `${Math.round(v)} %`;
        };
        inp.value = String(value);
        show(value);
        inp.addEventListener('input', () => {
          show(Number(inp.value));
          this._winTouch();
          if (onInput) onInput(Number(inp.value));
        });
        inp.addEventListener('change', () => onDone && onDone(Number(inp.value)));
        inp.addEventListener('click', (e) => e.stopPropagation());
        row.append(el('b', '', label), inp, out);
        row.addEventListener('click', (e) => e.stopPropagation());
        row._set = (v) => {
          inp.value = String(v);
          show(v);
        };
        row._inp = inp;
        return row;
      };
      const vol = slider(t.svcVol, this._voiceVol(), (v) => {
        this._vol = v;
        if (this._audio) { try { this._audio.volume = v / 100; } catch (e) { /* zariadenie hlasitosť zvuku nemení */ } }
      }, (v) => {
        try { localStorage.setItem('hud-card-voice-vol', String(v)); } catch (e) { /* bez úložiska */ }
      });
      secV.append(sw, vol);

      // ----- toto zariadenie: jas (len tablet s Fully Kiosk), načítať znova, menu HA, verzia a výkon
      const secD = this._winSec(B, t.svcDevice);
      const bid = this._fullyBright();
      let bright = null;
      let brT = 0;
      let brLast = 0;
      if (bid) {
        const bst = () => this._hass.states[bid];
        const max = () => Number((bst() && bst().attributes.max) || 255) || 255;
        const pct = () => clamp(Math.round((Number(bst() && bst().state) / max()) * 100), 5, 100);
        const send = (v) => {
          brLast = Date.now();
          const p = this._hass.callService('number', 'set_value', { entity_id: bid, value: Math.round((v / 100) * max()) });
          if (p && p.catch) p.catch((e) => console.warn('hud-card: jas', e));
        };
        bright = slider(t.svcBright, Number.isFinite(pct()) ? pct() : 50, (v) => {
          // počas ťahania najviac štyri povely za sekundu
          clearTimeout(brT);
          brT = setTimeout(() => send(v), Math.max(0, 250 - (Date.now() - brLast)));
        }, (v) => {
          clearTimeout(brT);
          send(v);
        }, 5);
        bright._pct = pct;
        secD.append(bright);
      }
      const foot = el('div', 'svfoot');
      const reload = el('button', 'wbtn ghost', t.svcReload);
      reload.type = 'button';
      reload.addEventListener('click', (e) => {
        e.stopPropagation();
        reload.classList.add('hot');
        this._pageReload();
      });
      const hidden = !!this._kioskOn;
      const menu = el('button', 'wbtn ghost', hidden ? t.svcMenuShow : t.svcMenuHide);
      menu.type = 'button';
      menu.addEventListener('click', (e) => {
        e.stopPropagation();
        this._closeCam();
        this._kioskMenu(hidden, true);
      });
      foot.append(reload, menu);
      const ver = el('div', 'svver');
      let updMsg = '';
      let updWarn = false;
      let updT = 0;
      const version = () => {
        const v = this._svcVersion();
        const txt = updMsg || `${v.text} · ${this._perfText()}`;
        if (ver.textContent !== txt) ver.textContent = txt;
        ver.classList.toggle('old', updMsg ? updWarn : v.old);
        reload.classList.toggle('hot', v.old);
      };
      // ----- aktualizácia karty: len správca a len keď je karta z obchodu HA
      if (this._updCan()) {
        const upd = el('button', 'wbtn ghost', t.updBtn);
        upd.type = 'button';
        let updBusy = false;
        const say = (txt, warn, hold) => {
          clearTimeout(updT);
          updMsg = txt;
          updWarn = !!warn;
          if (hold) updT = setTimeout(() => {
            updMsg = '';
            if (live()) version();
          }, hold);
          if (live()) version();
        };
        upd.addEventListener('click', (e) => {
          e.stopPropagation();
          this._winTouch();
          if (updBusy) return;
          updBusy = true;
          upd.classList.add('busy');
          upd.setAttribute('aria-busy', 'true');
          this._cardUpdate((kind, v) => {
            this._winTouch();
            say(kind === 'install' ? t.updInstall(v) : t.updCheck);
          }).then((r) => {
            if (r.done === 'current') {
              say(t.updCurrent(r.version), false, 7000);
              return;
            }
            // nová verzia začne platiť až po načítaní stránky, aj keby okno medzitým niekto zavrel
            say(r.done === 'installed' ? t.updDone(r.version) : t.updReload(r.version));
            setTimeout(() => this._pageReload(), 1500);
          }).catch((err) => {
            console.warn('hud-card: aktualizácia karty', err);
            const why = err instanceof Error ? (err.message === 'store' ? t.updNoStore : err.message === 'verify' ? t.updVerify : '') : String((err && err.message) || '').split('\n')[0].slice(0, 140);
            say(t.updFail(why), true, 10000);
          }).then(() => {
            updBusy = false;
            upd.classList.remove('busy');
            upd.removeAttribute('aria-busy');
          });
        });
        foot.append(upd);
      }
      secD.append(foot, ver);

      // ----- prístup AI: len správca; sekcia pribudne, až keď Home Assistant povie, čo práve platí
      if (this._mcpCan()) {
        let aiOn = null;
        let aiBusy = false;
        let aiAsk = 0;
        let aiAskT = 0;
        let aiMsg = '';
        const ai = el('button', 'svsw svai');
        ai.type = 'button';
        ai.setAttribute('role', 'switch');
        const aiT = el('span', 't');
        const aiS = el('i');
        aiT.append(el('b', '', t.aiName), aiS);
        ai.append(aiT, el('span', 'sw'));
        const aiN = el('div', 'svain');
        const asking = () => aiAsk > 0 && Date.now() - aiAsk <= 8000;
        const paint = () => {
          ai.classList.toggle('on', !!aiOn);
          ai.classList.toggle('ask', asking() && !aiBusy);
          ai.classList.toggle('busy', aiBusy);
          ai.classList.toggle('err', !!aiMsg && !aiBusy);
          ai.setAttribute('aria-checked', String(!!aiOn));
          ai.setAttribute('aria-busy', String(aiBusy));
          aiS.textContent = aiBusy ? t.aiBusy : aiMsg || (asking() ? t.aiAsk : aiOn ? t.aiOn : t.aiOff);
          // keď AI smie meniť: čo platí v HA a kedy to uvidí Claude
          const note = aiOn === false && !aiBusy ? t.aiNoteOff(this._mcpRo) : '';
          if (aiN.textContent !== note) {
            aiN.textContent = note;
            this._camDirty = true;
          }
        };
        ai.addEventListener('click', (e) => {
          e.stopPropagation();
          this._winTouch();
          if (aiBusy || aiOn == null) return;
          if (aiOn) {
            // vypnúť = vrátiť AI právo meniť veci v dome: až na druhé, rozvážne ťuknutie
            if (!asking()) {
              aiAsk = Date.now();
              aiMsg = '';
              clearTimeout(aiAskT);
              aiAskT = setTimeout(() => {
                aiAsk = 0;
                if (live()) paint();
              }, 8000);
              paint();
              return;
            }
            if (Date.now() - aiAsk < 700) return;
          }
          const want = !aiOn;
          aiAsk = 0;
          clearTimeout(aiAskT);
          aiBusy = true;
          aiMsg = '';
          paint();
          this._mcpSet(want).then((on) => {
            aiOn = on;
          }).catch((err) => {
            console.warn('hud-card: prístup AI', err);
            // čo naozaj platí, povedalo overenie
            if (this._mcpRo && typeof this._mcpRo.on === 'boolean') aiOn = this._mcpRo.on;
            aiMsg = t.aiFail;
            setTimeout(() => {
              aiMsg = '';
              if (live()) paint();
            }, 5000);
          }).then(() => {
            aiBusy = false;
            if (live()) paint();
          });
        });
        this._mcpRead().then((on) => {
          if (!live() || on == null) return;
          aiOn = on;
          const secAI = this._winSec(B, t.aiTitle);
          secAI.append(ai, aiN);
          paint();
          this._camDirty = true;
        }).catch((err) => console.warn('hud-card: prístup AI', err));
      }

      alerts();
      areas();
      quiet();
      version();
      this._svcTick = () => {
        if (!live()) {
          this._svcTick = null;
          return;
        }
        version();
      };
      this._svcQuiet = () => (live() ? quiet() : (this._svcQuiet = null));
      this._winRefresh = () => {
        if (!live()) return;
        alerts();
        areas();
        // jas zmenený inde (iný panel, automatizácia) sa prejaví aj tu, ale nie počas ťahania
        if (bright && Date.now() - brLast > 3000 && document.activeElement !== bright._inp && this.shadowRoot.activeElement !== bright._inp) {
          const p = bright._pct();
          if (Number.isFinite(p) && String(p) !== bright._inp.value) bright._set(p);
        }
      };
      this._camDirty = true;
    }

    /* ---------- rozhovor ---------- */
    _setPhase(phase) {
      this._phase = phase;
      // otázka o časovači platí, len kým rozhovor trvá
      if (phase === 'idle' || phase === 'error') this._tmDlg = null;
      // mikrofón sa ešte len zapína: entita aj nápis počkajú, „Počúvam“ je pokyn hovoriť
      const wait = phase === 'listening' && this._micLive === false;
      const vis = wait ? 'idle' : phase;
      if (this._orb) this._orb.phase = vis;
      const fail = this._mood === 'fail' && phase !== 'listening' && phase !== 'thinking';
      if (this._hud) {
        this._hud.className = this._hud.className.replace(/\bp-\w+/, `p-${vis}`);
        this._hud.classList.toggle('m-fail', fail);
      }
      if (this._phaseEl) this._phaseEl.textContent = fail && phase !== 'error' ? this._t.deny : wait ? this._t.micWait : this._t[phase] || phase;
      // otvorená ponuka si drží svoj nápis
      if (this._menuOn && this._phaseEl && (phase === 'idle' || phase === 'error')) this._phaseEl.textContent = this._t.menuPhase;
      this._refit();
      this._menuBtnSync();
    }

    /* dotyk rozvlní guľu od miesta, kde sa jej prst dotkol */
    _touch(e) {
      const orb = this._orb;
      if (!orb) return;
      let ux = 0;
      let uy = 0;
      const r = orb.c.getBoundingClientRect();
      if (e && r.width && (e.clientX || e.clientY)) {
        const k = orb.c.width / r.width;
        ux = ((e.clientX - r.left) * k - orb.geo.cx) / orb.geo.R;
        uy = ((e.clientY - r.top) * k - orb.geo.cy) / orb.geo.R;
      }
      const l = Math.hypot(ux, uy);
      if (l > 0.98) {
        ux *= 0.98 / l;
        uy *= 0.98 / l;
      }
      orb.touch([ux, uy, Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy))]);
    }

    _showHint() {
      if (this._mood) {
        this._mood = null;
        this._setPhase(this._phase);
      }
      this._heardEl.textContent = '';
      this._replyEl.textContent = this._menuOn ? this._t.menuHint : this._config.hint || this._t.hint;
      this._replyEl.classList.add('hint');
      this._replyEl.classList.remove('long');
      this._refit();
    }

    _say(text, hint) {
      this._replyEl.textContent = text;
      this._replyEl.classList.toggle('hint', !!hint);
      this._replyEl.classList.toggle('long', !hint && (text.length > 120 || text.includes('\n')));
      this._refit();
    }

    /* zmenil sa text alebo stav rozhovoru: text si nájde miesto, entita ani mierka sa nemenia */
    _refit() {
      if (!this._hud || this._rt) return;
      this._rt = requestAnimationFrame(() => {
        this._rt = 0;
        this._talkPlace();
      });
    }

    _idleSoon(ms) {
      clearTimeout(this._idleTimer);
      this._idleTimer = setTimeout(() => {
        if (this._phase === 'idle' || this._phase === 'error') {
          this._setPhase('idle');
          this._showHint();
        }
      }, ms);
    }

    _tap() {
      switch (this._phase) {
        case 'listening':
          // mikrofón sa ešte len zapína a nič sa nenahralo: druhé ťuknutie povel zruší
          if (this._micLive === false) {
            this._abort();
            this._setPhase('idle');
            return this._showHint();
          }
          return this._finishSpeaking();
        case 'thinking':
          this._abort();
          this._setPhase('idle');
          return this._showHint();
        case 'speaking':
          this._stopAudio();
          return this._listen();
        default:
          return this._listen();
      }
    }

    _openDialog() {
      const a = this._config.assist || {};
      const ev = new Event('hass-action', { bubbles: true, composed: true });
      ev.detail = { config: { tap_action: { action: 'assist', start_listening: true, pipeline_id: a.pipeline || 'preferred' } }, action: 'tap' };
      this.dispatchEvent(ev);
    }

    _fail(text, openDialog) {
      const dlg = this._tmDlg;
      if (dlg && text === this._t.noText) {
        // na otázku o časovači nikto neodpovedal: „Na ako dlho?“ sa dá nastaviť ťuknutím, pri „Ktorý myslíš?“ sa nič nedeje
        if (dlg.kind === 'dur') return this._tmByHand(dlg);
        this._abort();
        this._setPhase('idle');
        return this._showHint();
      }
      this._abort();
      this._mood = 'fail';
      if (this._orb) this._orb.deny();
      this._setPhase('error');
      this._say(text);
      this._idleSoon(6000);
      if (openDialog) setTimeout(() => this._openDialog(), 900);
    }

    async _listen() {
      const a = this._config.assist || {};
      const conn = this._hass && this._hass.connection;
      if (a.mode === 'dialog') return this._openDialog();
      if (!Recorder.supported || !conn || !conn.socket) return this._fail(this._t.noMic, true);

      clearTimeout(this._idleTimer);
      this._abort();
      const run = ++this._run;
      this._speak = a.speak !== false && !this._quietOn();
      if (this._speak) this._primeAudio();
      this._mood = null;
      // „Počúvam“ sa ukáže až vtedy, keď mikrofón naozaj nahráva; dovtedy „Zapínam mikrofón“.
      // Kto začne hovoriť skôr, tomu by sa začiatok vety stratil a rozpoznanie by ho skomolilo.
      this._micLive = false;
      this._setPhase('listening');
      this._heardEl.textContent = '';
      // otázka o časovači ostáva na očiach, kým karta čaká na odpoveď
      if (this._tmDlg) this._say(this._tmDlg.text);
      else this._say('', true);

      this._handler = null;
      this._pending = [];
      const rec = new Recorder();
      this._rec = rec;
      try {
        await rec.start(
          (pcm) => {
            if (run !== this._run) return;
            if (!this._micLive) this._micReady();
            if (this._handler == null) {
              if (this._pending.length < 40) this._pending.push(pcm);
            } else this._send(pcm);
          },
          (level) => {
            if (this._orb) this._orb.level = level;
          },
          this._micConstraints(),
        );
      } catch (e) {
        if (run !== this._run) return;
        console.warn('hud-card: mikrofón', e);
        return this._fail(this._t.micDenied, true);
      }
      // medzitým zrušené alebo ukončené ťuknutím: tento nahrávač už karte nepatrí a nesmie ostať bežať
      if (run !== this._run || this._rec !== rec) return rec.stop();

      // 1. krok: iba rozpoznanie reči; text potom buď vybaví karta (kamery), alebo ide do Assistu
      const msg = { type: 'assist_pipeline/run', start_stage: 'stt', end_stage: 'stt', input: { sample_rate: 16000 } };
      // zosilnenie zvuku na strane Home Assistanta (pre tichý mikrofón)
      const vol = Number(a.volume);
      if (Number.isFinite(vol) && vol > 0 && vol !== 1) msg.input.volume_multiplier = clamp(vol, 0.1, 10);
      if (a.pipeline) msg.pipeline = a.pipeline;
      clearTimeout(this._guard);
      this._guard = setTimeout(() => run === this._run && this._phase !== 'speaking' && this._fail(this._t.timeout), 45000);
      await this._subscribe(msg, run);
    }

    /* ako prehliadač upravuje zvuk z mikrofónu: predvolene všetko zapnuté (ako okno Assist v HA);
       assist.mic: raw vypne potlačenie ozveny a šumu, alebo objekt { echo_cancellation, noise_suppression, auto_gain } */
    _micConstraints() {
      const m = (this._config.assist || {}).mic;
      const raw = m === 'raw';
      const o = m && typeof m === 'object' ? m : {};
      const pick = (k, d) => (o[k] === undefined ? d : !!o[k]);
      return { channelCount: 1, echoCancellation: pick('echo_cancellation', !raw), noiseSuppression: pick('noise_suppression', !raw), autoGainControl: pick('auto_gain', true) };
    }

    /* mikrofón dodal prvý zvuk: odteraz sa naozaj nahráva */
    _micReady() {
      this._micLive = true;
      if (this._phase !== 'listening') return;
      this._setPhase('listening');
      if (!this._tmDlg) this._say(this._t.listenHint, true);
    }

    async _subscribe(msg, run) {
      const sub = { stage: msg.start_stage, unsub: null, ended: false, text: false };
      try {
        sub.unsub = await this._hass.connection.subscribeMessage((ev) => {
          if (run === this._run) this._onPipeline(ev, run, sub);
        }, msg);
      } catch (e) {
        if (run === this._run) this._fail((e && e.message) || this._t.timeout);
        return false;
      }
      if (run !== this._run || sub.ended) {
        sub.unsub();
        return run === this._run;
      }
      this._subs.push(sub);
      return true;
    }

    async _handleText(text, run) {
      const said = String(text || '').trim();
      if (!said) return this._fail(this._t.noText);
      if (this._tmCfg && this._t === TEXT.sk) {
        const names = this._tmRunning().map((x) => x.name);
        const dlg = this._tmDlg;
        this._tmDlg = null;
        const tq = (dlg && hudTimerAnswer(said, dlg, names)) || hudTimerQuery(said, names);
        if (tq) return this._tmVoice(tq, run);
      }
      const local = this._localCommand(said);
      if (local) {
        clearTimeout(this._guard);
        this._continue = false;
        if (!local.ok) {
          this._mood = 'fail';
          this._orb.deny();
        } else if (!local.opened) this._orb.confirm();
        this._say(local.text);
        return this._done();
      }
      const wx = this._config.weather && this._t === TEXT.sk ? hudForecastQuery(said, new Date()) : null;
      if (wx) return this._forecast(wx, run);
      const a = this._config.assist || {};
      const fresh = this._convTime && Date.now() - this._convTime < 300000;
      const msg = { type: 'assist_pipeline/run', start_stage: 'intent', end_stage: this._speak ? 'tts' : 'intent', input: { text: said } };
      if (a.pipeline) msg.pipeline = a.pipeline;
      if (fresh && this._convId) msg.conversation_id = this._convId;
      await this._subscribe(msg, run);
    }

    /* ---------- povely, ktoré vybaví karta sama ---------- */
    /* Predpoveď počasia: dáta z weather.get_forecasts, odpoveď zloží karta a nechá ju prečítať hlasom asistenta. */
    async _forecast(q, run) {
      clearTimeout(this._guard);
      this._continue = false;
      const entity = this._config.weather;
      let out = null;
      let win = null;
      try {
        const types = q.part ? ['daily', 'hourly'] : ['daily'];
        const res = await Promise.all(types.map((type) => this._hass.callWS({
          type: 'call_service', domain: 'weather', service: 'get_forecasts',
          service_data: { type }, target: { entity_id: entity }, return_response: true,
        })));
        const pick = (r) => ((((r && r.response) || {})[entity]) || {}).forecast || [];
        const st = this._hass.states[entity];
        out = hudForecastText(q, pick(res[0]), q.part ? pick(res[1]) : [], new Date(), st && st.attributes);
        if (out && out.ok && this._config.weather_window !== false) win = { say: out.text, focus: q.days === 'all' ? null : q.days, daily: pick(res[0]), hourly: q.part ? pick(res[1]) : null };
      } catch (e) {
        console.warn('hud-card: predpoveď', e);
      }
      if (run !== this._run) return;
      if (!out || !out.ok) {
        this._mood = 'fail';
        this._orb.deny();
        this._setPhase('idle');
      } else {
        if (win) this._winWeather(win);
        else this._orb.confirm();
        this._setPhase('accept');
      }
      const text = out ? out.text : this._t.noForecast;
      return this._tell(text, out ? out.speech : text, run);
    }

    /* Odpoveď, ktorú zložila karta: napíše sa a v hlasnom režime ju prečíta hlas asistenta. */
    async _tell(text, speech, run) {
      this._say(text);
      if (!this._speak) {
        setTimeout(() => run === this._run && this._phase !== 'listening' && this._done(), 1400);
        return;
      }
      // prečítanie: beh asistenta len s krokom reči, hlas a jazyk sú rovnaké ako pri ostatných odpovediach
      this._guard = setTimeout(() => run === this._run && this._phase !== 'speaking' && this._done(), 20000);
      const a = this._config.assist || {};
      const msg = { type: 'assist_pipeline/run', start_stage: 'tts', end_stage: 'tts', input: { text: speech } };
      if (a.pipeline) msg.pipeline = a.pipeline;
      await this._subscribe(msg, run);
    }

    _localCommand(text) {
      const n = hudNorm(text);
      // bočné menu a horná lišta HA: „otvor mi menu“, „zavri menu“ (aj „zobraz bočné menu“, „skry menu“)
      if (HUD_MENU_RE.test(n) && n.split(' ').length <= 5) {
        const hide = HUD_MENU_HIDE_RE.test(n);
        if (hide || HUD_MENU_SHOW_RE.test(n)) {
          this._kioskMenu(!hide, true);
          return { ok: true, text: hide ? this._t.menuHidden : this._t.menuShown };
        }
      }
      const qm = /^(?:(zapni|zapnut|daj|pusti|vypni|vypnut|zrus|zrusit) )?(?:mi )?tichy rezim$/.exec(n);
      if (qm) {
        const on = qm[1] ? /^(zapni|zapnut|daj|pusti)$/.test(qm[1]) : !this._quietOn();
        this._quietSet(on);
        return { ok: true, text: on ? this._t.quietSayOn : this._t.quietSayOff };
      }
      if (/\b(stav dom|co sa deje|co je nove|upozorneni|hlaseni)/.test(n)) {
        this._openPanel();
        return { ok: true, text: this._statusTxt.textContent };
      }
      // prehľad oblasti so satelitom len na pozeranie: „ukáž čističku“, „stav čističky“, „čistička“
      const ar = this._areaByVoice(n);
      if (ar) {
        this._winArea(ar.id);
        return { ok: true, opened: true, text: this._areaLine(ar) };
      }
      if (!this._cams.length) return null;
      const words = n.split(' ');
      const aboutCam = /kamer/.test(n);
      const show = /\b(ukaz|zobraz|pozri|pust)/.test(n);
      const closing = /\b(zavri|zatvor|skry|schovaj|vypni|zrus)/.test(n);
      // Veta o inom zariadení, v ktorej sa slovo „kamera“ len vyskytuje („zapni Kamera 1 Reflektor“,
      // „je Kamera 1 Pohyb zapnutý“), patrí asistentovi, nie karte.
      if (aboutCam && !show && HUD_CONTROL_RE.test(n) && this._camExtraWords(words).length) return null;
      if (closing && !show) {
        // samotné „zavri“ / „zavri to“; dlhší povel („vypni telku“, „zatvor žalúziu“) ide asistentovi
        const bare = words.length === 1 || (words.length === 2 && /^(to|ju|ho|ich|prosim|uz|okno|obraz)$/.test(words[1]));
        if (this._camOpen && (aboutCam || /\b(obraz|okno)/.test(n) || bare)) {
          this._closeCam();
          return { ok: true, text: this._t.camClosed };
        }
        if (aboutCam) return { ok: true, text: this._t.camClosed };   // nič nie je otvorené – neotváraj náhľad
      }
      if (!aboutCam && !show) return null;
      for (const cam of this._cams) {
        for (const alias of [].concat(cam.aliases || [])) {
          const a = String(alias).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          if (a && n.includes(a)) {
            this._openCam(cam);
            return { ok: true, opened: true, text: cam.name || `${this._t.cam} ${cam.number}` };
          }
        }
      }
      const preset = this._camPresetByVoice(words, aboutCam, show);
      if (preset) return preset;
      if (!aboutCam) return null;
      let num = null;
      const digit = /\b(\d{1,2})\b/.exec(n);
      if (digit) num = Number(digit[1]);
      else {
        for (const [re, v] of HUD_NUM_WORDS) if (words.some((w) => re.test(w))) { num = v; break; }
      }
      if (num == null) {
        this._openGrid();
        return { ok: true, opened: true, text: this._t.allCams };
      }
      const cam = this._cams.find((x) => Number(x.number) === num);
      if (!cam) return { ok: false, text: this._t.noCam(num) };
      this._openCam(cam);
      return { ok: true, opened: true, text: cam.name || `${this._t.cam} ${cam.number}` };
    }

    /* Slová vety, ktoré nepatria k odkazu na kameru (sloveso, „kamera“, číslo, miesto, výplň sa nerátajú). */
    _camExtraWords(words) {
      const aliases = [];
      for (const cam of this._cams) {
        for (const alias of [].concat(cam.aliases || [])) {
          const a = String(alias).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          if (a) aliases.push(a);
        }
      }
      return words.filter((w, i) => {
        if (i === 0 && (HUD_CONTROL_RE.test(w) || HUD_CAM_VERB_RE.test(w))) return false;
        if (/^kamer/.test(w) || /^\d+$/.test(w) || HUD_FILL_RE.test(w)) return false;
        if (HUD_NUM_WORDS.some(([re]) => re.test(w))) return false;
        if (aliases.some((a) => w.includes(a))) return false;
        return true;
      });
    }

    /* ---------- kamery ---------- */
    _camShell(title, label, seconds) {
      const layer = this._camLayer;
      clearTimeout(this._camTimer);
      clearTimeout(this._gridTimer);
      clearTimeout(this._camHide);
      this._camQuiet();
      this._talkNext = null;
      const token = (this._camToken = {});
      this._camLive = null;
      let frame = layer.querySelector('.camframe');
      if (layer.hidden || !frame) {
        layer.textContent = '';
        frame = el('div', 'camframe');
        layer.append(el('div', 'camdim'), frame);
      } else frame.textContent = '';
      frame.classList.remove('hasptz', 'win');
      layer.classList.remove('typing');
      this._ptrDown = false;
      const head = el('div', 'camhead');
      // tlačidlo na zavretie: pre toho, kto okno nezavrie hlasom
      const x = el('button', 'camx');
      x.type = 'button';
      x.setAttribute('aria-label', this._t.camClose);
      x.innerHTML = CAM_X;
      x.addEventListener('click', (e) => {
        e.stopPropagation();
        this._closeCam();
      });
      head.append(el('span', 't', title), el('span', 'k', ''), el('span', 'n', label || ''), x);
      frame.append(head);
      this._camOpen = true;
      this._hud.classList.add('camopen');
      this._camCur = null;

      const instant = this._config.animations === false || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      layer.classList.toggle('instant', !!instant);
      if (layer.hidden || !layer.classList.contains('open')) {
        // okno vychádza z entity: body odletia z gule a zoradia sa do jeho obrysu
        layer.hidden = false;
        if (instant) {
          this._camAnim = null;
          this._camProg = 1;
          layer.classList.add('open');
        } else {
          this._camAnim = { dir: 1, t0: performance.now() - (this._camProg || 0) * 1200 };
          requestAnimationFrame(() => requestAnimationFrame(() => this._camToken === token && layer.classList.add('open')));
        }
      }
      this._camDirty = true;

      const secs = (this._camSecs = Math.max(5, Number(seconds) || Number(this._config.camera_seconds) || 30));
      const bar = el('div', 'cambar');
      const fill = el('i');
      bar.append(fill);
      requestAnimationFrame(() => {
        fill.style.transition = `transform ${secs}s linear`;
        fill.style.transform = 'scaleX(0)';
      });
      this._camTimer = setTimeout(() => this._camToken === token && this._closeCam(undefined, 'timeout'), secs * 1000);
      return { frame, bar, token };
    }

    // v okne sa práve píše
    _typing() {
      const a = this.shadowRoot.activeElement;
      return a && a.classList.contains('wfind') && this._camOpen ? a : null;
    }

    /* tá istá kamera je už otvorená a spúšťač sa ozval znova: obraz beží ďalej, len sa nanovo odpočíta čas */
    _camExtend(cam, title) {
      const token = this._camToken;
      const head = this._camLayer && this._camLayer.querySelector('.camhead');
      if (head && title) {
        // kamera otvorená hlasom dostane nadpis udalosti
        head.querySelector('.t').textContent = title;
        head.querySelector('.n').textContent = cam.name || `${this._t.cam} ${cam.number}`;
      }
      const secs = this._camSecs || Math.max(5, Number(this._config.camera_seconds) || 30);
      clearTimeout(this._camTimer);
      if (this._talkBusy()) return;
      const fill = this._camLayer && this._camLayer.querySelector('.cambar i');
      if (fill) {
        fill.style.transition = 'none';
        fill.style.transform = 'scaleX(1)';
        void fill.offsetWidth;
        requestAnimationFrame(() => {
          fill.style.transition = `transform ${secs}s linear`;
          fill.style.transform = 'scaleX(0)';
        });
      }
      this._camTimer = setTimeout(() => this._camToken === token && this._closeCam(undefined, 'timeout'), secs * 1000);
    }

    /* Živý obraz kamery: prehrávač Home Assistanta (WebRTC, záložne HLS); mimo HA prúd MJPEG. */
    async _camLiveNode(cam, fit) {
      if (window.loadCardHelpers) {
        try {
          const helpers = await window.loadCardHelpers();
          const cfg = {
            type: 'picture-entity', entity: cam.entity, camera_image: cam.entity, camera_view: 'live', fit_mode: fit || 'contain',
            show_name: false, show_state: false, tap_action: { action: 'none' }, hold_action: { action: 'none' },
          };
          if (fit === 'cover') cfg.aspect_ratio = '16:9';
          const card = helpers.createCardElement(cfg);
          card.hass = this._hass;
          return { node: card, setHass: (h) => (card.hass = h) };
        } catch (e) {
          console.warn('hud-card: živý obraz cez kartu HA zlyhal, použijem MJPEG', e);
        }
      }
      const st = this._hass.states[cam.entity];
      const img = el('img');
      img.alt = cam.name || `${this._t.cam} ${cam.number}`;
      const tok = st && st.attributes.access_token;
      const path = `/api/camera_proxy_stream/${cam.entity}${tok ? `?token=${tok}` : ''}`;
      img.src = this._hass.hassUrl ? this._hass.hassUrl(path) : path;
      return { node: img, setHass() {} };
    }

    /* Sleduje, čím obraz ide, a píše to do hlavičky okna (pri mriežke aj koľko kamier beží naživo). */
    _camWatch(token, lives, tiles) {
      clearTimeout(this._camWatchT);
      const t0 = performance.now();
      const tick = () => {
        if (this._camToken !== token) return;
        const kinds = lives.map((l) => (l ? camKind(l.node) : ''));
        this._camKinds = kinds;
        if (tiles) tiles.forEach((t, i) => t.classList.toggle('wait', !kinds[i]));
        const on = kinds.filter(Boolean);
        let txt = '';
        if (on.length) {
          const count = {};
          for (const k of on) count[k] = (count[k] || 0) + 1;
          const top = Object.keys(count).sort((p, q) => count[q] - count[p])[0];
          txt = lives.length > 1 ? `${on.length}/${lives.length} · ${top}` : top;
        }
        if (this._talk && this._talk.state === 'on') txt = this._t.talkTag;
        const k = this._camLayer && this._camLayer.querySelector('.camhead .k');
        if (k && k.textContent !== txt) k.textContent = txt;
        this._camWatchT = setTimeout(tick, performance.now() - t0 < 20000 ? 700 : 4000);
      };
      tick();
    }

    /* upratanie pri zavretí alebo výmene obsahu okna: koniec sledovania, zastavenie otáčania */
    _camQuiet() {
      this._talkDrop();
      clearTimeout(this._camWatchT);
      this._camKinds = null;
      this._winRefresh = null;
      this._ptzStop();
    }

    async _openCam(cam, title, preset) {
      const name = cam.name || `${this._t.cam} ${cam.number}`;
      const ptz = this._camPtz(cam);
      const { frame, bar, token } = this._camShell(title || name, title ? name : '', cam.seconds);
      this._camCur = cam.entity;
      frame.classList.toggle('hasptz', !!ptz);
      const body = el('div', 'cambody');
      frame.append(body);
      if (ptz) frame.append(this._camPtzRow(cam, ptz));
      frame.append(bar);
      if (preset) this._camPreset(cam, ptz, preset);
      const live = await this._camLiveNode(cam, 'contain');
      if (this._camToken !== token) return;
      body.append(live.node);
      this._camLive = live;
      this._camWatch(token, [live]);
      this._talkSetup(cam, body, token);
    }

    /* ---------- hovor cez kameru (zvonček) ---------- */
    /* Tlačidlo sa ukáže len pri kamere, pri ktorej Home Assistant hlási obojsmerný zvuk (camera/capabilities).
       Ťuknutie zapne mikrofón smerom von aj zvuk od kamery; ďalšie ťuknutie alebo zavretie okna hovor ukončí.
       Počas hovoru sa okno samo nezavrie a ťuknutie do obrazu ho nezavrie. */
    _talkBusy() {
      const k = this._talk;
      return !!k && (k.want || k.state === 'on' || k.state === 'connecting');
    }

    async _talkSetup(cam, body, token) {
      if (cam.talk === false || !this._hass || !this._hass.callWS) return;
      let caps = null;
      try {
        caps = await this._hass.callWS({ type: 'camera/capabilities', entity_id: cam.entity });
      } catch (e) {
        caps = null; // staršie Home Assistanty príkaz nepoznajú
      }
      if (this._camToken !== token || !caps || !caps.two_way_audio || !body.isConnected) return;
      const ui = el('div', 'camtalk');
      const btn = el('button', 'ctb');
      btn.type = 'button';
      btn.innerHTML = TALK_ICON.mic + TALK_ICON.off;
      const lab = el('span', 'ctl');
      const b1 = el('b');
      const b2 = el('i');
      lab.append(b1, b2);
      ui.append(btn, lab);
      const k = (this._talk = { cam, token, ui, btn, b1, b2, body, state: 'off', want: false, meterOff: null, grace: 0, sync: 0, on: null, ev: '' });
      ui.addEventListener('click', (e) => {
        e.stopPropagation();
        this._talkToggle();
      });
      // prehrávač hlási každú zmenu mikrofónu; stav sa číta z neho, nie z poradia udalostí
      k.on = (e) => {
        k.ev = (e && e.detail && e.detail.state) || '';
        this._talkSync();
      };
      body.addEventListener('microphone-changed', k.on);
      body.append(ui);
      this._talkShow(window.isSecureContext === false ? 'na' : 'off');
    }

    _talkShow(state) {
      const k = this._talk;
      if (!k) return;
      const t = this._t;
      k.state = state;
      k.ui.dataset.state = state;
      const txt = {
        off: [t.talkStart, t.talkStartSub], connecting: [t.talkWait, t.talkWaitSub], on: [t.talkOn, t.talkOnSub],
        denied: [t.talkDenied, t.talkDeniedSub], fail: [t.talkFail, t.talkFailSub], na: [t.talkInsecure, t.talkInsecureSub],
      }[state];
      k.b1.textContent = txt[0];
      k.b2.textContent = txt[1];
      const live = state === 'on' || state === 'connecting';
      k.btn.setAttribute('aria-label', live ? t.talkEnd : txt[0]);
      k.btn.setAttribute('aria-pressed', live ? 'true' : 'false');
      k.btn.disabled = state === 'denied' || state === 'na';
      const [mic, off] = k.btn.querySelectorAll('svg');
      const showMic = live || state === 'off';
      mic.toggleAttribute('hidden', !showMic); // prvky SVG nemajú vlastnosť hidden, len atribút
      off.toggleAttribute('hidden', showMic);
      const frame = k.body.closest('.camframe');
      if (frame) frame.classList.toggle('incall', live);
      // hlavička sa inak prepisuje len raz za čas
      const head = this._camLayer && this._camLayer.querySelector('.camhead .k');
      if (head) head.textContent = state === 'on' ? t.talkTag : (this._camKinds && this._camKinds[0]) || '';
      if (state === 'on') this._talkMeter();
      else this._talkMeterStop();
      this._talkAwake(live);
    }

    /* počas hovoru si karta pýta od prehliadača, aby obrazovka nezhasla (kde to prehliadač vie) */
    _talkAwake(on) {
      const w = this._talkWake || (this._talkWake = { lock: null, want: false });
      if (w.want === on) return;
      w.want = on;
      if (!on) {
        if (w.lock) {
          try { w.lock.release(); } catch (e) { /* ignore */ }
          w.lock = null;
        }
        return;
      }
      try {
        if (navigator.wakeLock && navigator.wakeLock.request) {
          navigator.wakeLock.request('screen').then((l) => {
            if (w.want && !w.lock) w.lock = l;
            else l.release();
          }).catch(() => {});
        }
      } catch (e) { /* bez zámku beží hovor ďalej */ }
    }

    /* zosúladí tlačidlo so stavom prehrávača; krátke „off“ pri štarte (prehrávač sa pripája nanovo) nie je zlyhanie */
    _talkSync() {
      const k = this._talk;
      if (!k) return;
      clearTimeout(k.sync);
      k.sync = setTimeout(() => {
        if (this._talk !== k) return;
        const { player } = camTalkParts(this._camLive && this._camLive.node);
        const ps = (player && player.microphoneState) || k.ev;
        if (!ps) return;
        if (ps === 'denied') {
          k.want = false;
          clearTimeout(k.grace);
          this._talkListen(false);
          this._talkShow('denied');
          return this._talkIdle();
        }
        if (ps === 'on' || ps === 'connecting') {
          if (!k.want) return; // hovor sa práve ukončuje
          clearTimeout(k.grace);
          k.grace = 0;
          return this._talkShow(ps);
        }
        // off
        if (!k.want) {
          if (k.state === 'on' || k.state === 'connecting') {
            this._talkShow('off');
            this._talkIdle();
          }
          return;
        }
        if (!k.grace) {
          k.grace = setTimeout(() => {
            k.grace = 0;
            if (this._talk !== k || !k.want) return;
            const now = camTalkParts(this._camLive && this._camLive.node).player;
            if (now && (now.microphoneState === 'on' || now.microphoneState === 'connecting')) return this._talkSync();
            k.want = false;
            this._talkShow('fail'); // zvuk od kamery ostáva zapnutý, aspoň počuť návštevu
            this._talkIdle();
          }, 2500);
        }
      }, 40);
    }

    /* zvuk od kamery: obraz v karte beží stlmený, počas hovoru sa stlmenie zruší */
    _talkListen(on) {
      const { stream, player } = camTalkParts(this._camLive && this._camLive.node);
      try {
        if (stream) stream.muted = !on;
        const v = (stream && stream.videoElement) || (player && player.videoElement);
        if (v) {
          v.muted = !on;
          if (on && v.paused && v.play) v.play().catch(() => {});
        }
      } catch (e) { /* zvuk je doplnok, obraz beží ďalej */ }
    }

    async _talkToggle() {
      const k = this._talk;
      if (!k || k.state === 'denied' || k.state === 'na') return;
      const { stream, player } = camTalkParts(this._camLive && this._camLive.node);
      if (this._talkBusy()) return this._talkEnd();
      if (!stream) return this._talkShow('fail');
      // mikrofón nesmie držať hlasový asistent
      if (this._phase && this._phase !== 'idle') {
        this._abort();
        if (this._stopAudio) this._stopAudio();
        this._setPhase('idle');
      }
      k.want = true;
      clearTimeout(this._camTimer); // počas hovoru sa okno samo nezavrie
      this._talkShow('connecting');
      this._talkListen(true);
      try {
        // prehrávač je už zapnutý (stav sa rozišiel): netreba prepínať
        if (!(player && (player.microphoneState === 'on' || player.microphoneState === 'connecting'))) await stream.toggleMicrophone();
      } catch (e) {
        if (this._talk !== k) return;
        k.want = false;
        this._talkShow('fail');
        return this._talkIdle();
      }
      if (this._talk === k) this._talkSync();
    }

    /* ukončenie hovoru tlačidlom: mikrofón sa vypne, zvuk stíši a okno začne znova odpočítavať */
    async _talkEnd() {
      const k = this._talk;
      if (!k) return;
      k.want = false;
      clearTimeout(k.grace);
      k.grace = 0;
      const { stream, player } = camTalkParts(this._camLive && this._camLive.node);
      this._talkListen(false);
      this._talkShow('off');
      try {
        const ps = player && player.microphoneState;
        if (stream && (ps ? ps === 'on' || ps === 'connecting' : true)) await stream.toggleMicrophone();
      } catch (e) { /* prehrávač mikrofón pustí aj sám pri zavretí */ }
      if (this._talk === k) this._talkIdle();
    }

    /* po hovore: odpočet okna nanovo, prípadne kamera, ktorá sa ohlásila medzitým */
    _talkIdle() {
      const k = this._talk;
      if (!k || this._camToken !== k.token) return;
      const next = this._talkNext;
      this._talkNext = null;
      if (next && Date.now() - next.t < 90000 && next.cam.entity !== k.cam.entity) return this._openCam(next.cam, next.cam.title);
      this._camExtend(k.cam);
    }

    /* okno sa zatvára alebo mení obsah: hovor končí hneď, bez ďalších krokov */
    _talkDrop() {
      const k = this._talk;
      if (!k) return;
      this._talk = null;
      clearTimeout(k.grace);
      clearTimeout(k.sync);
      this._talkMeterStop(k);
      this._talkAwake(false);
      k.body.removeEventListener('microphone-changed', k.on);
      const frame = k.body.closest('.camframe');
      if (frame) frame.classList.remove('incall');
      try {
        const { stream, player } = camTalkParts(this._camLive && this._camLive.node);
        const ps = player && player.microphoneState;
        if (stream) {
          stream.muted = true;
          if (ps ? ps === 'on' || ps === 'connecting' : k.want) Promise.resolve(stream.toggleMicrophone()).catch(() => {});
        }
      } catch (e) { /* prehrávač mikrofón pustí pri odstránení z okna */ }
      k.want = false;
      k.ui.remove();
    }

    /* krúžok okolo mikrofónu dýcha podľa hlasu */
    _talkMeter() {
      const k = this._talk;
      if (!k || k.meterOff) return;
      try {
        const { stream, player } = camTalkParts(this._camLive && this._camLive.node);
        const track = (stream && stream.microphoneTrack) || (player && player.microphoneTrack);
        if (!track || !Recorder.supported) return;
        const g = Recorder.hold();
        const ctx = g.ctx;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const src = ctx.createMediaStreamSource(new MediaStream([track]));
        const an = ctx.createAnalyser();
        an.fftSize = 256;
        src.connect(an);
        const buf = new Uint8Array(an.fftSize);
        let lv = 0;
        const iv = setInterval(() => {
          an.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) {
            const v = (buf[i] - 128) / 128;
            sum += v * v;
          }
          lv += (Math.min(1, Math.sqrt(sum / buf.length) * 5) - lv) * 0.4;
          k.ui.style.setProperty('--lv', lv.toFixed(3));
        }, 70);
        k.meterOff = () => {
          clearInterval(iv);
          try { src.disconnect(); } catch (e) { /* ignore */ }
          Recorder.release();
          k.ui.style.removeProperty('--lv');
        };
      } catch (e) {
        k.meterOff = null; // krúžok je ozdoba
      }
    }

    _talkMeterStop(k = this._talk) {
      if (k && k.meterOff) {
        k.meterOff();
        k.meterOff = null;
      }
    }

    _openGrid() {
      const { frame, bar, token } = this._camShell(this._t.allCams, '');
      const grid = el('div', 'camgrid');
      const lives = this._cams.map(() => null);
      const tiles = [];
      const imgs = [];
      this._cams.forEach((cam, i) => {
        const tile = el('button', 'camtile wait');
        tile.type = 'button';
        const slot = el('div', 'live');
        const img = el('img');
        img.alt = '';
        img.hidden = true;
        tile.append(slot, img, el('span', '', cam.name || `${this._t.cam} ${cam.number}`));
        tile.addEventListener('click', (e) => {
          e.stopPropagation();
          this._openCam(cam);
        });
        tiles.push(tile);
        imgs.push(img);
        grid.append(tile);
        // kamery sa pripájajú postupne, aby rekordér nedostal všetky žiadosti naraz
        setTimeout(async () => {
          if (this._camToken !== token) return;
          const live = await this._camLiveNode(cam, 'cover');
          if (this._camToken !== token) return;
          slot.append(live.node);
          lives[i] = live;
        }, i * 300);
      });
      frame.append(grid, bar);
      this._camLive = { setHass: (h) => lives.forEach((l) => l && l.setHass(h)) };
      this._camWatch(token, lives, tiles);
      // záloha: kde živý obraz do 10 s nenabehne, ukáže sa fotka a obnovuje sa, vždy len jedna naraz
      let turn = 0;
      const snap = () => {
        if (this._camToken !== token) return;
        const kinds = this._camKinds || [];
        const dead = [];
        this._cams.forEach((cam, i) => {
          if (kinds[i]) imgs[i].hidden = true;
          else dead.push(i);
        });
        if (dead.length) {
          const i = dead[turn++ % dead.length];
          const st = this._hass.states[this._cams[i].entity];
          const pic = st && st.attributes.entity_picture;
          if (pic) {
            const url = this._hass.hassUrl ? this._hass.hassUrl(pic) : pic;
            const next = new Image();
            next.onload = () => {
              if (this._camToken !== token || (this._camKinds || [])[i]) return;
              imgs[i].src = next.src;
              imgs[i].hidden = false;
            };
            next.src = /^data:/.test(url) ? url : `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`;
          }
        }
        this._gridTimer = setTimeout(snap, dead.length ? Math.max(1200, 4000 / dead.length) : 4000);
      };
      this._gridTimer = setTimeout(snap, 10000);
    }

    /* ---------- otáčanie kamery (PTZ) ---------- */
    /* Ovládanie otáčania: entity na tom istom zariadení ako kamera (integrácia ich označuje ptz_…), alebo zadané v nastavení. */
    _camPtz(cam) {
      if (cam.ptz === false || !this._hass) return null;
      const out = Object.assign({}, cam.ptz || {});
      const ents = this._hass.entities || {};
      const me = ents[cam.entity];
      if (me && me.device_id) {
        for (const id in ents) {
          const e = ents[id];
          if (e.device_id !== me.device_id || e.hidden) continue;
          const m = PTZ_KEYS.exec(e.translation_key || '');
          if (m && !out[m[1]] && this._hass.states[id]) out[m[1]] = id;
        }
      }
      const sel = out.preset && this._hass.states[out.preset];
      out.presets = sel && sel.state !== 'unavailable' ? (sel.attributes.options || []).slice() : [];
      out.moves = ['left', 'up', 'down', 'right', 'zoom_out', 'zoom_in'].filter((k) => out[k] && this._hass.states[out[k]] && this._hass.states[out[k]].state !== 'unavailable');
      if (!out.stop) out.moves = [];
      return out.presets.length || out.moves.length ? out : null;
    }

    _camPtzRow(cam, ptz) {
      const row = el('div', 'camptz');
      row.addEventListener('click', (e) => e.stopPropagation());
      const ps = el('div', 'ps');
      for (const p of ptz.presets) {
        const b = el('button', '', p);
        b.type = 'button';
        b.dataset.preset = p;
        b.addEventListener('click', () => this._camPreset(cam, ptz, p));
        ps.append(b);
      }
      row.append(ps);
      if (ptz.moves.length) {
        const ar = el('div', 'ar');
        for (const k of ptz.moves) {
          const b = el('button');
          b.type = 'button';
          b.dataset.move = k;
          b.setAttribute('aria-label', this._t.ptz[k]);
          b.innerHTML = PTZ_ICON[k];
          // držanie = pohyb, pustenie = stop
          const go = (e) => {
            e.preventDefault();
            try { b.setPointerCapture(e.pointerId); } catch (err) { /* staršie prehliadače */ }
            this._ptzStopId = ptz.stop;
            this._hass.callService('button', 'press', { entity_id: ptz[k] });
            this._camMark(null);
            this._camExtend(cam);
          };
          const end = () => this._ptzStop();
          b.addEventListener('pointerdown', go);
          b.addEventListener('pointerup', end);
          b.addEventListener('pointercancel', end);
          b.addEventListener('lostpointercapture', end);
          b.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) go(e);
          });
          b.addEventListener('keyup', (e) => {
            if (e.key === 'Enter' || e.key === ' ') end();
          });
          ar.append(b);
        }
        row.append(ar);
      }
      return row;
    }

    _ptzStop() {
      const id = this._ptzStopId;
      this._ptzStopId = null;
      if (id && this._hass) this._hass.callService('button', 'press', { entity_id: id });
    }

    /* zvýrazní zvolenú predvoľbu (null = žiadna, kamerou sa hýbalo ručne) */
    _camMark(preset) {
      const row = this._camLayer && this._camLayer.querySelector('.camptz');
      if (row) for (const b of row.querySelectorAll('[data-preset]')) b.classList.toggle('on', b.dataset.preset === preset);
    }

    _camPreset(cam, ptz, preset) {
      if (!ptz || !ptz.preset) return;
      this._hass.callService('select', 'select_option', { entity_id: ptz.preset, option: preset });
      this._camMark(preset);
      if (this._camOpen && this._camCur === cam.entity && this._camTimer) this._camExtend(cam);
    }

    /* „ukáž terasu“, „kamera na bazén“, „otoč kameru na dvor“: názov uloženej predvoľby otvorí kameru a natočí ju. */
    _camPresetByVoice(words, aboutCam, show) {
      // „pusti …“ bez slova kamera patrí asistentovi (pusti bazénovú filtráciu)
      if (!aboutCam && (!show || /^pust/.test(words[0]))) return null;
      for (const cam of this._cams) {
        const ptz = this._camPtz(cam);
        if (!ptz || !ptz.presets.length) continue;
        for (const p of ptz.presets) {
          const full = hudNorm(p);
          const stem = full.length > 4 ? full.slice(0, -1) : full;
          const hit = words.find((w) => w.startsWith(stem));
          if (!hit) continue;
          // ďalšie slová vo vete („ukáž teplotu bazéna“) znamenajú, že veta kamere nepatrí
          const extra = this._camExtraWords(words).filter((w) => w !== hit && !/^(otoc|natoc|posun|presun|nasmeruj)/.test(w));
          if (extra.length) return null;
          const name = cam.name || `${this._t.cam} ${cam.number}`;
          if (this._camOpen && this._camCur === cam.entity) this._camPreset(cam, ptz, p);
          else this._openCam(cam, null, p);
          return { ok: true, opened: true, text: `${name} · ${p}` };
        }
      }
      return null;
    }

    _closeCam(animate, why) {
      // okno ponuky: po zavretí sa vráti ponuka; po vykonaní voľby alebo po vypršaní času sa zavrie aj ona
      const kind = this._winKind;
      this._winKind = null;
      if (kind === 'service') {
        this._svcTick = null;
        this._svcQuiet = null;
        if (this._q) this._q.min = 0;
      }
      if (kind && this._menuOn) {
        if (why === 'done' || why === 'timeout') this._menuClose();
        else this._menuT = Date.now();
      }
      clearTimeout(this._camTimer);
      clearTimeout(this._gridTimer);
      clearTimeout(this._camHide);
      const hadTalk = this._talkBusy();
      this._camQuiet();
      this._camToken = null;
      this._camOpen = false;
      if (this._hud) this._hud.classList.remove('camopen');
      this._camCur = null;
      const layer = this._camLayer;
      const finish = () => {
        this._camLive = null;
        this._camAnim = null;
        this._camProg = 0;
        if (this._orb) this._orb.win = null;
        if (this._fly) this._fly.hidden = true;
        if (layer) {
          layer.hidden = true;
          layer.classList.remove('open', 'typing');
          layer.textContent = '';
        }
      };
      const nx = this._talkNext;
      this._talkNext = null;
      const queued = hadTalk && nx && Date.now() - nx.t < 90000 ? nx : null;
      if (!layer || layer.hidden || animate === false || layer.classList.contains('instant')) {
        finish();
        if (queued) this._openCam(queued.cam, queued.cam.title);
        return;
      }
      // zatvorenie: okno zhasne a body sa vrátia do gule
      const prog = this._camProg != null ? this._camProg : 1;
      layer.classList.remove('open');
      this._camAnim = { dir: -1, t0: performance.now() - (1 - prog) * 1000 };
      this._camHide = setTimeout(finish, prog * 1000 + 80);
      if (queued) this._openCam(queued.cam, queued.cam.title);
    }

    /* krok prechodu okna; volá sa pred každým vykreslením entity */
    _camStep(now) {
      const layer = this._camLayer;
      const orb = this._orb;
      if (!layer || layer.hidden || layer.classList.contains('instant')) {
        if (orb.win) orb.win = null;
        return;
      }
      const an = this._camAnim;
      if (an) {
        const x = an.dir > 0 ? (now - an.t0) / 1200 : 1 - (now - an.t0) / 1000;
        this._camProg = clamp(x, 0, 1);
        if (an.dir > 0 && x >= 1) this._camAnim = null;
      }
      const fly = this._fly;
      const frame = layer.querySelector('.camframe');
      if (!frame) return;
      if (fly.hidden || this._camDirty || an || !this._camGeo) {
        fly.hidden = false;
        const fr = fly.getBoundingClientRect();
        if (!fr.width || !fr.height) return;
        const dpr = orb.scaleOf(Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2.4e6 / (fr.width * fr.height))));
        const W = Math.round(fr.width * dpr);
        const H = Math.round(fr.height * dpr);
        if (fly.width !== W || fly.height !== H) {
          fly.width = W;
          fly.height = H;
        }
        const wr = frame.getBoundingClientRect();
        const or = orb.c.getBoundingClientRect();
        this._camGeo = {
          dpr,
          rect: { x: (wr.left - fr.left) * dpr, y: (wr.top - fr.top) * dpr, w: wr.width * dpr, h: wr.height * dpr },
          r: Math.min((parseFloat(getComputedStyle(frame).borderTopLeftRadius) || 0) * dpr, (wr.width * dpr) / 2, (wr.height * dpr) / 2),
          ox: (or.left - fr.left) * dpr,
          oy: (or.top - fr.top) * dpr,
          k: (dpr * or.width) / Math.max(1, orb.c.width),
          g: fly.getContext('2d'),
        };
        this._camDirty = false;
      }
      orb.win = Object.assign({ prog: this._camProg || 0 }, this._camGeo);
    }

    _send(pcm) {
      const sock = this._hass.connection.socket;
      if (!sock || sock.readyState !== 1 || this._handler == null) return;
      const data = new Uint8Array(1 + pcm.length * 2);
      data[0] = this._handler;
      data.set(new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.length * 2), 1);
      sock.send(data);
    }

    _stopRecorder(sendEnd) {
      if (this._rec) {
        this._rec.stop();
        this._rec = null;
      }
      if (this._orb) this._orb.level = 0;
      if (sendEnd && this._handler != null) {
        const sock = this._hass.connection.socket;
        if (sock && sock.readyState === 1) sock.send(new Uint8Array([this._handler]));
      }
      this._handler = null;
      this._pending = [];
    }

    _finishSpeaking(sendEnd = true) {
      this._stopRecorder(sendEnd);
      this._setPhase('thinking');
      this._say('', true);
    }

    _onPipeline(ev, run, sub) {
      const d = ev.data || {};
      switch (ev.type) {
        case 'run-start':
          if (sub.stage !== 'stt') {
            this._ttsUrl = d.tts_output && d.tts_output.url;
            break;
          }
          this._handler = d.runner_data ? d.runner_data.stt_binary_handler_id : null;
          if (this._phase === 'listening') {
            for (const pcm of this._pending) this._send(pcm);
            this._pending = [];
          } else this._stopRecorder(true);
          break;
        case 'stt-vad-end':
          // koniec reči zistil Home Assistant sám a príjem zvuku už uzavrel; značka konca by v jeho logu skončila ako chyba
          if (this._phase === 'listening') this._finishSpeaking(false);
          break;
        case 'stt-end':
          this._handler = null;
          this._stopRecorder(false);
          sub.text = true;
          this._heardEl.textContent = d.stt_output && d.stt_output.text ? `„${d.stt_output.text}“` : '';
          this._refit();
          this._setPhase('thinking');
          this._say('', true);
          this._handleText(d.stt_output && d.stt_output.text, run);
          break;
        case 'intent-progress': {
          // Odpoveď AI agenta prichádza po častiach: text sa píše priebežne a hlas môže začať skôr,
          // než je odpoveď celá (Home Assistant to ohlási pri dlhšej odpovedi).
          if (sub.stage === 'stt') break;
          const delta = d.chat_log_delta;
          if (delta) {
            if (delta.role) {
              sub.role = delta.role;
              if (delta.role === 'assistant' && sub.live && !/\s$/.test(sub.live)) sub.live += ' ';
            }
            if (sub.role === 'assistant' && typeof delta.content === 'string' && delta.content) {
              sub.live = (sub.live || '') + delta.content;
              if (this._phase === 'thinking' || this._phase === 'speaking') this._say(sub.live.trim());
            }
          }
          if (d.tts_start_streaming && this._speak && this._ttsUrl && !sub.playing && this._phase === 'thinking') {
            sub.playing = true;
            this._orb.confirm();
            this._play(this._ttsUrl, run);
          }
          break;
        }
        case 'intent-end': {
          const out = d.intent_output || {};
          const speech = out.response && out.response.speech && out.response.speech.plain && out.response.speech.plain.speech;
          this._convId = out.conversation_id || null;
          this._convTime = Date.now();
          this._continue = !!out.continue_conversation;
          const failed = !!(out.response && out.response.response_type === 'error');
          if (sub.playing && !failed) {
            // hlas už hrá: fáza ostáva, dopíše sa len text (hovorené je všetko, čo agent napísal)
            const live = (sub.live || '').trim();
            if (speech || live) this._say(live.length > (speech || '').length ? live : speech);
            break;
          }
          if (sub.playing) {
            sub.playing = false;
            this._stopAudio();
          }
          if (failed) {
            this._mood = 'fail';
            this._orb.deny();
            this._setPhase('idle');
          } else {
            this._orb.confirm();
            this._setPhase('accept');
          }
          this._say(speech || '');
          if (!this._speak) setTimeout(() => run === this._run && this._phase !== 'listening' && this._done(), 1400);
          break;
        }
        case 'tts-end': {
          if (sub.playing) break; // hlas už hrá z tej istej adresy
          const url = (d.tts_output && d.tts_output.url) || this._ttsUrl;
          if (url) this._play(url, run);
          else this._done();
          break;
        }
        case 'run-end':
          sub.ended = true;
          if (sub.unsub) sub.unsub();
          this._subs = this._subs.filter((x) => x !== sub);
          if (sub.stage === 'stt') {
            if (!sub.text) this._fail(this._t.noText);
            break;
          }
          clearTimeout(this._guard);
          if (this._phase === 'thinking' || (this._speak && (this._phase === 'accept' || this._phase === 'idle'))) this._done();
          break;
        case 'error':
          // chyba agenta (napr. výpadok služby AI alebo minutý kredit): zrozumiteľná hláška, podrobnosť ostáva v konzole
          if (d.code === 'intent-failed') console.warn('hud-card: asistent', d.message || d.code);
          // otázka sa neprečítala, ale na obrazovke je: počúva sa ďalej
          if (sub.stage === 'tts' && this._tmDlg) {
            this._done();
            break;
          }
          this._fail(d.code === 'stt-no-text-recognized' ? this._t.noText : d.code === 'timeout' ? this._t.timeout : d.code === 'intent-failed' ? this._t.agentFail : d.message || d.code || this._t.error);
          break;
        default:
          break;
      }
    }

    _primeAudio() {
      // odomkne prehrávanie zvuku, kým ešte platí ťuknutie používateľa
      if (!this._audio) this._audio = new Audio();
      try {
        this._audio.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
        const p = this._audio.play();
        if (p && p.catch) p.catch(() => {});
      } catch (e) { /* ignore */ }
    }

    _play(url, run) {
      const full = /^https?:/.test(url) ? url : this._hass.hassUrl ? this._hass.hassUrl(url) : url;
      const audio = this._audio || (this._audio = new Audio());
      const end = () => {
        audio.onended = audio.onerror = null;
        if (run === this._run && this._phase === 'speaking') this._done();
      };
      audio.onended = end;
      audio.onerror = end;
      try { audio.volume = this._voiceVol() / 100; } catch (e) { /* zariadenie hlasitosť zvuku nemení */ }
      audio.src = full;
      this._setPhase('speaking');
      const p = audio.play();
      if (p && p.catch) p.catch(end);
    }

    _stopAudio() {
      if (!this._audio) return;
      this._audio.onended = this._audio.onerror = null;
      try {
        this._audio.pause();
      } catch (e) { /* ignore */ }
    }

    _done() {
      this._stopRecorder(false);
      if (this._continue) {
        this._continue = false;
        return this._listen();
      }
      this._setPhase('idle');
      this._idleSoon(this._replyEl.classList.contains('long') ? 30000 : 15000);
    }

    _abort() {
      this._run++;
      clearTimeout(this._guard);
      if (this._rec || this._handler != null) this._stopRecorder(true);
      for (const sub of this._subs) {
        try {
          if (sub.unsub) sub.unsub();
        } catch (e) { /* ignore */ }
      }
      this._subs = [];
      this._stopAudio();
      this._continue = false;
    }
  }

  if (!customElements.get('hud-card')) {
    customElements.define('hud-card', HudCard);
    window.customCards = window.customCards || [];
    window.customCards.push({
      type: 'hud-card',
      name: 'HUD Card',
      description: 'Animovaná AI entita s časom a údajmi o dome; ťuknutím hovoríš s Assistom.',
    });
    console.info(`%c HUD-CARD %c v${VERSION} `, 'background:#ecd0aa;color:#2c231c;font-weight:700', 'background:#2c231c;color:#ecd0aa');
  }
})();
