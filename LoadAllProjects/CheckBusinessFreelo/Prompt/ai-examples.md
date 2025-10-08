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

## Příklad 3: Analýza kvality řešení - Špatný případ

### Input:
```json
{
  "tasklist": { "name": "2. V realizaci" },
  "comments": [
    {
      "id": 1,
      "content": "@JanNovak Můžeš prosím implementovat API endpoint pro export dat? Potřebujeme JSON a CSV formát.",
      "author": { "fullname": "Pavel Kačer" }
    },
    {
      "id": 2,
      "content": "@PavelKacer Jasně, na čem konkrétně mám začít? CSV už máme implementované někde?",
      "author": { "fullname": "Jan Novák" }
    },
    {
      "id": 3,
      "content": "@JanNovak Ano, CSV export je v modulu Reports, třída CsvExporter. JSON bude nový. Začni tím prosím.",
      "author": { "fullname": "Pavel Kačer" }
    },
    {
      "id": 4,
      "content": "Pracuji na tom příští týden, nejdřív musím dodělat jinou věc.",
      "author": { "fullname": "Jan Novák" }
    }
  ],
  "LAST_COMMENT": {
    "id": 4,
    "content": "Pracuji na tom příští týden, nejdřív musím dodělat jinou věc.",
    "author": { "fullname": "Jan Novák" }
  }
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
      "description": "Autor odkládá úkol bez technického zdůvodnění",
      "recommendation": "Pavel poskytl konkrétní technické info (modul Reports, třída CsvExporter). Jan odpověděl pouze odkladem bez vysvětlení proč nemůže začít nebo co mu brání."
    }
  ]
}
```

---

## Příklad 4: Kvalitní technická odpověď (NEHLÁSIT)

### Input:
```json
{
  "tasklist": { "name": "2. V realizaci" },
  "comments": [
    {
      "id": 1,
      "content": "@JanNovak Prosím implementuj cache pro API. Máme problém s výkonem.",
      "author": { "fullname": "Pavel Kačer" }
    },
    {
      "id": 2,
      "content": "@PavelKacer Díky za info. Zkontroloval jsem API a zjistil jsem že problém je v databázovém dotazu, ne v cache. Navrhuji přidat index na tabulku users.email. Cache by pomohla méně. Co myslíš?",
      "author": { "fullname": "Jan Novák" }
    }
  ],
  "LAST_COMMENT": {
    "id": 2,
    "content": "@PavelKacer Díky za info. Zkontroloval jsem API a zjistil jsem že problém je v databázovém dotazu, ne v cache. Navrhuji přidat index na tabulku users.email. Cache by pomohla méně. Co myslíš?",
    "author": { "fullname": "Jan Novák" }
  }
}
```

### Output:
```json
{
  "has_issues": false,
  "issues": []
}
```

**Důvod:** Jan provedl analýzu, našel kořenovou příčinu a navrhl lepší řešení s technickým zdůvodněním. Toto je kvalitní technická odpověď.

---

## Příklad 5: Ignorování technických požadavků (HLÁSIT)

### Input:
```json
{
  "tasklist": { "name": "3. Připraveno k realizaci" },
  "comments": [
    {
      "id": 1,
      "content": "@MarieNova Potřebujeme přidat validaci emailů v registračním formuláři. Používej regex pattern: ^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
      "author": { "fullname": "Petr Svoboda" }
    },
    {
      "id": 2,
      "content": "Ok, udělám validaci.",
      "author": { "fullname": "Marie Nová" }
    }
  ],
  "LAST_COMMENT": {
    "id": 2,
    "content": "Ok, udělám validaci.",
    "author": { "fullname": "Marie Nová" }
  }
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
      "description": "Autor nepotvrdil použití konkrétního regex patternu",
      "recommendation": "Petr specifikoval přesný regex pattern pro validaci. Marie potvrdila pouze obecně že udělá validaci, ale nezmínila že použije zadaný pattern."
    }
  ]
}
```

---

## Příklad 6: Vyhýbání se technické odpovědi (HLÁSIT)

### Input:
```json
{
  "tasklist": { "name": "2. V realizaci" },
  "comments": [
    {
      "id": 1,
      "content": "@JanNovak Proč spadá API endpoint /api/users při velkém množství dat? Je to problém s pamětí nebo s dotazem?",
      "author": { "fullname": "Pavel Kačer" }
    },
    {
      "id": 2,
      "content": "Budu to řešit, zjistím to.",
      "author": { "fullname": "Jan Novák" }
    }
  ],
  "LAST_COMMENT": {
    "id": 2,
    "content": "Budu to řešit, zjistím to.",
    "author": { "fullname": "Jan Novák" }
  }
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
      "description": "Autor se vyhýbá technické odpovědi na konkrétní dotaz",
      "recommendation": "Pavel položil konkrétní technický dotaz (paměť nebo dotaz?). Jan odpověděl pouze že to zjistí, ale nenavrhl jak nebo kdy, ani neposkytl předběžnou analýzu."
    }
  ]
}
```

---

# Příklady správných a špatných komentářů

## ✅ Správné a validní komentáře (NEHLÁSIT)

- Status updates s pokrokem
- Technické dotazy vyžadující upřesnění
- Validní požadavky na doplnění specifikace
- Koordinace s členy týmu (@mentions s kontextem)
- Technická analýza s návrhem řešení
- URL odkazy na dokumentaci/kód

## ❌ Chybné komentáře (HLÁSIT)

- Odkládání bez technického zdůvodnění
- Ignorování konkrétních technických požadavků
- Vyhýbání se odpovědi na technické otázky
- Změna směru řešení bez vysvětlení
- Irelevantní osobní záležitosti mimo práci
