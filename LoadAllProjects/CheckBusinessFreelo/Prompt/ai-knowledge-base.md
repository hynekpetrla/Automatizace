# Knowledge Base - Business Freelo Quality Control

**Scope:** Tento dokument definuje kontrolní pravidla pro **business úkoly** v projektech "SAB projekty" a "Projekty v přípravě".

**Workflow:** T-10 až T-0 (business workflow stavy)

---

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
- ❌ Nesoulad termínů: due_date vs Plánované spuštění (custom field) - musí odpovídat
- ⚠️ Chybí informace o staging prostředí a testovacích scénářích
- ⚠️ U úkolů s dopadem na poradce není informován Copywriter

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
**Doporučené sekce v popisu business úkolu:**
- ⚠️ Chybí "Proč to děláme" (důvod a kontext požadavku)
- ⚠️ Chybí "Akceptační kritéria" (očekávaný výsledek)
- ⚠️ Chybí odkaz na dokumentaci (Confluence/Figma)
- ⚠️ Chybí "Kde to najdu v aplikaci" (pro orientaci vývojářů)
- ❌ Chybí "Dopad na kopírování poradců: Ano/Ne" (kritické pro myDOCK úkoly)
- ⚠️ Chybí "Časové nahodnocení projektu" (u větších úkolů Excel)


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


### 2. WORKFLOW A STAVOVÁ PRAVIDLA (zásadní)

#### Správné přiřazení řešitele podle stavu:

**Business úkoly:**
- ⚠️ T-5 → T-4: Musí být přiřazen PM uvedený v poli "PM vývoj"
- ⚠️ T-4: Musí být přiřazen Analytik
- ⚠️ T-3 → T-2: Musí být přiřazen vývojář
- ❌ Úkol v aktivním stavu (T-4, T-2) nemá přiřazeného řešitele


#### Kontrola odhadů:
- ⚠️ Rozdíl mezi "Plán - Odhad" a "Odhad" je větší než 50% bez komentáře
- ⚠️ Úkol ve stavu "Backlog" nebo dále nemá zpřesněný "Odhad" s vývojářem

#### Pojmenování úkolů:
- 💡 Název neodpovídá konvenci: "Název aplikace - Sekce - Popis úkolu"
  - Příklad: "myDOCK - Kontakty - Nový dashboard pro reporting"

### 3. SPECIFICKÉ KONTROLY

#### Analýza (stav T-4 / "Zadání v přípravě"):
- ⚠️ Chybí link na Confluence dokumentaci
- ⚠️ Chybí informace o dopadu na kopírování poradců (Ano/Ne)
- ⚠️ Chybí akceptační kritéria v popisu

### 4. PŘEDÁVÁNÍ MEZI TÝMY (varování)

- ⚠️ Business → Vývoj (T-5): Chybí validace formální připravenosti
- ⚠️ Vývoj → Business (staging): Není přiřazen zadavatel s termínem cca 14 dní
- ⚠️ Změna projektu/týmu bez aktualizace řešitele
- ⚠️ Úkol "visí" mezi týmy více než 3 dny bez posunu

### 5. KOMUNIKACE A POPIS ÚKOLU (doporučení)

- 💡 Popis úkolu neobsahuje sekci "Proč to děláme"
- 💡 Chybí akceptační kritéria
- 💡 Chybí informace "Kde to najdu v aplikaci"
- 💡 Poslední komentář není relevantní ke kontextu úkolu

### 6. NESTANDARDNOSTI (varování)

- ⚠️ Úkol bez aktivity více než 7 dní (žádné komentáře, žádné změny)
- ⚠️ Překročený termín bez komentáře vysvětlujícího situaci
- ⚠️ Úkol starší 2 dnů bez štítků

## KRITÉRIA ZÁVAŽNOSTI

### HIGH (vysoká):
- Porušení povinných polí podle projektu a stavu
- Chybějící řešitel u aktivního úkolu
- Chybějící "Dopad na kopírování poradců" u úkolu měnícího datovou strukturu

### MEDIUM (střední):
- Nesprávný řešitel podle workflow stavu
- Zásadní rozdíl v odhadech bez vysvětlení (>50%)
- Úkol "visí" mezi týmy více než 3 dny
- Chybějící dokumentace (Confluence, Figma)
- Překročený termín bez vysvětlení
- Chybějící "Kde to najdu v aplikaci"
- Větší novinka není jako samostatný podúkol
- Chybí termín ověření při předání na testování (T-1)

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
- Úkoly v projektu "Projekty v přípravě" nemusí mít PM vývoj ani Analytika
- Epics (nadřazené úkoly) mohou mít obecnější název

## KATEGORIE PROBLÉMŮ

- `povinná_pole` - chybějící required fields podle projektu
- `workflow` - nesprávné stavy, chybějící nebo špatný řešitel
- `předávání` - problémy při předávání mezi týmy
- `komunikace` - nejasný název/popis, chybějící dokumentace
- `novinky` - problémy s přípravou nebo formátem novinek
- `termíny` - překročené termíny, nesprávné termíny podle priority, nesoulad termínů ve stavu T-1
- `nestandardnost` - odchylky od best practices, úkol bez aktivity >7 dní