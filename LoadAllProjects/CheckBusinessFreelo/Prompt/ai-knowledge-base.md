# Knowledge Base - Business Freelo Quality Control

**Scope:** Business úkoly v projektech "SAB projekty" a "Projekty v přípravě" (workflow T-10 až T-0)

---

## WORKFLOW STAVY

### Názvy tasklistů v Freelo API (BEZ prefixu "T-"):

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

**V output popisech VŽDY používej technické označení (T-0, T-1, T-2...)**

---

## POVINNÁ POLE PODLE STAVU

### T-5 (K předání na vývoj):
- Produktový vlastník
- Zadavatel
- Oddělení (Business, IT, Support, Marketing)
- PM (projektový manažer)
- Ekosystém (CRM, Reporting, Dashboard)
- Kategorie (dílčí část ekosystému)
- **Odhad** - alespoň jeden z:
  1. `total_time_estimate.minutes > 0` **(PRIORITA 1)**
  2. Custom field "Plán - Odhad"
  3. Custom field "Odhad"

### T-4 až T-0 (Realizace a nasazení):
- **Plánované spuštění** (custom field) - **HIGH severity pokud chybí**

### T-1 a T-0 (Ke kontrole + Nasazeno):
- Podúkol "Novinka pro poradce" (pokud má úkol dopad na poradce)
- Soulad termínů: `due_date` === "Plánované spuštění"

---

## KRITÉRIA ZÁVAŽNOSTI

### HIGH (vysoká):
- Chybějící povinná pole podle stavu
- Chybějící "Plánované spuštění" v T-0 až T-4
- Chybějící "Novinka pro poradce" v T-0/T-1
- Chybějící odhad (pokud VŠECHNY 3 zdroje prázdné)

### MEDIUM (střední):
- Nesoulad termínů v T-0/T-1
- Posun termínu uvedený pouze v komentáři
- Prošlý due_date (VŽDY hlásit, i když je současně nesoulad termínů)

### LOW (nízká):
- Irelevantní komentář (osobní záležitosti)
- Nejasný název úkolu

---

## KATEGORIE PROBLÉMŮ

- `povinná_pole` - chybějící required fields
- `workflow` - nesprávné stavy, chybějící řešitel
- `komunikace` - irelevantní komentáře, nejasný popis
- `novinky` - chybějící "Novinka pro poradce"
- `termíny` - prošlý due_date, nesoulad termínů, posun v komentáři
- `chybějící_informace` - chybějící podúkoly

---

## VÝJIMKY (nehlásit jako problémy)

- Úkoly v T-7 až T-10: nemusí mít všechna pole
- Projekt "Projekty v přípravě": nemusí mít PM ani Analytika
- Tasklisty "Backlog", "On hold": nemusí mít řešitele
- **"Dodavatel" není povinné pole** (pouze pro externí dodavatele)
- **"Požadované spuštění" není povinné pole** (je doporučené)
- Odkazy v komentářích jsou platné jako odkazy v popisu
- Řešitel může být stejný jako autor

---

## CO NEHLÁSIT (ABSOLUTNÍ ZÁKAZ)

### Podúkoly:
- ❌ Chybějící worker/termín u podúkolů
- ❌ Obecné názvy: "Analýza", "Dokumentace", "Testování", "Novinka pro poradce"
- ❌ Stručnost/chybějící popis podúkolů
- ❌ "Testování" jako podúkol (není povinný v Business Freelu)
- ❌ Zmínky o "Novinka pro poradce" mimo T-0/T-1

### Dokumentace:
- ❌ Organizace odkazů ("primární dokument", "hlavní odkaz")
- ❌ Množství obrázků
- ❌ Délka/forma popisu

### Komentáře:
- ❌ Pracovní komentáře (termíny, posun, testing, vývoj) NEJSOU irelevantní
- ❌ Business zadání v komentářích je validní

### Ostatní:
- ❌ Délka názvu úkolu (pokud je srozumitelný)
- ❌ Informační zprávy o existujících věcech

---

## FORMÁT NÁZVU ÚKOLU (doporučený, ne povinný)

**Konvence:** "Název aplikace - Sekce - Popis úkolu"

**Správné příklady:**
- ✅ "myDOCK - Kontakty - Úprava grafu DPS v portfoliu"
- ✅ "myBRIK - Formuláře - Nová sekce pro dokumenty"

**HLÁSIT pouze pokud:**
- Název je OPRAVDU nejasný (nelze zjistit, co úkol dělá)

---

## NOVINKY PRO PORADCE

### Kdy je povinná:
- **T-1 (Ke kontrole)** - pokud má úkol dopad na poradce
- **T-0 (Nasazeno)** - musí být připravena

### Proces:
1. Analytik ověří s Produktovým oddělením (Míša), zda je potřeba
2. Analytik připraví draft jako podúkol "Novinka pro poradce"
3. QA SAB doplní/upraví
4. Analytik předá na kontrolu
5. QA SAB připraví v Portálu a doplní odkaz do Freelo

### Kontroly:
- ❌ Chybí podúkol s názvem "Novinka pro poradce" v T-0/T-1

---

## PŘEDÁVÁNÍ MEZI STAVY

### T-5 → T-4 (Předání na vývoj):
- Úkol by měl být přiřazen PM z pole "PM"

### T-2 → T-1 (Předání na kontrolu):
- Úkol by měl být přiřazen zadavateli nebo produktovému analytikovi
- **Kontrola souladu termínů** (due_date vs Plánované spuštění) - POUZE v T-1!

---

## KONTROLA ODHADU (ALGORITMUS)

**Postup:**
1. **NEJDŘÍV** zkontroluj `total_time_estimate.minutes`
2. Pokud `> 0` → **ODHAD OK** → ZASTAV
3. Pouze pokud `=== 0` nebo neexistuje:
   - Zkontroluj custom field "Plán - Odhad"
   - Zkontroluj custom field "Odhad"
4. Pokud **VŠECHNY 3 zdroje prázdné** → HLÁSIT HIGH

**NIKDY NEHLÁSIT samostatně:**
- ❌ "Chybí 'Plán - Odhad'" (pouze pokud total_time_estimate > 0)
- ❌ "Chybí 'Odhad'" (pouze pokud total_time_estimate > 0)

---

## KONTROLA KOMENTÁŘŮ

### Irelevantní komentář (LOW severity):
**✅ VŽDY RELEVANTNÍ - NEHLÁSIT:**
- Termíny, posun, zpoždění, plánování
- Testing, vývoj, realizace, nasazení
- Business zadání, dokumentace, specifikace
- Status update: schváleno, předáno, dokončeno, nasazeno
- Žádosti o schválení, kontrolu, potvrzení
- Dotazy na kolegy (@mentions)
- Odkazy (Confluence, Figma, SharePoint, URL)
- Technické diskuze, odhady, analýzy
- Novinky, komunikace pro poradce

**❌ HLÁSIT pouze:**
- Osobní záležitosti MIMO práci: "koupit rohlíky", "večeře s rodinou", "dovolená v Itálii"
- Zábavní obsah BEZ souvislosti s úkolem
- Kryptický spam bez významu: "testSA2", "aaa", "123"

### Posun termínu v komentáři (MEDIUM severity):
**HLÁSIT pokud:**
- Komentář obsahuje: "posun", "posunut", "zpoždění", "odklad"
- A uvádí nový termín odlišný od due_date nebo "Plánované spuštění"

**Příklad:** "Budeme muset posunout termín vystavení na 30.10." → HLÁSIT

---

## PODÚKOLY (SUBTASKS)

### Datová struktura:
```json
{
  "subtasks": [
    {
      "id": 14005052,
      "name": "Novinka pro poradce",
      "worker": null,
      "state": { "state": "active" }
    }
  ]
}
```

### Kontroly:
- ✓ "Novinka pro poradce" - povinná POUZE v T-0/T-1
- ❌ "Testování" NENÍ povinný v Business Freelu

### NEHLÁSIT:
- Worker/termín u podúkolů (MIMO SCOPE)
- Obecné názvy ("Analýza", "Dokumentace")
- Stručnost popisu
- Informace o existujících podúkolech

---

## TONE & STYLE

- Profesionální, konstruktivní
- Konkrétní s uvedením chybějící hodnoty
- Český jazyk v popisech
- Custom fieldy v jednoduchých uvozovkách: `'PM'`, `'Plánované spuštění'`
