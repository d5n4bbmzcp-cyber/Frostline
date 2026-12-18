# Frostline

3D snowboardová hra pre jedného hráča. Preleť cez kruhy, skĺzni sa po zábradlí a kombinuj saltá s otočkami. Na štyroch tratiach ťa čaká 12 výziev a môžeš pretekať s duchom svojej najrýchlejšej jazdy.

## Spustenie

Dvojklikom otvor **index.html** v Chrome. Hra potrebuje WebGL. Nepotrebuješ internet, balíčkový manažér ani lokálny server. Súbory ponechaj spolu v priečinku Frostline.

Vo VS Code môžeš otvoriť celý priečinok a použiť **Run → Start Debugging** (F5, na niektorých Macoch Fn + F5). Konfigurácia **Frostline · Chrome** je v súbore `.vscode/launch.json`.

## Hra na telefóne

1. Pripoj telefón a Mac k rovnakej domácej Wi-Fi. Na Macu otvor dvojklikom **Telefon.command** v priečinku hry. Spúšťač používa Python 3.
2. Naskenuj telefónom QR kód, ktorý sa otvorí na Macu, alebo prepíš adresu z okna Terminálu do prehliadača telefónu. Ak na Macu chýbajú nástroje na vytvorenie QR kódu, použi adresu.
3. Ťukni na **JAZDIŤ**. Hra beží priamo v telefóne. Na načítanie a obnovenie stránky nechaj Mac prebudený a okno Terminálu otvorené. Zdieľanie sa vypne po dvoch hodinách, prípadne skôr cez **Ctrl + C** v Termináli.

Spúšťač sprístupní iba súbory na hranie v miestnej sieti. Pri každom spustení vygeneruje novú adresu. Pri zmene verzie hry najprv ukonči staré zdieľanie a opäť otvor spúšťač. Telefón si ukladá postup oddelene od počítača.

### Ovládanie palcami

- **Ľavá páčka** ovláda smer aj rovnováhu. Potiahni ju hore na zrýchlenie alebo dole na brzdenie. Šikmý pohyb spojí oblúk so zmenou rýchlosti. Pustením ju vrátiš do stredu.
- **Pravým palcom** ťukni na SKOK tesne pred koncom rampy a plynulo presuň prst na SALTO. Podržaním ľavého alebo pravého tlačidla 360° určíš smer otáčania.
- **GRAB** chytí dosku. Podrž ho a bez zdvihnutia prsta prejdi na 360°. Úchop zostane aktívny až do pustenia prsta.
- **Dopad** sa vyhodnotí automaticky. SALTO alebo 360° začni už pri odraze. Nové ťuknutie tesne nad zemou môže skončiť pádom.
- **Pauza** v pravom hornom rohu ponúka opakovanie jazdy a návod. Po prepnutí do inej aplikácie sa jazda pozastaví.

## Prvá jazda

1. Pri prvom spustení je vybratý **Snehový chrám**. Stlač Enter a drž W. Prvú rampu máš priamo pred sebou.
2. Na konci modrej rampy stlač **medzerník a F**. Jazdec sa odrazí vyššie a pri dostatočne dlhom lete spraví salto. Prelet cez tyrkysový kruh pridá body a zrýchlenie.
3. Pokračuj rovno. Po 109 metroch ťa oranžové šípky privedú na prvé zábradlie. V zelenej časti stlač **medzerník**. Pri odraze podrž **Q alebo E** a klávesom **X** chyť dosku. Triky vo vzduchu sa započítajú po úspešnom dopade.
4. V pauze skontroluj priebeh výziev. Dôjdi až do cieľa, aby sa výsledok uložil. Na ďalší pokus si hra zapamätá poslednú trať.

## Ovládanie

| Klávesy | Akcia |
| --- | --- |
| ← → alebo A D | Oblúky a vyvažovanie na zábradlí |
| ↑ ↓ alebo W S | Skrčenie na zrýchlenie a brzdenie šmykom |
| Medzerník | Skok zo snehu, odraz na konci rampy alebo zoskok zo zábradlia |
| F pri odraze | Salto. Pri neskorom stlačení ho nemusíš stihnúť dokončiť. |
| Q alebo E | Otočka vo vzduchu |
| X | Chytenie dosky vo vzduchu |
| T | Zobrazenie alebo skrytie ducha |
| V v menu | Výzvy pre jednotlivé trate |
| G v menu | Garáž |
| P alebo Esc | Pauza a pokračovanie |
| H | Ovládanie |
| M | Zapnutie a vypnutie zvuku |
| R počas jazdy | Reštart trate |
| Enter v cieli | Ďalšia trať |
| Esc v cieli | Výber trate |

Zvuk je pri otvorení vypnutý. Zapneš ho aj ikonou reproduktora.

## Čistý dopad

Na prvej rampe v **Snehovom chráme** sa odraz medzerníkom alebo tlačidlom **SKOK**. Hneď začni salto cez **F** alebo **SALTO**. Pri klesaní pôsobí o 18 % väčšie tiažové zrýchlenie. Na otočku zostáva menej času, no výška odrazu sa nemení.

- Pri dotyku so snehom sa smer dosky porovná so skutočným smerom jazdy. Aj v oblúku môžeš pristáť čisto. Pri odchýlke nad **35°**, prípadne pri nedotočenom salte alebo otočke mimo tejto tolerancie, jazdec spadne.
- Ak držíš **Q**, **E** alebo **360°**, ďalšia otočka začne iba s dostatkom času. Nové stlačenie môže začať riskantný trik aj počas klesania. Na vyskúšanie pádu začni salto až v druhej polovici letu.
- Po úspešnom skoku s výškou aspoň 1 m a letom dlhším ako 0,35 s sa ukáže **Čistý dopad!** Počet takýchto dopadov uvidíš v cieli.
- Pri páde sa preruší séria a nezapočítajú sa triky z aktuálneho skoku. Dovtedy získané body ostanú. Jazdec sa za sekundu postaví. Ak máš v systéme zapnuté obmedzenie pohybu, kamera sa pri páde nezatrasie.

## Jazda po zábradlí

Na štyroch tratiach je spolu 27 oranžových zábradlí. Vojdi na nájazd približne stredom a pusti smerové klávesy. Doska sa sama natočí naprieč. Ak sa biela značka blíži k okraju ukazovateľa, krátko stlač šípku opačným smerom. Dlhým podržaním zídeš bokom.

Spodná čiara ukazuje, koľko zo zábradlia si prešiel. Posledných päť metrov je zelených. Vtedy stlač **medzerník** alebo dotykové tlačidlo **SKOK**. Dostaneš silnejší odraz aj krátke zrýchlenie. Ak nechceš skákať, nechaj jazdca zísť z konca.

Po aspoň troch metroch dostaneš 20 bodov za celý prejdený meter. Za dokončenie získaš ďalších 200 bodov. Odraz zo zelenej časti sa tiež počíta ako dokončenie a pridá ešte 300 bodov. Platí aj násobič série. V cieli uvidíš počet dokončených zábradlí aj súčet bodovaných vzdialeností vrátane kratších jázd.

## Výzvy, garáž a duch

Každá trať má tri výzvy. Jednu výzvu musíš splniť počas jednej jazdy. Ostatné si môžeš nechať na ďalší pokus. Za každú prvýkrát splnenú výzvu získaš v cieli jednu hviezdu.

V garáži sú od začiatku dostupné tri oblečenia a tri dosky. Ďalšie oblečenia sa odomknú pri 1, 3 a 6 hviezdach, dosky pri 2, 4 a 8 hviezdach. Hviezdy ti zostávajú. Výbava mení iba vzhľad jazdca.

Šípkami hore a dole vyber oblečenie alebo dosku. Šípkami do strán si prezri aj zamknuté kúsky, cez **R** otoč jazdca. **Enter** uloží odomknutú kombináciu a **Esc** ťa vráti do menu bez zmeny.

Od druhej jazdy na rovnakej trati môžeš pretekať s modrým duchom. Kopíruje tvoju najrýchlejšiu dokončenú jazdu vrátane trikov. Záporný časový rozdiel znamená náskok, kladný stratu. Bodový rekord a najlepší čas sa ukladajú samostatne.

## Ako využiť fyziku dosky

- **Oblúky** začni s predstihom. Po pustení klávesu doska ešte kúsok pokračuje do strany. Na rýchle prehranenie na chvíľu stlač opačný smer.
- **Rýchlosť** závisí od sklonu svahu a odporu vzduchu. Drž W na rozbeh ku skoku. V mäkkom snehu pri kraji trate strácaš rýchlosť.
- **Brzdenie** pomocou S postaví dosku naprieč svahom. Uvidíš širšiu stopu a viac rozprášeného snehu.
- **Skoky** závisia od nájazdovej rýchlosti aj načasovania. Odraz na konci modrej rampy pridá najviac výšky. Vo vzduchu máš len malú možnosť meniť smer. Otáčky pomocou Q a E nemenia dráhu letu.
- **Dopad** jazdec tlmí kolenami. Tvrdší dopad uberá viac rýchlosti. Ukazovateľ počas skoku meria výšku nad snehom a čas letu, po dopade na chvíľu ukáže maximálnu výšku.

## Bodovanie

Za kryštál získaš 100 bodov, za prelet kruhom 450, za každú dokončenú otočku o 360° ďalších 300, za salto 500 a za chytenie dosky 175. Po každej štvorici úspechov stúpne násobič až na 5×. Pád alebo prejazd ďaleko od kryštálu sériu ukončí. Pri dopade po triku dostaneš krátke zrýchlenie. V cieli sa pripočíta bonus podľa času.

| Trať | Dĺžka | Bronz | Striebro | Zlato |
| --- | ---: | ---: | ---: | ---: |
| Slnečné sedlo | 1 050 m | 3 000 | 7 000 | 14 000 |
| Ružový žľab | 1 450 m | 4 000 | 9 500 | 18 000 |
| Polárna noc | 1 850 m | 5 000 | 12 000 | 22 000 |
| Snehový chrám | 1 680 m | 6 000 | 16 000 | 32 000 |

Rekordy, záznamy jázd, výzvy a výbava sa ukladajú v prehliadači cez `localStorage`. Po presunutí hry alebo zmene prehliadača môžeš mať samostatné výsledky.

## Zdrojový kód

- `physics.js` počíta pohyb dosky, sklon, záber hrany, odrazy a tlmenie dopadu v krokoch po 1/120 sekundy.
- `game.js` spravuje vstup, kameru, kolízie, zvuky, body a prekážky.
- `mountain.js` obsahuje parametre tratí, panorámy, lesy a pohyblivú lanovku.
- `rider.js` vytvára postavu, snowboard, stopy v snehu a snehový prach.
- `freestyle.js` riadi saltá, kruhy a bonus za prelet.
- `rails.js` riadi rozmiestnenie zábradlí, rovnováhu a odrazy. `rail-art.js` kreslí ich konštrukciu a iskry.
- `ghost.js` zaznamenáva a prehráva najrýchlejšiu jazdu na každej trati.
- `club.js` spravuje garáž, výzvy a uložený postup.
- `index.html` a `style.css` tvoria rozhranie.
- `touch.js` a `mobile.css` spravujú dotykovú páčku, gestá a rozloženie na telefóne.
- `vendor/` obsahuje Three.js 0.160.1 (MIT) a písma Barlow a Barlow Condensed (SIL Open Font License). Licencie sú priložené v rovnakom priečinku.
