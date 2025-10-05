# Příklady analýzy Business Freelo úkolů

Tento dokument obsahuje klíčové příklady pro analýzu **business úkolů** z Freelo podle interních procesů SAB.

**Scope:** Pouze projekty "SAB projekty" a "Projekty v přípravě" (workflow T-10 až T-0)

---

## Příklad 1: T-5 s chybějícími povinnými poli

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

## Příklad 2: T-2/T-3 s chybějícím "Plánované spuštění" ⚠️ KRITICKÉ!

### Input (T-2):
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

**Poznámka:** "Plánované spuštění" je POVINNÉ ve stavech T-4 až T-0!

---

## Příklad 3: T-1 s nesouladem termínů + chybějící "Novinka pro poradce"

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
    { "name": "Plánované spuštění", "value": "2025-10-29" }
  ],
  "due_date": "2025-10-09",
  "subtasks": [
    {
      "id": 14005052,
      "name": "Implementace kalkulačky",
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
      "severity": "medium",
      "category": "termíny",
      "description": "Nesoulad termínů v T-1: due_date (2025-10-09) vs Plánované spuštění (2025-10-29)",
      "recommendation": "Sjednotit termíny - 'due_date' musí odpovídat 'Plánované spuštění' ve stavu T-1"
    },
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

## Příklad 4: T-1 s kompletními údaji (OK)

### Input:
```json
{
  "id": 777999,
  "name": "myDOCK - Dashboard - Nový widget pro přehled",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-1: Ke kontrole" },
  "worker": { "fullname": "Produktový Analytik" },
  "total_time_estimate": { "minutes": 2400 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "Míša" },
    { "name": "Plánované spuštění", "value": "2025-10-20" }
  ],
  "due_date": "2025-10-20",
  "subtasks": [
    {
      "id": 14005055,
      "name": "Analýza",
      "state": { "state": "completed" }
    },
    {
      "id": 14005056,
      "name": "Novinka pro poradce",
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

**⚠️ KRITICKÉ:**
- ✅ Podúkol "Novinka pro poradce" EXISTUJE => NIC NEHLÁSIT!
- ❌ **NEHLÁSIT**: "Podúkoly existují: 'Analýza', 'Novinka pro poradce'"
- ❌ **NEHLÁSIT**: "Ověřit, že podúkol obsahuje potřebné informace"

---

## Příklad 5: Podúkoly - validní vs nesmyslné názvy

### Input (nesmyslný název):
```json
{
  "id": 555777,
  "name": "myAPP - Backend - Nový API endpoint",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-3: Připraveno k realizaci" },
  "total_time_estimate": { "minutes": 900 },
  "custom_fields": [
    { "name": "Plánované spuštění", "value": "2025-10-25" }
  ],
  "subtasks": [
    {
      "id": 14005052,
      "name": "proste úkol",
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
      "recommendation": "Přejmenovat na konkrétní název (např. 'Implementace API', 'Testování', 'Dokumentace')"
    }
  ]
}
```

**Poznámka:** Názvy "Analýza", "Dokumentace", "Testování", "Novinka pro poradce" jsou VALIDNÍ - NEHLÁSÍME!

---

## Příklad 6: Výjimky - backlog a "Projekty v přípravě"

### Input (T-7 - OK bez všech polí):
```json
{
  "id": 888999,
  "name": "myDOCK - Reporting - Nový typ exportu",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-7: Plánované projekty" },
  "total_time_estimate": { "minutes": 0 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" }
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

**Poznámka:** Úkoly ve stavech T-7 až T-10 a projekt "Projekty v přípravě" nemusí mít všechna pole.

---

## Klíčové poznatky

1. **⚠️ KRITICKÉ - "Plánované spuštění"**: VŽDY kontroluj ve stavech T-4 až T-0! Pokud `value === null` => HLÁSIT HIGH!
2. **Algoritmus odhadu**: Nejdřív `total_time_estimate.minutes > 0`, teprve pak custom fields
3. **"Novinka pro poradce"**: Povinná POUZE ve stavech T-1 a T-0
4. **Termíny**: Nesoulad due_date vs Plánované spuštění hlásit POUZE v T-1/T-0
5. **Výjimky**: T-7 až T-10 a "Projekty v přípravě" mají volnější pravidla
6. **❌ NEHLÁSIT**: Obecné názvy podúkolů ("Analýza", "Dokumentace", "Testování"), worker/termín u podúkolů, obrázky, organizace odkazů
