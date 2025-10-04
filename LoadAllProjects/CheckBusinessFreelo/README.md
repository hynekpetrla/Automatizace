# AI Kontrola úkolů ve Freelu

Automatizované řešení pro kontrolu kvality úkolů ve Freelu pomocí AI analýzy a automatického upozornění na problémy.

## Přehled řešení

Tento systém automaticky kontroluje úkoly ve Freelu a detekuje:
- ❌ Chybějící informace
- 💬 Problémy v komunikaci
- ⚠️ Nestandardnosti
- 🔄 Duplikace a nekonzistence

## Architektura (Webhook-based Real-time)

```
┌─────────────────────────────┐
│  Freelo Webhook             │
│  Trigger: comment_added     │
│  ├─ task_added              │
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
│  (Azure OpenAI / ChatGPT)   │
│  - Kontrola kvality úkolu   │
│  - Analýza komentářů        │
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
✅ **Real-time** - Okamžitá kontrola při přidání komentáře
✅ **Efektivní** - Žádné periodické dotazování API
✅ **Nízké náklady** - Pouze aktivní úkoly se kontrolují
✅ **Přesné** - Zachycení přesného kontextu změny

## Komponenty řešení

### 1. Freelo Webhooks
- **Trigger:** `comment_added`, `task_added`, `task_edited`
- **Funkce:** Real-time notifikace o změnách
- **Soubor:** [webhook-setup.md](webhook-setup.md)

### 2. Power Automate Flow
- **Trigger:** HTTP Request (webhook endpoint)
- **Funkce:** Zpracování webhook, získání detailu úkolu, AI analýza
- **Soubor:** [power-automate-flow.md](power-automate-flow.md)

### 3. AI Analýza (Azure OpenAI / ChatGPT API)
- **Funkce:** Analýza kvality úkolů, detekce problémů
- **Šablona promptu:** [ai-prompt-template.md](ai-prompt-template.md)

### 4. Office Script (TypeScript)
- **Funkce:** Zápis výsledků do Excelu, formátování, barevné označení
- **Soubor:** [excel-script-check-tasks.ts](excel-script-check-tasks.ts)

### 5. Freelo API
- **Funkce:** Získání detailu úkolu po webhook notifikaci
- **Dokumentace:** [freelo-api-integration.md](freelo-api-integration.md)

## Výstupní Excel struktura

### List: "FreeloProblemy"

| Datum detekce | Task ID | Název úkolu | Projekt | Tasklist | Přiřazeno | Závažnost | Kategorie | Popis problému | Doporučení | Link | Stav řešení |
|--------------|---------|-------------|---------|----------|-----------|-----------|-----------|----------------|------------|------|-------------|
| 04.10.2024 10:30 | 123456 | Task 1 | Projekt A | ToDo list 1 | Jan Novák | high | chybějící_informace | Chybí termín dokončení | Nastavit termín do 3 dnů | [link] | Nový |

**Barevné označení závažnosti:**
- 🔴 **High** - Červená (#FF6B6B)
- 🟡 **Medium** - Žlutá (#FFD93D)
- 🟢 **Low** - Zelená (#95E1D3)

### List: "Statistiky" (volitelné)
- Počet problémů podle kategorie
- Počet problémů podle závažnosti
- Trend v čase
- Top problematické projekty

## Typy detekovaných problémů

### 1. Chybějící informace
- Není přiřazený pracovník
- Chybí termín u úkolu staršího 3 dnů
- Název je příliš krátký (< 5 znaků)
- Chybí popis u důležitých úkolů

### 2. Komunikační problémy
- Nejasná formulace v názvu nebo popisu
- Chybějící kontext nebo požadavky
- Nejednoznačné termíny
- Příliš obecný popis

### 3. Nestandardnosti
- Úkol bez aktivity > 7 dní
- Překročený termín bez komentáře
- Priorita neodpovídá termínu
- Žádné štítky u úkolu staršího 2 dnů

### 4. Duplicity/Nekonzistence
- Podobný název jako jiné úkoly
- Konfliktní informace v komentářích

## Rychlý start

1. **Vytvoření Power Automate Flow s HTTP triggerem**
   - Vytvořit Flow podle [power-automate-flow.md](power-automate-flow.md)
   - Získat webhook URL endpoint
   - Nastavit autentizaci (volitelné)

2. **Konfigurace Freelo Webhooků**
   - Přihlásit se do Freelo
   - Nastavit webhook pro projekty
   - Propojit s Power Automate endpoint
   - Viz: [webhook-setup.md](webhook-setup.md)

3. **Nastavení API klíčů**
   - Freelo API klíč pro získání detailu úkolu
   - Azure OpenAI nebo OpenAI API klíč
   - Viz: [freelo-api-integration.md](freelo-api-integration.md)

4. **Přidání Office Script do Excelu**
   - Vytvořit Excel soubor na OneDrive/SharePoint
   - Přidat script [excel-script-check-tasks.ts](excel-script-check-tasks.ts)
   - Propojit s Power Automate

5. **Testování**
   - Přidat komentář k úkolu ve Freelu
   - Webhook automaticky spustí Flow
   - Kontrola výstupů v Excelu

**Detailní návod:** [deployment-guide.md](deployment-guide.md)

## Konfigurace

### Freelo Webhooks
```json
{
  "webhook_url": "https://prod-xx.westeurope.logic.azure.com:443/workflows/.../triggers/manual/paths/invoke",
  "events": ["comment_added", "task_added", "task_edited"],
  "projects": [60686, 282320]
}
```

### Filtrování úkolů
```typescript
const EXCLUDED_TODOLISTS = [
  "9. Zrušené a zamítnuté projekty",
  "7. Plánované projekty_XXX"
];

const TRIGGER_ON_EVENTS = [
  "comment_added",  // Kontrola při přidání komentáře
  "task_added",     // Kontrola nově vytvořeného úkolu
  "task_edited"     // Kontrola při úpravě úkolu
];
```

### AI - Parametry analýzy
```json
{
  "model": "gpt-4",
  "temperature": 0.3,
  "max_tokens": 1000
}
```

## Rozšíření a vylepšení

### Notifikace
- Email při detekci high severity problémů
- Teams zprávy s denním shrnutím
- Push notifikace do mobilu

### Automatické akce
- Přidat komentář do Freelo úkolu
- Automaticky přiřadit štítek "AI-Review-Required"
- Poslat upozornění vlastníkovi úkolu

### Učení se systém
- Zpětná vazba na false positive
- Pravidelná úprava AI promptu
- Statistiky úspěšnosti detekce

### Dashboard
- Power BI integrace
- Real-time vizualizace
- KPI metriky kvality

## Požadavky

### Licence a přístupy
- ✅ Freelo account s API přístupem
- ✅ Power Automate Premium (pro HTTP konektory)
- ✅ Azure OpenAI nebo OpenAI API access
- ✅ OneDrive / SharePoint pro Excel soubor
- ✅ Microsoft 365 s Office Scripts

### Alternativy bez Premium
- Power Automate Desktop (lokální RPA)
- Azure Logic Apps
- Python script s Task Schedulerem

## Podpora a kontakt

Pro otázky a návrhy na vylepšení kontaktujte:
- 📧 Email: [váš email]
- 🐛 Issues: [GitHub/internal tracker]

## Licence

Internal use only - SAB Pomocné

---

**Vytvořeno:** 2025-10-04
**Verze:** 1.0.0
