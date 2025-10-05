# Příklady analýzy Business Freelo úkolů

Tento dokument obsahuje příklady vstupních dat a očekávaných výstupů pro analýzu **business úkolů** z Freelo systému podle interních procesů SAB.

**Scope:** Pouze projekty "SAB projekty" a "Projekty v přípravě" (workflow T-10 až T-0)

---

## Příklad 1: Business úkol v T-5 s chybějícími povinnými poli

### Input:
```json
{
  "id": 123456,
  "name": "myDOCK - Kontakty - Nový dashboard pro reporting",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-5: K předání na vývoj" },
  "worker": { "fullname": "Jan Novák" },
  "total_time_estimate": { "minutes": 0 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "Petr Svoboda" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "Ekosystém", "value": "CRM" },
    { "name": "Plán - Odhad", "value": null },
    { "name": "Odhad", "value": null }
  ]
}
```

### Output:
```json
{
  "has_issues": true,
  "issues": [
    {
      "severity": "high",
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'Oddělení' (required pro stav T-5)",
      "recommendation": "Doplnit 'Oddělení' (např. Business, IT, Support)"
    },
    {
      "severity": "high",
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'PM' (required pro stav T-5)",
      "recommendation": "Doplnit 'PM' - přiřadit projektového manažera"
    },
    {
      "severity": "high",
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'Kategorie' (required pro stav T-5)",
      "recommendation": "Doplnit 'Kategorie' - dílčí část ekosystému CRM"
    },
    {
      "severity": "high",
      "category": "povinná_pole",
      "description": "Chybí odhad úplně (všechny tři zdroje prázdné)",
      "recommendation": "Doplnit alespoň jeden zdroj: total_time_estimate, 'Plán - Odhad' nebo 'Odhad'"
    }
  ]
}
```

---

## Příklad 2: Business úkol v T-2 s chybějícím "Plánované spuštění"

### Input:
```json
{
  "id": 111222,
  "name": "myDOCK - Dashboard - Nový přehled reportingu",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-2: V realizaci" },
  "worker": { "fullname": "Vývojář Senior" },
  "total_time_estimate": { "minutes": 2400 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "Oddělení", "value": "Business" },
    { "name": "PM", "value": "Jana PM" },
    { "name": "Analytik", "value": "Analytik" },
    { "name": "Ekosystém", "value": "myDOCK" },
    { "name": "Plánované spuštění", "value": null }
  ]
}
```

### Output:
```json
{
  "has_issues": true,
  "issues": [
    {
      "severity": "high",
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'Plánované spuštění' ve stavu T-2",
      "recommendation": "Doplnit plánovaný termín spuštění do výroby"
    }
  ]
}
```

---

## Příklad 3: Business úkol v T-1 s nesouladem termínů

### Input:
```json
{
  "id": 555666,
  "name": "myBRIK - Formuláře - Nová sekce dokumentů",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-1: Ke kontrole" },
  "worker": { "fullname": "Produktový Analytik" },
  "total_time_estimate": { "minutes": 1800 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "Míša" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "Plánované spuštění", "value": "2025-10-29" }
  ],
  "due_date": "2025-10-09"
}
```

### Output:
```json
{
  "has_issues": true,
  "issues": [
    {
      "severity": "medium",
      "category": "termíny",
      "description": "Nesoulad termínů v T-1: due_date (2025-10-09) vs Plánované spuštění (2025-10-29)",
      "recommendation": "Sjednotit termíny - 'due_date' musí odpovídat 'Plánované spuštění' ve stavu T-1"
    }
  ]
}
```

---

## Příklad 4: Business úkol při přechodu T-5 → T-4 bez správného PM

### Input:
```json
{
  "id": 999000,
  "name": "myBRIK - Formuláře - Nový typ smlouvy",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-4: Zadání v přípravě" },
  "worker": { "fullname": "Anna Analytik" },
  "total_time_estimate": { "minutes": 0 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "PM", "value": "Jan PM" },
    { "name": "Oddělení", "value": "Business" },
    { "name": "Ekosystém", "value": "Dokumenty" },
    { "name": "Kategorie", "value": "Smlouvy" },
    { "name": "Plán - Odhad", "value": null },
    { "name": "Odhad", "value": null }
  ]
}
```

### Output:
```json
{
  "has_issues": true,
  "issues": [
    {
      "severity": "medium",
      "category": "předávání",
      "description": "Úkol při přechodu T-5 → T-4 není přiřazen na PM z pole 'PM'",
      "recommendation": "Přiřadit na 'Jan PM' pro validaci formální připravenosti před T-4"
    },
    {
      "severity": "high",
      "category": "povinná_pole",
      "description": "Chybí odhad úplně (všechny tři zdroje prázdné)",
      "recommendation": "Doplnit alespoň jeden zdroj: total_time_estimate, 'Plán - Odhad' nebo 'Odhad'"
    }
  ]
}
```

---

## Příklad 5: Business úkol "visící" mezi týmy

### Input:
```json
{
  "id": 666888,
  "name": "myNOTE - Editor - Nová funkce pro tabulky",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-1: Ke kontrole" },
  "worker": { "fullname": "PM Dan" },
  "total_time_estimate": { "minutes": 1200 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "Plánované spuštění", "value": "2025-10-08" }
  ],
  "due_date": "2025-10-08",
  "updated_at": "2025-09-28",
  "comments": [
    { "text": "Předáno na kontrolu", "created_at": "2025-09-28" }
  ]
}
```

### Output (pokud je dnes 2025-10-05):
```json
{
  "has_issues": true,
  "issues": [
    {
      "severity": "medium",
      "category": "předávání",
      "description": "Úkol 'visí' v T-1 na PM více než 3 dny bez posunu nebo komentáře",
      "recommendation": "Ověřit stav s PM - je potřeba předat na zadavatele k testování na staging"
    }
  ]
}
```

---

## Příklad 6: Kontrola odhadů s velkým rozdílem

### Input:
```json
{
  "id": 444555,
  "name": "myBRIK - Integrace - Napojení na nový platební systém",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-3: Připraveno k realizaci" },
  "worker": { "fullname": "Vývojář Senior" },
  "total_time_estimate": { "minutes": 0 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "PM", "value": "Jana PM" },
    { "name": "Plán - Odhad", "value": "50" },
    { "name": "Odhad", "value": "150" },
    { "name": "Analytik", "value": "Zkušený Analytik" }
  ]
}
```

### Output:
```json
{
  "has_issues": true,
  "issues": [
    {
      "severity": "medium",
      "category": "workflow",
      "description": "Odhad (150h) je 3x větší než Plán - Odhad (50h) bez vysvětlení",
      "recommendation": "Doplnit komentář s vysvětlením rozdílu nebo eskalovat na PM"
    }
  ]
}
```

---

## Příklad 7: SAB projekt bez podúkolu "Novinka pro poradce"

### Input:
```json
{
  "id": 444666,
  "name": "myBRIK - Poradci - Nová kalkulačka hypoték",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-1: Ke kontrole" },
  "worker": { "fullname": "Jan Novák" },
  "total_time_estimate": { "minutes": 3000 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "Míša" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "Oddělení", "value": "Business" },
    { "name": "Plánované spuštění", "value": "2025-10-15" }
  ],
  "due_date": "2025-10-15",
  "subtasks": [
    {
      "id": 14005052,
      "name": "Implementace kalkulačky",
      "worker": { "fullname": "Jan Novák" },
      "due_date": "2025-10-10T00:00:00+02:00",
      "state": { "state": "active" }
    },
    {
      "id": 14005053,
      "name": "Testování",
      "worker": null,
      "due_date": null,
      "state": { "state": "active" }
    }
  ]
}
```

### Output:
```json
{
  "has_issues": true,
  "issues": [
    {
      "severity": "high",
      "category": "chybějící_informace",
      "description": "Chybí podúkol 'Novinka pro poradce' ve stavu T-1 (povinný pro SAB projekty)",
      "recommendation": "Vytvořit podúkol 'Novinka pro poradce' pro přípravu komunikace na Portál"
    }
  ]
}
```

---

## Příklad 8: Podúkol s extrémně obecným názvem

### Input:
```json
{
  "id": 555777,
  "name": "myAPP - Backend - Nový API endpoint",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-3: Připraveno k realizaci" },
  "worker": { "fullname": "Vývojář Senior" },
  "total_time_estimate": { "minutes": 900 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "PM", "value": "Jana PM" }
  ],
  "subtasks": [
    {
      "id": 14005052,
      "name": "proste úkol",
      "worker": null,
      "due_date": null,
      "state": { "state": "active" }
    }
  ]
}
```

### Output:
```json
{
  "has_issues": true,
  "issues": [
    {
      "severity": "low",
      "category": "komunikace",
      "description": "Podúkol 'proste úkol' má nesmyslný název",
      "recommendation": "Přejmenovat na konkrétní název (např. 'Implementace API endpointu', 'Testování API', 'Dokumentace')"
    }
  ]
}
```

---

## Příklad 9: Validní podúkoly s běžnými názvy

### Input:
```json
{
  "id": 666999,
  "name": "myBRIK - Integrace - Propojení s CRM systémem",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-3: Připraveno k realizaci" },
  "worker": { "fullname": "Vývojář Senior" },
  "total_time_estimate": { "minutes": 2400 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "PM", "value": "Jana PM" },
    { "name": "Analytik", "value": "Zkušený Analytik" },
    { "name": "Oddělení", "value": "Business" },
    { "name": "Ekosystém", "value": "CRM" }
  ],
  "subtasks": [
    {
      "id": 14005052,
      "name": "Analýza",
      "worker": null,
      "due_date": null,
      "state": { "state": "completed" }
    },
    {
      "id": 14005053,
      "name": "Implementace API",
      "worker": { "fullname": "Jan Novák" },
      "due_date": "2025-10-15T00:00:00+02:00",
      "state": { "state": "active" }
    },
    {
      "id": 14005054,
      "name": "Dokumentace",
      "worker": null,
      "due_date": null,
      "state": { "state": "active" }
    }
  ]
}
```

### Output:
```json
{
  "has_issues": false,
  "issues": []
}
```

---

## Příklad 10: Úkol bez problémů v Backlogu

### Input:
```json
{
  "id": 888999,
  "name": "myDOCK - Reporting - Nový typ exportu",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-7: Plánované projekty" },
  "worker": { "fullname": "Produktový Analytik" },
  "total_time_estimate": { "minutes": 0 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" }
  ],
  "description": "Požadavek na nový typ exportu dat z reportingu...",
  "subtasks": []
}
```

### Output:
```json
{
  "has_issues": false,
  "issues": []
}
```

---

## Příklad 11: Úkol v "Projekty v přípravě" bez PM (OK)

### Input:
```json
{
  "id": 777888,
  "name": "Nový modul pro správu smluv",
  "project": { "name": "Projekty v přípravě" },
  "tasklist": { "name": "T-8: Čekárna projektů - k rozhodnutí o realizaci" },
  "worker": { "fullname": "Business Analytik" },
  "total_time_estimate": { "minutes": 0 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" }
  ],
  "description": "Příprava nového modulu...",
  "subtasks": []
}
```

### Output:
```json
{
  "has_issues": false,
  "issues": []
}
```

---

## Klíčové poznatky z příkladů

1. **Kontroly závisí na stavu úkolu** - T-5, T-6, T-4 a T-1 mají specifické požadavky
2. **Business úkoly při T-5** musí mít kompletní metadata pro předání na vývoj
3. **Řešitel musí odpovídat stavu** - PM při přechodu T-5→T-4, analytik v T-4
4. **Termíny v T-1** - due_date a "Plánované spuštění" musí odpovídat
5. **Úkoly v "Projekty v přípravě"** mají volnější pravidla
6. **Názvy úkolů** by měly dodržovat konvenci: Aplikace - Sekce - Popis

## Formát názvu úkolu

### Správné příklady:
- ✅ "myDOCK - Kontakty - Úprava grafu DPS v portfoliu"
- ✅ "myBRIK - Formuláře - Nová sekce pro dokumenty"
- ✅ "SAB Servis - Reporting - Export do nového formátu"

### Špatné příklady:
- ❌ "Oprava exportu" (chybí aplikace a sekce)
- ❌ "Nová funkce" (příliš obecné)
- ❌ "myDOCK nefunguje" (chybí sekce a konkrétní popis)

## Severity pro každý Issue individuálně

- **has_issues: false** = úkol je v pořádku, pole `issues` je prázdné
- **has_issues: true** = úkol má problémy, každý issue má svou vlastní závažnost:
  - **issue.severity: "high"** = kritický problém blokující workflow
  - **issue.severity: "medium"** = riziko problémů nebo zpoždění
  - **issue.severity: "low"** = optimalizace, doporučení

Každý problém v poli `issues` má své vlastní hodnocení závažnosti podle dopadu.
