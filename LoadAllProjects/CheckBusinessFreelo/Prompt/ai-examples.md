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

## Příklad 2: Business úkol v T-2 s chybějícím "Plánované spuštění" ⚠️ VŽDY HLÁSIT!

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

## Příklad 2b: Business úkol v T-3 s chybějícím "Plánované spuštění" ⚠️ KRITICKÉ!

### Input:
```json
{
  "id": 222333,
  "name": "myAPP - API - Nový endpoint pro export",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-3: Připraveno k realizaci" },
  "worker": { "fullname": "Backend Developer" },
  "total_time_estimate": { "minutes": 1200 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "Oddělení", "value": "IT" },
    { "name": "PM", "value": "Jana PM" },
    { "name": "Ekosystém", "value": "Backend" },
    { "name": "Kategorie", "value": "API" },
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
      "description": "Chybí povinné pole 'Plánované spuštění' ve stavu T-3",
      "recommendation": "Doplnit plánovaný termín spuštění do výroby"
    }
  ]
}
```

**Poznámka:** "Plánované spuštění" je POVINNÉ ve všech stavech T-4 až T-0! Vždy kontroluj `custom_fields` a hlásit, pokud `value === null`.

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

## Příklad 4: Business úkol v T-4 s chybějícím odhadem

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
    { "name": "Odhad", "value": null },
    { "name": "Plánované spuštění", "value": "2025-11-01" }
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
      "description": "Chybí odhad úplně (všechny tři zdroje prázdné)",
      "recommendation": "Doplnit alespoň jeden zdroj: total_time_estimate, 'Plán - Odhad' nebo 'Odhad'"
    }
  ]
}
```

---

## Příklad 5: Business úkol s vyplněným total_time_estimate (odhad OK)

### Input:
```json
{
  "id": 444555,
  "name": "myBRIK - Integrace - Napojení na nový platební systém",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-3: Připraveno k realizaci" },
  "worker": { "fullname": "Vývojář Senior" },
  "total_time_estimate": { "minutes": 9000 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "PM", "value": "Jana PM" },
    { "name": "Oddělení", "value": "Business" },
    { "name": "Ekosystém", "value": "Platby" },
    { "name": "Kategorie", "value": "Integrace" },
    { "name": "Plán - Odhad", "value": null },
    { "name": "Odhad", "value": null },
    { "name": "Analytik", "value": "Zkušený Analytik" },
    { "name": "Plánované spuštění", "value": "2025-11-15" }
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

**Poznámka:** `total_time_estimate.minutes` je vyplněn (9000 minut), proto je odhad kompletní a custom fields "Plán - Odhad" a "Odhad" nemusí být vyplněny.

---

## Příklad 6: SAB projekt v T-1 bez podúkolu "Novinka pro poradce"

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
      "state": { "state": "active" }
    },
    {
      "id": 14005053,
      "name": "Testování",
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

## Příklad 7: SAB projekt v T-1 s podúkolem "Novinka pro poradce" (OK)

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
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "Oddělení", "value": "Business" },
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

**Poznámka:**
- ✅ Podúkol "Novinka pro poradce" existuje v subtasks array => **NIC NEHLÁSIT!**
- ❌ **NEHLÁSIT**: "Podúkoly existují: 'Analýza', 'Novinka pro poradce'"
- ❌ **NEHLÁSIT**: "Ověřit, že podúkol 'Novinka pro poradce' obsahuje potřebné informace"
- Worker a due_date u podúkolů NIKDY nekontrolujeme
- Pokud podúkol EXISTUJE => není to chyba ani informace, NIC NEHLÁSIT!

---

## Příklad 8: Podúkol s extrémně nesmyslným názvem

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
    { "name": "PM", "value": "Jana PM" },
    { "name": "Oddělení", "value": "IT" },
    { "name": "Ekosystém", "value": "Backend" },
    { "name": "Kategorie", "value": "API" },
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

---

## Příklad 9: Validní podúkoly s běžnými názvy (Analýza, Dokumentace)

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
    { "name": "Ekosystém", "value": "CRM" },
    { "name": "Kategorie", "value": "Integrace" },
    { "name": "Plánované spuštění", "value": "2025-11-05" }
  ],
  "subtasks": [
    {
      "id": 14005052,
      "name": "Analýza",
      "state": { "state": "completed" }
    },
    {
      "id": 14005053,
      "name": "Implementace API",
      "state": { "state": "active" }
    },
    {
      "id": 14005054,
      "name": "Dokumentace",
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

**Poznámka:** Názvy "Analýza" a "Dokumentace" jsou VALIDNÍ - NEHLÁSÍME jako problém. Worker/termín u podúkolů NIKDY nekontrolujeme.

---

## Příklad 10: Úkol v T-7 bez všech polí (OK - backlog)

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

**Poznámka:** Úkoly ve stavu T-7 (Plánované projekty) nemusí mít všechna povinná pole vyplněna.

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

**Poznámka:** Úkoly v projektu "Projekty v přípravě" nemusí mít PM ani Analytika.

---

## Příklad 12: Úkol s obrázky a obecnými podúkoly (vše OK - NEHLÁSIT!)

### Input:
```json
{
  "id": 999888,
  "name": "myBRIK - Poradci - Nový přehled portfolia",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-1: Ke kontrole" },
  "worker": { "fullname": "Produktový Analytik" },
  "total_time_estimate": { "minutes": 4800 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "Míša" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "Oddělení", "value": "Business" },
    { "name": "Plánované spuštění", "value": "2025-11-01" }
  ],
  "due_date": "2025-11-01",
  "description": "![obrázek1.png] AS-IS: Současný stav... ![obrázek2.png] TO-BE: Nový design... ![obrázek3.png] ![obrázek4.png]",
  "comments": [
    { "text": "Pracuji na úkolu", "created_at": "2025-10-10" },
    { "text": "Pracuji na úkolu", "created_at": "2025-10-12" },
    { "text": "Pracuji na úkolu", "created_at": "2025-10-14" }
  ],
  "subtasks": [
    {
      "id": 14005060,
      "name": "Analýza",
      "state": { "state": "completed" }
    },
    {
      "id": 14005061,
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

**Poznámka:**
- ✅ Popis obsahuje mnoho obrázků - **JE TO OK** (forma popisu je mimo scope)
- ✅ Podúkoly mají obecné názvy "Analýza", "Novinka pro poradce" - **JE TO VALIDNÍ**
- ✅ Komentáře jsou opakující se "Pracuji na úkolu" - **JE TO OK** (kvalita komentářů je mimo scope)
- ❌ **NEHLÁSIT**: "popis obsahuje mnoho obrázků bez hlavního odkazu"
- ❌ **NEHLÁSIT**: "podúkoly mají obecné názvy bez detailu"
- ❌ **NEHLÁSIT**: "opakující se komentáře bez přínosu"

---

## Příklad 13: Úkol se stylistickou koncovkou v názvu

### Input:
```json
{
  "id": 888777,
  "name": "myBRIK - Formuláře - Nová sekce dokumentů - T",
  "project": { "name": "SAB projekty" },
  "tasklist": { "name": "T-2: V realizaci" },
  "worker": { "fullname": "Backend Developer" },
  "total_time_estimate": { "minutes": 1800 },
  "custom_fields": [
    { "name": "Produktový vlastník", "value": "David Král" },
    { "name": "Zadavatel", "value": "Marie Nová" },
    { "name": "Oddělení", "value": "Business" },
    { "name": "PM", "value": "Jana PM" },
    { "name": "Ekosystém", "value": "Formuláře" },
    { "name": "Kategorie", "value": "Dokumenty" },
    { "name": "Plánované spuštění", "value": "2025-11-10" }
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
      "description": "Název obsahuje stylistickou koncovku '- T'",
      "recommendation": "Odstranit koncovku '- T' z názvu úkolu"
    }
  ]
}
```

**Poznámka:** Stylistické koncovky "- T", "- V2", "-T" v názvu úkolu jsou drobné problémy (LOW severity).

---

## Klíčové poznatky z příkladů

1. **⚠️ KRITICKÉ - "Plánované spuštění"**: VŽDY kontroluj ve stavech T-4, T-3, T-2, T-1, T-0!
   - Pokud `custom_fields.find(f => f.name === "Plánované spuštění").value === null` => HLÁSIT!
2. **Algoritmus kontroly odhadu**: Nejdřív `total_time_estimate.minutes > 0`, teprve pak custom fields
3. **"Novinka pro poradce"** je povinná POUZE ve stavech T-1 a T-0
4. **Termíny v T-1/T-0** - due_date a "Plánované spuštění" musí odpovídat
5. **Úkoly v "Projekty v přípravě"** mají volnější pravidla
6. **Kontroly závisí na stavu úkolu** - T-5, T-6, T-4 a T-1 mají specifické požadavky
7. **Stylistika názvů**: Hlásit jako LOW pokud název obsahuje "- T", "- V2", "-T"
8. **Máš volnost** odhalit i jiné významné problémy porušující standardy
9. **❌ NEHLÁSIT**: Názvy podúkolů "Analýza", "Dokumentace", "Testování"
10. **❌ NEHLÁSIT**: Worker/termín u podúkolů, obrázky, organizace odkazů, kvalita komentářů
