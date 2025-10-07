# Příklady analýzy Business Freelo úkolů

**Scope:** Pouze projekty "SAB projekty" a "Projekty v přípravě" (workflow T-10 až T-0)

---

## Příklad 1: T-5 s chybějícími poli

### Input:
```json
{
  "tasklist": { "name": "5. K předání na vývoj" },
  "total_time_estimate": { "minutes": 0 },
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
      "description": "Chybí custom field 'PM' pro stav T-5",
      "recommendation": "Doplnit 'PM' - přiřadit projektového manažera"
    },
    {
      "severity": "high",
      "category": "povinná_pole",
      "description": "Chybí custom field 'Oddělení' pro stav T-5",
      "recommendation": "Doplnit 'Oddělení'"
    },
    {
      "severity": "high",
      "category": "povinná_pole",
      "description": "Chybí custom field 'Kategorie' pro stav T-5",
      "recommendation": "Doplnit 'Kategorie'"
    },
    {
      "severity": "high",
      "category": "povinná_pole",
      "description": "Chybí odhad úplně (všechny tři zdroje prázdné)",
      "recommendation": "Doplnit odhad"
    }
  ]
}
```

---

## Příklad 2: T-2 s chybějícím "Plánované spuštění"

### Input:
```json
{
  "tasklist": { "name": "2. V realizaci" },
  "custom_fields": [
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
      "description": "Chybí custom field 'Plánované spuštění' pro stav T-2",
      "recommendation": "Doplnit 'Plánované spuštění' (konkrétní datum spuštění)"
    }
  ]
}
```

---

## Příklad 3: T-1 s chybami

### Input:
```json
{
  "tasklist": { "name": "1. Ke kontrole" },
  "custom_fields": [
    { "name": "Plánované spuštění", "value": "2025-10-29" }
  ],
  "due_date": "2025-10-09",
  "subtasks": []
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
      "description": "Nesoulad termínů v T-1: due_date vs Plánované spuštění",
      "recommendation": "Sjednotit termíny"
    },
    {
      "severity": "high",
      "category": "novinky",
      "description": "Chybí podúkol 'Novinka pro poradce' (povinný v T-1)",
      "recommendation": "Vytvořit podúkol 'Novinka pro poradce'"
    }
  ]
}
```

---

## Příklad 4: T-1 v pořádku

### Input:
```json
{
  "tasklist": { "name": "1. Ke kontrole" },
  "custom_fields": [
    { "name": "Plánované spuštění", "value": "2025-10-20" }
  ],
  "due_date": "2025-10-20",
  "subtasks": [
    { "name": "Novinka pro poradce" }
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

## Příklad 5: T-7 výjimka

### Input:
```json
{
  "tasklist": { "name": "7. Plánované projekty" },
  "total_time_estimate": { "minutes": 0 },
  "custom_fields": []
}
```

### Output:
```json
{
  "has_issues": false,
  "issues": []
}
```

**Poznámka:** T-7 až T-10 nemusí mít všechna pole

---

## Klíčová pravidla

1. **"Plánované spuštění"**: Povinné v T-0 až T-4, value === null → HIGH
2. **Odhad**: Nejdřív kontroluj total_time_estimate.minutes
3. **"Novinka pro poradce"**: Pouze v T-0 a T-1
4. **Nesoulad termínů**: Pouze v T-0 a T-1
5. **Výjimky**: T-7 až T-10 mají volnější pravidla
