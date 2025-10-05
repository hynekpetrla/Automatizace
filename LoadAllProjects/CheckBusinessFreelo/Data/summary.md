# SAB1 - Vývoj - Kompletní sumarizace dokumentace

*Generováno: 2025-10-05*
*Zdroj: HTML export z Confluence - SAB - Vývoj (SAB1)*

---

## 1. PŘEHLED DOKUMENTŮ

### 1.1 Klíčové dokumenty pro vývojový proces
- **Proces vývoje požadavků od zadání po vystavení** (ID: 187269256)
- **Základní proces vývoje požadavku** (ID: 210895078)
- **Vývojový cyklus (Sprint)** (ID: 187302146)
- **Základní proces vývoje požadavku - Detail** (ID: 192970868)
- **Kontrolní checklist - pro každé PROD vystavení** (ID: 318570559)

### 1.2 Role a organizační struktura
- **Project Manager - popis pozice** (ID: 59900027)
- **Program Manager - popis pozice** (ID: 216531483)
- **Fakturace** (ID: 216891395)

### 1.3 Freelo projekty a workflow
- **Projektové Freelo** (ID: 96960525)
- **Pole k vyplnění v úkolu ve Freelo** (ID: 102826304)
- **Pojmenovávání úkolů ve Freelo** (ID: 107249794)

### 1.4 Testování a QA
- **Playwright - popis technologie** (ID: 303366173)
- **Playwright - Best Practices** (ID: 314572850)
- **Jak reportovat bugy** (ID: 302317569)

---

## 2. VÝVOJOVÝ PROCES - PŘEHLED

### 2.1 Základní vývojový cyklus (Sprint)
- **Délka sprintu:** 14 dní
- **Verzování:** Podle data vystavení (formát MMDD)
- **Proces:** Není zavedena standardní Agilní Scrum metodika, sprint se řeší primárně z pohledu finálního testování a vystavení do produkce

### 2.2 Stavy vývojového úkolu

#### STAV 1: Zadání v přípravě - Backlog
- PM vytvoří úkol na zpracování vývojové analýzy
- PM přiřadí analytika
- PM propojí provazbu mezi vývojovým úkolem a business úkolem
- Do popisu přidá business zadání, akceptační kritéria a všechny podklady
- **DoD:** Vytvořený úkol, přiřazený analytik, priorita, odhad, termíny od-do, provazba na BUS úkol, zadání v popisu a AC

#### STAV 2: Zadání v přípravě
- Analytik zpracovává vývojovou analýzu na základě business zadání a AC
- Vývojovou analýzu nechá odsouhlasit business zadavatelem
- Po odsouhlasení aktualizuje odhad pracnosti
- Analytik vypracuje testovací scénáře (pozitivní průchod)
- **DoD:** Analýza dokončená a odsouhlasená od Business zadavatele, aktualizován odhad pracnosti, připravené TS

#### STAV 3: Backlog
- PM přiřadí vývojáře a aktualizuje dev pracnost
- U úkolů v Business Freelu je informován Copywriter
- **DoD:** Odhad pracnosti pro vývoj, přiřazený vývojář

#### STAV 4: Zadáno
- PM zaplánuje úkol s termínem
- Vývojář přepne do stavu Rozpracováno v momentě, kdy začíná pracovat
- **DoD:** Hotová vývojová analýza odsouhlasená businessem, TS a AC v popisu úkolu, odhad pracnosti, Jira issue (extID), termín dokončení

#### STAV 5: Rozpracováno
- Vývojář započne vývoj
- Pro každý úkol je vytvořena branch podle branching modelu
- Pattern branche: `FREELO_ID_INICIALY_NAZEV` (např. `feature/12490979_ds_nova_sekce_novinky`)
- Jakmile je úkol dokončen, vývojář:
  - Updatuje základní testovací scénář
  - Sepíše výsledek své práce v rámci DEV SMOKE TEST
  - Doplní všechny potřebné informace k vystavení
  - Nasadí na testovací prostředí
  - Vytvoří Pull request na GitHubu
- **DoD:** Dokončený development, provedení DEV Smoke testu, Pull request, nasazení na test prostředí, informace k vystavení

#### STAV 6: V code review
- Seniorní vývojář dokončí CR a potvrdí úkol jako OK
- V případě problémů vývojář opraví a dává znovu na CR
- Po OK se mergne do testovací větve (pro Blogic tým)
- Vývojář předá požadavek na QA

#### STAV 7: K testování (interní test)
- QA kontroluje, zda vývojář odevzdal úkol se všemi náležitostmi
- QA testuje podle vývojového zadání, AC, připravených TS a Business zadání
- Chyby popíše do úkolu formou komentáře/podúkolu
- Pokud je úkol OK, označí pomocí ✅ TS a AC
- QA Tester předává na QA koordinátora s požadavkem na merge do staging větve
- **DoD:** Označení v popisu u TS a AC, že vše prošlo; přepnutí na QA a do stavu testování na staging; mergován do staging větve

#### STAV 8: K testování (staging)
- Vývojový úkol vystavěn na stagingové prostředí
- Analytik/PM v BUS freelo přepne do stavu "1. ke kontrole"
- Business testuje a potvrzuje
- V případě chyb Analytik zadá chyby vývojáři k opravě
- Pod úkol v Business se přepne na Copywritera
- **DoD:** Potvrzení od Business zadavatele, že je vše dle zadání; potvrzené splněné AC; všechny náležitosti k vystavení

#### STAV 9: K nasazení
- Úkol je squashnut do větve `develop` QA Koordinátorem
- Nastaví datum PROD releasu dle kalendáře vystavení
- **DoD:** Splněné náležitosti úkolu, datum PROD release, vyplněná novinka

#### STAV 10: Schváleno k nasazení
- QA Koordinátor zkontroluje všechny náležitosti k vystavení
- Zmerguje z větve `develop` do větve `release` klasickým mergem
- Release větev je vystavena na prerelease prostředí
- QA testeři protestují úkoly ve verzi
- QA koordinátor zmerguje větev master s release větví
- **DoD:** Vystavená release větev na prerelease, zapsání do release notes, kontrola funkčností, regresní testy, merge větve master s release

#### STAV 11: Nasazeno
- Úkol je po nasazení ověřen na produkci (QA, analytik, zadavatel)
- Je odeslána novinka (interní téměř vždy, na poradce dle domluvy)
- Úkol je uzavřen
- V případě chyby je vrácen k opravě do stavu Rozpracováno

---

## 3. KALENDÁŘ SPRINTU - KONTROLNÍ CHECKLIST

### Týden 1 - Uzávěrka a příprava
**Krok 1: Pátek EoD - Uzávěrka vývoje**
- Uzavření vývoje – poslední možnost přidat otestované úkoly
- Pro Features = vývoj je otestovaný a schválený businessem
- Pro opravy = vývojový task je opravený a interně otestovaný
- Každý task má štítek "Schváleno k nasazení" a je zmergovaný do develop + přidáno datum releasu
- **Odpovědnost:** QA koordinátor

**Krok 2: Pondělí EoD - Příprava vystavení**
- Vytvoření úkolu k vystavení (Freelo)
- Kontrola úkolů
- Příprava release větve `release_MMDD` na prerelease prostředí
- Označení ručních kroků (DB, crony, patche)
- **Odpovědnost:** QA koordinátor

**Krok 3: Úterý 15:00 - Release notes k finálnímu schválení**
- PM předá info ve Freelu o vystavení
- Informace o úkolech ve vystavení, které chce Business zkontrolovat
- **Odpovědnost:** PM (QA)

### Týden 2 - Testování a nasazení
**Krok 4: Do Pátku EoD - Finální testování QA**
- QA a testeři kompletně testují verzi na prerelease prostředí
- Unity testy pro dané feature a regresní testy všech aplikací
- Opravy nalezených chyb na pre-release prostředí
- **Odpovědnost:** QA tým

**Krok 5: Pondělí do 12:00 - Rozhodnutí o releasu**
- Finální opravy nalezených bugů, retest
- Vyhodnocení připravenosti a potvrzení release nebo rozhodnutí o odložení
- Potvrzení info do chat skupiny s vystavovateli
- **Odpovědnost:** QA koordinátor

**Krok 6: Středa 12:00 - Finalizace vystavení**
- Kontrola připravenosti: buildy, novinky, návody, souhlasy Business
- Příprava úkolu pro vystavovatele
- **Odpovědnost:** QA koordinátor

**Krok 7: Čtvrtek 6:00 - Vystavení na produkci**
- Release větev nasazena na produkci
- Merge do master a následně zpět do develop
- Kontrola základní funkčnosti na produkci
- **Odpovědnost:** Vystavovatel

**Krok 8: Čtvrtek EOD - Kontrola dotažení masteru do developu**
- Automatické dotažení master do developu v gitu
- **Odpovědnost:** QA koordinátor

**Krok 9: Čtvrtek 16:00 - Komunikace novinek**
- Odeslání emailu s novinkami o vystavených úpravách
- **Odpovědnost:** QA Kristi

**Krok 10: Do Pátku 16:00 - Kontrola na PROD prostředí**
- Kontrola úkolů na PROD prostředí
- Předání Business
- Úkoly předané zadavatelům s informacemi o nasazení
- Změna stavů na Nasazeno/Dokončení
- Změna štítků ze "Schváleno k nasazení" na "NASAZENO"
- **Odpovědnost:** QA, PM, Analytici

**Krok 11: Pondělí následující týden - Uzavření**
- Označení release notes jako vystaveno
- Uzavření úkolů k vystavení (interní i v SAB projekty)
- **Odpovědnost:** QA koordinátor a PM

---

## 4. ROLE A ODPOVĚDNOSTI

### 4.1 Project Manager (PM)
**Hlavní účel pozice:**
- Odpovídá za plánování, průběh, dokončení a předání úkolů/projektů
- Řídí projekt s ohledem na očekávání zadavatele
- Dodává všechny domluvené výstupy v dohodnuté kvalitě, kvantitě, termínu a rozpočtu
- Odpovídá za kvalitu složení, řízení a podporu týmu na oddělení vývoje

**Rozdělení agendy:**
- Projektové plánování úkolů/projektů: 30%
- Vystavování/Koordinace vystavování: 20%
- Mikromanagement úkolů: 20%
- Controlling: 10%
- Ostatní (Analýzy, řešení úkolů, dokumentace): 20%

**Konkrétní činnosti:**
- Příprava, koordinace a akce po vystavení
- Projektové plánování úkolů/projektů v Business Freelu
- Plánování práce pro jednotlivé kolegy (minimálně na 14 dní dopředu)
- Operativa: hlídání chyb ve sjednavači, kontrola logu chyb

### 4.2 Program Manager
**Hlavní účel pozice:**
- Odpovídá za řízení a koordinaci produktů
- Plánování, průběh a dokončení projektů s ohledem na strategické cíle společnosti
- Zajišťuje úzkou spolupráci s vedením firmy a dalšími odděleními

**Klíčové odpovědnosti:**
- Řízení a koordinace vývoje produktů
- Plánování programů/projektů od zahájení po dokončení
- Podpora a řízení týmů napříč celou firmou (vývoj, marketing, prodej)
- Organizace status meetingů a reportování stavu
- Komunikace se všemi zainteresovanými stranami
- Udržení projektového plánu a jeho prezentace
- Sledování dodržování termínů, rozpočtů a výstupů

**Rozdělení agendy:**
- Koordinace mezi týmy, řešení problémů: 40%
- Sledování stavu projektů, aktualizace harmonogramu: 23%
- Příprava podkladů pro vedení, organizace meetingů: 10%
- Vyjasňování požadavků na výstupy produktů: 10%
- Rozdělování úkolů mezi týmy: 13%
- Fakturace, objednávky: 5%

### 4.3 Fakturace (Program Manager)
**Podúkoly:**
1. První den v měsíci odeslat fakturu za Brevo na účetní
2. Vyúčtování za GoSMS - poslat na fakturace@sabservis.cz s kódem IO-25-003 GoSMS

**Kódy pro fakturace:**
- Shanna media: IO-25-009
- 650 Industries, Inc. (Expo): IO-25-004

---

## 5. FREELO PROJEKTY A WORKFLOW

### 5.1 Přehled Freelo projektů

#### Business oblast
- **SAB projekty:** Business úkoly, které jsou ve vývoji (mají vývojový obraz)
- **Projekty v přípravě:** Business úkoly, kde se plánuje zařazení do vývoje

#### Vývoj oblast
- **SAB vývoj:** Vývojové úkoly - tým SAB
- **SAB vývoj - II:** Vývojové úkoly - tým Blogic
- **SAB vývoj - Aktivity v myDOCK:** Vývojové úkoly specifického projektu
- **SAB vývoj - myNOTE:** Vývojové úkoly specifického projektu
- **SAB vývoj - Úkolovník:** Vývojové úkoly specifického projektu

#### Testování oblast
- **SAB testování:** Úkoly k testování větších úkolů/projektů s pomocí SAB podpory

#### Servis oblast
- **SAB vývoj - Servis:** Technické chyby z error logu a cronu, technické úpravy, optimalizace, refactor

#### Support oblast
- **SAB vývoj - Support:** Chyby hlášené poradci, backoffice, podpora; drobné úkoly a úpravy (max 2h); drobné supportní požadavky

### 5.2 Pojmenovávání úkolů ve Freelo

**Název vývojového a business úkolu:**
```
"Název aplikace - Sekce - Popis úkolu"
```
Příklad: *"myDOCK - Kontakty - Úprava grafu DPS v portfoliu"*

**Název úkolu s chybou (v support projektu):**
```
"Typ support požadavku - Název aplikace - Sekce - Popis chyby"
```
Příklad: *"Chyba ze sítě - myDOCK - Kontakty - nesprávný formát data platnosti dokladů při exportu kontaktů"*

### 5.3 Pole k vyplnění v úkolu

#### Business úkol - Standardní pole
- **Řešitel:** Kdo má splnit nejbližší akci
- **Sledující**
- **Termín(y):** Termín splnění nejbližší akce
- **Priorita:** Žádná (do seznamu 6), Zelená (klasický), Žlutá (důležité), Červená (urgentní)
- **Odhad:** Prvotně zadavatel (10, 50, 100, 500, 999), od seznamu 5 upřesňuje vývoj
- **Vazby:** Provázání souvisejících úkolů

#### Business úkol - Vlastní pole
- **Priorita za obchod:** Číslo důležitosti pro vývoj
- **Produktový vlastník:** Odpovědná osoba z Produktového týmu
- **Analytik:** Analytik z vývojového týmu
- **Plánované spuštění:** Termín realistického odhadu nasazení na produkci
- **Požadované spuštění:** Termín požadovaný zadavatelem
- **Oddělení:** Z jakého oddělení přišel požadavek
- **PM vývoj:** Zodpovědná osoba za úkol pro vývoj
- **Zadavatel:** Kdo požadavek zadal
- **ExtID:** ID pro projekty s nsure a externí dodavatele

#### Vývojový úkol - Standardní pole
- **Termín:** Kdy chceme daný úkol nasadit na produkci
- **Řešitel:** Kdo má splnit nejbližší akci
- **Priorita:** Zelená (klasický), Žlutá (důležité), Červená (urgentní)
- **Odhad:** Odhad časové náročnosti vývoje
- **Vazby:** Provázání souvisejících úkolů

#### Vývojový úkol - Vlastní pole
- **ExtID:** ID navázaného úkolu v JIRA
- **Analytik:** Analytik z vývojového týmu
- **Hlavní vývojář:** Vývojář, který je hlavním řešitelem

#### Vývojový úkol - Pole "Popis úkolu"
1. **Zadání pro vývoj** (připraví analytik)
   - Popis úkolu pro vývojáře
   - U malých úkolů v Popisu, jinak odkaz na Confluence
2. **Testování** (připraví vývojář)
   - Test case pro QA
3. **Postup pro vystavení** (připraví vývojář)
   - Branche pro vystavení
   - Další technické informace nezbytné pro nasazení
4. **Interní novinka**
   - Stručný text novinky nebo jako podúkol

---

## 6. BUSINESS ÚKOL - PROCES CELOFIREMNÍHO POŽADAVKU

### T-10: Projektový dotazník
- Zadavatel vyplní Dotazník s popisem požadavku
- Ředitel oddělení musí schválit před zadáním
- Úkol automaticky založen do Freela do sekce "8.1 Čekárna projektů"

### T-8: Čekárna projektů
- Produktové oddělení kontroluje všechny informace
- Do 14 dní na projektové schůzce rozhodnutí o realizaci
- Vývojové oddělení doplní Hrubý odhad do pole "Plán - Odhad"

### T-9: Zrušené a zamítnuté projekty
- Požadavky, které nebyly schváleny
- Zamítnutí se oznamuje zadavateli s důvodem

### T-7: Plánované projekty
- Požadavek bude realizován
- Produktové oddělení zaplánuje termín přípravy Business zadání

### T-6: Připravené zadání (Byznysová část)
- Produktový analytik tvoří detaily: obchodní popis, cíle, přínosy, specifikaci
- Výstupem je finální byznysové zadání schválené produktovým ředitelem/manažerem
- Marketing je informován a začíná připravovat komunikační strategii
- Vývoj doplní prioritu a očekávaný termín realizace

### T-5: Připravení zadání na vývoj
- Produktový analytik dotahuje zadání do podoby pro vývojové oddělení
- Kontroluje a doplní všechna povinná pole
- PM a Vývojový analytik validují zadání a formální připravenost
- Ve vývojovém úkolu stav "Zadání v přípravě - Backlog"

### T-4: Zadání v přípravě
- Vývojový analytik připravuje vývojové zadání
- Provádí spolu s vývojářem přesný odhad
- Pokud se zjistí zásadní nedostatky, může se požadavek vrátit do T-6
- Po potvrzení se posouvá do T-3

### T-3: Připravené zadání pro vývoj
- Backlog připravených zadání pro vývojáře
- Pokud na projektu nebudeme pracovat v nejbližších 6 měsících → "3.1 Připraveno k realizaci - on hold"
- PM úkol přiřadí vývojáři a přesune do T-2

### T-2: V realizaci
- Vývojové oddělení pracuje na implementaci
- U větších projektů pravidelná dema
- Vývoj informuje o dodržování termínů na projektových schůzkách

### T-1: Ke kontrole
- Požadavek po interním testování předán na kontrolu produktového oddělení
- Zadavatel a produktový analytik ověřuje výsledek
- Produktové oddělení připravuje komunikaci na poradce
- Marketing finalizuje kampaň
- Po úspěšném ověření zadavatel/analytik potvrdí a přidá štítek "schváleno k nasazení"

### T-0: Nasazeno
- Vývoj nasadí úpravy do produkce
- Informace o nasazení jako komentář a novinka do firmy
- Marketingové oddělení rozjíždí komunikační strategii
- Podpora je obeznámena a připravena
- Projekt se cca po 14 dnech uzavírá

---

## 7. VÝVOJOVÝ ÚKOL - ŠABLONA A NÁLEŽITOSTI

### 7.1 Šablona popisu úkolu

**Proč to děláme:**
[Popis důvodu]

**Akceptační kritéria (od Businessu):**
1. AC1:
2. AC2:
3. AC3:

*Výsledek zapíše QA a označí pomocí ✅ nebo ❌*

**Časové nahodnocení projektu:**
[U větších úkolů link na Excel, ze kterého vychází odhad]

**Zadání pro vývoj:**
- Confluence: [odkaz]
- Figma: [odkaz]
- Dopad na kopírování poradců: Ano/Ne

**Kde to najdu v aplikaci:**
[Krátký popisek nebo body jak se proklikat]

**Testovací scénáře (analytik):**
1. TC1 ✅
2. TC2 ❌

*Výsledek zapíše tester a označí pomocí ✅ nebo ❌*

**Vývojový smoke TEST:**
Co bylo otestováno:
1. bod ✅
2. bod ❌

**Novinka pro poradce:**
[NE / ANO (odkaz do business úkolu)]

**Interní novinka:**
[Do firmy se posílá skoro vždy, pokud možno i s obrázkem]

**Informace pro vystavení:**
- Repozitář + branch:
- Doplňující info:

### 7.2 Business úkol - Povinná pole při předání na vývoj
- Produktový vlastník
- Zadavatel
- Oddělení
- PM
- Ekosystém
- Kategorie

### 7.3 Předání úkolu na Business k ověření/testování
Business by úkoly neměl testovat, ale měl by pouze ověřit, že úkol je podle původního zadání.

**Úkol při předání obsahuje:**
- Testovací scénář (TS)/Use cases
- Odkazy na prostředí, kde je požadavek vystavený
- Termín do kdy potřebujeme mít požadavek ověřený
- Termín PROD vystavení

### 7.4 Odevzdání úkolu k testování
Vývojář doplní repozitář, branch a veškeré další informace před předáním k testování.

**Příklad informace pro vystavení:**
```
Branch:
Portal: feature/17094184_ds_kopirovani_dat_poradce_faze_4 - [PR]
SQL: 20250131_ds_kopirovani_dat_poradce.sql - [PR]
```

### 7.5 Pravidla přípravy HOTFIX do Produkce
1. CTO, PM nebo L2 Podpora určí, že požadavek půjde hotfixem a přidá štítek "HOTFIX"
2. Vývojář po dokončení připraví úkol se všemi náležitostmi
3. QA Tester po otestování zkontroluje náležitosti
4. QA tester přepne na Hynka/Jardu k nasazení a informuje do chatu

**Schvalovací matice pro mimořádný release:**
- **1. stupeň:** QA (Marek Hasoň) - Ověří náročnost a dopady
- **2. stupeň:** PM (Daniel Vaněk) - V případě zamítnutí v 1. stupni
- **3. stupeň:** CTO (Hynek Petrla) - Může rozhodnout i přes zamítnutí

### 7.6 Příprava vystavení do produkce - Souhrn
- QA zajistí existenci novinky (pro poradce musí být schválená)
- Úkol s dopadem na poradce je potvrzený za Business
- QA zajistí otestování produktovým oddělením a zadavatelem
- QA zajistí u Analytika informování vedoucího oddělení (pokud dopad na back-office)
- QA zkontroluje popsaný postup vystavení a ruční akce
- QA zkontroluje potřebu specifických oprávnění po vystavení

### 7.7 Risk Management - Ohrožený termín
Pokud se identifikuje ohrožení termínu:
1. V rámci oddělení vývoje se pokusí najít řešení (realokace kapacit, zmenšení scope, rozfázování, zvýšení priority)
2. Pokud není možné interně najít řešení → přinést na "Projektová status schůzka" v úterý
3. Pokud se řešení schválí → odprezentovat na "Online projektová schůzka" v pondělí

---

## 8. PLAYWRIGHT - AUTOMATIZOVANÉ TESTOVÁNÍ

### 8.1 Popis technologie Playwright

**Úvod:**
- Framework od Microsoftu pro automatizaci E2E testů webových aplikací
- Simuluje chování uživatele/testera (klikání, vyplňování formulářů, navigace)
- Podporuje více programovacích jazyků (JavaScript/TypeScript, Python, Java, C#)
- Jednotné API napříč prohlížeči (Chromium/Chrome, Firefox, WebKit/Safari)

**Klíčové vlastnosti:**
- **Auto-waiting:** Automaticky čeká na načtení prvků a synchronizuje akce
- **Paralelní spuštění:** Rozdělení testů mezi více vláken/prohlížečů
- **Intercepce sítě a API:** Zachytávání HTTP požadavků, mockované odpovědi
- **API testování:** Přímé volání REST API pomocí APIRequestContext
- **Reporty a trace:** HTML reporty, videa, screenshoty, Trace Viewer

**Přínosy nasazení:**
1. **Zajištění kvality a ochrana před regresemi:**
   - E2E testy ověřují aplikaci z pohledu koncového uživatele
   - Snižuje počet chyb v produkci

2. **Rychlejší zpětná vazba a jistota před nasazením:**
   - Integrace do CI/CD pipeline (GitHub Actions)
   - Pravidelné běhy (cron) nad produkční či testovací verzí

3. **Úspora času a kapacit QA:**
   - Automatizace opakujících se regresních testů
   - Testeři se mohou soustředit na exploratorní testování

4. **Lepší pokrytí a prevence chyb:**
   - Ověření, že všechny části aplikace fungují dohromady správně
   - Eliminace chyb dříve, než by je zjistili koncoví uživatelé

5. **Rychlost a spolehlivost:**
   - Minimalizuje flakiness (automatické čekání, izolace testů)
   - Paralelizace - celá sada testů během několika minut

6. **Integrace API a práce s testovacími daty:**
   - Kombinace UI a API testování v jednom nástroji
   - Nastavení testovacích dat přes API před UI testem

7. **Zapojení vývojářů do testování:**
   - Vývojářsky přívětivý framework
   - Shift-left přístup - kvalita už během vývoje

8. **Náklady a licence:**
   - Open-source a zdarma k použití
   - Žádné licenční poplatky

**Možná rizika a nevýhody:**
1. **Nutnost znalosti programování:**
   - Vyžaduje schopnost programovat
   - Křivka učení pro manuální testery

2. **Údržba testů a flakiness:**
   - Testy je nutné průběžně udržovat při změnách UI
   - Může zabrat značnou část času (až 50 % u rozsáhlých sad)

3. **Flaky testy a spolehlivost v CI:**
   - Mohou selhávat náhodně (načasování, síťové prodlevy, závislost na datech)
   - Falešné poplachy v CI pipeline

4. **Zdrojová náročnost a rychlost:**
   - Běh prohlížeče je náročný na CPU a paměť
   - Paralelní spuštění může zatížit testovací stroj

5. **Komplexita prostředí a CI integrace:**
   - První nastavení v CI/CD vyžaduje úsilí
   - Docker image a GitHub Action pro snadné zprovoznění

6. **Omezení:**
   - Není nástroj pro zátěžové či výkonnostní testy
   - Mobilní testování jen formou emulace (ne reálná zařízení)

### 8.2 Playwright - Best Practices

**Nastavení Playwrightu:**

1. **process.env.CI:**
   - `true`: testy běží v prostředí CI (např. GitHub Actions)
   - `false`: testy běží lokálně

2. **FullyParallel:**
   - Testy ve vnútri describe bloku se můžou spúšťať paralelně
   - Stabilita: `false`
   - Rychlost: `true`

3. **Retries:**
   - Vyšší hodnota = větší stabilita
   - Čím více paralelizmu, tím více flakiness → navýšit počet retries
   - Vždy lepší opakovat test než spouštět všechny znova
   - Příliš vysoká hodnota značí, že je test nestabilný nebo byl nalezen bug
   - **Odporučená hodnota: 3**

4. **Workers:**
   - Nižší hodnota = větší stabilita → bezpečný průchod testami
   - Nižší hodnota = potřebuje méně systémových prostředků
   - Vyšší hodnota = větší rychlost → narůstá flakiness
   - Vyšší hodnota = potřebuje více systémových prostředků
   - **Odporučená hodnota: aspoň 6, zkoušeno i 12**

5. **Timeouts:**
   - Není cestou je navyšovat do nekonečna
   - Test musí zběhnout pod minutu
   - Odporučuje se navyšovat jen mírně

6. **slowMo:**
   - Zpomalí akce (kliky, psaní, umístění kurzora, navigace)
   - Stabilizuje UI animace
   - **Odporučená hodnota: 50ms**
   - Snižuje flakiness

**Metody, kterým by se měli vyhybat:**
- `waitForTimeout(3000)` - blokuje test, playwright automaticky počká
- `waitFor({ state: 'visible' })` - zbytečné, playwright automaticky čeká
- `waitFor({ state: 'attached' })` - zbytečné, playwright automaticky čeká na přítomnost elementu
- `scrollIntoViewIfNeeded()` - zbytečné, playwright automaticky scrolluje
- `waitForSelector('#id')` - zbytečné, playwright čeká na element automaticky

**Debugging:**
- Screenshot při selhání testu:
```javascript
test('example', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Home');
}, { screenshot: 'only-on-failure' });
```
- HTML celé web stránky: `const html = await page.content();`
- HTML zvoleného elementu: `const html = await page.locator("#my-element").innerHTML();`
- Dump do souboru: `fs.writeFileSync("debug.html", html, "utf-8");`

**Praktické výsledky pro 18 testů pro 3 prohlížeče (54 testů):**
- Workers: 12
  - Flakiness: 9
  - Time: < 6 minutes
- Workers: 2
  - Flakiness: 3
  - Time: > 9 minutes

**Heuristický přístup:**
Vybrat přijatelné množství retries a zvyšovat paralelizmus na únosnou úroveň.
Čím delší čas ubehne od přihlášení, tím jsou testy méně stabilné.

**Inicializační script:**
- `test:mynote:login`: pouze přihlášení
- `test:mynote:all`: spustí všechny MyNote testy
- `test:mynote`: kombinuje 2 předchazující scripty

Inicializační script pro přihlášení spouštět jen s jedním prohlížečem:
- Generuje soubor, který drží session pro všechny prohlížeče
- Pokud by běhal pro každý prohlížeč, soubor se zbytečně přepisuje
- Zkrátí se tím čas

---

## 9. JAK REPORTOVAT BUGY

### 9.1 Prezentace a materiály
- Záznam z prezentace: WSmall_ Jak reportovat bugy z testů _ tipy a triky - 2025_06_25 09_28 CEST – Recording.mp4
- Prezentace v PDF: Bug reporting (1).pdf

### 9.2 Tipy pro efektivní reportování bugů
V prezentaci lze najít tipy, jak efektivně reportovat bugy.

**Základní informace v reportu:**
- Kdo problém nahlásil (ev.č., jméno poradce, jméno klienta, HSP)
- Prostředí, kde chyba nastala (zařízení, OS)
- Kdy (datum, čas)
- Jak k chybě došlo (lze ji reprodukovat?)

---

## 10. DODATEČNÉ INFORMACE A PROCESY

### 10.1 Mimořádné vystavení a vystavení oprav chyb

**Základní proces se řídí stejným postupem jako regulérní vystavení, mimo tyto rozdíly:**

1. Pokud je požadavek nutné vystavit dříve než další řádné vystavení:
   - Možnost vytvořit release na čtvrtek mimo standardní harmonogram
   - Připravit regulérní release, který obsahuje opravu nutných chyb a případně schválené funkce

2. **Schválení požadavku do mimořádného release:**
   Schvalovací matice popsána v kapitole 7.5

3. **Urgentní chyby:**
   - Mohou být vystaveny kdykoliv mimo sprint
   - Stačí požadavek otestovat na testovacím prostředí
   - Ověřit případně s Business
   - Dat vystavovateli k vystavení
   - Procesně prochází stejnými stavy jako regulérní požadavek, jenom ve zrychleném režimu

4. **Interně nalezené chyby:**
   - Nepředávají se ke kontrole na produkt

### 10.2 Kalendář a termíny

**Release management:**
- Termíny vystavování na PROD jsou vedeny v dokumentu "Release management - termíny vystavování na PROD a release notes"
- Aktuální vystavení sledovat na stránkách:
  - Vystavení 02/10/2025 (ID: 309493761)
  - Vystavení 16/10/2025 (ID: 221118622)

### 10.3 Další podpůrné procesy

**Proces přípravy releasu:**
- Detailně popsán v dokumentu ID: 178683907

**Branching model:**
- Technická práce s Gitem v rámci SAB projektů (ID: 103088197)
- Tasker Branching model (ID: 241205249)

**Testování:**
- Metodika testování a regresní testování SAB servis aplikace (ID: 248447530)
- Regresní testy (ID: 192250098)

**DEMO ukázky:**
- Koncept realizace DEMO ukázek v rámci release a vývoj procesu (ID: 265519183)

**Analytický proces:**
- Nestandardní případy (ID: 269516897)

**Plánování:**
- Plánování projektů - excel tabulka (ID: 188186646)
- Plánování business úkolů do vývoje (kapacitní plánování) (ID: 252641456)

**Support proces:**
- Supportní proces & zadávání chyb z produkce (ID: 107216989)
- Kontrola - chyby a logy evidované v Portálu (ID: 237830169)

**Vznik a postup požadavku:**
- Vznik a postup požadavku (ID: 226328616)
- Návrh úpravy Freelo custom polí (ID: 315490343)

---

## 11. KLÍČOVÉ ZKRATKY A POJMY

- **BUS** - Business
- **DoD** - Definition of Done
- **TS** - Testovací scénáře
- **AC** - Akceptační kritéria od Business
- **CR** - Code Review
- **PM** - Project Manager
- **QA** - Quality Assurance (testování)
- **E2E** - End-to-End (testování)
- **CI/CD** - Continuous Integration/Continuous Deployment
- **PR** - Pull Request
- **PROD** - Produkční prostředí
- **MMDD** - Formát data (měsíc den), např. 0130 = 30. ledna

---

## 12. PROSTŘEDÍ A VERZOVÁNÍ

### 12.1 Prostředí
- **Test:** Testovací prostředí pro vývojáře a QA
- **Staging:** Prostředí pro finální ověření před nasazením
- **Prerelease:** Prostředí pro release větev před vystavením na produkci
- **Produkce (PROD):** Ostré prostředí pro koncové uživatele

### 12.2 Git branche
- **feature/[FREELO_ID]_[INICIALY]_[NAZEV]** - Branch pro novou funkcionalitu
- **develop** - Vývojová větev, do které se squashují dokončené úkoly
- **release_MMDD** - Release větev pro konkrétní vystavení (např. release_0130)
- **master** - Produkční větev

### 12.3 Verzování a release
- Verze jsou pojmenovány podle data vystavení (formát MMDD)
- Příklad: release_0130 = vystavení 30. ledna
- Sprint má 14 dní
- Vystavování probíhá každé dva týdny ve čtvrtek ráno (6:00)

---

## ZÁVĚR

Tento dokument obsahuje kompletní sumarizaci procesů, pravidel a postupů pro vývoj v SAB. Dokumentace pokrývá:

1. **Vývojový proces** - od zadání po vystavení, včetně všech stavů a odpovědností
2. **Role a odpovědnosti** - detailní popis pozic PM a Program Manager
3. **Freelo projekty** - struktura, pojmenovávání a pole k vyplnění
4. **Kalendář sprintu** - kontrolní checklist s přesným časováním
5. **Testování** - Playwright best practices a reportování bugů
6. **Business procesy** - celofiremní workflow požadavků
7. **Technické detaily** - branching model, git workflow, prostředí

Dokumentace slouží jako referenční materiál pro:
- Ladění promptů pro automatizaci
- Onboarding nových členů týmu
- Zajištění konzistence procesů
- Rychlé dohledání postupů a pravidel

---

## 13. ZDROJ: RULES.TXT - ROZŠÍŘENÉ PROCESNÍ INFORMACE

### 13.1 Proces celofiremního požadavku (Detailní verze)

#### T-10: Projektový dotazník
- Zadavatel (kdokoliv z firmy se schválením svého ředitele) vyplní Dotazník s popisem požadavku
- Ředitel oddělení před zadáním posoudí vhodnost k realizaci
- Úkol z dotazníku je **automaticky založen ihned po vyplnění** do Freela do sekce 8.1 Čekárna projektů

#### T-8: Čekárna projektů
- Produktové oddělení dostává Dotazník ke zpracování
- Kontroluje správnost vyplnění a potvrzení ředitelem
- Do 14 dní se na projektové schůzce zadavatel dozví rozhodnutí o realizaci
- **Stav "8. Čekárna projektů - k rozhodnutí o realizaci":**
  - Požadavky, u kterých není možné rozhodnout nyní
  - Jsou vyžadovány další informace
  - Požadavek není zaplánován k realizaci v následujících 12 měsících
- **Vývojové oddělení doplní "Hrubý odhad" do pole "Plán - Odhad"**

#### T-9: Zrušené a zamítnuté projekty
- Požadavky neschválené ředitelem, produktovým ředitelem nebo nejsou pro firmu prioritní
- Zamítnuté požadavky se oznamují zadavateli s důvodem zamítnutí
- **Eskalační proces:**
  - Zadavatel nesouhlasí → probere s Produktovým managerem
  - Pokud se ani tak nedomluví → ředitel přinese na poradu vedení

#### T-7: Plánované projekty
- Požadavek bude realizován
- Produktové oddělení zaplánuje termín přípravy Business zadání dle požadovaného spuštění

#### T-6: Připravené zadání (Byznysová část)
Produktový analytik začne spolu se zadavatelem a dalšími klíčovými osobami tvořit:
- Obchodní popis požadavku, cíle, přínosy
- Předběžnou specifikaci a návrh řešení
- Zohlednění právních, provozních a marketingových potřeb
- **Grafický návrh/Wireframes**

**Výstupem je:**
- Finální byznysové zadání schválené produktovým ředitelem/manažerem
- Požadavek přesunut do **"5.1 Připravená business analýza"**
- Potvrzené zadání představeno na projektové schůzce
- Marketing je informován a zjišťuje dopad změny
- Začíná připravovat první myšlenky komunikační strategie

**Vývoj v této fázi:**
- Doplní prioritu do pole **"Priorita za obchod"**
- Doplní očekávaný termín do pole **"Plánované spuštění"**

#### T-5: Připravení zadání na vývoj
- Produktový analytik dotahuje byznysové zadání do podoby pro vývojové oddělení
- Zkontroluje a případně doplní všechna **povinná pole** (viz 13.3)
- **Produktový manager** předá úkol do stavu "5. K předání na vývoj" a přepne na:
  - Projektového managera uvedeného v poli "PM"
  - Pokud není uveden → Program Manager
  - Případně CTO

**Validace ze strany vývoje:**
- PM a Vývojový analytik **zvalidují v rychlosti** zadání a formální připravenost
- Pokud **není problém** → přesouvají do **"4.1 Zadání v přípravě - čekající"**
- Pokud **narazí na problém** → přepínají zpět na Produktového analytika do **"5.1 Připravená business analýza"**

Ve vývojovém úkolu je stav: **Zadání v přípravě - Backlog**

#### T-4: Zadání v přípravě
- Vývojový analytik připravuje vývojové zadání a specifikuje detaily
- Vytváří vývojové úkoly ve vývojovém Freelu
- Analytik přesouvá požadavek do stavu **"4. Zadání v přípravě"**

**Odhad požadavku:**
- Analytik provede spolu s vývojářem **přesný odhad** a vyplní do pole "Odhad"
- Pokud se **výrazně liší** od odhadu v poli "Plán - Odhad":
  - Informuje Business
  - Individuálně řeší jak u požadavku dál postupovat
- Jinak se považuje odhad za schválený

**Zpětná vazba:**
- Pokud se zjistí zásadní nedostatky (např. nedomyšlené byznys požadavky) → může se požadavek vrátit do **T-6 k přepracování**

**Po dokončení:**
- Zadání potvrzeno produktovým vlastníkem
- Posouvá se do fáze **T-3 (3. Připraveno k realizaci)**
- Ve vývojovém projektu stav: **Backlog**

#### T-3: Připravené zadání pro vývoj
- Backlog připravených zadání pro vývojáře
- Požadavek čeká na volnou kapacitu
- **Pokud na projektu nebudeme pracovat v nejbližších 6 měsících** → úkol přesunut do **"3.1 Připraveno k realizaci - on hold"**
- Jakmile se najde vývojová kapacita → PM úkol přiřadí vývojáři a přesune Business úkol do **T-2**

#### T-2: V realizaci
- Vývojové oddělení pracuje na implementaci
- Průběžně testuje a konzultuje s produktovým analytikem, zda řešení odpovídá očekávaným byznys požadavkům

**U větších projektů:**
- Pravidelná **dema** - prezentace pokroku a schvalování dílčích částí
- Realizaci demo meetingu navrhuje a realizuje **PM**

**Komunikace:**
- Vývoj informuje produktové oddělení ohledně dodržování termínů
- Informuje na projektových schůzkách o stavu prací, posunech nebo problémech
- Tyto informace komunikuje do firmy na **"Online projektová schůzce"**

**Detailní popis procesu vývoje, kontroly a vystavení:**
Vývojový cyklus (Sprint)

#### T-1: Ke kontrole
- Požadavek po interním testování předán na kontrolu produktového oddělení
- **Informaci a přepnutí do stavu ke kontrole provádí vývojový analytik nebo PM**
- Zadavatel a produktový analytik ověřuje, zda výsledek odpovídá původnímu zadání a očekáváním

**Produktové oddělení připravuje:**
- Komunikaci na poradce podle Komunikační kategorie

**Marketing:**
- Finalizuje kampaň či sdělení připravené na spuštění projektu
- U velkých projektů včetně pilotního provozu

**V případě úspěšného ověření:**
- Zadavatel/produktový analytik potvrdí do BUS freela
- Označí vývojového analytika/PM s potvrzením, že se může nasadit do následujícího releasu
- Vývojový Analytik/PM přidá navíc štítek **"schváleno k nasazení"**

#### T-0: Nasazeno
- Vývoj nasadí úpravy do produkce
- Přepne do stavu "Nasazeno" – úspěšné nasazení pro všechny koncové uživatele nebo zákazníky

**Komunikace:**
- Informace o proběhlém nasazení vkládá vývoj jako **komentář k požadavku**
- Posílá **novinku do firmy**
- Předává požadavek do produktového oddělení → začíná proces komunikace na poradce

**Marketing:**
- Rozjíždí naplno komunikační strategii (kampaně, informační materiály)

**Podpora:**
- Podpora (a případně provozní oddělení) je obeznámena s konečným stavem
- Je připravena na dotazy či údržbu

**Sledování a uzavření:**
- Na projektových schůzkách se ještě nějakou dobu sledují první reakce
- Řeší případné rychlé úpravy
- Projekt se v rámci vývojového procesu **cca po 14 dnech od nasazení** uzavírá (pokud nedojde žádný negativní feedback)
- Pokud je potřeba, marketing si požadavek v rámci komunikace na poradce vede odděleně

### 13.2 Legenda a jak pracovat s procesy

**Odkaz na rozšířený proces:**
- Pomocí info prvku: "Tady bude odkaz na rozšiřující proces"

**Italicem:**
- Jsou popsány dovysvětlující informace

### 13.3 Business úkol - Doplňující informace

#### Povinná pole u Business úkolu při předání na vývoj:
1. **Produktový vlastník**
2. **Zadavatel**
3. **Oddělení**
4. **PM**
5. **Ekosystém**
6. **Kategorie**

#### Předání úkolu na Business ověřování/testování
**Business by úkoly neměl testovat, ale měl by pouze ověřit:**
- Že úkol je podle původního zadání
- Případně promyslet, jestli požadavek splňuje původní myšlenku, kterou ve specifikaci neodhalily
- **Základní funkčnost požadavku by měla být otestována ze strany vývoje**

**Úkol při předání na Business k ověření obsahuje:**
1. **Testovací scénář (TS)/Use cases** - jak má úkol Business otestovat
2. **Odkazy na prostředí**, kde je požadavek vystavený
3. **Termín do kdy potřebujeme mít požadavek ověřený**
4. **Termín PROD vystavení**

### 13.4 Vývojový úkol - Rozšířená šablona

#### Šablona popisu úkolu obsahuje následující informace:

```
Proč to děláme:

Akceptační kritéria (od Businessu)
AC1:
AC2:
AC3:

Výsledek zapíše QA a označí, jestli je splněno AC (pomocí ✅ nebo ❌).

Časové nahodnocení projektu:
[u větších úkolů link na Excel, ze kterého vychází odhad na úkolu, který se komunikuje na business]

Zadání pro vývoj:
Confluence: [odkaz]
Figma: [odkaz]
Dopad na kopírování poradců: Ano/Ne
-- Pokud se například mění datová struktura v myDOCK/myPLANN,
   tak je potřeba analyzovat, zda se nemusí upravit skript pro kopírování poradců.

Kde to najdu v aplikaci:
Doplnit krátký popisek, nebo v bodech jak se proklikat k místu, kde je potřeba udělat změnu.
Cílem je, aby vývojář i tester pochopili, v čem je problém a jak ho nasimulovat

Testovací scénáře (analytik):
TC1 ✅
TC2 ❌

Výsledek zapíše tester a označí, co prošlo a co ne v TC (pomocí ✅ nebo ❌).

Vývojový smoke TEST:
Co bylo otestováno:
bod ✅
bod ❌
bod
bod

Novinka pro poradce:
[ NE x ANO (pak odkaz do business úkolu, a nemusí být interní - vezme se z té pro poradce)]

Interní novinka:
[do firmy se posílá se skoro vždy a pokud možno i s nějakým obrázkem]

Informace pro vystavení:
Repozitář + branch:
Doplňující info:
```

#### Doplňující informace k obsahu výše

**Zadání od zadavatele:**
- Pokud dorazilo mailem, nebo je to dlouhé → dej to do 1. komentáře a sem odkaz nebo jen "viz komentář"
- **Nezapomeň specifikovat:**
  - Kdo problém nahlásil (ev.č., jméno poradce, jméno klienta, HSP)
  - Prostředí, kde chyba nastala (zařízení, OS)
  - Kdy (datum, čas)
  - Jak k chybě došlo (lze ji reprodukovat?)

**Interní novinka:**
- Krátká novinka - zadává se přímo do úkolu
- Delší novinka s obrázky - subtask
- Interní novinka není potřeba - napiš, že není potřeba :)

**Testovací scénáře:**
- Informace o postupu testování
- Připravuje **QA s Analytikem**
- **Vývojář doplní** a případně rozporuje správnost TS

### 13.5 Odevzdání úkolu k testování (*)

**Vývojář doplní před předáním:**
- Repozitář
- Branch
- Veškeré další informace

**Na screenech je ukázkový testovací scénář** (může jich být i víc) a sekce **"Vystavení"**, která obsahuje větve v jednotlivých projektech s proklikem na pull request.

#### Ukázka Informace pro vystavení v textové podobě:

```
Branch:
Portal: feature/17094184_ds_kopirovani_dat_poradce_faze_4 - PR
SQL: 20250131_ds_kopirovani_dat_poradce.sql - PR
```

### 13.6 Pravidla přípravy HOTFIX do Produkce

**Kdo určuje HOTFIX:**
Před zahájením nebo v průběhu vývoje/opravy určí, že požadavek půjde hotfixem:
- CTO (Hynek)
- PM požadavku (Petr, Dan, Bob)
- Analytik
- L2 Podpora Support (Julča)

**Postup:**
1. Zadá vývojáři, aby připravil všechny náležitosti
2. Přidá do úkolu ve Freelo **štítek - HOTFIX**

**Zásady použití hotfixu:**
- **Hotfixy využívat s citem**
- Nenadužívat nasazování mimo standardní release
- Hotfixy používat jen pro **kriticky důležité opravy**
- Mělo by být nejlépe odsouhlasené od **Podpory/Businessu**, že má jít hotfixem

**Proces:**
1. **Vývojář** po dokončení vývoje/opravy připraví úkol se všemi náležitostmi pro vystavení hotfixem a přepne na **QA testera**
2. **QA Tester** po otestování potvrzení správnosti, zkontroluje zda má všechny náležitosti hotfixu v popisu úkolu
3. **QA tester** následně přepne úkol ve Freelu na **Hynka/Jardu k nasazení** s informací že jde o hotfix
4. Informovat zároveň o žádosti vystavení hotfixu **Hynka (případně Jardu) do chatu** (nebát se Hynka spamovat)

### 13.7 Příprava vystavení do produkce - Souhrn informací

**QA zajistí:**
1. K úkolu existuje **novinka**
   - Pokud se jedná o novinku pro poradce → je schválená produktovým oddělením a zadavatelem
2. Úkol s dopadem na poradce je **potvrzený za Business**, že jej je možné vystavit
3. Úkol je **otestovaný produktovým oddělením a zadavatelem** a potvrzena funkčnost
4. U Analytika, že v případě dopadu na back-office oddělení je **informovaný vedoucí oddělení**
5. Je **popsaný postup pro vystavení** a pokud jsou nutné ruční akce, uvede jej do úkolu s vystavením
   - Větve, které se mají nasadit
   - SQL migrace
   - Případně další kroky, např. úprava CSS, buildy React aplikací
6. Zda je po vystavení potřeba **zapnout specifické oprávnění** a doplní informaci

### 13.8 Kontrolní činnost při vystavení do produkce - Organizátor vystavení

**Před vystavením zkontroluje:**
1. Prošel úkol standardním kolečkem **Vývojový cyklus (Sprint) | Průběh přípravy požadavků k vystavení**
2. Release je vystavený na **testovacím prostředí**, kde někdo prošel všechny úkoly a ověřil ještě jednou jejich funkci
3. **Organizátor vystavení** provede namátkovou kontrolu několika úkolů a hlavních částí systému:
   - Reporting
   - Obchody k odevzdání
   - Aktivity
   - Kontakt
   - Dokumenty na kontaktu
   - Sdílení dokumentů klientovi
   - …

### 13.9 Risk Management - Ohrožený termín

**Pokud se v rámci vývoje nebo přípravy vývoje identifikuje ohrožení termínu:**

**Krok 1: Řešení v rámci oddělení vývoje**
Pokusit se najít řešení problému. Například:
- Realokace kapacit
- Zmenšení scope
- Rozfázování projektu
- Odložení některých činností (refactoring) po dodání
- Zvýšení priority
- atd.

**Krok 2: Eskalace na Projektová status schůzka**
- Pokud není možné interně najít řešení
- Problém s návrhem řešení se přinese na schůzku **"Projektová status schůzka" v úterý**

**Krok 3: Komunikace na Online projektová schůzka**
- Pokud se navržené řešení schválí
- Vývoj jej odprezentuje na pondělní poradě **"Online projektová schůzka"**

### 13.10 Kalendář sprintu - Ready to use checklist

#### Krok 1: Uzávěrka vývoje pro danou verzi vystavení
- **Kdy:** Pátek EOD (např. PÁ 5.9.2025)
- **Kdo:** QA koordinátor
- **Popis:** Uzavření vývoje – poslední možnost přidat otestované úkoly
  - Pro Features = vývoj task je otestovaný a schválený businessem
  - Pro opravy = vývojový task je opravený a interně otestovaný
  - Každý task pro danou verzi má štítek "Schváleno k nasazení" a je zmergovaný do branche develop + přidáno správné datum releasu
- **Výstup:** Uzavřený sprint, seznam úkolů k releasu
- **Označení v release notes:** **Uzavřeno** - proběhla uzávěrka vývojového sprintu pro vystavení

#### Krok 2: Příprava vystavení
- **Kdy:** Pondělí EoD (např. PO 8.9.2025)
- **Kdo:** QA koordinátor
- **Popis:** Vytvoření úkolu k vystavení (Freelo), kontrola úkolů, příprava release větve release_MMDD na pre-release prostředí, označení ručních kroků (DB, crony, patche)
- **Výstup:**
  - Release větev na prerelease
  - Aktualizované RN o odkazy kde lze zkontrolovat
  - Vytvoření interního úkolu ve Freelo s označením verze v projektu Ostatní + úkol regresních testů

#### Krok 3: Release notes a feature k finálnímu schválení k nasazení
- **Kdy:** Úterý 15:00 (např. ÚT 9.9.2025)
- **Kdo:** PM (QA)
- **Popis:** PM předá info (Ve Freelu vznikne úkol kde budou uvedeny informace k danému vystavení a informace o tom jaké úkoly jsou ve vystavení a které chceme od Business zkontrolovat a potvrdit k nasazení)
- **Výstup:** Vytvořený úkol v SAB Projekty - označení vystavení PROD a číslo verze. Předání na Míšu ke schválení, kopie CTO (Hynek)

#### Krok 4: Finální testování QA
- **Kdy:** Do pátku EoD (např. PA 12.9.2025)
- **Kdo:** QA tým
- **Popis:** QA a testeři znovu kompletně testují verzi na prerelease prostředí. Unity testy pro dané feature a regresní testy všech aplikací. Součástí této fáze jsou i opravy nalezených chyb na pre-release prostředí
- **Výstup:** QA a testeři potvrzení funkčnosti releasu v Release notes formou checkboxu a úkolu ve freelo

#### Krok 5: Rozhodnutí - potvrzení nebo odložení releasu
- **Kdy:** Pondělí do 12:00 (např. PO 15.9.2025)
- **Kdo:** QA koordinátor
- **Popis:** Finální opravy nalezených bugů, retest. Vyhodnocení připravenosti a potvrzení release. Nebo rozhodnutí o odložení
- **Výstup:** Potvrzení informace do chat skupiny s vystavovateli - Hynek, Jarda, Marek, Dan

#### Krok 6: Finalizace vystavení
- **Kdy:** Středa 12:00 (např. ST 17.9.2025)
- **Kdo:** QA koordinátor
- **Popis:** Kontrola připravenosti: buildy, novinky, návody, souhlasy Business. Příprava úkol pro vystavovatele
- **Výstup:** Úkol předán vystavovateli do středy 12:00

#### Krok 7: Vystavení na produkci
- **Kdy:** Čtvrtek 6:00 (např. ČT 18.9.2025)
- **Kdo:** Vystavovatel
- **Popis:** Release větev nasazena na produkci, merge do master a následně zpět do develop. Kontrola základní funkčnosti na produkci
- **Výstup:** Release nasazen, potvrzení že nasazené funkce běží. Informace do chat skupiny PROD vystavení

#### Krok 8: Kontrola dotažení masteru do developu
- **Kdy:** Čtvrtek EOD (např. ČT 18.9.2025)
- **Kdo:** QA koordinátor
- **Popis:** Automatické dotažení master do developu v gitu
- **Výstup:** Kontrola v gitu

#### Krok 9: Komunikace novinek
- **Kdy:** Čtvrtek 16:00 (např. ČT 18.9.2025)
- **Kdo:** QA Kristi
- **Popis:** Odeslání emailu s novinkami o vystavených úpravách
- **Výstup:** Email rozeslán dle seznamu příjemců

#### Krok 10: Kontrola na PROD prostředí
- **Kdy:** Do Pátku 16:00 (např. PÁ 19.9.2025)
- **Kdo:** QA, PM, Analytici
- **Popis:** Kontrola úkolů na PROD prostředí, předání Business
- **Výstup:**
  - Úkoly předané zadavatelům s informacemi o nasazení
  - Změněné stavy na úkolech nasazeno/dokončení
  - Změna štítků ze "Schváleno k nasazení" na "NASAZENO"

#### Krok 11: Uzavření úkolů a release notes do stavu archivováno
- **Kdy:** Pondělí (např. PO 22.9.2025)
- **Kdo:** QA koordinátor a PM
- **Popis:** Označení release notes, že je vystaveno a uzavření úkolu k vystavení jak interní tak v SAB projekty
- **Výstup:**
  - RN označeno jako **Vystaveno**
  - Uzavřený úkol:
    - interní vystavení a č. verze
    - Regresní testy
    - BUS vystavení a č. verze

### 13.11 Novinky - Proces přípravy a odesílání

**Novinka** je informační zpráva o nasazení nějaké funkcionality pro:
- **Poradce** ("novinka pro poradce")
- **Interní tým SAB** ("interní novinka")

**Je nezbytnou součástí úkolu k vystavení**
Je odesílána po vystavení úkolu.

#### Interní novinka

**Kdo připravuje:**
- Interní novinku doplňuje k úkolu **analytik** - ke každému úkolu*
- Dle rozsahu jako součást zadání (pod informaci k vystavení) nebo samostatně jako **podúkol** vývojového úkolu (název podúkolu "Interní novinka")

**Výjimky - kdy není potřeba připravovat interní novinky:**
- Existuje novinka pro poradce v business úkolu
- Jedná se o opravu chyb nebo přidání funkcionalit, o kterých není potřeba informovat mimo vývojový tým

**Kdo odesílá:**
- Připravenou interní novinku odesílá (zpravidla hromadně za týden) emailem **QA** (osoba pověřená přípravou release)
- Ve finále ví, co se má nasadit a pak i co se nasadilo

**Příjemci:**
- Interní novinka se odesílá po každém vystavení do týmu SAB (QA)
- Seznam příjemců: **Interní novinky - seznam příjemců**

**Dokumentace:**
- **Interní novinky - seznam novinek** (vč. návodu, jak novinky posílat)
- K přípravě používej desktopový Word, ne online verzi

**Kontrola:**
- Před odesláním zkontroluje připravení interní novinky **PM**

**Informování zadavatele:**
- Zadavatel je o vystavení na produkci informován **bezprostředně po nasazení** v business freelo nebo Support freelu
- V případě, že neexistuje úkol v business freelo ani support freelo (nemělo by ale nastat) → jakýmkoliv jiným způsobem (mail, chat, telefon, osobně)
- **Zajistí:** QA, analytik, PM (dle předchozí komunikace se zadavatelem)

#### Novinka pro poradce

**Proces přípravy:**

1. **Analytik** ověří s **Produktovým oddělením (Míšou)**, zda je potřeba připravit novinku pro poradce
   - Pro zajištění hladké přípravy novinky je dobré začít nejpozději souběžně s předáním úkolu na kontrolu na business

2. **Analytik** připraví draft novinky jako **podúkol v Business Freelo** (název podúkolu "Novinka pro poradce") a předá na doplnění **QA SAB**

3. **QA SAB** novinku doplní/upraví dle uvážení a vrací **Analytikovi**

4. **Analytik** předává novinku na kontrolu a doplnění na **Produktové oddělení a zadavatele**

5. Po schválení předává **analytik** novinku na **QA SAB** k přípravě k vydání v Portálu

6. **QA SAB** připraví novinku včetně obrázků do Portálu a doplní odkaz na Portál do popisu podúkolu s novinkou ve Freelo

**Info k přípravě novinky pro poradce:**
- Analytik zajistí přípravu
- Novinku textově zvaliduje s Produktem nebo zadavatelem
- Případně doplní i SAB QA
- **Drobné úkoly se seskupují** k větším novinkám nebo se vystaví společná novinka pro drobné úkoly
- Při přípravě novinky se jako Analytik zamýšlím nad celým procesem nasazení, jestli je pro poradce pochopitelný a pomáhám validovat nasazení ostatním oddělením

**Styl psaní:**
- Novinky se píší v **1. osobě mn. č.** ("nasadili jsme, udělali jsme, …")

---

## 14. ROLE A ODPOVĚDNOSTI - DOPLNĚNÉ INFORMACE

### 14.1 Project Manager (PM) - Rozšířené informace

**Role produktového oddělení:**
- Zpracovává dotazník
- Určuje prioritu pomocí chtěných termínů
- Hlídá, aby byla hotová Business analýza a potřebná dokumentace:
  - L&C vyjádření
  - Marketingové podklady apod.

**Role vývoje:**
- Převádí schválené požadavky do technických zadání
- Vytváří a testuje řešení
- Připravuje projekt k nasazení
- **Určuje termíny dodání**

**Pravidelné schůzky:**
- **"Online projektová schůzka"** (dále jen projektová schůzka)
- Každé pondělí v 11:00 - 12:00
- Na této poradě je možné se k čemukoliv doptat:
  - Jak procesu
  - Tak ke konkrétním požadavkům

### 14.2 Jednotný postup pro zadávání a realizaci

**V celé firmě platí jednotný postup** pro zadávání a realizaci všech projektů a změnových požadavků.

**Zajišťuje:**
- Přehled o tom, co se kde připravuje
- Kdo je zodpovědný
- Jaký je předpokládaný termín dodání

**Základem je:**
- **Projektový dotazník**
- Vývojové požadavky se řeší vždy na "Online projektová schůzka"

---

*Konec sumarizace*