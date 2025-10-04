# Zadání - Freelo Webhook Change Tracker

## Přehled
Systém pro sledování změn úkolů ve Freelu prostřednictvím webhooků a jejich porovnání s existující databází v Excelu.
Script se bude pouštět v rámci jednoho Excelu jsou to dvě záložky Jedna "Changes" druhá "Freelo db"

## Existující struktura

### Tabulka "Freelo db" (Excel)
Sloupce:
- **ID** - Identifikátor úkolu (např. 15620513)
- **Datum aktualizace** - Datum poslední aktualizace (např. 25. 10. 2024)
- **ToDo list** - Název todo listu (např. "První todoist")
- **Název** - Název úkolu (např. "seznam úkolů")
- **Plánované spuštění** - Datum plánovaného spuštění (např. 11. 12. 2024)

Příklad záznamu:
```
ID: 15620513
Datum aktualizace: 25. 10. 2024
ToDo list: První todoist
Název: seznam úkolů
Plánované spuštění: 11. 12. 2024
```

### Tabulka "Changes" (Excel)
Sloupce:
- **ID** - Identifikátor úkolu
- **Datum aktualizace** - Datum změny
- **Název** - Nová hodnota názvu
- **ToDo list - Původní** - Původní hodnota todo listu
- **ToDo list - Nový** - Nová hodnota todo listu
- **Plánované spuštění - Původní** - Původní hodnota plánovaného spuštění
- **Plánované spuštění - Nový** - Nová hodnota plánovaného spuštění

## Požadovaná funkcionalita

### 1. Příjem webhook notifikace
Systém musí přijímat webhook notifikace z Freela typu `task_edited`.

### 2. Porovnání hodnot
Při každé aktualizaci hodnot z Freela:
1. Načíst aktuální data z tabulky "Freelo db" podle ID úkolu
2. Porovnat následující hodnoty:
   - Název úkolu (`data.name`)
   - ToDo list (`data.tasklist.name`)
   - Plánované spuštění (`data.custom_fields` kde `name = "Plánované spuštění"`)

### 3. Zápis změn
Pokud se jakákoliv z hodnot liší:
1. Zapsat změnu do tabulky "Changes" s:
   - ID úkolu
   - Datum změny (aktuální datum/čas)
   - Nové a původní hodnoty pro každé změněné pole
2. Aktualizovat záznam v tabulce "Freelo db" novými hodnotami

## Mapování dat z webhooků

### Webhook struktura → Excel sloupce
```
data.id → ID
data.name → Název
data.tasklist.name → ToDo list
data.custom_fields[name="Plánované spuštění"].value → Plánované spuštění
created_at → Datum aktualizace
```

## Příklad webhook payload
```json
{
  "body": {
    "type": "task_edited",
    "created_at": "2025-09-28T15:43:21+02:00",
    "author": {
      "id": 134181,
      "fullname": "Hynek Petrla"
    },
    "data": {
      "id": 25086974,
      "name": "Projekt 2",
      "priority_enum": null,
      "due_date": "2025-10-10T00:00:00+02:00",
      "due_date_end": null,
      "date_add": "2025-09-28T15:43:17+02:00",
      "author": {
        "id": 134181,
        "fullname": "Hynek Petrla"
      },
      "worker": null,
      "tasklist": {
        "id": 1598657,
        "name": "4.1 Zadání v přípravě - čekající",
        "state": {
          "id": 1,
          "state": "active"
        }
      },
      "project": {
        "id": 527817,
        "name": "Testovací projekt SAB Projekty API",
        "state": {
          "id": 1,
          "state": "active"
        }
      },
      "state": {
        "id": 1,
        "state": "active"
      },
      "parent_task_id": null,
      "labels": [],
      "custom_fields": [
        {
          "field_uuid": "a5aed3c7-fcde-4a84-80ab-3f79543ccac6",
          "custom_fields_types_uuid": "5ccee93e-032c-4b55-bf79-961111d5133e",
          "project_id": 527817,
          "name": "Plánované spuštění",
          "priority": 1,
          "field_date_add": "2025-09-28 14:14:48",
          "value_uuid": null,
          "value_author_id": null,
          "value": null,
          "value_date_add": null,
          "value_date_edited_at": null,
          "custom_field_enum_uuid": null
        }
      ]
    }
  },
  "headers": {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "User-Agent": "Freelo webhook"
  }
}
```

## Workflow
1. **Příjem webhooků** → Endpoint přijímá POST požadavky z Freela
2. **Extrakce dat** → Získání ID, názvu, todo listu a plánovaného spuštění
3. **Načtení stávajících dat** → Vyhledání záznamu v "Freelo db" podle ID
4. **Porovnání** → Kontrola rozdílů mezi novými a stávajícími hodnotami
5. **Zápis změn** → Pokud existují rozdíly:
   - Záznam do tabulky "Changes"
   - Aktualizace tabulky "Freelo db"
6. **Odpověď** → Vrácení potvrzení o zpracování webhooků

## Technické požadavky
- Zpracování JSON payload z webhooků
- Čtení a zápis do Excel souborů (tabulky "Freelo db" a "Changes")
- Porovnávací logika pro detekci změn
- Správné formátování datumů při zápisu
- Ošetření chyb a logování