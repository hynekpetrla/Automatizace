# Příklady analýzy Freelo úkolů

Tento dokument obsahuje příklady vstupních dat a očekávaných výstupů pro analýzu úkolů z Freelo systému podle interních procesů SAB.

---

## Příklad 1: Business úkol při předání na vývoj (stav T-5)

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
  "severity": "high",
  "issues": [
    {
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'Oddělení' (required pro stav T-5)",
      "recommendation": "Doplnit 'Oddělení' (např. Business, IT, Support)"
    },
    {
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'PM vývoj' (required pro stav T-5)",
      "recommendation": "Doplnit 'PM vývoj' - přiřadit projektového manažera vývoje"
    },
    {
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'Kategorie' (required pro stav T-5)",
      "recommendation": "Doplnit 'Kategorie' - dílčí část ekosystému CRM"
    },
    {
      "category": "povinná_pole",
      "description": "Chybí povinné pole 'Plán - Odhad' (hrubý odhad)",
      "recommendation": "Doplnit 'Plán - Odhad' (10, 50, 100, 500, nebo 999 hodin)"
    }
  ]
}
```

---

## Příklad 2: Vývojový úkol v realizaci

### Input:
```json
{
  "id": 789012,
  "name": "myBRIK - Formuláře - Implementace OAuth 2.0",
  "project": { "name": "SAB vývoj II." },
  "tasklist": { "name": "Rozpracováno" },
  "worker": { "fullname": "Tomáš Dvořák" },
  "custom_fields": [
    { "name": "Priorita", "value": "Červená" },
    { "name": "Odhad", "value": "16" },
    { "name": "Analytik", "value": "Anna Nováková" },
    { "name": "Hlavní vývojář", "value": "Tomáš Dvořák" }
  ],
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
      "category": "povinná_pole",
      "description": "Chybí 'ExtID' (povinný odkaz na JIRA úkol)",
      "recommendation": "Doplnit 'ExtID' s odkazem na JIRA (např. SABDEV-1234)"
    },
    {
      "category": "komunikace",
      "description": "Chybí informace o branchi v popisu úkolu",
      "recommendation": "Doplnit branch name (pattern: FREELO_789012_TD_oauth_implementace)"
    }
  ]
}
```

---

## Příklad 3: Support úkol - HOTFIX

### Input:
```json
{
  "id": 345678,
  "name": "Kritická chyba - myDOCK - Přihlášení - Nelze se přihlásit do aplikace",
  "project": { "name": "Support" },
  "tasklist": { "name": "Zadáno" },
  "worker": { "fullname": null },
  "custom_fields": [
    { "name": "Priorita", "value": "Vysoká" },
    { "name": "Číslo ticketu z Daktely", "value": "DAK-2025-4567" }
  ],
  "due_date": "2025-10-25",
  "labels": []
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
      "description": "Aktivní support úkol nemá přiřazeného řešitele",
      "recommendation": "Přiřadit vývojáře pro okamžité řešení kritické chyby"
    },
    {
      "category": "specifická_agenda",
      "description": "Úkol s prioritou 'Vysoká' nemá štítek HOTFIX",
      "recommendation": "Přidat štítek 'HOTFIX' pro správné označení urgentního úkolu"
    },
    {
      "category": "specifická_agenda",
      "description": "HOTFIX má termín delší než 3 pracovní dny",
      "recommendation": "Upravit termín dokončení na max. 3 pracovní dny od zadání"
    }
  ]
}
```

---

## Příklad 4: Vývojový úkol v testování

### Input:
```json
{
  "id": 555666,
  "name": "SAB Servis - Reporting - Nový modul pro export dat",
  "project": { "name": "SAB vývoj I." },
  "tasklist": { "name": "K testování (interní test)" },
  "worker": { "fullname": "QA Tester Jana" },
  "custom_fields": [
    { "name": "Priorita", "value": "Žlutá" },
    { "name": "ExtID", "value": "SABDEV-3456" },
    { "name": "Odhad", "value": "24" },
    { "name": "Analytik", "value": "Petra Svobodová" },
    { "name": "Hlavní vývojář", "value": "Martin Novotný" }
  ],
  "due_date": "2025-11-15",
  "labels": ["K nasazení"],
  "description": "Implementace nového modulu...\n\nTestovací scénáře:\n1. Export do CSV\n2. Export do Excel\n3. Export do PDF"
}
```

### Output:
```json
{
  "has_issues": true,
  "severity": "medium",
  "issues": [
    {
      "category": "komunikace",
      "description": "Testovací scénáře nemají výsledky testů (✅/❌)",
      "recommendation": "QA tester musí doplnit výsledky ke každému testovacímu scénáři"
    }
  ]
}
```

---

## Příklad 5: Support úkol uzavíraný bez RCA

### Input:
```json
{
  "id": 777888,
  "name": "Chyba ze sítě - myDOCK - Kontakty - Nesprávný export dat",
  "project": { "name": "Support" },
  "tasklist": { "name": "Nasazeno/dokončeno" },
  "worker": { "fullname": "Support L1" },
  "custom_fields": [
    { "name": "Priorita", "value": "Střední" },
    { "name": "Číslo ticketu z Daktely", "value": "DAK-2025-3333" }
  ],
  "description": "Oprava exportu kontaktů...",
  "comments": [
    { "text": "Opraveno a nasazeno na produkci" }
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
      "category": "specifická_agenda",
      "description": "Support úkol uzavírán bez vyplněné RCA",
      "recommendation": "Doplnit RCA: Příčina, Řešení a Prevence před uzavřením úkolu"
    }
  ]
}
```

---

## Příklad 6: Business úkol ve stavu T-4 bez analytika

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
  "severity": "medium",
  "issues": [
    {
      "category": "workflow",
      "description": "Úkol v T-4 má PM místo analytika jako řešitele",
      "recommendation": "Přiřadit analytika pro zpracování vývojové analýzy"
    },
    {
      "category": "komunikace",
      "description": "Chybí link na Confluence dokumentaci",
      "recommendation": "Doplnit odkaz na analytickou dokumentaci v Confluence"
    },
    {
      "category": "komunikace",
      "description": "Chybí informace o dopadu na kopírování poradců",
      "recommendation": "Doplnit do popisu: 'Dopad na kopírování poradců: Ano/Ne'"
    }
  ]
}
```

---

## Příklad 7: Úkol bez problémů

### Input:
```json
{
  "id": 555999,
  "name": "SAB Servis - Dashboard - Optimalizace výkonu",
  "project": { "name": "SAB vývoj II." },
  "tasklist": { "name": "Backlog" },
  "worker": { "fullname": "Anna Analytik" },
  "custom_fields": [
    { "name": "Priorita", "value": "Zelená" },
    { "name": "ExtID", "value": "SABDEV-7890" },
    { "name": "Odhad", "value": "8" },
    { "name": "Analytik", "value": "Anna Analytik" },
    { "name": "Hlavní vývojář", "value": "Pavel Rychlý" }
  ],
  "due_date": "2025-11-30",
  "labels": ["optimalizace", "performance"],
  "description": "Proč to děláme:\nZpomalení dashboardu při velkém množství dat\n\nAkceptační kritéria:\n1. Dashboard se načte do 2 sekund\n2. Graf zobrazí 10000 záznamů bez zpomalení\n\nConfluence: https://confluence.sab.cz/display/DEV/Dashboard-optimalizace\nDopad na kopírování poradců: Ne"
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

## Příklad 8: Kontrola odhadů s velkým rozdílem

### Input:
```json
{
  "id": 444555,
  "name": "myBRIK - Integrace - Napojení na nový platební systém",
  "project": { "name": "SAB vývoj I." },
  "tasklist": { "name": "Backlog" },
  "worker": { "fullname": "Vývojář Senior" },
  "custom_fields": [
    { "name": "Priorita", "value": "Červená" },
    { "name": "ExtID", "value": "SABDEV-9999" },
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
  "severity": "medium",
  "issues": [
    {
      "category": "workflow",
      "description": "Odhad (150h) je 3x větší než Plán - Odhad (50h) bez vysvětlení",
      "recommendation": "Doplnit komentář s vysvětlením rozdílu nebo eskalovat na PM"
    }
  ]
}
```

---

## Klíčové poznatky z příkladů

1. **Kontroly závisí na stavu úkolu** - různé stavy mají různé požadavky
2. **Support úkoly** musí mít RCA před uzavřením
3. **HOTFIX** úkoly musí být správně označené a mít krátký termín
4. **Vývojové úkoly** vždy potřebují ExtID (JIRA vazba)
5. **Business úkoly při T-5** musí mít kompletní metadata pro předání
6. **Řešitel musí odpovídat stavu** - analytik v T-4, vývojář v Rozpracováno
7. **Názvy úkolů** by měly dodržovat konvenci: Aplikace - Sekce - Popis

## Formát názvu úkolu

### Správné příklady:
- ✅ "myDOCK - Kontakty - Úprava grafu DPS v portfoliu"
- ✅ "SAB Servis - Reporting - Export do nového formátu"
- ✅ "Chyba ze sítě - myBRIK - Formuláře - Nefunkční validace"
- ✅ "Kritická chyba - OKO - Dashboard - Aplikace padá při načtení"

### Špatné příklady:
- ❌ "Oprava exportu" (chybí aplikace a sekce)
- ❌ "Bug" (příliš obecné)
- ❌ "myDOCK nefunguje" (chybí sekce a konkrétní popis)

## Priorita vs. Severity

- **Priorita úkolu** (Červená/Žlutá/Zelená) = důležitost pro business
- **Severity kontroly** (high/medium/low) = závažnost nalezených problémů v úkolu
- Úkol s nízkou prioritou může mít high severity, pokud porušuje firemní standardy

---

## Příklad 9: Business úkol v T-6 s chybějícím grafickým návrhem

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
  "severity": "medium",
  "issues": [
    {
      "category": "komunikace",
      "description": "Chybí grafický návrh/Wireframes (doporučeno pro T-6)",
      "recommendation": "Doplnit odkaz na Figma s grafickým návrhem pro vývojáře"
    },
    {
      "category": "workflow",
      "description": "Chybí informace o schválení od produktového ředitele/manažera",
      "recommendation": "Doplnit komentář s potvrzením schválení před posunem do T-5"
    }
  ]
}
```

---

## Příklad 10: Vývojový úkol v Rozpracováno bez DEV SMOKE TEST

### Input:
```json
{
  "id": 333444,
  "name": "SAB Servis - Reporting - Export do PDF",
  "project": { "name": "SAB vývoj I." },
  "tasklist": { "name": "Rozpracováno" },
  "worker": { "fullname": "Vývojář Martin" },
  "custom_fields": [
    { "name": "ExtID", "value": "SABDEV-5678" },
    { "name": "Priorita", "value": "Žlutá" },
    { "name": "Odhad", "value": "12" },
    { "name": "Analytik", "value": "Anna Analytik" },
    { "name": "Hlavní vývojář", "value": "Martin Novotný" }
  ],
  "description": "Implementace exportu do PDF...\n\nBranch: feature/333444_mn_export_pdf"
}
```

### Output:
```json
{
  "has_issues": true,
  "severity": "high",
  "issues": [
    {
      "category": "vystavení",
      "description": "Chybí Pull Request odkaz před přechodem na Code Review",
      "recommendation": "Vytvořit PR a doplnit odkaz do popisu úkolu"
    },
    {
      "category": "komunikace",
      "description": "Chybí DEV SMOKE TEST výsledky před code review",
      "recommendation": "Doplnit sekci 'DEV SMOKE TEST' s testovanými body (✅/❌)"
    }
  ]
}
```

---

## Příklad 11: Úkol s chybějícím "Dopad na kopírování poradců"

### Input:
```json
{
  "id": 555666,
  "name": "myDOCK - Kontakty - Změna struktury dat portfolia",
  "project": { "name": "SAB vývoj II." },
  "tasklist": { "name": "K testování (staging)" },
  "worker": { "fullname": "Analytik Petr" },
  "custom_fields": [
    { "name": "ExtID", "value": "SABDEV-7890" },
    { "name": "Priorita", "value": "Červená" },
    { "name": "Odhad", "value": "24" },
    { "name": "Analytik", "value": "Petr Svoboda" },
    { "name": "Hlavní vývojář", "value": "Tomáš Dvořák" }
  ],
  "description": "Confluence: https://confluence.sab.cz/display/DEV/Portfolio-struktura\n\nTestovací scénáře:\n1. Vytvoření portfolia ✅\n2. Editace dat ✅"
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
      "description": "Chybí 'Dopad na kopírování poradců' (kritické při změně struktury myDOCK)",
      "recommendation": "Doplnit 'Dopad na kopírování poradců: Ano' a konzultovat se správcem skriptu"
    }
  ]
}
```

---

## Příklad 12: Úkol v K nasazení bez SQL migrace

### Input:
```json
{
  "id": 777888,
  "name": "SAB Servis - Dashboard - Nový sloupec v tabulce Reports",
  "project": { "name": "SAB vývoj I." },
  "tasklist": { "name": "K nasazení" },
  "worker": { "fullname": "QA Koordinátor" },
  "custom_fields": [
    { "name": "ExtID", "value": "SABDEV-9999" },
    { "name": "Priorita", "value": "Zelená" },
    { "name": "Odhad", "value": "8" }
  ],
  "labels": ["Schváleno k nasazení"],
  "description": "Informace pro vystavení:\nBranch:\nPortal: feature/777888_jn_reports_column - [PR]"
}
```

### Output:
```json
{
  "has_issues": true,
  "severity": "high",
  "issues": [
    {
      "category": "vystavení",
      "description": "Chybí SQL migrační skript (úkol přidává sloupec do DB tabulky)",
      "recommendation": "Doplnit 'SQL: YYYYMMDD_nazev_migrace.sql - [PR]' do informací pro vystavení"
    }
  ]
}
```

---

## Příklad 13: Business úkol při přechodu T-5 → T-4 bez správného PM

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
  "severity": "medium",
  "issues": [
    {
      "category": "předávání",
      "description": "Úkol při přechodu T-5 → T-4 není přiřazen na PM z pole 'PM vývoj'",
      "recommendation": "Přiřadit na 'Jan PM' pro validaci formální připravenosti před T-4"
    }
  ]
}
```

---

## Příklad 14: Support úkol s prioritou Střední bez správného termínu

### Input:
```json
{
  "id": 111333,
  "name": "Chyba ze sítě - myNOTE - Editor - Nefunkční formátování",
  "project": { "name": "SAB vývoj - Support" },
  "tasklist": { "name": "Zadáno" },
  "worker": { "fullname": "Vývojář Petr" },
  "custom_fields": [
    { "name": "Číslo ticketu z Daktely", "value": "DAK-2025-5555" },
    { "name": "Priorita", "value": "Střední" }
  ],
  "due_date": "2025-11-15",
  "created_at": "2025-10-05"
}
```

### Output:
```json
{
  "has_issues": true,
  "severity": "medium",
  "issues": [
    {
      "category": "termíny",
      "description": "Support úkol s prioritou 'Střední' má termín 41 dní (max. 14 dní)",
      "recommendation": "Upravit termín dokončení na max. 14 pracovních dní od zadání (do 2025-10-23)"
    }
  ]
}
```

---

## Příklad 15: Úkol po nasazení bez změny štítku

### Input:
```json
{
  "id": 222444,
  "name": "SAB Servis - Dashboard - Optimalizace dotazů",
  "project": { "name": "SAB vývoj I." },
  "tasklist": { "name": "Nasazeno" },
  "worker": { "fullname": "QA Tester" },
  "custom_fields": [
    { "name": "ExtID", "value": "SABDEV-3333" },
    { "name": "Priorita", "value": "Zelená" }
  ],
  "labels": ["Schváleno k nasazení"],
  "comments": [
    { "text": "Nasazeno na produkci 2025-10-05", "created_at": "2025-10-05" }
  ]
}
```

### Output:
```json
{
  "has_issues": true,
  "severity": "medium",
  "issues": [
    {
      "category": "workflow",
      "description": "Úkol nasazen, ale štítek nebyl změněn z 'Schváleno k nasazení' na 'NASAZENO'",
      "recommendation": "Změnit štítek na 'NASAZENO' pro správné sledování vystavených úkolů"
    }
  ]
}
```

---

## Příklad 16: Větší úkol s interní novinkou přímo v popisu

### Input:
```json
{
  "id": 333555,
  "name": "myDOCK - Reporting - Kompletní přepracování exportů",
  "project": { "name": "SAB vývoj I." },
  "tasklist": { "name": "K nasazení" },
  "worker": { "fullname": "QA Koordinátor" },
  "custom_fields": [
    { "name": "ExtID", "value": "SABDEV-4444" },
    { "name": "Priorita", "value": "Žlutá" },
    { "name": "Odhad", "value": "80" }
  ],
  "labels": ["Schváleno k nasazení"],
  "description": "Informace pro vystavení:\nBranch: feature/333555_td_export_refactor - [PR]\n\nInterní novinka:\nPřepracovali jsme kompletně systém exportů v myDOCK. Nyní je možné exportovat data do více formátů (CSV, Excel, PDF), nastavit si vlastní šablony a plánovat pravidelné exporty. Export je nyní až 3x rychlejší než dříve. Nové funkce najdete v sekci Reporting → Export dat. Pro detaily viz dokumentace..."
}
```

### Output:
```json
{
  "has_issues": true,
  "severity": "medium",
  "issues": [
    {
      "category": "novinky",
      "description": "Větší interní novinka (200+ slov) není jako samostatný podúkol",
      "recommendation": "Vytvořit podúkol 'Interní novinka' s textem pro přehlednost"
    }
  ]
}
```

---

## Příklad 17: Úkol s novinkou pro poradce bez odkazu na Portál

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
  "severity": "low",
  "issues": [
    {
      "category": "novinky",
      "description": "Podúkol 'Novinka pro poradce' nemá odkaz na Portál",
      "recommendation": "QA SAB musí připravit novinku v Portálu a doplnit odkaz před nasazením"
    }
  ]
}
```

---

## Příklad 18: Servis úkol bez ExtID (je to OK)

### Input:
```json
{
  "id": 555777,
  "name": "Optimalizace databázových indexů",
  "project": { "name": "SAB vývoj - Servis" },
  "tasklist": { "name": "Rozpracováno" },
  "worker": { "fullname": "Senior Vývojář" },
  "custom_fields": [
    { "name": "Priorita", "value": "Zelená" },
    { "name": "Odhad", "value": "6" },
    { "name": "Hlavní vývojář", "value": "Hynek Petrla" }
  ],
  "description": "Interní technická optimalizace pro zrychlení dotazů..."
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

## Příklad 19: Úkol visící mezi týmy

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
  "severity": "medium",
  "issues": [
    {
      "category": "předávání",
      "description": "Úkol 'visí' v T-1 na PM více než 3 dny bez posunu nebo komentáře",
      "recommendation": "Ověřit stav s PM - je potřeba předat na zadavatele k testování na staging"
    }
  ]
}
```

---

## Příklad 20: Úkol při předávání na Business bez termínu ověření

### Input:
```json
{
  "id": 777999,
  "name": "SAB Servis - Kontakty - Nová validace emailu",
  "project": { "name": "SAB vývoj I." },
  "tasklist": { "name": "K testování (staging)" },
  "worker": { "fullname": "Zadavatel Marie" },
  "custom_fields": [
    { "name": "ExtID", "value": "SABDEV-6666" },
    { "name": "Priorita", "value": "Žlutá" },
    { "name": "Odhad", "value": "4" },
    { "name": "Analytik", "value": "Petr Svoboda" }
  ],
  "description": "Testovací scénáře:\n1. Validace správného emailu ✅\n2. Validace nesprávného emailu ✅"
}
```

### Output:
```json
{
  "has_issues": true,
  "severity": "medium",
  "issues": [
    {
      "category": "předávání",
      "description": "Úkol předán na Business bez termínu ověření",
      "recommendation": "Doplnit termín ověření cca 14 dní od předání (např. 2025-10-19)"
    }
  ]
}
```