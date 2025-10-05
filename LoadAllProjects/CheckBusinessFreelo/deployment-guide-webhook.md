# Deployment Guide - Webhook-based AI Kontrola úkolů

Kompletní návod k nasazení webhook-based řešení pro real-time kontrolu kvality úkolů ve Freelu.

## Předpoklady

Před začátkem ověřte, že máte:

- ✅ **Freelo účet** s administrátorským přístupem k projektům
- ✅ **Microsoft 365** s Power Automate Premium (nebo Standard)
- ✅ **OneDrive for Business** nebo **SharePoint**
- ✅ **Přístup k ai.mydock.cz** (interní AI API)
- ✅ **Oprávnění** vytvářet Power Automate Flow a webhooky

## Časová náročnost

- ⏱️ **AI API (ai.mydock.cz):** 5 minut
- ⏱️ **Excel a Office Script:** 10 minut
- ⏱️ **Power Automate Flow:** 20 minut (jednodušší díky 1 HTTP requestu!)
- ⏱️ **Freelo Webhooks:** 10 minut
- ⏱️ **Testování:** 10 minut
- ⏱️ **Celkem:** ~55 minut

---

## Přehled nasazení

```
1. Excel + Office Script
2. Power Automate Flow (HTTP Trigger)
3. AI API konfigurace
4. Freelo Webhooks
5. Testování
```

---

## Krok 1: Příprava AI API (5 minut)

### 1.1 Nahrání systémového promptu na ai.mydock.cz

1. Přihlaste se na **https://ai.mydock.cz**
2. Přejděte do sekce **Models** nebo **Assistants**
3. Najděte model **`freelo-issue-chat-check`**
4. Otevřete soubor: [ai-system-prompt.txt](ai-system-prompt.txt)
5. **Zkopírujte celý obsah** do pole **System Prompt** / **Instructions**
6. Uložte změny

**Model:** `gpt-4o-mini` (přes interní API)
**Endpoint:** `https://ai.mydock.cz/api/chat/completions`

**Výhody interního API:**
- ✅ Bez OpenAI účtu a billing
- ✅ Centrální správa promptu na ai.mydock.cz
- ✅ Model `freelo-issue-chat-check` předpřipravený
- ✅ Jednoduchý 1 HTTP request
- ✅ Podpora `{{CONTEXT_DATA}}` variable

**⚠️ Poznámka:** Systémový prompt z [ai-system-prompt.txt](ai-system-prompt.txt) obsahuje:
- SAB firemní pravidla pro Freelo
- Povinná pole podle projektu (SAB projekty, SAB vývoj I./II.)
- Workflow kontroly
- Specifické agendy (myBRIK, pilotní provoz)
- Integrace Freelo ↔ Jira

**✅ Checkpoint:** Model `freelo-issue-chat-check` má aktualizovaný systémový prompt

---

## Krok 2: Příprava Excel + Office Script (10 minut)

### 2.1 Vytvoření Excel souboru

1. Otevřete **Excel Online**: https://office.com/launch/excel
2. **Nový prázdný sešit**
3. Pojmenujte: `FreeloProblemy.xlsx`
4. **Uložit jako** → OneDrive for Business nebo SharePoint
   - Doporučená cesta: `/Documents/Freelo/FreeloProblemy.xlsx`
   - Nebo SharePoint: `/sites/VášSite/Shared Documents/FreeloProblemy.xlsx`

### 2.2 Vytvoření listu

1. Přejmenujte `Sheet1` na `FreeloProblemy`
2. **Nechte list prázdný** (hlavičky vytvoří script)

### 2.3 Přidání Office Script

1. V Excelu: **Automatizace** → **Nový script**
2. Pojmenujte: `FreeloProblemLogger`
3. Smažte výchozí kód
4. Otevřete soubor: [excel-script-check-tasks.ts](excel-script-check-tasks.ts)
5. **Zkopírujte celý obsah** do editoru
6. Klikněte **Uložit script**

### 2.4 Test scriptu (volitelné)

1. V editoru klikněte **Spustit**
2. Zadejte testovací data:
```json
{
  "taskId": 9999999,
  "taskName": "Test úkol",
  "projectName": "Test projekt",
  "tasklistName": "Test tasklist",
  "workerName": "Test User",
  "severity": "high",
  "issues": [
    {
      "category": "chybějící_informace",
      "description": "Test problém",
      "recommendation": "Test doporučení"
    }
  ],
  "projectId": 123456
}
```
3. Ověřte, že se vytvoří list a řádek

**✅ Checkpoint:** Excel soubor je na OneDrive a script je funkční

---

## Krok 3: Vytvoření Power Automate Flow (20 minut)

**⭐ Jednoduchý Flow s 1 AI HTTP requestem!**

### 3.1 Vytvoření nového Flow

1. Přejděte na https://make.powerautomate.com
2. **+ Create** → **Automated cloud flow**
3. **Název:** `Freelo Webhook - AI Task Check`
4. **Choose your flow's trigger:** Hledejte "HTTP"
5. Zvolte **When a HTTP request is received**
6. Klikněte **Create**

### 3.2 Konfigurace HTTP Triggeru

V triggeru **When a HTTP request is received**:

1. Klikněte **Use sample payload to generate schema**
2. Vložte ukázkový payload:

```json
{
  "type": "comment_created",
  "created_at": "2024-10-04T10:30:00+02:00",
  "author": {
    "id": 134181,
    "fullname": "Jan Novák"
  },
  "data": {
    "id": 9909080,
    "name": "Implementovat dashboard",
    "project": {
      "id": 60686,
      "name": "Web aplikace"
    },
    "tasklist": {
      "id": 1598657,
      "name": "V řešení"
    },
    "comment": {
      "id": 12345,
      "content": "Nový komentář"
    }
  }
}
```

3. Klikněte **Done**

### 3.3 Uložení a získání Webhook URL

1. **⚠️ DŮLEŽITÉ:** Klikněte **Save** (pravý horní roh)
2. Vraťte se do triggeru
3. **Zkopírujte HTTP POST URL**
   - Formát: `https://prod-xx.westeurope.logic.azure.com:443/workflows/.../invoke?...`
   - **Uložte do poznámkového bloku** - budete ho potřebovat!

### 3.4 Přidání proměnných

Přidejte následující akce **Initialize variable**:

#### 1. varFreeloApiKey
```
Name: varFreeloApiKey
Type: String
Value: <VÁŠTFREELO_API_KEY>
```

#### 2. varFreeloEmail
```
Name: varFreeloEmail
Type: String
Value: <VÁŠ_FREELO_EMAIL>
```

#### 3. varExcelFileLocation
```
Name: varExcelFileLocation
Type: String
Value: /Documents/Freelo/FreeloProblemy.xlsx
```

#### 4. varTaskId
```
Name: varTaskId
Type: Integer
Value: @{coalesce(triggerBody()?['data']?['task']?['id'], triggerBody()?['data']?['id'])}
```

**⚠️ DŮLEŽITÉ:** Struktura Task ID se liší podle typu události:
- `comment_created`: Task ID je v `data.task.id`
- `task_created/task_edited`: Task ID je v `data.id`

Proto používáme `coalesce()` který vrátí první non-null hodnotu.

#### 5. varEventType (volitelné - pro filtrování)
```
Name: varEventType
Type: String
Value: (Dynamic content) → triggerBody()?['type']
```

**💡 Tip:** Při vybírání Dynamic content hledejte v pravém panelu.

### 3.5 Přidání HTTP Request - Get Task Detail

1. **+ New step** → **HTTP**
2. **Method:** `GET`
3. **URI:**
   ```
   https://api.freelo.io/v1/task/@{variables('varTaskId')}
   ```
4. **Headers:** Přidejte 4 headery:

| Key | Value |
|-----|-------|
| `Authorization` | Expression: `concat('Basic ', base64(concat(variables('varFreeloEmail'), ':', variables('varFreeloApiKey'))))` |
| `Content-Type` | `application/json` |
| `User-Agent` | `FreeloAICheck/1.0` |
| `Accept` | `application/json` |

5. V **Settings** (⋮ tři tečky):
   - **Retry Policy:** Fixed Interval
   - **Count:** 3
   - **Interval:** PT10S

### 3.6 Parse Task Detail

1. **+ New step** → **Parse JSON**
2. **Název:** `Parse_JSON_-_Task_Detail`
3. **Content:** (Dynamic content) → Body (z akce `HTTP_Task_Freelo_Detail`)
4. **Schema:** Použijte zkrácenou verzi:

```json
{
  "type": "object",
  "properties": {
    "id": { "type": "integer" },
    "name": { "type": "string" },
    "comment": {
      "type": "object",
      "properties": {
        "content": { "type": "string" }
      }
    },
    "worker": {
      "type": ["object", "null"],
      "properties": {
        "fullname": { "type": "string" }
      }
    },
    "due_date": { "type": ["string", "null"] },
    "date_add": { "type": "string" },
    "date_edited_at": { "type": "string" },
    "project": {
      "type": "object",
      "properties": {
        "id": { "type": "integer" },
        "name": { "type": "string" }
      }
    },
    "tasklist": {
      "type": "object",
      "properties": {
        "name": { "type": "string" }
      }
    },
    "comments_count": { "type": "integer" }
  }
}
```

### 3.7 Volání AI API (ai.mydock.cz)

**⭐ JEDNODUCHÝ 1 HTTP REQUEST - Žádný OpenAI účet!**

1. **+ New step** → **HTTP**
2. **Název akce:** `HTTP_AI`
3. **Method:** `POST`
4. **URI:** `https://ai.mydock.cz/api/chat/completions`
5. **Headers:**
   - `Content-Type`: `application/json`
6. **Body:**

```json
{
  "stream": false,
  "chat_id": "local",
  "model": "freelo-issue-chat-check",
  "messages": [],
  "params": {
    "reasoning_effort": "minimal"
  },
  "features": {
    "image_generation": false,
    "code_interpreter": false,
    "web_search": false,
    "dictation": false
  },
  "variables": {
    "{{CONTEXT_DATA}}": "@{string(body('Parse_JSON_-_Task_Detail'))}"
  },
  "tool_ids": []
}
```

**Vysvětlení:**
- `model: freelo-issue-chat-check` - Váš předpřipravený model s promptem
- `variables.{{CONTEXT_DATA}}` - Task Detail JSON jako string
- `stream: false` - Synchronní odpověď
- Není potřeba API klíč (interní API)

### 3.8 Parse AI Response Output (wrapper)

1. **+ New step** → **Parse JSON**
2. **Název:** `Parse_JSON_AI_Output`
3. **Content:** `@{body('HTTP_AI')}`
4. **Schema:**

```json
{
  "type": "object",
  "properties": {
    "body": {
      "type": "object",
      "properties": {
        "choices": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "message": {
                "type": "object",
                "properties": {
                  "content": { "type": "string" }
                }
              }
            }
          }
        }
      }
    }
  }
}
```

**Poznámka:** ai.mydock.cz vrací stejnou strukturu jako OpenAI API.

### 3.9 Compose AI Response Content

**Nejdřív vytvoříme pomocnou proměnnou pro AI response**

1. **+ New step** → **Compose**
2. **Název:** `Compose_Content`
3. **Inputs:**

```
@{outputs('Parse_JSON_AI_Output')?['body']?['choices'][0]?['message']?['content']}
```

**Vysvětlení:** Extrahuje pouze content z AI response (JSON string s has_issues, severity, issues).

### 3.10 Compose Combined JSON

**Nyní spojíme taskDetail + aiResponse do jednoho JSON objektu**

1. **+ New step** → **Compose**
2. **Název:** `Compose_Complete_JSON`
3. **Inputs:**

```
@{json(concat('{"taskDetail":', string(body('HTTP_Task_Freelo_Detail')), ',"aiResponse":', string(outputs('Compose_Content')), '}'))}
```

**Vysvětlení:**
- Manuálně vytvoříme JSON string spojením obou částí
- `concat()` spojí stringy do validního JSON formátu
- `json()` parsuje výsledný string na objekt
- Power Automate pak tento objekt převede na JSON string pro Excel

### 3.11 Write to Excel (VŽDY - i když není problém)

**Excel Script sám rozhodne, zda zapsat do listu**

1. **+ New step** → **Excel Online (Business)**
2. **Action:** Run script
3. **Location:** OneDrive for Business
4. **Document Library:** OneDrive
5. **File:** (Browse) → Vyberte `FreeloProblemy.xlsx`
6. **Script:** `FreeloProblemLogger`
7. **dataJson** (jediný parametr):

```
@{string(outputs('Compose_Complete_JSON'))}
```

**⚠️ DŮLEŽITÉ:**
- Použijte `string(outputs('Compose_Complete_JSON'))` - musí být JSON string
- Office Script parsuje JSON string uvnitř funkce pomocí `JSON.parse()`

**💡 Výhody:**
- ✅ Pouze 1 parametr (celý JSON objekt jako string)
- ✅ Žádná Condition v Power Automate
- ✅ Excel Script řeší vše (parsing, kontrola has_issues, zápis)
- ✅ Jednodušší údržba

### 3.12 Response HTTP 200

1. **+ New step** → **Response**
2. **Status Code:** `200`
3. **Body:**

```json
{
  "status": "success",
  "task_id": @{variables('varTaskId')},
  "processed_at": "@{utcNow()}"
}
```

**Poznámka:** Response vrací pouze základní info - detaily jsou už v Excelu.

### 3.13 Uložení Flow

1. Klikněte **Save**
2. Zkontrolujte, že všechny kroky jsou zelené

**✅ Checkpoint:** Power Automate Flow je vytvořen a HTTP POST URL je uložena

---

## Krok 4: Konfigurace Freelo Webhooků (10 minut)

### 4.1 Získání Freelo API klíče

1. Přihlaste se do Freelo: https://app.freelo.io
2. **Profil** → **Nastavení profilu** → **API**
3. **Vygenerovat API klíč**
4. Zkopírujte a uložte (budete potřebovat pro Power Automate)

### 4.2 Nastavení webhooků pro projekty

Pro každý projekt, který chcete monitorovat:

1. Ve Freelu otevřete projekt
2. **⚙️ Nastavení projektu** (pravý horní roh)
3. V menu vlevo: **Webhooks**
4. Klikněte **+ Přidat webhook**

**Konfigurace:**
- **URL:** Vložte Power Automate HTTP POST URL (z Kroku 3.3)
- **Události:**
  - ☑️ `comment_created` ✅ Doporučeno
  - ☑️ `task_created` ✅ Doporučeno
  - ☐ `task_edited` (generuje mnoho notifikací)
- **Aktivní:** ☑️ Ano

5. Klikněte **Uložit**

### 4.3 Test webhooku

1. Ve Freelu klikněte **Test** vedle webhooku
2. **Očekávaný výsledek:** ✅ HTTP 200 OK

### 4.4 Opakování pro další projekty

Opakujte kroky 4.2-4.3 pro každý projekt.

**💡 Tip:** Můžete použít stejnou URL pro všechny projekty!

**✅ Checkpoint:** Webhooky jsou aktivní a testování proběhlo úspěšně

---

## Krok 5: Testování (10 minut)

### Test 1: Real Webhook

1. Ve Freelu otevřete úkol
2. Přidejte komentář (např. "Test AI kontroly")
3. **Očekávaný výsledek:**
   - Během 1-2s se spustí Power Automate Flow
   - Pokud AI najde problémy → zápis do Excelu

### Test 2: Kontrola Excel výstupu

1. Otevřete `FreeloProblemy.xlsx`
2. Zkontrolujte list `FreeloProblemy`
3. Ověřte:
   - ✅ Hlavičky jsou vytvořeny
   - ✅ Řádek s problémem existuje
   - ✅ Barevné zvýraznění funguje
   - ✅ Link na úkol je klikací

### Test 3: Power Automate Run History

1. https://make.powerautomate.com → **My flows**
2. Klikněte na Flow → **28-day run history**
3. Otevřete poslední běh
4. Zkontrolujte:
   - ✅ Status: Succeeded
   - ✅ Všechny kroky jsou zelené
   - ✅ AI Response obsahuje data

### Test 4: Úkol bez problémů

1. Ve Freelu vytvořte dobrý úkol:
   - Název: "Implementovat OAuth 2.0 autentikaci"
   - Popis: Detailní požadavky
   - Přiřazeno: Někomu
   - Termín: Za 7 dní
2. Přidejte komentář
3. **Očekávaný výsledek:**
   - Flow běží
   - AI nenajde problémy (`has_issues: false`)
   - Žádný zápis do Excelu

**✅ Checkpoint:** Testování proběhlo úspěšně, systém funguje!

---

## Troubleshooting

### Problém 1: Webhook se nevolá

**Možné příčiny:**
- Flow není uložen
- Webhook není aktivní ve Freelu

**Řešení:**
1. Uložte Flow (Save)
2. Ve Freelu zkontrolujte ☑️ Aktivní
3. Klikněte Test

### Problém 2: Flow selže s HTTP 401

**Příčina:** Neplatný Freelo API klíč

**Řešení:**
1. Regenerujte API klíč ve Freelu
2. Aktualizujte `varFreeloApiKey` ve Flow
3. Zkontrolujte base64 encoding v Authorization header

### Problém 3: AI API error 429 (Rate Limit)

**Příčina:** Příliš mnoho requestů

**Řešení:**
1. Vypněte `task_edited` webhook událost
2. Snižte počet monitorovaných projektů
3. Zvyšte spending limit na OpenAI

### Problém 4: Office Script timeout

**Příčina:** Příliš mnoho problémů najednou

**Řešení:**
1. Optimalizujte script (batch operace)
2. Zvažte rozdělení na více běhů

### Problém 5: Webhook payload je prázdný

**Příčina:** Flow trigger není správně nakonfigurován

**Řešení:**
1. Zkontrolujte JSON Schema v triggeru
2. Přidejte **Compose** s `@{triggerBody()}` a zkontrolujte raw output
3. Upravte schema podle skutečného payloadu

---

## Monitoring

### Denní kontrola

1. Otevřete Excel `FreeloProblemy.xlsx`
2. Zkontrolujte nové řádky
3. Řešte problémy podle závažnosti:
   - 🔴 High → okamžitě
   - 🟡 Medium → do 24h
   - 🟢 Low → v rámci týdne
4. Označte **Stav řešení**

### Týdenní review

1. Power Automate Run History
   - Úspěšnost běhů (% succeeded)
   - Průměrná doba trvání
2. AI API náklady
   - OpenAI Usage dashboard
3. False positive rate
   - Kolik problémů bylo false alarm?

### Měsíční optimalizace

1. Analyzujte statistiky problémů
2. Aktualizujte AI prompt (snižte false positives)
3. Upravte filtrování událostí
4. Review API costs vs value

---

## Bezpečnost

### Best Practices

1. **API klíče**
   - ✅ Ukládejte jako Environment Variables
   - ✅ Nelogujte do Flow history
   - ✅ Rotujte každých 90 dní

2. **Webhook URL**
   - ✅ Použijte secret parameter: `?secret=YOUR_SECRET`
   - ✅ Přidejte Condition na začátku Flow pro validaci
   - ✅ Nesd ělte URL veřejně

3. **Excel soubor**
   - ✅ Nastavte oprávnění (pouze vy a Flow)
   - ✅ Pravidelné zálohy
   - ✅ Verze historie zapnutá

---

## Optimalizace nákladů

### Strategie 1: Pouze kritické projekty

Monitorujte jen nejdůležitější projekty místo všech.

### Strategie 2: Pouze comment_created

Vypněte `task_created` a `task_edited` události.

### Strategie 3: GPT-3.5-Turbo

Pro low priority projekty použijte levnější model.

### Strategie 4: Batch processing

Ukládejte do fronty a zpracovávejte batch každých 30 minut.

---

## Rozšíření

### 1. Teams notifikace

Přidejte do True branch:
```
Action: Post message in a chat or channel
Team: Váš tým
Channel: #freelo-alerts
Message: ⚠️ Problém v úkolu @{body('Parse_Task_Detail')?['name']}
```

### 2. Automatický komentář do Freelo

```
Action: HTTP POST
URI: https://api.freelo.io/v1/task/@{variables('varTaskId')}/comment
Body:
{
  "content": "⚠️ AI detekovala: @{body('Parse_AI_Response')?['issues'][0]?['description']}"
}
```

### 3. Dashboard v Power BI

1. Připojte Power BI k Excel
2. Vytvořte vizualizace
3. Publikujte report

---

## Checklist nasazení

- [ ] OpenAI/Azure OpenAI API klíč je nastaven
- [ ] Excel soubor je na OneDrive
- [ ] Office Script je nahrán a testován
- [ ] Power Automate Flow je vytvořen
- [ ] HTTP POST URL je zkopírovaná
- [ ] Freelo API klíč je nastaven
- [ ] Webhooky jsou nakonfigurovány pro projekty
- [ ] Webhook test proběhl úspěšně (HTTP 200)
- [ ] Real-time test s komentářem proběhl OK
- [ ] Excel obsahuje testovací záznam
- [ ] Flow Run History ukazuje Succeeded
- [ ] Monitoring je nastaven

---

## Podpora

**Dokumentace:**
- [README.md](README.md) - Přehled řešení
- [webhook-setup.md](webhook-setup.md) - Detaily webhooků
- [power-automate-flow-webhook.md](power-automate-flow-webhook.md) - Detaily Flow
- [ai-prompt-template.md](ai-prompt-template.md) - AI prompty

**Kontakty:**
- 📧 Email: [admin@company.com]
- 💬 Teams: #automation-support

---

**Vytvořeno:** 2024-10-04
**Verze:** 2.0.0 (Webhook-based)

Gratulujeme! 🎉 Webhook-based AI kontrola úkolů je nyní aktivní a bude vás upozorňovat v real-time!
