# Příklady analýzy Freelo úkolů

Tento dokument obsahuje příklady vstupních dat a očekávaných výstupů pro analýzu úkolů z Freelo systému.

---

## Příklad 1: SAB projekt s chybějícími poli

### Input:
```json
{
  "id": 123456,
  "name": "Nový dashboard pro reporting",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "4. Zadání v přípravě" },
  "worker": { "fullname": "Jan Novák" },
  "custom_fields": [
    { "name": "Priorita", "value": "High" }
  ]
}
```

### Output:
```json
{
  "has_issues": true,
  "severity": "high",
  "issues": [
    {
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'PM' (required pro projekt SAB projekty)",
      "recommendation": "Doplnit 'PM' - přiřadit projektového manažera (např. Petra Svobodová)"
    },
    {
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'Hrubý odhad' (required pro projekt SAB projekty)",
      "recommendation": "Doplnit 'Hrubý odhad' v hodinách (např. 16h)"
    },
    {
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'Oddělení' (required pro projekt SAB projekty)",
      "recommendation": "Doplnit 'Oddělení' (např. IT, Business)"
    },
    {
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'Priorita za obchod' (nastavuje obchod)",
      "recommendation": "Předat úkol obchodnímu oddělení k nastavení priority"
    }
  ]
}
```

---

## Příklad 2: myBRIK s nesprávným řešitelem

### Input:
```json
{
  "id": 789012,
  "name": "Oprava formuláře v myBRIK",
  "project": { "name": "myBRIK" },
  "tasklist": { "name": "V řešení" },
  "worker": { "fullname": "Petr Dvořák" },
  "custom_fields": []
}
```

### Output:
```json
{
  "has_issues": true,
  "severity": "high",
  "issues": [
    {
      "category": "specifická_agenda",
      "description": "myBRIK úkol má nesprávného řešitele (aktuálně: Petr Dvořák)",
      "recommendation": "Změnit řešitele na 'Míša Flachsová' (zodpovědná za myBRIK agendu)"
    }
  ]
}
```

---

## Příklad 3: Vývojový úkol bez povinných polí

### Input:
```json
{
  "id": 345678,
  "name": "Implementovat OAuth 2.0",
  "project": { "name": "SAB vývoj II." },
  "tasklist": { "name": "1. ZADÁNO, V REALIZACI" },
  "worker": null,
  "custom_fields": [],
  "due_date": "2025-10-20"
}
```

### Output:
```json
{
  "has_issues": true,
  "severity": "high",
  "issues": [
    {
      "category": "workflow",
      "description": "Aktivní vývojový úkol nemá přiřazeného řešitele",
      "recommendation": "Přiřadit úkol konkrétnímu vývojáři (např. Jan Novák, Petra Svobodová)"
    },
    {
      "category": "povinná_pole",
      "description": "Chybí 'Priorita' (required pro SAB vývoj II.)",
      "recommendation": "Doplnit 'Priorita' (High/Medium/Low)"
    },
    {
      "category": "povinná_pole",
      "description": "Chybí 'Odhad' (required pro SAB vývoj II.)",
      "recommendation": "Zpřesnit odhad s vývojářem a doplnit do custom field 'Odhad' (např. 8h)"
    },
    {
      "category": "povinná_pole",
      "description": "Chybí 'Stav úkolu' (required pro SAB vývoj II.)",
      "recommendation": "Doplnit 'Stav úkolu' odpovídající aktuálnímu workflow"
    }
  ]
}
```

---

## Příklad 4: Úkol bez problémů

### Input:
```json
{
  "id": 555666,
  "name": "Analýza požadavků na nový reporting modul",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-3: Připraveno k realizaci" },
  "worker": { "fullname": "Anna Nováková" },
  "custom_fields": [
    { "name": "Priorita", "value": "High" },
    { "name": "PM", "value": "Petra Svobodová" },
    { "name": "Hrubý odhad", "value": "24" },
    { "name": "Oddělení", "value": "IT" },
    { "name": "Priorita za obchod", "value": "1" },
    { "name": "Customer code", "value": "CRM-2025-01" }
  ],
  "due_date": "2025-11-15",
  "labels": [{ "name": "analýza" }, { "name": "reporting" }]
}
```

### Output:
```json
{
  "has_issues": false,
  "severity": "low",
  "issues": []
}
```

---

## Klíčové poznatky z příkladů

1. **Severity (závažnost)** se určuje podle dopadu:
   - `high` - porušení firemních standardů, blokující problémy
   - `medium` - rizika zpoždění, workflow problémy
   - `low` - optimalizace, doporučení

2. **Kategorie problémů**:
   - `povinná_pole` - chybějící required fields podle projektu
   - `workflow` - nesprávné stavy, chybějící řešitel
   - `specifická_agenda` - myBRIK, pilotní provoz
   - `předávání` - problémy při předávání mezi týmy
   - `integrace` - Freelo ↔ Jira problémy
   - `komunikace` - nejasný název/popis
   - `nestandardnost` - odchylky od best practices

3. **Doporučení musí být konkrétní**:
   - Obsahovat navrhované hodnoty (např. "8h", "High/Medium/Low")
   - Uvádět konkrétní osoby (např. "Míša Flachsová", "Petra Svobodová")
   - Být akční a implementovatelná

4. **Maximálně 5 problémů** - prioritizuj podle závažnosti

5. **Výstup VŽDY pouze čistý JSON** - žádný markdown, žádný okolní text
