# Power Automate Flow Setup pro Freelo API

## Problém s Office Scripts
Office Scripts **NEMAJÍ** přístup k:
- `fetch()` API
- `URLSearchParams`
- Externím HTTP voláním

**Řešení**: Power Automate flow musí volat Freelo API a předat data do Office Script.

## Struktura Power Automate Flow

### 1. Trigger: Recurrence nebo Manual
- Nastavte podle potřeby (např. každý den v 8:00)

### 2. Initialize Variables
Vytvořte proměnné:
- **currentPage** (Integer): 0
- **hasMorePages** (Boolean): true
- **allTasks** (Array): []

### 3. Do Until Loop
**Podmínka**: `@equals(variables('hasMorePages'), false)`

Uvnitř loopu:

#### 3.1. HTTP - Call Freelo API
```
Method: GET
URI: https://api.freelo.io/v1/all-tasks?projects_ids[]=527817&projects_ids[]=428638&p=@{variables('currentPage')}
Headers:
  Authorization: Bearer FbdalK5fngLMYmJJkCsTIOzX1WR96QlHUV9RcmyDKtV
  X-User-Email: petrla@sabservis.cz
  Accept: application/json
```

#### 3.2. Parse JSON
Schema pro Freelo API response:
```json
{
  "type": "object",
  "properties": {
    "data": {
      "type": "object",
      "properties": {
        "tasks": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {"type": "number"},
              "name": {"type": "string"},
              "date_add": {"type": "string"},
              "date_edited_at": {"type": "string"},
              "due_date": {"type": ["string", "null"]},
              "due_date_end": {"type": ["string", "null"]},
              "tasklist": {
                "type": ["object", "null"],
                "properties": {
                  "id": {"type": "number"},
                  "name": {"type": "string"}
                }
              },
              "project": {
                "type": ["object", "null"],
                "properties": {
                  "id": {"type": "number"},
                  "name": {"type": "string"}
                }
              }
            }
          }
        }
      }
    },
    "pagination": {
      "type": "object",
      "properties": {
        "current_page": {"type": "number"},
        "last_page": {"type": "number"},
        "total": {"type": "number"}
      }
    }
  }
}
```

#### 3.3. Run Script
**Script**: `freelo-tasks-loader-powerautomate.ts`
**ScriptData**:
```json
{
  "tasks": @{body('Parse_JSON')?['data']?['tasks']},
  "currentPage": @{variables('currentPage')},
  "totalPages": @{body('Parse_JSON')?['pagination']?['last_page']}
}
```

#### 3.4. Condition - Check for more pages
**If**: `@{body('Parse_JSON')?['pagination']?['current_page']}` is less than `@{body('Parse_JSON')?['pagination']?['last_page']}`

**Yes**:
- Increment variable **currentPage** by 1

**No**:
- Set variable **hasMorePages** to false

### 4. Send Email (optional)
Pošlete notifikaci o dokončení

## Výhody tohoto řešení

1. **Funguje spolehlivě** - nepoužívá nedostupné API
2. **Škálovatelné** - zvládne libovolný počet stránek
3. **Debugovatelné** - každý krok lze testovat samostatně
4. **Robustní** - Power Automate zvládá retry a error handling

## Testování

1. Spusťte flow manuálně
2. Zkontrolujte Run History
3. Ověřte data v Excel souboru "Freelo db"

## Konfigurace projektů

Pokud chcete změnit projekty, upravte URI v HTTP kroku:
- Přidejte/odeberte `projects_ids[]` parametry
- Například: `projects_ids[]=527817&projects_ids[]=428638&projects_ids[]=123456`