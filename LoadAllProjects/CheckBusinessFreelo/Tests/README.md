# Testování Business Freelo Quality Checker

Tento adresář obsahuje **kompletní testovací infrastrukturu** pro validaci AI promptu. Vše se spouští **pouze z této složky**.

---

## ✅ Testovací vs. Produkční model

Testy používají **dedikovaný testovací model** s oddělenou konfigurací:

### 🧪 Testovací model: `freelo-issue-checker-test`
- Prompt se posílá jako **system message** přímo v requestu
- **Okamžité změny** - upravíš [ai-system-prompt.txt](../Prompt/ai-system-prompt.txt) → test vidí změny HNED
- Žádná synchronizace s serverem potřeba
- Používá se **POUZE pro testy**

### 🚀 Produkční model: `freelo-issue-checker`
- Prompt je nahrán **na serveru** (samostatně od modelu)
- Po finálním ověření promptu → **zkopíruješ na server** do produkčního modelu
- Používá se v **reálné aplikaci**

### 💡 Workflow:
1. ✅ Laď prompt lokálně s testy (`freelo-issue-checker-test`)
2. ✅ Spusť `npm test` nebo `.\measure-stability.ps1` - ověř stabilitu
3. ✅ Když jsou všechny testy zelené → **zkopíruj prompt na server** do `freelo-issue-checker`
4. ✅ Produkce používá aktualizovaný prompt

**Výhoda:** Můžeš experimentovat s promptem bez ovlivnění produkce!

---

## Struktura

```
CheckBusinessFreelo/Tests/
├── test-cases/          # Test cases (různé scénáře úkolů)
│   ├── case-001-missing-planovane-spusteni.json
│   ├── case-002-t1-missing-novinka.json
│   ├── case-003-t2-novinka-exists-ok.json
│   ├── case-004-style-koncovka.json
│   ├── case-005-all-ok.json
│   └── case-006-multiple-issues.json
├── results/             # Výsledky testů (gitignored)
├── test-runner.ts       # Spouštěč testů
├── package.json         # NPM konfigurace
├── .env.example         # Příklad konfigurace
├── .gitignore           # Git ignore pravidla
└── README.md           # Tento soubor
```

## Setup

### 1. Přejdi do složky Tests

```bash
cd CheckBusinessFreelo/Tests
```

### 2. Instalace závislostí

```bash
npm install
```

### 3. Konfigurace API klíče

Vytvoř soubor `.env` **v této složce** (Tests/):

```bash
cp .env.example .env
```

Edituj `.env` a doplň svůj API klíč:

```
AI_API_URL=https://ai.mydock.cz/api/chat/completions
AI_API_KEY=tvůj-api-klíč
```

## Použití

**DŮLEŽITÉ:** Všechny příkazy spouštěj ze složky `CheckBusinessFreelo/Tests/`

### Spuštění všech testů

```bash
npm test
```

### Spuštění konkrétního test case

```bash
npm test case-001
npm test case-002
```

### Spuštění více konkrétních cases

```bash
npm test case-001 case-003
```

## Výstup

Test runner vypíše do konzole:

```
🧪 Testing Business Freelo Quality Checker
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[1/6] case-001: T-2 chybí Plánované spuštění + stylistická koncovka
  ✅ Valid JSON
  ✅ has_issues is boolean
  ✅ issues is array
  ✅ has_issues = true
  ✅ Found issue: .*Plánované spuštění.*T-2.*
  ✅ Found issue: .*koncovku.*- T.*
  ✅ Does NOT contain "není povinný"
  ✅ Does NOT contain "žádná akce"
  ✅ Does NOT contain "Novinka pro poradce"
  ⏱️  Time: 5.8s

[2/6] case-002: T-1 chybí Novinka pro poradce
  ✅ Valid JSON
  ✅ has_issues = true
  ✅ Found issue: .*Chybí.*Novinka pro poradce.*
  ⏱️  Time: 4.2s

...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Results: 6/6 PASSED (100.0%)

Total time: 27.6s
📄 Report saved to: results/test-report-2025-10-05T19-45-30.json
```

## Test Cases

### case-001: T-2 chybí Plánované spuštění + stylistická koncovka
- Úkol ve stavu T-2 (V realizaci)
- Chybí custom field "Plánované spuštění"
- Název obsahuje koncovku "- T"
- **Očekává:** 2 issues (HIGH + LOW)

### case-002: T-1 chybí Novinka pro poradce
- Úkol ve stavu T-1 (Ke kontrole)
- Chybí podúkol "Novinka pro poradce"
- **Očekává:** 1 issue (HIGH)

### case-003: T-2 má Novinku (OK - nehlásit)
- Úkol ve stavu T-2 (V realizaci)
- Má podúkol "Novinka pro poradce"
- **Očekává:** 0 issues (nehlásit informační zprávy)

### case-004: Pouze stylistická koncovka
- Název obsahuje "- T"
- Všechna povinná pole vyplněna
- **Očekává:** 1 issue (LOW)

### case-005: Vše OK
- Perfektní úkol bez chyb
- **Očekává:** 0 issues

### case-006: Více problémů najednou
- T-1, chybí Plánované spuštění + Novinka + koncovka
- **Očekává:** 3 issues (2× HIGH, 1× LOW)

## Přidání nového test case

1. Vytvoř nový JSON soubor v `test-cases/`:

```json
{
  "id": "case-007",
  "name": "Popis testovacího případu",
  "input": {
    "CONTEXT_DATA": "{...JSON úkolu...}",
    "LAST_COMMENT": "{...}",
    "TASK_SUBTASKS": "[...]"
  },
  "expect": {
    "has_issues": true,
    "issues": [
      {
        "severity": "high",
        "category": "povinná_pole",
        "description_match": ".*regex pattern.*"
      }
    ],
    "must_not_contain": [
      "zakázaný text 1",
      "zakázaný text 2"
    ]
  }
}
```

2. Spusť test:

```bash
npm test case-007
```

## 🔄 Iterativní ladění promptu - Kompletní workflow

Tento proces používej pro ladění promptu s více test cases:

### 📋 Workflow krok po kroku:

```bash
# Krok 1: Přejdi do Tests složky
cd CheckBusinessFreelo/Tests

# Krok 2: Spusť všechny testy a zjisti aktuální stav
npm test
```

**Výstup ti ukáže, které testy prošly ❌ a které selhaly ✅**

### 🔍 Analýza selhání:

```bash
# Otevři poslední test report a prohlédni si AI odpovědi
code results/test-report-[TIMESTAMP].json
```

V reportu najdeš:
- Přesný AI output v poli `response`
- Co test očekával v `expect`
- Jaké validace selhaly v `validations`

### ⚙️ Rozhodnutí o úpravách:

**Typ úpravy závisí na tom, CO je potřeba opravit:**

#### A) Úprava hlavního promptu ([ai-system-prompt.txt](../Prompt/ai-system-prompt.txt))
Použij když:
- AI nerozpoznává kontroly správně (např. nedetekuje chybějící pole)
- AI vrací nesprávné severity nebo kategorie
- AI generuje nevalidní JSON
- AI nepoužívá správné názvosloví

```bash
code ../Prompt/ai-system-prompt.txt
# Uprav hlavní prompt
npm test  # Změny se projeví OKAMŽITĚ
```

#### B) Úprava znalostní báze ([ai-knowledge-base.md](../Prompt/ai-knowledge-base.md))
Použij když:
- Je potřeba přidat/změnit **pravidla kontroly** (např. nová kontrola custom fieldu)
- Je potřeba upřesnit **podmínky aplikace pravidel**
- Je potřeba definovat **kategorie nebo severity pravidel**

```bash
code ../Prompt/ai-knowledge-base.md
# Uprav pravidla
```

⚠️ **DŮLEŽITÉ:** Po úpravě knowledge-base.md **MUSÍŠ dát vědět uživateli** → on to nahraje na server!

#### C) Úprava příkladů ([ai-examples.md](../Prompt/ai-examples.md))
Použij když:
- AI potřebuje vidět **konkrétní příklady** správných/špatných výstupů
- Je potřeba demonstrovat **formát odpovědi**
- Je potřeba ukázat **edge cases**

```bash
code ../Prompt/ai-examples.md
# Uprav příklady
```

⚠️ **DŮLEŽITÉ:** Po úpravě examples.md **MUSÍŠ dát vědět uživateli** → on to nahraje na server!

### 🔁 Iterativní cyklus:

```bash
# 1. Spusť testy
npm test

# 2. Zjisti, které selhaly
#    → Prohlédni si results/test-report-[TIMESTAMP].json

# 3. Rozhodnutí:
#    - Pokud úprava POUZE ai-system-prompt.txt → uprav a jdi na krok 1
#    - Pokud úprava ai-knowledge-base.md nebo ai-examples.md:
#        a) Uprav soubor
#        b) ⚠️ OZNÁM UŽIVATELI, že má nahrát na server
#        c) Počkej, až uživatel nahraje
#        d) Jdi na krok 1

# 4. Opakuj dokud všechny testy neprojdou
```

### ✅ Měření stability:

Když všechny testy prošly, ověř stabilitu:

```powershell
# Spusť každý test case 10x a ověř úspěšnost
.\measure-stability.ps1
```

**Výstup ukáže pass rate:**
- ✅ Stabilita ≥80% → prompt je **připraven k produkci**!
- ⚠️ Stabilita 60-79% → prompt potřebuje ještě **doladění**
- ❌ Stabilita <60% → prompt má **vážné problémy**, pokračuj v ladění

### 🚀 Finální kroky (když je vše zelené a stabilní):

1. ✅ Všechny testy zelené (`npm test` → 100% pass)
2. ✅ Stabilita ≥80% (`.\measure-stability.ps1` → ≥8/10)
3. ✅ **Zkopíruj prompt na server** do produkčního modelu `freelo-issue-checker`
   - Pokud jsi upravoval `ai-knowledge-base.md` nebo `ai-examples.md` → uživatel už je nahrál v kroku 3
   - Pokud jsi upravoval jen `ai-system-prompt.txt` → nahraj na server
4. ✅ Commit změn do Gitu
5. ✅ Produkce používá aktualizovaný prompt!

### 📝 Vzorový scénář:

```
Test case-001: FAILED ❌
  - AI nedetekuje chybějící "Plánované spuštění"

→ Otevřu test report → zjistím, že AI vrací has_issues: false
→ Problém: AI nerozpoznává kontrolu
→ Řešení: Upravím ai-system-prompt.txt - zpřesním KROK 2
→ Spustím npm test → case-001 nyní PASS ✅

Test case-002: FAILED ❌
  - AI hlásí issue s "Novinka pro poradce" i pro T-5

→ Otevřu test report → zjistím, že AI kontroluje i mimo T-0/T-1
→ Problém: Pravidlo není správně podmíněno
→ Řešení: Upravím ai-knowledge-base.md - upřesním podmínku
→ ⚠️ OZNÁMÍM UŽIVATELI: "Upravil jsem ai-knowledge-base.md, nahraj to na server"
→ Počkám na potvrzení od uživatele
→ Spustím npm test → case-002 nyní PASS ✅

Všechny testy PASS ✅
→ Spustím .\measure-stability.ps1 → 10/10 (100%) ✅
→ Prompt je připraven k produkci!
```

## Validace

Test runner automaticky kontroluje:

- ✅ **JSON validitu** - výstup musí být parsovatelný JSON
- ✅ **Strukturu** - `has_issues` (boolean) + `issues` (array)
- ✅ **Očekávané issues** - severity, category, description (regex match)
- ✅ **Zakázané texty** - nesmí obsahovat "není povinný", "žádná akce" atd.
- ✅ **Konzistenci** - stejný input by měl dávat stabilní výstup

## Troubleshooting

### Chyba: "AI_API_KEY not found"
```bash
# Ověř, že existuje soubor .env v Tests/ složce
ls -la .env

# Pokud neexistuje, vytvoř ho
cp .env.example .env
code .env  # a doplň API klíč
```

### Chyba: "Cannot find module 'dotenv'"
```bash
# Instaluj závislosti
npm install
```

### Test selhal s JSON parse error
- AI vrátilo nevalidní JSON (pravděpodobně trailing comma)
- Uprav prompt podle sekce "KRITICKÉ - ČÁRKY V JSON"
- Znovu spusť test a ověř opravu

### Chci vidět raw API odpověď
- Otevři `results/test-report-XXXXX.json`
- Najdi konkrétní test case a pole `response`
- Tam je přesný JSON výstup z AI

## Soubory

### `.env` (gitignored)
Obsahuje tvůj API klíč. NIKDY ho necommituj do Gitu.

### `results/` (gitignored)
Obsahuje JSON reporty z každého běhu testů. Využij je pro analýzu trendů.

### `test-cases/`
Obsahuje test cases. **Tyto soubory commituj do Gitu** - jsou součástí testovací suite.

---

## 🚀 Rychlý start - Automatické iterativní ladění

Pokud chceš, aby Claude automaticky spustil iterativní ladění, použij tento prompt:

```
Spusť iterativní ladění promptu. Postupně spusť všechny testy, analyzuj důrazně výsledky a porovnávej se zadaným testem a uprav ai-system-prompt.txt a přidružené soubory podle potřeby, případně uprav test pokud to dává smysl (například synonyma). Tento cyklus opakuj 5x (pokud testy projdou dvakrát po sobě, tak můžeš ladění ukončit). Pokud bude potřeba upravit ai-knowledge-base.md nebo ai-examples.md, oznámíš mi to a počkáš na potvrzení před pokračováním.
Vstupní data můžeš upravovat jenom technicky a z pohledu formátování. Neupravuj data, to by nedávalo smysl, protože je to reálný test.


```

**Tento prompt zajistí:**
- ✅ Automatické spuštění testů
- ✅ Analýza selhání pomocí test reportů
- ✅ Úpravy promptu podle výsledků
- ✅ 5 iterací ladění
- ⚠️ Upozornění, pokud je potřeba upravit knowledge-base nebo examples (vyžaduje tvůj zásah)

**Použití:**
1. Zkopíruj prompt výše
2. Vlož do Claude
3. Claude automaticky provede 5 iterací testování a ladění
4. Pokud Claude oznámí potřebu úpravy knowledge-base/examples → nahraj na server a potvrď pokračování
