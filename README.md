# Frostline

3D snowboardová hra pre jedného hráča. Preleť cez kruhy, skĺzni sa po zábradlí a kombinuj saltá s otočkami. Vyber si zo siedmich režimov a deviatich tratí. Vo Freestyle ťa čaká 27 výziev a preteky s duchom tvojej najrýchlejšej jazdy.

**[Hrať v prehliadači na počítači alebo telefóne](https://d5n4bbmzcp-cyber.github.io/Frostline/)**

## Spustenie

Dvojklikom otvor **index.html** v Chrome. Hra potrebuje WebGL. Na hranie bez účtu nepotrebuješ internet, balíčkový manažér ani lokálny server. Súbory ponechaj spolu v priečinku Frostline.

Vo VS Code môžeš otvoriť celý priečinok a použiť **Run → Start Debugging** (F5, na niektorých Macoch Fn + F5). Konfigurácia **Frostline · Chrome** je v súbore `.vscode/launch.json`.

## Účet a online rebríčky

1. Na [stránke hry](https://d5n4bbmzcp-cyber.github.io/Frostline/) vyber **Freestyle** alebo **Lavína** a trať. Hore ťukni na **pohár** a vyber **Vytvoriť účet**. Použi vlastný e-mail a nové heslo s aspoň ôsmimi znakmi. Registrácia je dobrovoľná.
2. V e-maile otvor overovací odkaz. Vráť sa do otvorenej hry a ťukni na **Skontrolovať overenie**. Ak si kartu zavrel alebo obnovil, prihlás sa znova. Prihlásenie ostáva iba v pamäti otvorenej hry.
3. V cieli otvor **Online rebríček** a stlač **Odoslať** pri svojom výsledku. Vo Freestyle vyhráva najvyššie skóre, v Úniku pred lavínou najkratší čas úspešného úniku. Každá z deviatich tratí má dve samostatné tabuľky. Hra nikdy neodošle staré lokálne rekordy automaticky.

Prihlásení hráči vidia desať najlepších a svoj online rekord. Prezývka vzniká z identifikátora účtu a na oboch zariadeniach bude rovnaká. Prihlasovanie a obnovu hesla zabezpečuje Firebase Authentication. Firestore ukladá pri identifikátore hráča len číslo výsledku pre zvolený režim a trať. E-mail a heslo do rebríčka nepatria. Výbava, výzvy a záznamy ducha zostávajú v zariadení.

**Môj profil** pod ikonou pohára ukazuje tvoje odoslané rekordy na všetkých deviatich tratiach. Za prvý výsledok v každom z 18 rebríčkov a za každú z 27 medailí vo Freestyle získaš 50 XP. Každých 250 XP postúpiš o úroveň, najvyššia je 10. Počítajú sa aj skoršie online výsledky. Opakovanie rovnakej jazdy bez zlepšenia XP nepridá. Karta **Top 10** ukáže rozdiel potrebný na predbehnutie ďalšieho jazdca. Ak si mimo desiatky, cieľom je predbehnúť desiateho.

**Jazda proti súperovi z Top 10.** V hlavnom menu otvor pohár, prihlás sa a pri vybranom jazdcovi stlač **Štart**. Môžeš skúsiť prekonať aj vlastný záznam. Vo Freestyle vidíš, koľko bodov ti chýba na výhru. V Lavíne vidíš zostávajúci čas a musíš tiež uniknúť snehu. Pri rovnakom výsledku je to remíza. V cieli si pozri rozdiel a stlač **Odveta** pre rovnakú trať a cieľ. Návrat do menu výzvu ukončí.

Jazdíš proti výsledku uloženému v okamihu načítania tabuľky. Súper nemusí byť pripojený. Jazda aj odveta fungujú aj pri výpadku siete. Odoslanie výsledku je stále na tebe.

Pravidlá povoľujú pridanie a zlepšenie iba vlastného výsledku po overení e-mailu a kontrolujú jeho typ aj rozsah. Výsledok počíta prehliadač. Server neprehráva jazdu na overenie jej priebehu, preto ber rebríček ako priateľskú súťaž.

## Hra na telefóne

Na prihlásenie v telefóne použi [GitHub Pages cez HTTPS](https://d5n4bbmzcp-cyber.github.io/Frostline/). Spúšťač **Telefon.command** používa v domácej sieti HTTP, takže tam hráš ako hosť. Ikona pohára ponúkne otvorenie verzie s HTTPS.

1. Pripoj telefón a Mac k rovnakej domácej Wi-Fi. Na Macu otvor dvojklikom **Telefon.command** v priečinku hry. Spúšťač používa Python 3.
2. Naskenuj telefónom QR kód, ktorý sa otvorí na Macu, alebo prepíš adresu z okna Terminálu do prehliadača telefónu. Ak na Macu chýbajú nástroje na vytvorenie QR kódu, použi adresu.
3. Ťukni na **JAZDIŤ**. Hra beží priamo v telefóne. Na načítanie a obnovenie stránky nechaj Mac prebudený a okno Terminálu otvorené. Zdieľanie sa vypne po dvoch hodinách, prípadne skôr cez **Ctrl + C** v Termináli.

Spúšťač sprístupní iba súbory na hranie v miestnej sieti. Pri každom spustení vygeneruje novú adresu. Pri zmene verzie hry najprv ukonči staré zdieľanie a opäť otvor spúšťač. Telefón si ukladá postup oddelene od počítača.

### Ovládanie palcami

Páčka a tlačidlá sa zapnú pri rozpoznaní iPhonu alebo telefónu s Androidom na výšku aj na šírku. Na počítači, Macu a tablete zostáva klávesnicové ovládanie aj pri dotykovej obrazovke. Ak si v telefóne vyžiadaš verziu stránky pre počítač, prehliadač môže skryť typ zariadenia.

- **Ľavá páčka** ovláda smer aj rovnováhu. Potiahni ju hore na zrýchlenie alebo dole na brzdenie. Šikmý pohyb spojí oblúk so zmenou rýchlosti. Pustením ju vrátiš do stredu.
- **Pravým palcom** ťukni na SKOK tesne pred koncom rampy a plynulo presuň prst na SALTO. Podržaním ľavého alebo pravého tlačidla 360° určíš smer otáčania.
- **GRAB** chytí dosku. Podrž ho a bez zdvihnutia prsta prejdi na 360°. Vo vzduchu môžeš súčasne dať páčku hore pre špičku alebo dole pre pätku. Po potvrdení triku ju vráť do stredu, aby si po pristátí nezačal brzdiť.
- **Dopad** sa vyhodnotí automaticky. SALTO alebo 360° začni už pri odraze. Nové ťuknutie tesne nad zemou môže skončiť pádom.
- **Pauza** v pravom hornom rohu ponúka opakovanie jazdy a návod. Po prepnutí do inej aplikácie sa jazda pozastaví.

## Nové trate 05 – 09

Šípkami v menu prepínaš trate. Ak ešte nemáš uloženú jazdu, začneš pri majáku na trati **Tichý fjord**. Každá trať má vlastný bodový rekord, medaily, trojicu výziev a záznam najrýchlejšej jazdy.

- **Ľadová tiesňava** vedie cez ľadové klenby. Hrany tu zaberajú o čosi pomalšie. Pred dvojitým esíčkom pod oblúkmi začni zatáčať skôr a v závere zamier na rampu pred poslednou klenbou.
- **Horská stanica** ponúka štyri rozvetvené nájazdy. Vyber si ľavú alebo pravú stranu, obe sa započítajú rovnako. Za vlakom ťa čakajú tri zábradlia za sebou a pred cieľom posledný skok.
- **Nad oblakmi** má desať rámp s dlhými dopadmi. Za hranou klesá svah do širokej priehlbiny. Medzi balónmi máš čas spojiť salto s niekoľkými otočkami.
- **Ohnivá kaldera** strieda rýchle zlomy so skalnými bránami. Kryštály ťa prevedú pomedzi čadičové steny až k dvojici záverečných skokov.
- **Tichý fjord** vedie popri ostrovčekoch a majákoch. Drž sa stopy kryštálov v širokých oblúkoch, pri druhom majáku skús obe móla a pri poslednom preleť kruhom.

## Únik pred lavínou · Avalanche Escape

Pod logom vyber **Lavína** alebo stlač **L**. Vyber jednu z deviatich tratí a stlač **Jazdiť**. Na prvý pokus vyskúšaj **Slnečné sedlo**. Tlačidlo **Pravidlá** alebo kláves **V** otvorí návod.

- Na štarte máš náskok 42 m. Prúd snehu sa rozbieha postupne, pri veľkom náskoku zrýchli. Na úzkych tratiach máš viac priestoru na brzdenie.
- Náskok sleduj pod názvom trate. Pri 18 m sa ukazovateľ zmení na oranžový. Na snehu drž **W** alebo **↑**, na telefóne posuň páčku hore. Využi prelety kruhmi a plný adrenalín.
- Po páde pokračuješ, kým ťa lavína nedobehne. Keď ťa dobehne, pokus končí. V cieli vyhrávaš, ak máš stále náskok. Stlač **Skúsiť znova** alebo **Enter** na opakovanie tej istej trate.
- Každá trať si pamätá najdlhšiu vzdialenosť a po úspešnom dojazde najlepší čas. Skóre je v tomto režime informatívne. Výzvy, duch a rekordy vo Freestyle sú oddelené. Po novom otvorení hry je vybraný Freestyle.

## Nekonečná jazda · Endless Ride

Pod logom vyber **Nonstop** (v angličtine **Endless**) alebo v menu stlač **N**. Vyrazíš zo Slnečného sedla na trať bez cieľovej čiary. Hra dopĺňa po 300 metroch ďalšie úseky a staršie uvoľňuje. Pri každom pokuse dostaneš rovnakú zostavu prekážok, takže sa môžeš naučiť lepšiu stopu.

- Kryštály ťa navigujú cez slalom, odrazy, kruhy a zábradlia. Postupne sa brány zužujú, tempo stúpa a môžu sa pridať padajúce stromy a balvany.
- V hornej lište sleduj tri kosoštvorce života, číslo úseku a vzdialenosť. Po páde jeden život stratíš. Každá tretia brána je zelená a vráti jeden chýbajúci život. Po poslednom páde sa započíta vzdialenosť v okamihu pádu.
- Rekord vzdialenosti sa ukladá lokálne pri prejazde bránou, pri odchode cez pauzu, reštarte a na konci jazdy. Výzvy, duch, ostatné rekordy aj online rebríčky zostanú oddelené. Na konci stlač **Enter** alebo **Skúsiť znova**. Prepnutie späť na Freestyle či Lavínu obnoví predtým vybranú trať.

## Freestyle Park a Prežitie

Vpravo od tlačidla **Nonstop** ťukni na **štyri štvorčeky** alebo v menu stlač **B**. V zozname siedmich režimov vyber jazdu. Pravidlá vybraného režimu nájdeš pod vlajkou alebo cez **V**.

- **Freestyle Park** otvoríš aj klávesom **K**. Na trati Nad oblakmi je osem skokov s kruhmi, desať zábradlí v ôsmich radoch a dve U-rampy. Modré šípky ukazujú skok, oranžové zábradlie. Pri rozvetvení si vyber jednu stopu.
- V jednej jazde dopadni po triku vo vzduchu, dokonči celé zábradlie a vyjdi na stenu U-rampy nad tyrkysovú čiaru. Vráť sa do stredu, aby sa započítal wallride. Každú stenu môžeš bodovať raz. Za všetky tri značky dostaneš v cieli **3 000 bodov** navyše. Časový bonus tu nie je.
- **Prežitie** môžeš hrať na všetkých deviatich tratiach. Máš jeden život. Prvý pád zastaví meranie vzdialenosti aj času. Šmyk po náraze ti metre navyše nepridá. Dokonči trať bez pádu a získaš plnú vzdialenosť.

Park ukladá tvoje najvyššie skóre a Prežitie najväčšiu vzdialenosť na každej trati. Tieto rekordy ostávajú v prehliadači oddelene od online tabuliek, výziev, ducha a pôvodných rekordov.

## Na čas · Time Attack

V menu stlač **C** alebo pod ikonou štyroch štvorčekov vyber **Na čas**. Na Slnečnom sedle skús prvých osem brán. Na všetkých deviatich tratiach ich spolu nájdeš 100.

- Šípka ukazuje, kam treba zatočiť. Keď dosku zarovnáš medzi vlajky, ukazovateľ zozelenie. Pri prejazde rozhoduje poloha v okamihu pretnutia čiary. Bránou môžeš aj preletieť.
- Za vynechanú bránu sa k času pripočítajú **3 sekundy**. Čas vľavo hore už obsahuje všetky tresty. V pauze čas stojí. Najnižší výsledný čas na každej trati vyhráva.
- Pri prvej jazde uvidíš po prejazde bránou medzičas. Pri ďalších pokusoch ukazuje **Δ** rozdiel oproti tvojej najlepšej jazde. Záporné číslo znamená náskok. V cieli rozbaľ **Medzičasy po bránach** a pozri si, kde si stratil čas.
- Na Polárnej noci sa počas úniku pred lavínou presunie smer k bráne nad ukazovateľ prejdenej vzdialenosti.

## Nočná jazda · Night Ride

V menu stlač **J** alebo vyber **Nočná jazda**. Všetkých deväť tratí môžeš zjazdiť aj pod polárnou žiarou. Čelovka sleduje oblúky a svah pred doskou. Okraje zjazdovky spoznáš podľa odraziek. Pred ostrou zákrutou pribrzdi.

- Zober kryštál alebo preleť kruhom a svetlo sa na **5 sekúnd** zosilní. Ďalší kryštál či kruh obnoví odpočet na päť sekúnd. Základné svetlo svieti stále.
- Za každý celý meter prejdený so zosilneným svetlom dostaneš v cieli **2 body** navyše. Výsledkom je skóre z jazdy a svetelný bonus.
- Časy, medzičasy aj nočné skóre sa ukladajú v prehliadači samostatne pre každú trať. Oba režimy fungujú offline a nemenia online rebríčky, výzvy ani záznamy ducha.

## Prvá jazda

1. Na precvičenie odrazov si šípkami vyber **Snehový chrám** (04). Stlač Enter a drž W. Prvú rampu máš priamo pred sebou.
2. Na konci modrej rampy stlač **medzerník a F**. Jazdec sa odrazí vyššie a pri dostatočne dlhom lete spraví salto. Prelet cez tyrkysový kruh pridá body a zrýchlenie.
3. Pokračuj rovno. Po 109 metroch ťa oranžové šípky privedú na prvé zábradlie. V zelenej časti stlač **medzerník**. Pri odraze podrž **Q alebo E** a klávesom **X** chyť dosku. Triky vo vzduchu sa započítajú po úspešnom dopade.
4. V pauze skontroluj priebeh výziev. Dôjdi až do cieľa, aby sa výsledok uložil. Na ďalší pokus si hra zapamätá poslednú trať.

## Ovládanie

| Klávesy | Akcia |
| --- | --- |
| ← → alebo A D | Oblúky a vyvažovanie na zábradlí |
| ↑ ↓ alebo W S | Skrčenie na zrýchlenie a brzdenie šmykom |
| Medzerník | Skok zo snehu, odraz na konci rampy alebo zoskok zo zábradlia |
| Shift alebo ťuknutie na plný ukazovateľ adrenalínu | Päť sekúnd zrýchlenia a dvojnásobných bodov |
| W alebo ↑ vo vzduchu | Frontflip – salto vpred |
| S alebo ↓ vo vzduchu | Backflip – salto vzad |
| F pri odraze | Okamžité salto podľa smeru, bez smeru vpred |
| Q alebo E | Otočka vo vzduchu |
| X | Chytenie dosky vo vzduchu |
| X + W alebo X + ↑ | Nose Grab, úchop špičky |
| X + S alebo X + ↓ | Tail Grab, úchop pätky |
| T | Zobrazenie alebo skrytie ducha |
| B v menu | Výber zo všetkých režimov |
| K v menu | Freestyle Park |
| C v menu | Na čas |
| J v menu | Nočná jazda |
| L v menu | Freestyle alebo Únik pred lavínou |
| N v menu | Nekonečná jazda |
| V v menu | Výzvy vo Freestyle alebo pravidlá vybraného režimu |
| G v menu | Garáž |
| P alebo Esc | Pauza a pokračovanie |
| H | Ovládanie |
| M | Zapnutie a vypnutie zvuku |
| Drž R aspoň 3 sekundy | Reštart trate |
| Enter v cieli | Ďalšia trať |
| Esc v cieli | Výber trate |

Pri držaní **R** sleduj ukazovateľ priebehu. Ak kláves pustíš skôr, prepneš okno, skryješ kartu alebo zmeníš herný režim, odpočet sa zruší. Krátke stlačenia sa nesčítavajú. Ďalší reštart vyžaduje nové stlačenie. Na telefóne stačí v pauze ťuknúť na **Odznova**.

## Hudba a jazyk

Zimná melódia so zvončekmi sa spustí pri prvom kliknutí, ťuknutí alebo stlačení klávesu v menu. Ak chceš počúvať hudbu ešte pred jazdou, vyber **Zapnúť zvuk** alebo stlač **M**. Tým istým tlačidlom zvuk stlmíš. Hra si stlmenie zapamätá aj pri ďalšom otvorení.

Pri štarte hudba stíchne. Počas jazdy počuješ vietor podľa rýchlosti, záber hrany, brzdenie, kovový zvuk zábradlia a sneh pri odraze, dopade či páde. V pauze a pri skrytí karty zvuk stíchne.

Tlačidlo **EN** v hornej lište menu prepne hru do angličtiny. Cez **SK** sa vrátiš k slovenčine. Voľba sa uloží v prehliadači a neovplyvní rekordy, výzvy ani výbavu.

## Tesný prejazd a adrenalín

Prejdi popri strome alebo skale s najviac **80 cm** medzi doskou a hranicou nárazu. Získaš 150 základných bodov, 25 % adrenalínu a krátke zrýchlenie. Za prejazd jednou bránou sa odmena počíta raz. Pri náraze alebo prelete vysoko nad prekážkou bonus nedostaneš.

Adrenalín nabíjajú aj čisté dopady, triky, prelety kruhmi, dokončené zábradlia a každé štyri úspechy v sérii. Keď sa ukazovateľ rozsvieti nazeleno, stlač **Shift** alebo na telefóne ťukni na **ŠTART** nad trikmi. Na 5 sekúnd jazdy sa zvýši cieľová rýchlosť o 20 % a zdvojnásobia sa body vrátane násobiča série. Časový bonus v cieli zostáva rovnaký. Pauza zastaví odpočet a pád vybije celý ukazovateľ.

## Čo si vyskúšať na tratiach

Vzdialenosti sa počítajú od štartu. Ukazovateľ pri názve trate počas jazdy odpočítava metre do cieľa.

- **Slnečné sedlo a Tichý fjord** majú pásy hlbokého prašanu. Spomaľujú, zanecháš v nich širšiu stopu a od hrán lieta viac snehu.
- **Polárna noc** má od 732 m výstrahu pred lavínou. Medzi 786. a 1 002. metrom sleduj náskok, zrýchli na snehu cez W, ↑ alebo páčku hore. Ak unikneš, získaš 650 základných bodov. Ak ťa lavína dobehne, po páde môžeš pokračovať.
- **Ľadová tiesňava** má päť modrých ľadových pásov. Hrany tam držia slabšie, preto začni zatáčať a brzdiť skôr.
- **Horská stanica** ponúka na 492. metri skratku. Udrž sa na tyrkysovej stope vľavo až po druhú dvojicu vlajok pri 528 m. Získaš 650 základných bodov a 2,5 sekundy zrýchlenia. Kryštály na pravej ceste ti neprerušia sériu, ak zostaneš v skratke.
- **Nad oblakmi** má od 273 do 378 m U-rampu. Vyjdi nad tyrkysovú čiaru na stene a zatoč späť do stredu. Za Wallride získaš 450 základných bodov a 20 % adrenalínu raz na každej strane. Stred zostáva voľný pre nájazd na zábradlie.
- **Ohnivá kaldera** má kotúľajúce sa balvany pri 255 a 1 064 m. Na trati **Tichý fjord** padajú stromy pri 312 a 1 440 m. Sleduj smer výstrahy a žlté šípky na snehu. Stred trate je prejazdný.

## Frontflip a backflip

Po odraze podrž smer aspoň 0,15 sekundy. **W alebo ↑** spustí frontflip, **S alebo ↓** backflip. Na telefóne použi páčku hore alebo dole. Pri krátkom lete sa automatické salto nespustí. Rozbehnuté salto už smer nezmení. Na obyčajný skok pusti smer pri odraze.

Pri držaní **X** alebo **GRAB** má prednosť úchop. Ak chceš oboje, najprv začni salto a potom chyť dosku. Na okamžitý odraz do salta môžeš použiť **F** alebo **SALTO**. Pri neskorom stlačení hrozí pád. Oba smery sa počítajú do výziev rovnako.

## Nose Grab a Tail Grab

Skús prvú rampu na trati **Nad oblakmi**. Po odraze drž **X** a stlač **W** pre špičku alebo **S** pre pätku. Na telefóne drž **GRAB** a vychýľ páčku hore alebo dole. Pri údajoch o lete uvidíš zvýraznený koniec dosky. Po 0,2 sekundy súvislého držania ukazovateľ zozelenie. Smer už môžeš pustiť.

Za úchop špičky alebo pätky získaš po úspešnom dopade **300 bodov** pred násobičom. V jednom skoku sa počíta iba jeden úchop. Môžeš ho spojiť s otočkou aj saltom. Pred pristátím jazdec dosku pustí a vyrovná podľa svahu. V cieli uvidíš počty dokončených úchopov a duch si ich zapamätá pri novej najrýchlejšej jazde.

## Čistý dopad

Na prvej rampe v **Snehovom chráme** sa odraz medzerníkom alebo tlačidlom **SKOK**. Hneď začni salto cez **F** alebo **SALTO**. Pri klesaní pôsobí o 18 % väčšie tiažové zrýchlenie. Na otočku zostáva menej času, no výška odrazu sa nemení.

- Pri dotyku so snehom sa smer dosky porovná so skutočným smerom jazdy. Aj v oblúku môžeš pristáť čisto. Pri odchýlke nad **35°**, prípadne pri nedotočenom salte alebo otočke mimo tejto tolerancie, jazdec spadne.
- Ak držíš **Q**, **E** alebo **360°**, ďalšia otočka začne iba s dostatkom času. Nové stlačenie môže začať riskantný trik aj počas klesania. Na vyskúšanie pádu začni salto až v druhej polovici letu.
- Po úspešnom skoku s výškou aspoň 1 m a letom dlhším ako 0,35 s sa ukáže **Čistý dopad!** Počet takýchto dopadov uvidíš v cieli.
- Pri páde sa preruší séria a nezapočítajú sa triky z aktuálneho skoku. Dovtedy získané body ostanú. Jazdec sa za sekundu postaví. Ak máš v systéme zapnuté obmedzenie pohybu, kamera sa pri páde nezatrasie.

## Jazda po zábradlí

Na deviatich tratiach je spolu 50 oranžových zábradlí. V cieli sa pri rozvetvení počíta iba jedna z dvoch súbežných možností. Vojdi na nájazd približne stredom a pusti smerové klávesy. Doska sa sama natočí naprieč. Ak sa biela značka blíži k okraju ukazovateľa, krátko stlač šípku opačným smerom. Dlhým podržaním zídeš bokom.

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

Za kryštál získaš 100 bodov, za prelet kruhom 450, za každú dokončenú otočku o 360° ďalších 300, za salto 500, za bežný úchop 175 a za Nose Grab alebo Tail Grab 300. Po každej štvorici úspechov stúpne násobič až na 5×. Pád alebo prejazd ďaleko od kryštálu sériu ukončí. Pri dopade po triku dostaneš krátke zrýchlenie. V cieli sa pripočíta bonus podľa času.

| Trať | Dĺžka | Bronz | Striebro | Zlato |
| --- | ---: | ---: | ---: | ---: |
| Slnečné sedlo | 1 050 m | 3 000 | 7 000 | 14 000 |
| Ružový žľab | 1 450 m | 4 000 | 9 500 | 18 000 |
| Polárna noc | 1 850 m | 5 000 | 12 000 | 22 000 |
| Snehový chrám | 1 680 m | 6 000 | 16 000 | 32 000 |
| Ľadová tiesňava | 1 260 m | 4 500 | 11 500 | 23 000 |
| Horská stanica | 1 440 m | 6 000 | 16 000 | 32 000 |
| Nad oblakmi | 1 620 m | 7 500 | 20 500 | 40 000 |
| Ohnivá kaldera | 1 800 m | 6 500 | 17 000 | 35 000 |
| Tichý fjord | 1 560 m | 5 000 | 13 500 | 28 000 |

Miestne rekordy, záznamy jázd, výzvy a výbava sa ukladajú v prehliadači cez `localStorage`. Po presunutí hry alebo zmene prehliadača môžeš mať samostatné výsledky.

## Zdrojový kód

- `physics.js` počíta pohyb dosky, sklon, záber hrany, odrazy a tlmenie dopadu v krokoch po 1/120 sekundy.
- `game.js` spravuje vstup, kameru, kolízie, body a prekážky.
- `language.js` spravuje slovenčinu, angličtinu a formátovanie čísel.
- `adrenaline.js` vyhodnocuje tesné prejazdy, nabíjanie adrenalínu a farebnú stopu.
- `endless.js` generuje úseky Nekonečnej jazdy, sleduje životy, brány a vzdialenosť.
- `rides.js` a `rides.css` spravujú výber režimu, pravidlá parku a Prežitia aj ich miestne rekordy.
- `time.js` rozmiestňuje kontrolné brány, meria prejazdy a porovnáva medzičasy s osobným rekordom.
- `night.js` vykresľuje nočnú oblohu a svetlo čelovky a počíta svetelný bonus.
- `park.js` pripravuje skoky, zábradlia a značky v parku.
- `escape.js` spravuje samostatný režim Únik pred lavínou a jeho rekordy.
- `hazards.js` riadi padajúce stromy a balvany. `avalanche.js` počíta pohyb lavíny v Polárnej noci.
- `surfaces.js` spája vzhľad ľadu a prašanu s priľnavosťou dosky.
- `shortcut.js` a `halfpipe.js` vytvárajú skratku a U-rampy a vyhodnocujú prejazd.
- `audio.js` vytvára pôvodnú hudbu v menu a zvuky jazdy priamo v prehliadači cez Web Audio.
- `mountain.js` obsahuje parametre tratí, panorámy, lesy a pohyblivú lanovku.
- `trails.js` určuje profil a rozloženie nových tratí. `horizons.js` kreslí ich panorámy a `scenery.js` vytvára priestorové kulisy.
- `rider.js` vytvára postavu, snowboard, stopy v snehu a snehový prach.
- `freestyle.js` riadi saltá, úchopy, kruhy a bonus za prelet.
- `rails.js` riadi rozmiestnenie zábradlí, rovnováhu a odrazy. `rail-art.js` kreslí ich konštrukciu a iskry.
- `ghost.js` zaznamenáva a prehráva najrýchlejšiu jazdu na každej trati.
- `club.js` spravuje garáž, výzvy a uložený postup.
- `index.html` a `style.css` tvoria rozhranie.
- `online.js` a `online.css` zabezpečujú účet a rebríčky. Firebase SDK 12.19.0 z Google CDN sa načíta až pri otvorení rebríčka. [Verejná konfigurácia webovej aplikácie](https://firebase.google.com/docs/projects/api-keys) identifikuje projekt. Prístup k dátam riadia pravidlá v `firestore.rules`.
- `firebase.json` obsahuje lokálne nastavenia emulátorov. Na vývoj použi samostatný testovací projekt. Pre vlastnú kópiu hry nahraď konfiguráciu v `online.js` údajmi vlastnej webovej aplikácie a uprav odkazy na GitHub Pages.
- `touch.js` a `mobile.css` spravujú dotykovú páčku, gestá a rozloženie na telefóne.
- `vendor/` obsahuje Three.js 0.160.1 (MIT) a písma Barlow a Barlow Condensed (SIL Open Font License). Licencie sú priložené v rovnakom priečinku.

### Dopad na zábradlie
Pri dopade z výšky sa doska počas prvých troch metrov plynulo vyrovnáva na zábradlí. Rýchlosť po dopade zohľadňuje tlmenie. Vyskúšaj skok na hornú plochu zábradlia a jemne vyvažuj šípkami.

Ukazovateľ rovnováhy na zábradlí aktualizuje grafiku pri zmene hodnoty. Poloha ihly a výplne sa zaokrúhľuje na desatinu percenta.

Snehové častice používajú predpočítanú rýchlosť pádu a jednoduché prechádzanie cez hranice priestoru. Vzhľad a počet častíc zostávajú zachované.

Snehový prach odosiela nové polohy do grafickej pamäte iba pri vzniku alebo pohybe častíc. Počet a vzhľad častíc zostávajú zachované.
