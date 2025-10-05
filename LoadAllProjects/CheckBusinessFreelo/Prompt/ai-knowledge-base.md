# Knowledge Base - Freelo Quality Control

## WORKFLOW STAVY

### Business úkoly (SAB projekty):
- T-10: Čekárna projektů
- T-9: Zrušené a zamítnuté projekty
- T-8: Čekárna projektů - k rozhodnutí o realizaci
- T-7: Plánované projekty
- T-6: Připravené zadání (Byznysová část)
- T-5.1: Připravená business analýza
- T-5: K předání na vývoj
- T-4: Zadání v přípravě
- T-3: Připraveno k realizaci
- T-3.1: Připraveno k realizaci - on hold
- T-2: V realizaci
- T-1: Ke kontrole
- T-0: Nasazeno

### Vývojové úkoly (SAB vývoj I./II.):
- Zadání v přípravě - Backlog
- Zadání v přípravě
- Backlog
- Zadáno
- Rozpracováno
- V code review
- K testování (interní test)
- K testování (staging)
- K nasazení
- Schváleno k nasazení
- Nasazeno

### Support úkoly:
- Nový požadavek
- Převzatý požadavek
- Zadání v přípravě
- Backlog
- Zadáno
- Rozpracováné (vývoj)
- Code review
- Interní test
- TEST - staging
- K nasazení
- Schváleno k nasazení
- Nasazeno/dokončeno

## KONTROLY PODLE TYPU PROJEKTU

### SAB projekty (Business úkoly):
**Povinná pole v T-5 (K předání na vývoj):**
- ❌ Chybí **Produktový vlastník**
- ❌ Chybí **Zadavatel**
- ❌ Chybí **Oddělení** (Business, IT, Support, Marketing, ...)
- ❌ Chybí **PM vývoj** (projektový manažer pro vývojovou část)
- ❌ Chybí **Ekosystém** (CRM, Reporting, Dashboard, ...)
- ❌ Chybí **Kategorie** (dílčí část ekosystému)
- ❌ Chybí **Plán - Odhad** (10, 50, 100, 500, 999 hodin)

**Povinná pole v T-6 (Připravené zadání - Byznysová část):**
- ❌ Chybí **Produktový vlastník**
- ❌ Chybí **Zadavatel**
- ❌ Chybí **Oddělení**
- ⚠️ Chybí grafický návrh/Wireframes (doporučeno)
- ⚠️ Chybí schválení od produktového ředitele/manažera

### SAB vývoj I. / SAB vývoj II. (Vývojové úkoly):
**Povinná pole ve všech aktivních stavech:**
- ❌ Chybí **ExtID** (JIRA úkol - např. SABDEV-1234)
- ❌ Chybí **Priorita** (Zelená/Žlutá/Červená)
- ❌ Chybí **Odhad** (časová náročnost v hodinách)
- ❌ Chybí **Analytik**
- ❌ Chybí **Hlavní vývojář**
- ❌ Chybí **Termín** (datum nasazení na produkci)

**Specifické kontroly pro SAB vývoj II. (Blogic tým):**
- ⚠️ Merge do testovací větve po code review (před QA)
- ⚠️ Squash do větve `develop` provádí QA Koordinátor

### SAB vývoj - Servis:
**Charakteristika:**
- Technické chyby z error logu a cronu
- Technické úpravy, optimalizace, refactor

**Povinná pole:**
- ❌ Chybí **Priorita**
- ❌ Chybí **Odhad**
- ⚠️ ExtID není povinný (pokud jde o interní technickou úpravu)

### SAB vývoj - Support:
**Charakteristika:**
- Chyby hlášené poradci, backoffice, podpora
- Drobné úkoly a úpravy (max 2h)
- Drobné supportní požadavky

**Povinná pole:**
- ❌ Chybí **Číslo ticketu z Daktely** (např. DAK-2025-4567)
- ❌ Chybí **Priorita** (Vysoká/Střední/Nízká)
- ❌ Chybí **Termín dokončení** podle priority:
  - Vysoká: 3 pracovní dny
  - Střední: 14 pracovních dní
  - Nízká: 28 pracovních dní
- ❌ Support úkol v "Nasazeno/dokončeno" bez **RCA** (Root Cause Analysis)

### SAB testování:
**Charakteristika:**
- Úkoly k testování větších úkolů/projektů s pomocí SAB podpory

**Povinná pole:**
- ❌ Chybí **Termín testování**
- ❌ Chybí testovací scénáře
- ⚠️ Chybí odkaz na úkol v Business/Vývojovém Freelu

## PŘEDÁVÁNÍ MEZI STAVY A TÝMY

### Business úkol: T-5 → T-4 (Předání na vývoj)
- ❌ Není přiřazen PM uvedený v poli "PM vývoj"
- ❌ Úkol nemá provazbu na vývojový úkol
- ⚠️ Úkol neprošel validací ze strany PM a Analytika

### Business úkol: T-4 → T-3 (Po dokončení analýzy)
- ❌ Chybí potvrzení zadání produktovým vlastníkem
- ❌ Chybí aktualizovaný "Odhad" (přesný odhad od analytika + vývojáře)
- ⚠️ Rozdíl mezi "Plán - Odhad" a "Odhad" >50% bez vysvětlení

### Business úkol: T-2 → T-1 (Předání na kontrolu)
- ❌ Úkol nepřiřazen na zadavatele nebo produktového analytika
- ❌ Chybí termín ověření (cca 14 dní od předání)
- ⚠️ Chybí informace o staging prostředí a testovacích scénářích
- ⚠️ U úkolů s dopadem na poradce není informován Copywriter

### Vývojový úkol: Rozpracováno → V code review
- ❌ Chybí Pull Request odkaz
- ❌ Chybí DEV SMOKE TEST výsledky
- ❌ Chybí informace k vystavení (repozitář + branch)
- ⚠️ Chybí nasazení na testovací prostředí

### Vývojový úkol: V code review → K testování (interní test)
- ❌ Není přiřazen QA tester
- ❌ Code review není dokončeno (chybí potvrzení od seniora)
- ⚠️ Pro Blogic tým: není zmergováno do testovací větve

### Vývojový úkol: K testování (interní test) → K testování (staging)
- ❌ Není přiřazen analytik nebo zadavatel
- ❌ Chybí označení testovacích scénářů ✅/❌
- ❌ QA nepožadoval merge do staging větve
- ⚠️ Chybí termín testování od businessu (cca 14 dní)

### Vývojový úkol: K testování (staging) → K nasazení
- ❌ Chybí potvrzení od Business zadavatele
- ❌ Chybí potvrzené splněné AC
- ❌ Není nastaven štítek "Schváleno k nasazení"
- ❌ Chybí datum PROD releasu
- ⚠️ Chybí vyplněná novinka (interní nebo pro poradce)

### Vývojový úkol: K nasazení → Schváleno k nasazení
- ❌ Úkol není squashnut do větve `develop`
- ❌ Chybí datum PROD release
- ⚠️ QA Koordinátor nezkontroloval všechny náležitosti k vystavení

### Vývojový úkol: Schváleno k nasazení → Nasazeno
- ❌ Po nasazení není změněn štítek ze "Schváleno k nasazení" na "NASAZENO"
- ❌ Chybí komentář o proběhlém nasazení
- ⚠️ Úkol nebyl ověřen na produkci (QA/analytik/zadavatel)
- ⚠️ Nebyla odeslána novinka

### Obecné kontroly předávání
- ⚠️ Úkol "visí" mezi týmy více než 3 dny bez posunu nebo komentáře
- ⚠️ Změna projektu/týmu bez aktualizace řešitele

## NOVINKY A KOMUNIKACE

### Interní novinka
**Kdy je povinná:**
- Téměř u všech úkolů určených k nasazení (kromě výjimek níže)

**Forma:**
- ⚠️ Malý úkol: Přímo v popisu úkolu pod "Informace pro vystavení"
- ⚠️ Větší úkol: Samostatný podúkol s názvem "Interní novinka"

**Výjimky (kdy NENÍ potřeba):**
- ✅ Existuje novinka pro poradce v business úkolu
- ✅ Oprava chyb bez dopadu na ostatní týmy
- ✅ Technické úpravy interního charakteru

**Kontroly:**
- ❌ Chybí interní novinka u úkolu v "K nasazení" (mimo výjimky)
- ⚠️ Větší rozsah novinky není jako samostatný podúkol

### Novinka pro poradce
**Proces:**
1. Analytik ověří s Produktovým oddělením (Míša), zda je potřeba
2. Analytik připraví draft jako podúkol v Business Freelu (název: "Novinka pro poradce")
3. QA SAB doplní/upraví a vrátí Analytikovi
4. Analytik předá na kontrolu Produktovému oddělení a zadavateli
5. Po schválení analytik předá na QA SAB k přípravě v Portálu
6. QA SAB připraví v Portálu včetně obrázků a doplní odkaz do Freelo

**Kontroly:**
- ❌ Novinka pro poradce není jako podúkol v Business Freelu
- ❌ Název podúkolu není "Novinka pro poradce"
- ❌ Chybí odkaz na Portál po přípravě QA SAB
- ⚠️ Drobné úkoly nejsou seskupené do společné novinky

### Komunikace v popisu úkolu
**Povinné sekce v popisu vývojového úkolu:**
- ❌ Chybí "Proč to děláme"
- ❌ Chybí "Akceptační kritéria (od Businessu)"
- ❌ Chybí "Zadání pro vývoj" (Confluence/Figma odkazy)
- ❌ Chybí "Kde to najdu v aplikaci"
- ❌ Chybí "Dopad na kopírování poradců: Ano/Ne"
- ⚠️ Chybí "Časové nahodnocení projektu" (u větších úkolů Excel)
- ⚠️ Chybí "Testovací scénáře (analytik)"

## VYSTAVENÍ A RELEASE

### Informace pro vystavení (povinné)
**Každý úkol v "K nasazení" musí obsahovat:**
- ❌ Chybí repozitář + branch (pattern: `feature/FREELO_ID_INICIALY_NAZEV`)
- ❌ Chybí odkaz na Pull Request

**Podle typu úkolu doplnit:**
- ⚠️ SQL migrace (pokud je potřeba): název souboru + PR odkaz
- ⚠️ Ruční akce (DB, crony, patche): detailní popis
- ⚠️ Buildy React aplikací: které aplikace je potřeba znovu buildnout
- ⚠️ Specifická oprávnění po vystavení: pro koho a jaká

**Příklad správných informací:**
```
Branch:
Portal: feature/17094184_ds_kopirovani_dat_poradce_faze_4 - [PR]
SQL: 20250131_ds_kopirovani_dat_poradce.sql - [PR]

Ruční akce:
- Spustit cron job pro aktualizaci cache (viz dokumentace)
- Nastavit oprávnění pro roli "Admin" v Portálu
```

### HOTFIX - Specifické kontroly
- ❌ Úkol s prioritou "Vysoká" nebo "Červená" nemá štítek **HOTFIX**
- ❌ HOTFIX úkol má termín delší než 3 pracovní dny
- ⚠️ HOTFIX není schválený CTO/PM/L2 Podpora
- ⚠️ HOTFIX chybí informace do chatu pro vystavovatele

### Kontrola před vystavením (QA Koordinátor)
- ❌ Chybí novinka (interní nebo pro poradce)
- ❌ Úkol s dopadem na poradce není potvrzený od Business
- ❌ Chybí otestování produktovým oddělením a zadavatelem
- ❌ Chybí popsaný postup vystavení
- ⚠️ U dopadu na back-office není informovaný vedoucí oddělení
- ⚠️ Chybí informace o specifických oprávněních po vystavení

### Po nasazení na produkci
- ❌ Štítek není změněn ze "Schváleno k nasazení" na "NASAZENO"
- ❌ Chybí komentář o proběhlém nasazení
- ❌ Úkol není ověřen na produkci (QA/analytik/zadavatel)
- ⚠️ Úkol není uzavřen do 14 dní po nasazení (bez negativního feedbacku)

## KONTROLNÍ KRITÉRIA

### 1. POVINNÁ POLE PODLE PROJEKTU A STAVU (kritické)

#### Business úkol při předání na vývoj (SAB projekty, stav T-5):
- ❌ Chybí **Produktový vlastník** (custom field)
- ❌ Chybí **Zadavatel** (custom field)
- ❌ Chybí **Oddělení** (custom field)
- ❌ Chybí **PM vývoj** nebo **Projektový manažer** (custom field)
- ❌ Chybí **Ekosystém** (custom field)
- ❌ Chybí **Kategorie** (custom field)
- ❌ Chybí **Plán - Odhad** (hrubý odhad v hodinách: 10, 50, 100, 500, 999)

#### Vývojové úkoly (SAB vývoj I./II.):
- ❌ Chybí **ExtID** (ID navázaného úkolu v JIRA - povinné)
- ❌ Chybí **Priorita** (Zelená/Žlutá/Červená - vždy musí být vyplněna)
- ❌ Chybí **Odhad** (časová náročnost vývoje - povinné)
- ❌ Chybí **Analytik** (odpovědný za přípravu zadání)
- ❌ Chybí **Hlavní vývojář** (hlavní řešitel úkolu)
- ❌ Chybí **Termín** (kdy chceme nasadit na produkci)
- ❌ Chybí **Přiřazeno** (řešitel musí být nastaven podle aktuálního stavu)

#### Support úkoly:
- ❌ Chybí **Číslo ticketu z Daktely** (povinné)
- ❌ Chybí **Priorita** (Vysoká/Střední/Nízká)
- ❌ Chybí **Termín dokončení** podle priority:
  - Hot fix (Vysoká): 3 pracovní dny
  - Střední: 14 pracovních dní
  - Nízká: 28 pracovních dní
- ❌ Support úkol v stavu "Nasazeno" bez vyplněné **RCA** (Root Cause Analysis)

### 2. WORKFLOW A STAVOVÁ PRAVIDLA (zásadní)

#### Správné přiřazení řešitele podle stavu:

**Business úkoly:**
- ⚠️ T-5 → T-4: Musí být přiřazen PM uvedený v poli "PM vývoj"
- ⚠️ T-4: Musí být přiřazen Analytik
- ⚠️ T-3 → T-2: Musí být přiřazen vývojář
- ❌ Úkol v aktivním stavu (T-4, T-2) nemá přiřazeného řešitele

**Vývojové úkoly:**
- ⚠️ "Zadání v přípravě": Musí být přiřazen analytik
- ⚠️ "Rozpracováno": Musí být přiřazen vývojář
- ⚠️ "V code review": Musí být přiřazen seniorní vývojář
- ⚠️ "K testování (interní test)": Musí být přiřazen QA tester
- ⚠️ "K testování (staging)": Musí být přiřazen analytik/zadavatel
- ❌ Řešitel neodpovídá aktuálnímu stavu úkolu

#### Kontrola odhadů:
- ⚠️ Rozdíl mezi "Plán - Odhad" a "Odhad" je větší než 50% bez komentáře
- ⚠️ Úkol ve stavu "Backlog" nebo dále nemá zpřesněný "Odhad" s vývojářem

#### Pojmenování úkolů:
- 💡 Název neodpovídá konvenci:
  - Vývojový/Business: "Název aplikace - Sekce - Popis úkolu"
  - Support: "Typ support požadavku - Název aplikace - Sekce - Popis chyby"

### 3. SPECIFICKÉ KONTROLY

#### HOTFIX (kritické):
- ❌ Úkol s prioritou "Vysoká" nebo "Červená" nemá štítek **HOTFIX**
- ❌ HOTFIX úkol má termín delší než 3 pracovní dny

#### Analýza (stav T-4 / "Zadání v přípravě"):
- ⚠️ Chybí link na Confluence dokumentaci
- ⚠️ Chybí informace o dopadu na kopírování poradců (Ano/Ne)
- ⚠️ Chybí akceptační kritéria v popisu

#### Vývoj (stav "Rozpracováno"):
- ⚠️ Chybí informace o branchi (pattern: FREELO_ID_INICIALY_NAZEV)
- ⚠️ Chybí informace o DEV SMOKE testu

#### Testování:
- ⚠️ Úkol v "K testování" nemá popsané testovací scénáře
- ⚠️ Chybí výsledky testů (✅/❌) u testovacích scénářů

### 4. PŘEDÁVÁNÍ MEZI TÝMY (varování)

- ⚠️ Business → Vývoj (T-5): Chybí validace formální připravenosti
- ⚠️ Vývoj → Business (staging): Není přiřazen zadavatel s termínem cca 14 dní
- ⚠️ Změna projektu/týmu bez aktualizace řešitele
- ⚠️ Úkol "visí" mezi týmy více než 3 dny bez posunu

### 5. KOMUNIKACE A POPIS ÚKOLU (doporučení)

- 💡 Popis úkolu neobsahuje sekci "Proč to děláme"
- 💡 Chybí akceptační kritéria od businessu
- 💡 Chybí informace "Kde to najdu v aplikaci"
- 💡 Support úkol nemá vyplněnou šablonu s informacemi o chybě
- 💡 Poslední komentář není relevantní ke kontextu úkolu

### 6. NESTANDARDNOSTI (varování)

- ⚠️ Úkol bez aktivity více než 7 dní (žádné komentáře, žádné změny)
- ⚠️ Překročený termín bez komentáře vysvětlujícího situaci
- ⚠️ Červená/Vysoká priorita u úkolu s termínem delším než 30 dní
- ⚠️ Úkol starší 2 dnů bez štítků
- ⚠️ Support úkol uzavřen bez RCA (Root Cause Analysis)

## KRITÉRIA ZÁVAŽNOSTI

### HIGH (vysoká):
- Porušení povinných polí podle projektu a stavu
- Chybějící řešitel u aktivního úkolu
- Support úkol bez čísla ticketu z Daktely
- HOTFIX bez správného označení nebo termínu
- Support úkol uzavírán bez RCA
- Chybějící ExtID u vývojových úkolů (kromě SAB vývoj - Servis)
- Chybějící "Dopad na kopírování poradců" u úkolu měnícího datovou strukturu
- Chybějící informace k vystavení (branch, SQL) u úkolu v "K nasazení"
- Úkol v "K nasazení" bez novinky
- Úkol po nasazení bez změny štítku na "NASAZENO"
- Chybějící Pull Request odkaz při přechodu na Code Review
- Chybějící DEV SMOKE TEST výsledky

### MEDIUM (střední):
- Nesprávný řešitel podle workflow stavu
- Zásadní rozdíl v odhadech bez vysvětlení (>50%)
- Úkol "visí" mezi týmy více než 3 dny
- Chybějící dokumentace (Confluence, Figma)
- Překročený termín bez vysvětlení
- Chybějící "Kde to najdu v aplikaci"
- Větší novinka není jako samostatný podúkol
- Branch name neodpovídá patternu FREELO_ID_INICIALY_NAZEV
- Chybí termín ověření při předání na Business testování (staging)
- Support úkol s nesprávným termínem podle priority

### LOW (nízká):
- Nesprávný formát názvu úkolu
- Chybějící akceptační kritéria
- Chybějící štítky u staršího úkolu
- Neaktivní úkol >7 dní
- Doporučení k optimalizaci popisu
- Chybějící "Časové nahodnocení projektu" (Excel) u velkých úkolů
- Úkol nasazen déle než 14 dní a stále není uzavřen

## VÝJIMKY (nehlásit jako problémy)

- Úkoly v tasklistu "Backlog" nebo "Nápady" nemusí mít všechna pole vyplněna
- Úkoly ve stavu T-10 až T-8 nemusí mít všechna vývojová pole
- Úkoly v "Zadání v přípravě - Backlog" mohou mít jen základní pole
- Úkoly v T-3.1 (On hold) nemusí mít aktuálního řešitele
- Servis úkoly (SAB vývoj - Servis) nemusí mít ExtID pro interní technické úpravy
- Úkoly v projektu "Projekty v přípravě" nemusí mít PM vývoj ani Analytika
- Epics (nadřazené úkoly) mohou mít obecnější název
- Dokumentační úkoly nemusí mít odhady

## KATEGORIE PROBLÉMŮ

- `povinná_pole` - chybějící required fields podle projektu
- `workflow` - nesprávné stavy, chybějící nebo špatný řešitel
- `specifická_agenda` - HOTFIX, Support, RCA
- `předávání` - problémy při předávání mezi týmy
- `komunikace` - nejasný název/popis, chybějící dokumentace
- `vystavení` - chybějící informace pro nasazení (branch, SQL, buildy, ruční akce)
- `novinky` - problémy s přípravou nebo formátem novinek
- `termíny` - překročené termíny, nesprávné termíny podle priority
- `nestandardnost` - odchylky od best practices, úkol bez aktivity >7 dní