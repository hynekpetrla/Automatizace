# Freelo AI Quality Checker

Automatizované řešení pro kontrolu kvality úkolů ve Freelu pomocí AI analýzy a automatického upozornění na problémy.

## Přehled řešení

Tento systém automaticky kontroluje úkoly ve Freelu dle obchodních pravidel SAB a detekuje:
- ❌ Chybějící povinná pole (dle typu projektu)
- 💬 Problémy v komunikaci
- ⚠️ Nestandardnosti v workflow
- 🔄 Nekonzistence a workflow problémy
- 🎯 Specifické agendy (myBRIK, piloty)
- 🔗 Freelo ↔ Jira integrace

## Architektura (Webhook-based Real-time)

```
┌─────────────────────────────┐
│  Freelo Webhook             │
│  Trigger: comment_created   │
│  ├─ task_created            │
│  └─ task_edited             │
└────────┬────────────────────┘
         │ HTTP POST
         ▼
┌─────────────────────────────┐
│  Power Automate Flow        │
│  - HTTP Request Trigger     │
│  - Parse webhook payload    │
│  - Get task detail z API    │
└────────┬────────────────────┘
         │
         ▼
┌─────────────────────────────┐
│  AI Analýza                 │
│  (ai.mydock.cz)             │
│  - Model: gpt-4o-mini       │
│  - SAB business rules       │
│  - Detekce problémů         │
└────────┬────────────────────┘
         │
         ▼
┌─────────────────────────────┐
│  Office Script              │
│  - Zápis do Excelu          │
│  - Barevné označení         │
│  - Formátování              │
└────────┬────────────────────┘
         │
         ▼
┌─────────────────────────────┐
│  Excel Report               │
│  - Real-time problémy       │
│  - Statistiky               │
│  - Odkazy na úkoly          │
└─────────────────────────────┘
```

### Výhody webhook přístupu:
✅ **Real-time** - Okamžitá kontrola při přidání komentáře/vytvoření úkolu
✅ **Efektivní** - Žádné periodické dotazování API
✅ **Nízké náklady** - Pouze aktivní úkoly se kontrolují, model gpt-4o-mini 20x levnější
✅ **Přesné** - Zachycení přesného kontextu změny
✅ **Bez OpenAI účtu** - Používá interní ai.mydock.cz API

## Komponenty řešení

### 1. Freelo Webhooks
- **Trigger:** `comment_created`, `task_created`, `task_edited`
- **Funkce:** Real-time notifikace o změnách
- **⚠️ Poznámka:** Freelo používá `*_created` (ne `*_added`)

#### Podporované události

| Událost | Popis | Kdy použít |
|---------|-------|------------|
| `comment_created` | Přidán komentář k úkolu | ✅ **Doporučeno** - Zachytí diskusi a kontext |
| `task_created` | Vytvořen nový úkol | ✅ **Doporučeno** - Kontrola nových úkolů |
| `task_edited` | Upraven existující úkol | ⚠️ Volitelné - Může generovat mnoho notifikací |

#### Struktura Webhook Payload

**⚠️ KRITICKÉ:** Webhook payload přichází v `body` objektu!

**Pro comment_created:**
```json
{
  "body": {
    "type": "comment_created",
    "created_at": "2025-10-04T11:28:36+02:00",
    "author": {
      "id": 134181,
      "fullname": "Hynek Petrla"
    },
    "data": {
      "id": 27449489,
      "content": "<div>test</div>",
      "task": {
        "id": 25086573,
        "name": "Projekt 1"
      },
      "project": {
        "id": 527817,
        "name": "Testovací projekt"
      },
      "tasklist": {
        "id": 1598660,
        "name": "3. Připraveno k realizaci"
      }
    }
  }
}
```

**Pro task_created/task_edited:**
```json
{
  "body": {
    "type": "task_created",
    "data": {
      "id": 9909081,
      "name": "Nový úkol",
      "project": {...},
      "tasklist": {...}
    }
  }
}
```

**Důležité rozdíly:**
- ✅ Payload je v `body` objektu
- ✅ Event type: `comment_created` (ne `comment_added`)
- ✅ **Task ID pro comment_created je v `data.task.id`** (ne `data.id`!)
- ✅ **Task ID pro task_created je v `data.id`**

### 2. Freelo API
- **Funkce:** Získání detailního info o úkolu po webhook notifikaci
- **Endpoint:** `GET https://api.freelo.io/v1/task/{id}`
- **Autentizace:** Basic Auth (Base64 encoded `email:api_key`)

#### Získání API klíče

1. Přihlaste se do Freelo: https://app.freelo.io
2. Klikněte na svůj profil (pravý horní roh)
3. Zvolte **Nastavení profilu**
4. V záložce **API** klikněte na **Vygenerovat API klíč**
5. Zkopírujte API klíč a uložte na bezpečné místo

**⚠️ Varování:** API klíč je jako heslo - nikdy ho nesdílejte a neukládejte v plain textu!

#### Proč je potřeba další API call?
Webhook obsahuje pouze základní info. Pro AI analýzu potřebujeme:
- Kompletní popis úkolu (`comment.content`)
- Všechny komentáře (`comments[]`)
- Custom fields (`custom_fields[]`)
- Prioritu (`priority_enum`)
- Štítky (`labels[]`)

### 3. AI Analýza (ai.mydock.cz)
- **Model:** `gpt-4o-mini` (přes interní API)
- **Endpoint:** `https://ai.mydock.cz/api/chat/completions`
- **Šablona promptu:** [ai-system-prompt.txt](ai-system-prompt.txt)
- **Výhody:** Žádný OpenAI účet, 1 HTTP request místo 7, 20x levnější než GPT-4

#### SAB Business Rules

Systém kontroluje:

**1. POVINNÁ POLE PODLE PROJEKTU (kritické)**

**Projekt "SAB projekty":**
- ❌ Chybí **Priorita** (custom field)
- ❌ Chybí **PM** (custom field)
- ❌ Chybí **Hrubý odhad** (custom field, musí být číslo)
- ❌ Chybí **Oddělení** (custom field)
- ❌ Chybí **Priorita za obchod** (custom field)

**Projekt "SAB vývoj I." nebo "SAB vývoj II.":**
- ❌ Chybí **Priorita**, **Odhad**, **Stav úkolu**, **Přiřazeno**

**2. WORKFLOW KONTROLY (vysoká)**
- ❌ Úkol ve stavu "3. Připraveno k realizaci" nemá přiřazeného řešitele
- ❌ Úkol ve stavu "4. V řešení" nemá odhad
- ❌ Úkol ve stavu "6. Připraveno k nasazení" nemá vyplněný "Datum nasazení"

**3. SPECIFICKÉ AGENDY (kritické)**

**myBRIK podněty:**
- ❌ Úkol týkající se myBRIK nemá jako řešitele **Míša Flachsová**

**Pilot programy (OO, Úkolovník, OKO & myNOTE):**
- ❌ Chybí **Pilot** custom field
- ❌ Chybí **Zákazník** custom field

**4. PŘEDÁVÁNÍ MEZI TÝMY (střední)**
- ⚠️ Předávání z obchodu do IT/vývoje bez custom field "Požadavek z"
- ⚠️ Předávání do IT bez tasku v Jiře nebo odkazu na Jira task

**5. FREELO ↔ JIRA INTEGRACE (střední)**
- ⚠️ Úkol označený jako "IT úkol" nemá vyplněný custom field "Jira task ID" nebo odkaz na Jira
- ⚠️ Konflikt mezi Freelo a Jira (různé stavy, priority, řešitelé)

### 4. Power Automate Flow
- **Trigger:** HTTP Request (webhook endpoint)
- **Funkce:** Zpracování webhook, získání detailu úkolu, AI analýza
- **Proměnné:**
  - `varFreeloApiKey` - Freelo API klíč
  - `varFreeloEmail` - Váš Freelo email
  - `varExcelFileLocation` - Cesta k Excel souboru
  - `varTaskId` - ID úkolu (s coalesce pro různé event typy)
  - `varEventType` - Typ události (volitelné)

#### Univerzální získání Task ID

**⚠️ KRITICKÉ:** Task ID cesta se liší podle event typu!

```
Value: @{coalesce(body('Parse_JSON')?['body']?['data']?['task']?['id'], body('Parse_JSON')?['body']?['data']?['id'])}
```

### 5. Office Script (TypeScript)
- **Funkce:** Zápis výsledků do Excelu, formátování, barevné označení
- **Soubor:** [excel-script-check-tasks.ts](excel-script-check-tasks.ts)
- **Parametr:** Jeden JSON objekt obsahující `taskDetail` + `aiResponse`

#### Přidání Office Script do Excelu

1. Otevřete Excel soubor na OneDrive/SharePoint
2. **Automate** → **New Script**
3. Pojmenujte: `FreeloProblemLogger`
4. Vložte kód z [excel-script-check-tasks.ts](excel-script-check-tasks.ts)
5. **Save script**

## Výstupní Excel struktura

### List: "FreeloProblemy"

| Datum detekce | Task ID | Název úkolu | Projekt | Tasklist | Přiřazeno | Závažnost | Kategorie | Popis problému | Doporučení | Link | Stav řešení |
|--------------|---------|-------------|---------|----------|-----------|-----------|-----------|----------------|------------|------|-------------|
| 04.10.2024 10:30 | 123456 | Task 1 | SAB projekty | ToDo | Jan Novák | Vysoká | Povinná pole | Chybí PM | Doplnit PM | [link] | Nový |

**Barevné označení závažnosti:**
- 🔴 **Vysoká** - Červená (#FF6B6B)
- 🟡 **Střední** - Žlutá (#FFD93D)
- 🟢 **Nízká** - Zelená (#95E1D3)

**Barevné označení kategorií:**
- Chybějící informace / Povinná pole - Světle červená
- Komunikace - Světle modrá
- Nestandardnost - Světle oranžová
- Nekonzistence - Světle fialová
- Workflow - Světle béžová
- Specifická agenda - Světle zelená
- Předávání - Světle růžová
- Integrace - Světle fialovo-modrá

## Typy detekovaných problémů

### 1. Povinná pole
- Chybějící povinná pole podle typu projektu
- Nevyplněné custom fields
- Chybí Priorita, PM, Hrubý odhad, Oddělení

### 2. Chybějící informace
- Není přiřazený pracovník
- Chybí termín u úkolu staršího 3 dnů
- Název je příliš krátký (< 5 znaků)
- Chybí popis u důležitých úkolů

### 3. Workflow
- Úkol ve špatném stavu vzhledem k vyplněným polím
- Chybějící řešitel v "Připraveno k realizaci"
- Chybí odhad v "V řešení"

### 4. Komunikační problémy
- Nejasná formulace v názvu nebo popisu
- Chybějící kontext nebo požadavky
- Nejednoznačné termíny
- Příliš obecný popis

### 5. Nestandardnosti
- Úkol bez aktivity > 7 dní
- Překročený termín bez komentáře
- Priorita neodpovídá termínu
- Žádné štítky u úkolu staršího 2 dnů

### 6. Specifická agenda
- myBRIK nemá Míšu Flachsovou jako řešitele
- Pilot programy bez custom fields "Pilot" a "Zákazník"

### 7. Předávání
- Předávání z obchodu bez "Požadavek z"
- Předávání do IT bez Jira tasku

### 8. Integrace
- IT úkol bez Jira task ID
- Konflikt mezi Freelo a Jira

## Rychlý start

Viz detailní návod: **[deployment-guide-webhook.md](deployment-guide-webhook.md)**

**Časová náročnost:**
- ⏱️ **AI API (ai.mydock.cz):** 5 minut
- ⏱️ **Excel a Office Script:** 10 minut
- ⏱️ **Power Automate Flow:** 20 minut
- ⏱️ **Freelo Webhooks:** 10 minut
- ⏱️ **Testování:** 10 minut
- ⏱️ **Celkem:** ~55 minut

## Konfigurace

### Filtrování úkolů
```typescript
const EXCLUDED_TODOLISTS = [
  "9. Zrušené a zamítnuté projekty",
  "7. Plánované projekty_XXX"
];

const TRIGGER_ON_EVENTS = [
  "comment_created",  // Kontrola při přidání komentáře
  "task_created",     // Kontrola nově vytvořeného úkolu
  // "task_edited"    // Vypnuto - příliš mnoho notifikací
];
```

## Zabezpečení

### Varianta 1: Shared Secret
1. V Power Automate přidejte **Query Parameter** do URL:
   ```
   https://prod-xx.westeurope.logic.azure.com/.../invoke?api-version=...&secret=YOUR_SECRET_KEY
   ```

2. V triggeru přidejte **Condition**:
   ```
   @equals(triggerOutputs()?['queries']?['secret'], 'YOUR_SECRET_KEY')
   ```

### Varianta 2: IP Whitelisting
- Kontrolovat `X-Freelo-Signature` header (pokud Freelo podporuje)

## Monitoring a Debugging

### Kontrola webhook volání ve Freelu
1. V nastavení projektu → Webhooks
2. Klikněte na webhook
3. Sekce **Poslední doručení**
   - Status: 200 OK ✅ / 4xx-5xx ❌
   - Response time
   - Payload preview

### Kontrola v Power Automate
1. https://make.powerautomate.com
2. **My flows** → Vyberte flow
3. **Run history**
4. Klikněte na konkrétní běh
5. Zkontrolujte trigger data a každý krok

## Troubleshooting

### Problém 1: Webhook se nevolá
**Možné příčiny:**
- ❌ Flow není uložen
- ❌ Webhook není aktivní ve Freelu
- ❌ Událost není zaškrtnutá

**Řešení:**
1. Ověřte, že Flow je uložen
2. Ve Freelu zkontrolujte ☑️ Aktivní
3. Klikněte **Test** ve Freelu

### Problém 2: HTTP 401 Unauthorized z Freelo API
**Příčina:** Neplatný API klíč při volání GET /task/{id}

**Řešení:**
1. Regenerujte API klíč ve Freelu
2. Aktualizujte proměnnou `varFreeloApiKey`
3. Zkontrolujte Base64 encoding

### Problém 3: Runtime Error v Office Script
**Chyba:** "Cannot read properties of undefined (reading 'id')"

**Příčina:** Power Automate posílá objekt místo stringu

**Řešení:** Script nyní podporuje obojí - používá try-catch pro JSON.parse

### Problém 4: Příliš mnoho webhook volání
**Příčina:** `task_edited` generuje mnoho notifikací

**Řešení:**
1. Vypněte `task_edited` událost
2. Nebo přidejte filtr v Power Automate

## Best Practices

### 1. Filtrování událostí
Nezpracovávejte všechny události:
```
Condition:
  OR(
    equals(body('Parse_JSON')?['body']?['type'], 'comment_created'),
    equals(body('Parse_JSON')?['body']?['type'], 'task_created')
  )
```

### 2. Idempotence
Webhook může být doručen vícekrát. Přidejte kontrolu duplicit:
- Uložte task_id + timestamp do Excel
- Před zpracováním zkontrolujte, zda již existuje záznam < 5 minut starý

### 3. Error handling
```
Scope: Try
  └─ [veškerá logika]

Scope: Catch (Configure run after: has failed)
  └─ Send error email
  └─ Log to Excel
  └─ Return HTTP 200 (důležité!)
```

**Důvod:** I při chybě vraťte HTTP 200, jinak Freelo bude webhook opakovat.

### 4. Async Processing
Pokud AI analýza trvá > 20s:
1. Okamžitě vraťte HTTP 202 Accepted
2. Přidejte zprávu do Azure Storage Queue
3. Zpracujte v separátním Flow

## Srovnání: Webhook vs Polling

| Aspekt | Webhook (Real-time) | Polling (Scheduled) |
|--------|---------------------|---------------------|
| **Latence** | < 1s | 0-2 hodiny |
| **API volání** | Pouze při událostech | Pravidelně (i když nic nového) |
| **Náklady** | Nízké | Vyšší (více API calls + AI analýzy) |
| **Komplexita** | Vyšší (konfigurace) | Nižší (jednodušší) |
| **Reliability** | Závisí na dostupnosti PA | Větší kontrola |
| **Doporučeno pro** | Production | Testing, batch processing |

## Rozšíření a vylepšení

### Notifikace
- Email při detekci high severity problémů
- Teams zprávy s denním shrnutím
- Push notifikace do mobilu

### Automatické akce
- Přidat komentář do Freelo úkolu
- Automaticky přiřadit štítek "AI-Review-Required"
- Poslat upozornění vlastníkovi úkolu

### Dashboard
- Power BI integrace
- Real-time vizualizace
- KPI metriky kvality

## Požadavky

### Licence a přístupy
- ✅ Freelo account s API přístupem
- ✅ Power Automate Premium (pro HTTP konektory)
- ✅ Přístup k ai.mydock.cz (interní AI API)
- ✅ OneDrive / SharePoint pro Excel soubor
- ✅ Microsoft 365 s Office Scripts

## Reference

- 📚 [Oficiální Freelo API dokumentace](https://api.freelo.io/docs)
- 🔗 [Power Automate HTTP Trigger](https://learn.microsoft.com/en-us/power-automate/triggers-introduction)
- 🛠️ [Webhook Best Practices](https://docs.microsoft.com/en-us/azure/architecture/patterns/webhook)
- 📄 [Deployment Guide](deployment-guide-webhook.md)

## Soubory projektu

- [freelo-ai-quality-checker.md](freelo-ai-quality-checker.md) - Tento přehledový dokument
- [deployment-guide-webhook.md](deployment-guide-webhook.md) - Detailní deployment návod
- [ai-system-prompt.txt](ai-system-prompt.txt) - AI systémový prompt s SAB business rules
- [excel-script-check-tasks.ts](excel-script-check-tasks.ts) - Office Script pro Excel
- [test-excel-script.json](test-excel-script.json) - Test data pro Excel Script

---

**Vytvořeno:** 2025-10-04
**Verze:** 3.0.0 (Webhook + ai.mydock.cz)
**Licence:** Internal use only - SAB Pomocné
