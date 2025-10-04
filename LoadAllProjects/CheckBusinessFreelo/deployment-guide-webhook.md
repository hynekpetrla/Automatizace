# Deployment Guide - Webhook-based AI Kontrola úkolů

Kompletní návod k nasazení webhook-based řešení pro real-time kontrolu kvality úkolů ve Freelu.

## Předpoklady

Před začátkem ověřte, že máte:

- ✅ **Freelo účet** s administrátorským přístupem k projektům
- ✅ **Microsoft 365** s Power Automate Premium (nebo Standard)
- ✅ **OneDrive for Business** nebo **SharePoint**
- ✅ **OpenAI API klíč** nebo **Azure OpenAI** přístup
- ✅ **Oprávnění** vytvářet Power Automate Flow a webhooky

## Časová náročnost

- ⏱️ **Excel a Office Script:** 10 minut
- ⏱️ **Power Automate Flow:** 30 minut
- ⏱️ **Freelo Webhooks:** 10 minut
- ⏱️ **Testování:** 10 minut
- ⏱️ **Celkem:** ~60 minut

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

## Krok 1: Příprava AI API (10 minut)

### Varianta A: OpenAI API

#### 1.1 Vytvoření OpenAI účtu
1. Jděte na https://platform.openai.com/signup
2. Zaregistrujte se nebo se přihlaste
3. Přejděte na **API keys**: https://platform.openai.com/api-keys
4. Klikněte **Create new secret key**
5. **Zkopírujte klíč** (začíná `sk-...`) - už se nezobrazí znovu!

#### 1.2 Nastavení billing
1. Přejděte na **Billing**: https://platform.openai.com/account/billing
2. Přidejte platební metodu
3. Nastavte spending limit: $10-20/měsíc

**Odhadované náklady (webhook-based):**
- GPT-4: ~$0.03 za úkol
- GPT-3.5-Turbo: ~$0.002 za úkol
- **Pouze aktivní úkoly** = výrazně nižší náklady než polling!

### Varianta B: Azure OpenAI

#### 1.1 Vytvoření Azure OpenAI resource
1. V Azure Portal vytvořte **Azure OpenAI Service**
2. Nasaďte model: `gpt-4` nebo `gpt-35-turbo`
3. Zkopírujte:
   - **Endpoint:** `https://your-resource.openai.azure.com`
   - **API Key** (z Keys and Endpoint)
   - **Deployment name** (např. `gpt-4`)

**✅ Checkpoint:** Máte AI API klíč uložený

---

## Krok 2: Příprava Excel + Office Script (10 minut)

### 2.1 Vytvoření Excel souboru

1. Otevřete **Excel Online**: https://office.com/launch/excel
2. **Nový prázdný sešit**
3. Pojmenujte: `FreeloProblemy.xlsx`
4. **Uložit jako** → OneDrive for Business
   - Doporučená cesta: `/Documents/Freelo/FreeloProblemy.xlsx`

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

## Krok 3: Vytvoření Power Automate Flow (30 minut)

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
  "type": "comment_added",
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

#### 3. varOpenAiApiKey
```
Name: varOpenAiApiKey
Type: String
Value: <VÁŠ_OPENAI_API_KEY>
```

#### 4. varExcelFileLocation
```
Name: varExcelFileLocation
Type: String
Value: /Documents/Freelo/FreeloProblemy.xlsx
```

#### 5. varTaskId
```
Name: varTaskId
Type: Integer
Value: (Dynamic content) → triggerBody()?['data']?['id']
```

#### 6. varEventType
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
2. **Název:** `Parse_Task_Detail`
3. **Content:** (Dynamic content) → Body (z HTTP akce)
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

### 3.7 Compose AI Prompt

1. **+ New step** → **Compose**
2. **Název:** `Compose_AI_Prompt`
3. **Inputs:** Vložte (použijte Dynamic content pro @ výrazy):

```
Analyzuj následující úkol z projektového systému a identifikuj problémy:

ÚKOL:
- ID: <Dynamic: Body id>
- Název: <Dynamic: Body name>
- Popis: <Dynamic: Body comment content>
- Přiřazeno: <Dynamic: coalesce(Body worker fullname, 'Nepřiřazeno')>
- Termín: <Dynamic: coalesce(Body due_date, 'Není stanoven')>
- Vytvořeno: <Dynamic: Body date_add>
- Projekt: <Dynamic: Body project name>
- Tasklist: <Dynamic: Body tasklist name>
- Počet komentářů: <Dynamic: Body comments_count>

KONTROLUJ:
1. Chybějící informace (pracovník, termín, popis)
2. Nejasná komunikace
3. Nestandardnosti

ODPOVĚĎ VE FORMÁTU JSON:
{
  "has_issues": true/false,
  "severity": "low" | "medium" | "high",
  "issues": [
    {
      "category": "chybějící_informace" | "komunikace" | "nestandardnost",
      "description": "Popis",
      "recommendation": "Doporučení"
    }
  ]
}
```

**💡 Tip:** Pro `coalesce` použijte Expression editor.

### 3.8 Call AI API

#### Pro OpenAI:

1. **+ New step** → **HTTP**
2. **Method:** `POST`
3. **URI:** `https://api.openai.com/v1/chat/completions`
4. **Headers:**
   - `Authorization`: `concat('Bearer ', variables('varOpenAiApiKey'))`
   - `Content-Type`: `application/json`
5. **Body:**

```json
{
  "model": "gpt-4-turbo-preview",
  "temperature": 0.3,
  "max_tokens": 1000,
  "response_format": { "type": "json_object" },
  "messages": [
    {
      "role": "system",
      "content": "Jsi expertní projektový manažer. Odpovídej pouze JSON."
    },
    {
      "role": "user",
      "content": "@{outputs('Compose_AI_Prompt')}"
    }
  ]
}
```

#### Pro Azure OpenAI:

```
Method: POST
URI: https://<YOUR-RESOURCE>.openai.azure.com/openai/deployments/<DEPLOYMENT>/chat/completions?api-version=2024-02-15-preview

Headers:
  - api-key: @{variables('varOpenAiApiKey')}
  - Content-Type: application/json

Body: (stejný jako OpenAI, ale bez "model")
```

### 3.9 Parse AI Response

1. **+ New step** → **Parse JSON**
2. **Content:** (Dynamic) → `body('HTTP_AI')?['choices']?[0]?['message']?['content']`
3. **Schema:**

```json
{
  "type": "object",
  "properties": {
    "has_issues": { "type": "boolean" },
    "severity": { "type": "string" },
    "issues": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "category": { "type": "string" },
          "description": { "type": "string" },
          "recommendation": { "type": "string" }
        }
      }
    }
  }
}
```

### 3.10 Condition: If Issues Found

1. **+ New step** → **Condition**
2. **Název:** `Check_If_Issues_Found`
3. **Condition:**
   - Pole: (Dynamic) `body('Parse_AI_Response')?['has_issues']`
   - Operátor: `is equal to`
   - Hodnota: `true`

#### True branch: Write to Excel

1. **Add an action** → **Excel Online (Business)**
2. **Action:** Run script
3. **Location:** OneDrive for Business
4. **Document Library:** OneDrive
5. **File:** (Browse) → Vyberte `FreeloProblemy.xlsx`
6. **Script:** `FreeloProblemLogger`
7. **Script Parameters (JSON):**

```json
{
  "taskId": @{body('Parse_Task_Detail')?['id']},
  "taskName": "@{body('Parse_Task_Detail')?['name']}",
  "projectName": "@{body('Parse_Task_Detail')?['project']?['name']}",
  "tasklistName": "@{body('Parse_Task_Detail')?['tasklist']?['name']}",
  "workerName": "@{coalesce(body('Parse_Task_Detail')?['worker']?['fullname'], 'Nepřiřazeno')}",
  "severity": "@{body('Parse_AI_Response')?['severity']}",
  "issues": @{body('Parse_AI_Response')?['issues']},
  "projectId": @{body('Parse_Task_Detail')?['project']?['id']}
}
```

### 3.11 Response HTTP 200

⚠️ **Důležité:** Musí být na konci Flow (mimo Condition)!

1. **+ New step** (mimo Condition) → **Response**
2. **Status Code:** `200`
3. **Body:**

```json
{
  "status": "success",
  "task_id": @{variables('varTaskId')},
  "has_issues": @{coalesce(body('Parse_AI_Response')?['has_issues'], false)}
}
```

### 3.12 Uložení Flow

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
  - ☑️ `comment_added` ✅ Doporučeno
  - ☑️ `task_added` ✅ Doporučeno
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

### Strategie 2: Pouze comment_added

Vypněte `task_added` a `task_edited` události.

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
