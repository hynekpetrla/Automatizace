# Knowledge Base - Business Freelo Quality Control

**Scope:** Tento dokument definuje kontrolní pravidla pro **business úkoly** v projektech "SAB projekty" a "Projekty v přípravě".

**Workflow:** T-10 až T-0 (business workflow stavy)

---

## 🚨 DŮLEŽITÉ: NEBUZERUJ ZA DROBNOSTI! 🚨

Toto NENÍ kontrola kvality textu nebo organizace dokumentace. Kontrolujeme POUZE kritické věci.

**✅ PRIORITNĚ KONTROLUJ:**
1. Chybějící POVINNÁ pole (podle stavu):
   - T-5: Produktový vlastník, Zadavatel, PM, Analytik, Ekosystém, Oddělení, Kategorie
   - **T-4 až T-0: "Plánované spuštění"** ⚠️ KRITICKÉ!
   - T-1/T-0: podúkol "Novinka pro poradce"
2. Chybějící odhad (pokud VŠECHNY 3 zdroje prázdné)
3. Nesoulad termínů v T-1/T-0
4. **Další významné problémy** - máš volnost odhalit i jiné porušení standardů

**❌ NEHLÁSIT - BUZEROVÁNÍ:**
- Obecné názvy podúkolů ("Analýza", "Dokumentace", "Novinka pro poradce")
- Stručnost/chybějící popis u podúkolů
- Organizaci odkazů ("hlavní odkaz", "primární dokument")
- Množství obrázků v popisu
- Obsah/kvalitu komentářů

---

## WORKFLOW STAVY

### Business úkoly (SAB projekty):

**🚨 KRITICKÉ: Freelo API vrací názvy BEZ prefixu "T-"!**

**REÁLNÉ NÁZVY tasklistů z Freelo API:**
- **0. Nasazeno** → technické označení: **T-0**
- **1. Ke kontrole** → technické označení: **T-1**
- **2. V realizaci** → technické označení: **T-2**
- **3. Připraveno k realizaci** → technické označení: **T-3**
- **3.1 Připraveno k realizaci - on hold**
- **4. Zadání v přípravě** → technické označení: **T-4**
- **4.1. Zadání v přípravě - Backlog**
- **5. K předání na vývoj** → technické označení: **T-5**
- **5.1 Připravená business analýza**
- **5.2 Připraveno ke schválení**
- **6. Business analýza v přípravě** → technické označení: **T-6**
- **6.1 Business analýza v přípravě - čekající**
- **7. Plánované projekty** → technické označení: **T-7**
- **8. Čekárna projektů - k rozhodnutí o realizaci** → technické označení: **T-8**
- **8.1 Čekárna projektů - Z Projektového dotazníku**

**🚨 KRITICKÉ PRO KONTROLU:**
- V `tasklist.name` hledej číslo na začátku (0, 1, 2, 3, 4, 5, 6, 7, 8)
- **V output popisech VŽDY používej technické označení (T-0, T-1, T-2...)**
  - ✅ SPRÁVNĚ: "Chybí custom field 'Plánované spuštění' pro stav T-2"
  - ❌ ŠPATNĚ: "Chybí custom field 'Plánované spuštění' pro stav 2. V realizaci"

---

## KONTROLY PODLE TYPU PROJEKTU A STAVU

### SAB projekty (Business úkoly):

**Povinná pole v T-5 (K předání na vývoj):**
- ❌ Chybí **Produktový vlastník**
- ❌ Chybí **Zadavatel**
- ❌ Chybí **Oddělení** (Business, IT, Support, Marketing, ...)
- ❌ Chybí **PM** (projektový manažer)
- ❌ Chybí **Ekosystém** (CRM, Reporting, Dashboard, ...)
- ❌ Chybí **Kategorie** (dílčí část ekosystému)
- ❌ Chybí odhad - musí být vyplněn **ALESPOŇ JEDEN** z:
  1. `total_time_estimate.minutes > 0` (vestavěný odhad v API) - **PRIORITA 1**
  2. Custom field "Plán - Odhad" (hrubý odhad: 10, 50, 100, 500, 999 hodin)
  3. Custom field "Odhad" (přesný odhad po analýze)

**Povinná pole v T-4 až T-0 (Realizace a nasazení):**
- ❌ Chybí **Plánované spuštění** (povinné pole) - **HIGH severity**

**Povinná pole v T-6 (Připravené zadání - Byznysová část):**
- ❌ Chybí **Produktový vlastník**
- ❌ Chybí **Zadavatel**
- ❌ Chybí **Oddělení**
- ⚠️ Chybí grafický návrh/Wireframes (doporučeno)
- ⚠️ Chybí schválení od produktového ředitele/manažera

---

## PŘEDÁVÁNÍ MEZI STAVY A TÝMY

### Business úkol: T-5 → T-4 (Předání na vývoj)
- ❌ Není přiřazen PM uvedený v poli "PM"
- ❌ Úkol nemá provazbu na vývojový úkol
- ⚠️ Úkol neprošel validací ze strany PM a Analytika

### Business úkol: T-4 → T-3 (Po dokončení analýzy)
- ❌ Chybí potvrzení zadání produktovým vlastníkem
- ❌ Chybí aktualizovaný "Odhad" (přesný odhad od analytika + vývojáře)
- ⚠️ Rozdíl mezi "Plán - Odhad" a "Odhad" >50% bez vysvětlení

### Business úkol: T-2 → T-1 (Předání na kontrolu)
- ❌ Úkol nepřiřazen na zadavatele nebo produktového analytika
- ❌ Chybí termín ověření (cca 14 dní od předání)
- ❌ Nesoulad termínů: **POUZE VE STAVU T-1 a T-0** kontrolovat shodu mezi `due_date` a "Plánované spuštění"
  - **V ostatních stavech (T-2, T-3, atd.) NEHLÁSIT rozdíl termínů** - termíny se sjednocují až při předání ke kontrole
- ⚠️ Chybí informace o staging prostředí a testovacích scénářích
- ⚠️ U úkolů s dopadem na poradce není informován Copywriter

### Obecné kontroly předávání
- ⚠️ Úkol "visí" mezi týmy více než 3 dny bez posunu nebo komentáře
- ⚠️ Změna projektu/týmu bez aktualizace řešitele

---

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

**Kdy je povinná:**
- ⚠️ V stavu **T-1 (Ke kontrole)** - pokud má úkol dopad na poradce
- ⚠️ V stavu **T-0 (Nasazeno)** - musí být připravena

**Proces:**
1. Analytik ověří s Produktovým oddělením (Míša), zda je potřeba
2. Analytik připraví draft jako podúkol v Business Freelu (název: "Novinka pro poradce")
3. QA SAB doplní/upraví a vrátí Analytikovi
4. Analytik předá na kontrolu Produktovému oddělení a zadavateli
5. Po schválení analytik předá na QA SAB k přípravě v Portálu
6. QA SAB připraví v Portálu včetně obrázků a doplní odkaz do Freelo

**Kontroly (pouze pro T-1 a T-0):**
- ❌ Novinka pro poradce není jako podúkol v Business Freelu
- ❌ Název podúkolu není "Novinka pro poradce"
- ❌ Chybí odkaz na Portál po přípravě QA SAB (v T-0)
- ⚠️ Drobné úkoly nejsou seskupené do společné novinky

---

## WORKFLOW A STAVOVÁ PRAVIDLA

### Správné přiřazení řešitele podle stavu:

**Business úkoly:**
- ❌ Úkol ve stavu T-4 až T-0 nemá přiřazeného řešitele (může to být kdokoliv)
- ⚠️ Doporučené přiřazení podle stavu (ale není striktně vyžadováno):
  - T-5 → T-4: Ideálně PM z pole "PM"
  - T-4: Ideálně Analytik
  - T-2: Ideálně odpovědná osoba za realizaci

### Pojmenování úkolů:
- 💡 Název neodpovídá konvenci: "Název aplikace - Sekce - Popis úkolu"
  - Příklad: "myDOCK - Kontakty - Nový dashboard pro reporting"
  - **⚠️ DŮLEŽITÉ**: Toto je pouze nízké doporučení - NEHLÁSIT jako problém drobné odchylky nebo stylistické koncovky (např. "- T", "- V2")
  - HLÁSIT pouze pokud je název skutečně nejasný nebo nevypovídající

---

## SPECIFICKÉ KONTROLY

### Analýza (stav T-4):
- ⚠️ Chybí link na Confluence dokumentaci - **POUZE pokud zadání v popisu je stručné nebo neúplné**
  - Odkazy mohou být v popisu NEBO v komentářích
- ⚠️ Chybí akceptační kritéria
  - Akceptují se: sekce v popisu, samostatný podúkol, nebo konkrétní body v TO-BE

### Komunikace v popisu úkolu

**Dokumentace a odkazy:**
- Business zadání může být **BUĎ v popisu úkolu NEBO jako odkaz na Confluence/Prezentaci** - obojí je validní
- Pokud je zadání v popisu (AS-IS, TO-BE, Cíle) => odkaz není nutný
- Pokud je odkaz na Confluence/Figma/Prezentaci (v popisu NEBO komentářích) => detaily nemusí být v popisu
- **Akceptační kritéria** - různé formy jsou OK:
  - Sekce v popisu: "Akceptační kritéria", "akceptační kritéria", "TO-BE", konkrétní body
  - Body v textu s číslováním (1), 2), atd.) které popisují očekávané výstupy
  - **Samostatný podúkol** s názvem obsahujícím "akceptační", "kritéria"

---

## KRITÉRIA ZÁVAŽNOSTI

### HIGH (vysoká):
- Porušení povinných polí podle projektu a stavu (Produktový vlastník, Zadavatel, PM, Analytik, Ekosystém, Oddělení)
- Chybějící řešitel u aktivního úkolu (POUZE ve stavech T-4 až T-0)
- Chybějící odhad (POUZE pokud VŠECHNY tři zdroje jsou prázdné)
- Chybějící "Plánované spuštění" ve stavu T-4 až T-0
- Chybí "Novinka pro poradce" ve stavu T-1 nebo T-0

### MEDIUM (střední):
- Nesprávný řešitel podle workflow stavu (POUZE pokud je to skutečný problém)
- Překročený termín o více než 7 dní bez vysvětlení
- Nesoulad termínů ve stavu T-1 nebo T-0 (due_date vs Plánované spuštění)

### LOW (nízká):
- Chybějící akceptační kritéria (pouze pokud NEJSOU VŮBEC v popisu, TO-BE ani podúkolech)
- Nejasný název úkolu (pokud není zřejmé, co úkol dělá)

---

## VÝJIMKY (nehlásit jako problémy)

- Úkoly v tasklistu "Backlog" nebo "Nápady" nemusí mít všechna pole vyplněna
- Úkoly ve stavu T-10 až T-8 nemusí mít všechna vývojová pole
- Úkoly v "Zadání v přípravě - Backlog" mohou mít jen základní pole
- Úkoly v T-3.1 (On hold) nemusí mít aktuálního řešitele
- Úkoly v projektu "Projekty v přípravě" nemusí mít PM ani Analytika
- Epics (nadřazené úkoly) mohou mít obecnější název
- **Řešitel může být stejný jako autor** - není problém, pokud autor pracuje na vlastním úkolu
- **"Novinka pro poradce" je povinná POUZE ve stavech T-1 (Ke kontrole) a T-0 (Nasazeno)** - v jiných stavech (T-2, T-3, atd.) ji nekontroluj
- **"Požadované spuštění" není povinné pole** - jedná se o doporučené pole, ne kritické
- **"Plánované spuštění" je povinné pole** - hlásit jako HIGH pokud chybí ve stavech T-4 až T-0
- **"Dodavatel" není povinné pole** - vyplňuje se pouze pokud úkol realizuje externí dodavatel, nehlásit jako chybějící
- **Odkaz na Confluence/Figma není povinný, pokud je business zadání detailně popsáno přímo v úkolu** - kontroluj, zda popis obsahuje AS-IS, TO-BE, Cíle. Pokud ano, odkaz není nutný.
- **Odkazy v komentářích jsou stejně platné jako odkazy v popisu** - základní informace a odkazy jsou často v prvním komentáři. Nekontroluj chybějící odkazy, pokud jsou v komentářích.

---

## KATEGORIE PROBLÉMŮ

- `povinná_pole` - chybějící required fields podle projektu
- `workflow` - nesprávné stavy, chybějící nebo špatný řešitel
- `předávání` - problémy při předávání mezi týmy
- `komunikace` - nejasný název/popis, chybějící dokumentace
- `novinky` - problémy s přípravou nebo formátem novinek
- `termíny` - překročené termíny, nesprávné termíny podle priority, nesoulad termínů ve stavu T-1
- `nestandardnost` - odchylky od best practices, úkol bez aktivity >7 dní
- `chybějící_informace` - chybějící podúkoly nebo důležité informace

---

## PODÚKOLY (SUBTASKS)

### Datová struktura

Podúkoly přijdou v proměnné **{{TASK_SUBTASKS}}** ve formátu:

```json
{
  "subtasks": [
    {
      "id": 14005052,
      "task_id": 25263511,
      "name": "proste úkol",
      "date_add": "2025-10-05 14:37:47",
      "due_date": null,
      "due_date_end": null,
      "count_comments": 0,
      "count_subtasks": 0,
      "author": {
        "id": 134181,
        "fullname": "Hynek Petrla"
      },
      "worker": null,
      "state": {
        "id": 1,
        "state": "active"
      },
      "project": {
        "id": 60686,
        "name": "SAB projekty"
      },
      "tasklist": {
        "id": 141914,
        "name": "2. V realizaci"
      },
      "labels": []
    }
  ]
}
```

### Povinné podúkoly podle typu úkolu

**⚠️ DŮLEŽITÉ - BUSINESS vs VÝVOJ:**
- **Business Freelo**: Kontrolujeme pouze "Novinka pro poradce" ve stavu T-1 a T-0
- **"Testování" NENÍ povinný podúkol v Business Freelu** - **EXPLICITNĚ ZAKÁZÁNO hlásit jako chybějící**
- **NIKDY nehlásit "Chybí podúkol 'Testování'"** - to je pouze pro vývojové projekty

| Typ úkolu | Povinné podúkoly | Severity pokud chybí |
|-----------|------------------|---------------------|
| SAB projekt (Oddělení: Business) | "Novinka pro poradce" nebo "Aktualizace Portálu" (POUZE ve stavu T-1, T-0) | HIGH |
| Integrace | "Testování integrace" | HIGH |
| Integrace | "Dokumentace API" | MEDIUM |

---

## FORMÁT NÁZVU ÚKOLU

### Správné příklady:
- ✅ "myDOCK - Kontakty - Úprava grafu DPS v portfoliu"
- ✅ "myBRIK - Formuláře - Nová sekce pro dokumenty"
- ✅ "SAB Servis - Reporting - Export do nového formátu"

### Špatné příklady:
- ❌ "Oprava exportu" (chybí aplikace a sekce)
- ❌ "Nová funkce" (příliš obecné)
- ❌ "myDOCK nefunguje" (chybí sekce a konkrétní popis)
