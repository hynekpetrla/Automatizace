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
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "Petr Svoboda" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "Ekosystém", "value": "CRM" }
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
      "description": "Chybí povinné pole 'PM vývoj' (required pro stav T-5)",
      "recommendation": "Doplnit 'PM vývoj' - přiřadit projektového manažera vývoje"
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
      "description": "Chybí povinné pole 'Plán - Odhad' (hrubý odhad)",
      "recommendation": "Doplnit 'Plán - Odhad' (10, 50, 100, 500, nebo 999 hodin)"
    }
  ]
}
```

---

## Příklad 2: Business úkol v T-6 s chybějícím grafickým návrhem

### Input:
```json
{
  "id": 111222,
  "name": "myDOCK - Dashboard - Nový přehled reportingu",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-6: Připravené zadání (Byznysová část)" },
  "worker": { "fullname": "Produktový Analytik" },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "Oddělení", "value": "Business" }
  ],
  "description": "Popis požadavku na nový dashboard..."
}
```

### Output:
```json
{
  "has_issues": true,
  "issues": [
    {
      "severity": "medium",
      "category": "komunikace",
      "description": "Chybí grafický návrh/Wireframes (doporučeno pro T-6)",
      "recommendation": "Doplnit odkaz na Figma s grafickým návrhem pro vývojáře"
    },
    {
      "severity": "medium",
      "category": "workflow",
      "description": "Chybí informace o schválení od produktového ředitele/manažera",
      "recommendation": "Doplnit komentář s potvrzením schválení před posunem do T-5"
    }
  ]
}
```

---

## Příklad 3: Business úkol v T-4 bez analytika

### Input:
```json
{
  "id": 999111,
  "name": "myNOTE - Editor - Přidání nových formátovacích možností",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-4: Zadání v přípravě" },
  "worker": { "fullname": "PM Jana Nová" },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "PM vývoj", "value": "Jana Nová" },
    { "name": "Plán - Odhad", "value": "50" }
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
      "category": "workflow",
      "description": "Úkol v T-4 má PM místo analytika jako řešitele",
      "recommendation": "Přiřadit analytika pro zpracování vývojové analýzy"
    },
    {
      "severity": "medium",
      "category": "komunikace",
      "description": "Chybí link na Confluence dokumentaci",
      "recommendation": "Doplnit odkaz na analytickou dokumentaci v Confluence"
    },
    {
      "severity": "low",
      "category": "komunikace",
      "description": "Chybí informace o dopadu na kopírování poradců",
      "recommendation": "Doplnit do popisu: 'Dopad na kopírování poradců: Ano/Ne'"
    }
  ]
}
```

---

## Příklad 4: Business úkol v T-1 s nesouladem termínů

### Input:
```json
{
  "id": 555666,
  "name": "myBRIK - Formuláře - Nová sekce dokumentů",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-1: Ke kontrole" },
  "worker": { "fullname": "Produktový Analytik" },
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
      "severity": "high",
      "category": "termíny",
      "description": "Nesoulad termínů v T-1: due_date (2025-10-09) vs Plánované spuštění (2025-10-29)",
      "recommendation": "Sjednotit termíny - 'due_date' musí odpovídat 'Plánované spuštění' ve stavu T-1"
    }
  ]
}
```

---

## Příklad 5: Business úkol při přechodu T-5 → T-4 bez správného PM

### Input:
```json
{
  "id": 999000,
  "name": "myBRIK - Formuláře - Nový typ smlouvy",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-4: Zadání v přípravě" },
  "worker": { "fullname": "Anna Analytik" },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "PM vývoj", "value": "Jan PM" },
    { "name": "Oddělení", "value": "Business" },
    { "name": "Ekosystém", "value": "Dokumenty" },
    { "name": "Kategorie", "value": "Smlouvy" }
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
      "description": "Úkol při přechodu T-5 → T-4 není přiřazen na PM z pole 'PM vývoj'",
      "recommendation": "Přiřadit na 'Jan PM' pro validaci formální připravenosti před T-4"
    }
  ]
}
```

---

## Příklad 6: Business úkol "visící" mezi týmy

### Input:
```json
{
  "id": 666888,
  "name": "myNOTE - Editor - Nová funkce pro tabulky",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-1: Ke kontrole" },
  "worker": { "fullname": "PM Dan" },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" }
  ],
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

## Příklad 7: Kontrola odhadů s velkým rozdílem

### Input:
```json
{
  "id": 444555,
  "name": "myBRIK - Integrace - Napojení na nový platební systém",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-3: Připraveno k realizaci" },
  "worker": { "fullname": "Vývojář Senior" },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "PM vývoj", "value": "Jana PM" },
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

## Příklad 8: Business úkol s novinkou pro poradce bez odkazu na Portál

### Input:
```json
{
  "id": 444666,
  "name": "myBRIK - Formuláře - Nová sekce dokumentů",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-1: Ke kontrole" },
  "worker": { "fullname": "Produktový Analytik" },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "Míša" },
    { "name": "Zadavatel", "value": "Marie Nová" }
  ],
  "subtasks": [
    {
      "name": "Novinka pro poradce",
      "description": "Text novinky připraven a schválený Produktovým oddělením..."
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
      "category": "novinky",
      "description": "Podúkol 'Novinka pro poradce' nemá odkaz na Portál",
      "recommendation": "QA SAB musí připravit novinku v Portálu a doplnit odkaz před nasazením"
    }
  ]
}
```

---

## Příklad 9: Úkol bez problémů v Backlogu

### Input:
```json
{
  "id": 888999,
  "name": "myDOCK - Reporting - Nový typ exportu",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-7: Plánované projekty" },
  "worker": { "fullname": "Produktový Analytik" },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" }
  ],
  "description": "Požadavek na nový typ exportu dat z reportingu..."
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

## Příklad 10: Úkol v "Projekty v přípravě" bez PM vývoj (OK)

### Input:
```json
{
  "id": 777888,
  "name": "Nový modul pro správu smluv",
  "project": { "name": "Projekty v přípravě" },
  "tasklist": { "name": "T-8: Čekárna projektů - k rozhodnutí o realizaci" },
  "worker": { "fullname": "Business Analytik" },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" }
  ],
  "description": "Příprava nového modulu..."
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
