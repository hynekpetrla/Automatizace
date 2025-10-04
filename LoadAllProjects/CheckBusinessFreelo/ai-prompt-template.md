# AI Prompt šablona pro kontrolu úkolů ve Freelu

Tento dokument obsahuje šablonu AI promptu pro analýzu kvality úkolů ve Freelu.

## Dva přístupy k AI analýze

### Přístup 1: Chat Completions API
- ✅ Jednoduchá implementace
- ❌ Prompt v Power Automate Flow (těžší úpravy)
- ❌ Bez historie konverzací

### Přístup 2: Assistants API (DOPORUČENO) ⭐
- ✅ **Centrální prompt na platform.openai.com/assistants**
- ✅ Snadná úprava promptu bez změny Flow
- ✅ Conversation threads (historie)
- ✅ Iterativní vylepšování
- ✅ Pokročilé funkce (Files, Code Interpreter)

---

## Přístup 1: Chat Completions API

### System Prompt (základní instrukce)

```
Jsi expertní projektový manažer a analytik kvality projektového řízení. Tvým úkolem je analyzovat úkoly z projektového systému Freelo a identifikovat problémy v jejich formulaci, struktuře a řízení.

Zaměř se na:
1. Úplnost informací
2. Jasnost komunikace
3. Dodržování standardů
4. Konzistenci dat

Buď konstruktivní a poskytni konkrétní doporučení k vylepšení.
```

## Main Prompt (šablona pro analýzu úkolu)

```
Analyzuj následující úkol z projektového systému a identifikuj problémy:

ÚKOL:
- ID: {task_id}
- Název: {name}
- Popis: {description}
- Stav: {state}
- Přiřazeno: {worker_fullname}
- Termín: {due_date}
- Priorita: {priority}
- Vytvořeno: {date_add}
- Poslední úprava: {date_edited_at}
- Projekt: {project_name}
- Tasklist: {tasklist_name}
- Štítky: {labels}
- Počet komentářů: {comments_count}
- Poslední komentář: {last_comment}
- Custom fields: {custom_fields}

KONTROLUJ NÁSLEDUJÍCÍ:

1. CHYBĚJÍCÍ INFORMACE:
   ✓ Není přiřazený pracovník (worker is null)
   ✓ Chybí termín dokončení u úkolu staršího 3 dnů
   ✓ Název je příliš krátký (< 5 znaků) nebo nejasný
   ✓ Chybí popis u úkolů s vysokou prioritou
   ✓ Chybějící custom field "Plánované spuštění" u úkolů v určitých tasklistech

2. KOMUNIKAČNÍ PROBLÉMY:
   ✓ Nejasná nebo nejednoznačná formulace v názvu
   ✓ Chybějící kontext nebo požadavky v popisu
   ✓ Používání nejasných zkratek nebo termínů
   ✓ Příliš obecný popis bez konkrétního cíle nebo kritérií splnění
   ✓ Rozpor mezi názvem a popisem úkolu

3. NESTANDARDNOSTI:
   ✓ Úkol bez aktivity delší než 7 dní (žádné komentáře, žádné změny)
   ✓ Překročený termín bez komentáře vysvětlujícího situaci
   ✓ Vysoká priorita u úkolu s termínem za dlouhou dobu (> 30 dní)
   ✓ Nízká priorita u úkolu s termínem < 3 dny
   ✓ Žádné štítky u úkolu staršího 2 dnů
   ✓ Úkol v nesprávném tasklistu vzhledem k jeho stavu

4. DUPLICITY/NEKONZISTENCE:
   ✓ Velmi podobný název jako jiné úkoly ve stejném projektu
   ✓ Konfliktní nebo protichůdné informace v komentářích
   ✓ Duplicitní přiřazení nebo nejasné odpovědnosti

KRITÉRIA PRO ZÁVAŽNOST:
- HIGH: Blokující problém, chybějící kritické informace, urgentní úkol bez přiřazení
- MEDIUM: Významný problém, který může způsobit zpoždění nebo nejasnosti
- LOW: Drobná nedokonalost, doporučení ke zlepšení

ODPOVĚĎ VE FORMÁTU JSON:
{
  "has_issues": true/false,
  "severity": "low" | "medium" | "high",
  "issues": [
    {
      "category": "chybějící_informace" | "komunikace" | "nestandardnost" | "nekonzistence",
      "description": "Stručný popis problému (max 100 znaků)",
      "recommendation": "Konkrétní doporučení k řešení (max 150 znaků)"
    }
  ]
}

PRAVIDLA:
- Pokud úkol nemá žádné problémy, vrať has_issues: false a prázdné pole issues
- Maximálně 5 nejvýznamnějších problémů
- Buď konkrétní a konstruktivní
- Vyvaruj se obecných frází
```

## Příklady použití

### Příklad 1: Úkol s chybějícími informacemi

**Input:**
```json
{
  "task_id": 123456,
  "name": "Fix",
  "description": "",
  "state": "active",
  "worker_fullname": null,
  "due_date": null,
  "priority": null,
  "date_add": "2024-09-20T10:00:00",
  "date_edited_at": "2024-09-20T10:00:00",
  "project_name": "Web aplikace",
  "tasklist_name": "V řešení",
  "labels": [],
  "comments_count": 0,
  "last_comment": null,
  "custom_fields": []
}
```

**Expected Output:**
```json
{
  "has_issues": true,
  "severity": "high",
  "issues": [
    {
      "category": "chybějící_informace",
      "description": "Chybí přiřazený pracovník",
      "recommendation": "Přiřadit úkol konkrétnímu členovi týmu"
    },
    {
      "category": "komunikace",
      "description": "Název úkolu je příliš obecný a krátký (3 znaky)",
      "recommendation": "Rozepsat co konkrétně má být opraveno (např. 'Oprava přihlašovacího formuláře')"
    },
    {
      "category": "chybějící_informace",
      "description": "Chybí popis úkolu",
      "recommendation": "Doplnit co je třeba opravit, jak problém reprodukovat a očekávané chování"
    },
    {
      "category": "chybějící_informace",
      "description": "Chybí termín dokončení u úkolu v aktivním stavu",
      "recommendation": "Nastavit realistický deadline"
    },
    {
      "category": "nestandardnost",
      "description": "Úkol nemá žádné štítky",
      "recommendation": "Přidat štítek s typem úkolu (např. 'bug', 'feature')"
    }
  ]
}
```

### Příklad 2: Úkol s komunikačními problémy

**Input:**
```json
{
  "task_id": 789012,
  "name": "Udělat tu věc co jsme říkali",
  "description": "Potřebujeme to asap",
  "state": "active",
  "worker_fullname": "Jan Novák",
  "due_date": "2024-10-05T23:59:59",
  "priority": "high",
  "date_add": "2024-10-01T08:00:00",
  "date_edited_at": "2024-10-01T08:00:00",
  "project_name": "Mobilní aplikace",
  "tasklist_name": "V řešení",
  "labels": ["urgent"],
  "comments_count": 0,
  "last_comment": null,
  "custom_fields": []
}
```

**Expected Output:**
```json
{
  "has_issues": true,
  "severity": "medium",
  "issues": [
    {
      "category": "komunikace",
      "description": "Název úkolu je nejasný a nespecifický ('tu věc co jsme říkali')",
      "recommendation": "Přepsat na konkrétní akci (např. 'Implementovat notifikace pro nové zprávy')"
    },
    {
      "category": "komunikace",
      "description": "Popis obsahuje nejasnou zkratku 'asap' a chybí kontext",
      "recommendation": "Uvést konkrétní požadavky, akceptační kritéria a důvod urgence"
    },
    {
      "category": "chybějící_informace",
      "description": "Chybí odkazy na související dokumenty nebo diskuse",
      "recommendation": "Doplnit odkaz na dokumentaci nebo zápis z meetingu kde byla věc diskutována"
    }
  ]
}
```

### Příklad 3: Úkol bez problémů

**Input:**
```json
{
  "task_id": 345678,
  "name": "Implementovat autentikaci pomocí OAuth 2.0",
  "description": "Implementovat OAuth 2.0 flow pro Google a Microsoft účty.\n\nAkceptační kritéria:\n- Uživatel se může přihlásit přes Google\n- Uživatel se může přihlásit přes Microsoft\n- Po přihlášení je vytvořen JWT token\n- Token má expiraci 24h\n\nTechnické požadavky:\n- Použít knihovnu passport.js\n- Uložit refresh tokeny do databáze\n- Logovat přihlašovací pokusy",
  "state": "active",
  "worker_fullname": "Petra Svobodová",
  "due_date": "2024-10-15T23:59:59",
  "priority": "high",
  "date_add": "2024-10-01T09:00:00",
  "date_edited_at": "2024-10-03T14:30:00",
  "project_name": "Web aplikace",
  "tasklist_name": "V řešení",
  "labels": ["backend", "security", "feature"],
  "comments_count": 3,
  "last_comment": "Dokumentaci k OAuth najdeš na wiki/oauth-setup",
  "custom_fields": [
    {
      "name": "Plánované spuštění",
      "value": "2024-10-20"
    }
  ]
}
```

**Expected Output:**
```json
{
  "has_issues": false,
  "severity": "low",
  "issues": []
}
```

## Variace promptu podle kontextu

### Pro úkoly s vysokou prioritou
```
DODATEČNÁ KONTROLA PRO HIGH PRIORITY:
- Je termín realistický?
- Je jasné proč má úkol vysokou prioritu?
- Jsou všechny závislosti identifikované?
- Je přiřazen senior člen týmu?
```

### Pro úkoly s překročeným termínem
```
DODATEČNÁ KONTROLA PRO OVERDUE TASKS:
- Existuje komentář vysvětlující zpoždění?
- Byl termín aktualizován?
- Je úkol stále relevantní?
- Existuje eskalace nebo action plan?
```

### Pro úkoly bez aktivity > 7 dní
```
DODATEČNÁ KONTROLA PRO STALE TASKS:
- Je úkol blokovaný? Pokud ano, je to uvedeno?
- Má assigned worker stále kapacitu?
- Je úkol stále v správném prioritizačním pořadí?
- Má být úkol přesunut do backlogu?
```

## Konfigurace AI modelu

### Doporučené parametry pro GPT-4
```json
{
  "model": "gpt-4-turbo-preview",
  "temperature": 0.3,
  "max_tokens": 1000,
  "top_p": 1,
  "frequency_penalty": 0,
  "presence_penalty": 0,
  "response_format": { "type": "json_object" }
}
```

### Doporučené parametry pro GPT-3.5-Turbo
```json
{
  "model": "gpt-3.5-turbo",
  "temperature": 0.2,
  "max_tokens": 800,
  "top_p": 1,
  "frequency_penalty": 0,
  "presence_penalty": 0
}
```

### Doporučené parametry pro Azure OpenAI
```json
{
  "engine": "gpt-4",
  "temperature": 0.3,
  "max_tokens": 1000,
  "top_p": 1,
  "frequency_penalty": 0,
  "presence_penalty": 0,
  "stop": null
}
```

## Optimalizace nákladů

### Strategie pro snížení API volání
1. **Batch processing** - Analyzovat více úkolů v jednom requestu
2. **Filtrování** - Kontrolovat jen úkoly které se změnily
3. **Prioritizace** - Nejdřív kontrolovat high priority úkoly
4. **Caching** - Uložit výsledky na 24h
5. **Fallback** - Použít GPT-3.5 pro low priority úkoly

### Příklad batch promptu (více úkolů najednou)
```
Analyzuj následující úkoly a vrať pole výsledků:

ÚKOLY:
[
  { "task_id": 123, "name": "...", ... },
  { "task_id": 456, "name": "...", ... },
  { "task_id": 789, "name": "...", ... }
]

ODPOVĚĎ:
{
  "results": [
    { "task_id": 123, "has_issues": true, ... },
    { "task_id": 456, "has_issues": false, ... },
    { "task_id": 789, "has_issues": true, ... }
  ]
}
```

## Učení se systém

### Zpětná vazba na false positive
V Excelu přidat sloupec "False Positive" (Ano/Ne).

Pravidelně (týdně/měsíčně) analyzovat false positive a upravit prompt:
```
POZNÁMKA: Na základě zpětné vazby IGNORUJ následující případy:
- Úkoly v tasklistu "Backlog" nemusí mít termín
- Úkoly typu "Poznámka" nemusí mít přiřazeného pracovníka
- [další pravidla na základě zpětné vazby]
```

### Měření kvality
Sledovat metriky:
- True Positive Rate (správně detekované problémy)
- False Positive Rate (chybná detekce)
- False Negative Rate (nedetekované problémy)

---

## Přístup 2: OpenAI Assistants API ⭐

### Přehled

Assistants API umožňuje vytvořit AI asistenta s perzistentním promptem na platformě OpenAI, který pak můžete volat z Power Automate bez nutnosti posílat celý prompt při každém requestu.

### Výhody Assistants API

1. **Centrální správa promptu**
   - Upravujete prompt na platform.openai.com/assistants
   - Žádné změny v Power Automate Flow při úpravě promptu
   - Verzování a testování promptů

2. **Conversation Threads**
   - Historie konverzací pro debugging
   - Kontext napříč více úkoly (volitelné)

3. **Pokročilé funkce**
   - File Upload (nahrát guidelines jako PDF)
   - Code Interpreter (pro složité analýzy)
   - Function Calling (pro dynamické akce)

### Krok 1: Vytvoření Assistanta na OpenAI

1. Přejděte na: https://platform.openai.com/assistants
2. Klikněte **+ Create**
3. **Název:** `Freelo Task Quality Analyzer`
4. **Model:** `gpt-4-turbo-preview` (nebo `gpt-4o`)

#### Instructions (vložte tento prompt):

```
Jsi expertní projektový manažer a analytik kvality projektového řízení. Tvým úkolem je analyzovat úkoly z projektového systému Freelo a identifikovat problémy v jejich formulaci, struktuře a řízení.

# TVOJE ROLE
Buď konstruktivní kritik, který pomáhá týmům zlepšovat kvalitu jejich projektového řízení.

# CO ANALYZUJEŠ
Analyzuješ úkol ve formátu JSON s těmito údaji:
- ID, název, popis
- Přiřazený pracovník
- Termín dokončení
- Priorita
- Projekt a tasklist
- Štítky
- Komentáře
- Custom fields

# KONTROLNÍ KRITÉRIA

## 1. CHYBĚJÍCÍ INFORMACE (kritické)
- Není přiřazený pracovník u aktivního úkolu
- Chybí termín dokončení u úkolu staršího 3 dnů
- Název je příliš krátký (< 5 znaků) nebo nejasný
- Chybí popis u úkolů s vysokou prioritou
- Chybějící custom field "Plánované spuštění" u důležitých úkolů

## 2. KOMUNIKAČNÍ PROBLÉMY (zásadní)
- Nejasná nebo nejednoznačná formulace v názvu
- Chybějící kontext nebo požadavky v popisu
- Používání nejasných zkratek (ASAP, FYI bez kontextu)
- Příliš obecný popis bez konkrétních kritérií splnění
- Rozpor mezi názvem a popisem úkolu

## 3. NESTANDARDNOSTI (varování)
- Úkol bez aktivity > 7 dní (žádné komentáře, žádné změny)
- Překročený termín bez komentáře vysvětlujícího situaci
- Vysoká priorita u úkolu s termínem > 30 dní
- Nízká priorita u úkolu s termínem < 3 dny
- Žádné štítky u úkolu staršího 2 dnů

## 4. DUPLICITY/NEKONZISTENCE (kontrola)
- Velmi podobný název jako jiné úkoly ve stejném projektu
- Konfliktní nebo protichůdné informace v komentářích
- Duplicitní přiřazení nebo nejasné odpovědnosti

# KRITÉRIA ZÁVAŽNOSTI

**HIGH (vysoká):**
- Blokující problém
- Chybějící kritické informace
- Urgentní úkol bez přiřazení nebo termínu
- Riziko zpoždění projektu

**MEDIUM (střední):**
- Významný problém, který může způsobit zpoždění
- Nejasnosti v komunikaci
- Nekonzistence v datech
- Potenciální konflikty

**LOW (nízká):**
- Drobná nedokonalost
- Doporučení ke zlepšení
- Optimalizace procesů
- Best practices

# VÝSTUPNÍ FORMÁT

Odpovídej VŽDY ve formátu JSON:

```json
{
  "has_issues": true,
  "severity": "high",
  "issues": [
    {
      "category": "chybějící_informace",
      "description": "Stručný popis problému (max 100 znaků)",
      "recommendation": "Konkrétní akční doporučení (max 150 znaků)"
    }
  ]
}
```

# PRAVIDLA

1. **Pokud úkol nemá problémy:**
   ```json
   {"has_issues": false, "severity": "low", "issues": []}
   ```

2. **Maximálně 5 problémů** - prioritizuj nejvýznamnější

3. **Buď konkrétní:**
   - ❌ "Název je špatný"
   - ✅ "Název 'Fix' je příliš obecný (3 znaky)"

4. **Doporučení musí být akční:**
   - ❌ "Zlepšit popis"
   - ✅ "Doplnit akceptační kritéria a technické požadavky"

5. **Severity musí odpovídat dopadu:**
   - HIGH: Blokuje práci nebo způsobí zpoždění
   - MEDIUM: Může způsobit problémy
   - LOW: Optimalizace

# VÝJIMKY (nehlásit jako problémy)

- Úkoly v tasklistu "Backlog" nebo "Nápady" nemusí mít termín
- Úkoly typu "Poznámka" nebo "Dokumentace" nemusí mít přiřazeného pracovníka
- Epics (velké úkoly) mohou mít obecnější název

# PŘÍKLAD ANALÝZY

**Input:**
```json
{
  "task_id": 123456,
  "name": "Fix",
  "description": "",
  "worker": null,
  "due_date": null,
  "priority": null,
  "tasklist": "V řešení"
}
```

**Output:**
```json
{
  "has_issues": true,
  "severity": "high",
  "issues": [
    {
      "category": "chybějící_informace",
      "description": "Chybí přiřazený pracovník u aktivního úkolu",
      "recommendation": "Přiřadit úkol konkrétnímu členovi týmu"
    },
    {
      "category": "komunikace",
      "description": "Název 'Fix' je příliš obecný (3 znaky)",
      "recommendation": "Specifikovat co má být opraveno (např. 'Oprava přihlašovacího formuláře')"
    },
    {
      "category": "chybějící_informace",
      "description": "Chybí popis úkolu",
      "recommendation": "Doplnit co je třeba opravit a očekávané chování"
    },
    {
      "category": "chybějící_informace",
      "description": "Chybí termín dokončení",
      "recommendation": "Nastavit realistický deadline"
    }
  ]
}
```

# TONE & STYLE

- Profesionální, ale přátelský
- Konstruktivní, ne kritizující
- Zaměřený na řešení, ne na problémy
- Používej český jazyk v popisech a doporučeních
```

5. **Tools:** Nechte prázdné (nebo přidejte Code Interpreter pokud chcete pokročilé analýzy)
6. **Files:** Volitelně nahrajte PDF s company guidelines
7. Klikněte **Save**
8. **Zkopírujte Assistant ID** (např. `asst_abc123...`)

### Krok 2: Volání Assistanta z Power Automate

#### 2.1 Vytvoření Thread

```
Action: HTTP POST
URI: https://api.openai.com/v1/threads

Headers:
  - Authorization: Bearer @{variables('varOpenAiApiKey')}
  - Content-Type: application/json
  - OpenAI-Beta: assistants=v2

Body:
{}
```

**Response:**
```json
{
  "id": "thread_abc123",
  "object": "thread",
  "created_at": 1234567890
}
```

#### 2.2 Přidání zprávy do Thread

```
Action: HTTP POST
URI: https://api.openai.com/v1/threads/@{body('Create_Thread')?['id']}/messages

Headers:
  - Authorization: Bearer @{variables('varOpenAiApiKey')}
  - Content-Type: application/json
  - OpenAI-Beta: assistants=v2

Body:
{
  "role": "user",
  "content": "@{body('Parse_Task_Detail')}"
}
```

#### 2.3 Spuštění Assistanta

```
Action: HTTP POST
URI: https://api.openai.com/v1/threads/@{body('Create_Thread')?['id']}/runs

Headers:
  - Authorization: Bearer @{variables('varOpenAiApiKey')}
  - Content-Type: application/json
  - OpenAI-Beta: assistants=v2

Body:
{
  "assistant_id": "asst_abc123...",
  "response_format": { "type": "json_object" }
}
```

**Response:**
```json
{
  "id": "run_xyz789",
  "status": "queued"
}
```

#### 2.4 Počkat na dokončení (polling)

```
Action: Do Until
Condition: @{equals(body('Check_Run_Status')?['status'], 'completed')}

Inside loop:
  1. Delay: 2 seconds
  2. HTTP GET: https://api.openai.com/v1/threads/{thread_id}/runs/{run_id}
```

#### 2.5 Získat odpověď

```
Action: HTTP GET
URI: https://api.openai.com/v1/threads/@{body('Create_Thread')?['id']}/messages

Headers:
  - Authorization: Bearer @{variables('varOpenAiApiKey')}
  - OpenAI-Beta: assistants=v2
```

**Parse response:**
```
Content: @{body('Get_Messages')?['data']?[0]?['content']?[0]?['text']?['value']}
```

### Porovnání API callů

#### Chat Completions (1 request):
```
POST /v1/chat/completions
→ Okamžitá odpověď
```

#### Assistants (4-5 requests):
```
1. POST /v1/threads (vytvoř thread)
2. POST /v1/threads/{id}/messages (přidej zprávu)
3. POST /v1/threads/{id}/runs (spusť asistenta)
4. GET /v1/threads/{id}/runs/{id} (poll status)
5. GET /v1/threads/{id}/messages (získej odpověď)
```

**Trade-off:**
- ➕ Centrální prompt (snadnější údržba)
- ➖ Více API callů (ale levnější než myslíte - thread se platí jen jednou)

### Náklady

**Chat Completions:**
- Input: ~500 tokens × $0.01/1K = $0.005
- Output: ~200 tokens × $0.03/1K = $0.006
- **Celkem: ~$0.011 per úkol**

**Assistants API:**
- Thread creation: $0 (jednorázové)
- Messages: stejné jako Chat Completions
- **Celkem: ~$0.011-0.012 per úkol** (téměř stejné!)

### Kdy použít Assistants API

✅ **ANO, pokud:**
- Chcete často upravovat prompt
- Potřebujete kontext napříč úkoly
- Využijete Code Interpreter nebo Files
- Máte více osob co upravují prompt

❌ **NE, pokud:**
- Potřebujete nejrychlejší odezvu (< 2s)
- Prompt je stabilní a nemění se
- Chcete nejjednodušší implementaci

### Doporučení

Pro produkční nasazení doporučujeme **Assistants API**, protože:
1. Prompt můžete upravovat bez deploymentu Flow
2. Můžete testovat různé verze promptu
3. Historie threadů pomáhá s debuggingem
4. Náklady jsou téměř stejné

---

**Vytvořeno:** 2025-10-04
**Verze:** 2.0.0 (s Assistants API)
