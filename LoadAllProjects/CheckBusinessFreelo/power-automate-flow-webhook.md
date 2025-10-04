# Power Automate Flow - Webhook-based AI Kontrola

Detailní popis Power Automate Flow pro webhook-based kontrolu kvality úkolů ve Freelu.

## Přehled Flow

**Název:** Freelo Webhook - AI Task Quality Check
**Typ:** Automated Cloud Flow (HTTP Trigger)
**Trigger:** Real-time webhook z Freelo

## Architektura Flow

```
1. Trigger: When HTTP request is received (Webhook)
2. Parse Webhook Payload
3. Initialize Variables
4. Condition: Filter Events
5. Get Task Detail from Freelo API
6. Parse Task Detail
7. Compose AI Prompt
8. Call AI API
9. Parse AI Response
10. Condition: If Issues Found
    └─ Run Office Script (Write to Excel)
11. Response: Return HTTP 200 OK
```

---

## Detailní kroky

### 1. Trigger: When HTTP request is received

**Typ:** `Request`
**Method:** `POST`

#### Request Body JSON Schema

**⚠️ Poznámka:** Webhook payload přichází v `body` objektu!

```json
{
  "type": "object",
  "properties": {
    "body": {
      "type": "object",
      "properties": {
        "type": {
          "type": "string",
          "description": "Event type: comment_created, task_created, task_edited"
        },
        "created_at": {
          "type": "string",
          "description": "ISO 8601 timestamp"
        },
        "author": {
          "type": "object",
          "properties": {
            "id": {
              "type": "integer"
            },
            "fullname": {
              "type": "string"
            }
          }
        },
        "data": {
          "type": "object",
          "properties": {
            "id": {
              "type": "integer",
              "description": "Comment ID nebo Task ID"
            },
            "content": {
              "type": "string",
              "description": "Pro comment_created"
            },
            "name": {
              "type": "string",
              "description": "Pro task_created"
            },
            "task": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "integer"
                },
                "name": {
                  "type": "string"
                }
              }
            },
            "project": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "integer"
                },
                "name": {
                  "type": "string"
                }
              }
            },
            "tasklist": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "integer"
                },
                "name": {
                  "type": "string"
                }
              }
            }
          }
        }
      }
    },
    "headers": {
      "type": "object",
      "properties": {
        "Content-Type": {
          "type": "string"
        },
        "User-Agent": {
          "type": "string"
        }
      }
    }
  }
}
```

**Skutečný příklad webhooků:**
```json
{
  "body": {
    "type": "comment_created",
    "created_at": "2025-10-04T11:28:36+02:00",
    "author": {
      "id": 134181,
      "fullname": "Hynek Petrla"
    },
    "data": {
      "id": 27449489,
      "content": "<div>test</div>",
      "task": {
        "id": 25086573,
        "name": "Projekt 1"
      },
      "project": {
        "id": 527817,
        "name": "Testovací projekt"
      },
      "tasklist": {
        "id": 1598660,
        "name": "3. Připraveno k realizaci"
      }
    }
  }
}
```

**Po uložení Flow získáte HTTP POST URL:**
```
https://prod-xx.westeurope.logic.azure.com:443/workflows/{workflow_id}/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig={sig}
```

---

### 2. Parse Webhook Payload

**Název akce:** `Parse_Webhook_Payload`
**Typ:** `Parse JSON`

#### Content
```
@{triggerBody()}
```

#### Schema
Použijte schema z Kroku 1.

---

### 3. Initialize Variables

#### Variable: varFreeloApiKey
```
Name: varFreeloApiKey
Type: String
Value: <VÁŠ_FREELO_API_KEY>
```

#### Variable: varFreeloEmail
```
Name: varFreeloEmail
Type: String
Value: <VÁŠ_FREELO_EMAIL>
```

#### Variable: varOpenAiApiKey
```
Name: varOpenAiApiKey
Type: String
Value: <VÁŠ_OPENAI_API_KEY>
```

#### Variable: varExcelFileLocation
```
Name: varExcelFileLocation
Type: String
Value: /Documents/Freelo/FreeloProblemy.xlsx
```

#### Variable: varTaskId
```
Name: varTaskId
Type: Integer
Value: @{body('Parse_Webhook_Payload')?['body']?['data']?['task']?['id']}
```

**Poznámka:** Pro `comment_created` je Task ID v `data.task.id`, pro `task_created` by bylo v `data.id`

#### Variable: varEventType
```
Name: varEventType
Type: String
Value: @{body('Parse_Webhook_Payload')?['body']?['type']}
```

#### Variable: varTasklistName
```
Name: varTasklistName
Type: String
Value: @{body('Parse_Webhook_Payload')?['body']?['data']?['tasklist']?['name']}
```

#### Variable: varAssistantId (pro Assistants API)
```
Name: varAssistantId
Type: String
Value: asst_abc123xyz...
```

**Poznámka:** Zkopírujte z platform.openai.com/assistants

---

### 4. Condition: Filter Events

**Název akce:** `Check_Event_Type_and_Tasklist`
**Typ:** `Condition`

#### Podmínka 1: Kontrola typu události
```
Expression:
OR(
  equals(variables('varEventType'), 'comment_created'),
  equals(variables('varEventType'), 'task_created')
)
```

**Poznámka:** `task_edited` je vypnutý, protože generuje příliš mnoho notifikací.
**⚠️ Důležité:** Freelo používá `comment_created`, `task_created` (ne `_added`)!

#### Podmínka 2: Vyloučení tasklistů (AND)
```
Expression:
AND(
  not(equals(variables('varTasklistName'), '9. Zrušené a zamítnuté projekty')),
  not(equals(variables('varTasklistName'), '7. Plánované projekty_XXX'))
)
```

**Celková podmínka:**
```
AND(
  [Podmínka 1],
  [Podmínka 2]
)
```

**False branch:**
- **Response** → HTTP 200 OK (bez zpracování)
  ```
  Status Code: 200
  Body:
  {
    "status": "ignored",
    "reason": "Event type or tasklist excluded"
  }
  ```

**True branch:** Pokračovat krokem 5

---

### 5. Get Task Detail from Freelo API

**Název akce:** `Get_Task_Detail`
**Typ:** `HTTP`

#### Request Configuration
```
Method: GET
URI: https://api.freelo.io/v1/task/@{variables('varTaskId')}

Headers:
  - Authorization: @{concat('Basic ', base64(concat(variables('varFreeloEmail'), ':', variables('varFreeloApiKey'))))}
  - Content-Type: application/json
  - User-Agent: FreeloAICheck/1.0
  - Accept: application/json
```

#### Retry Policy
```json
{
  "retryPolicy": {
    "type": "fixed",
    "count": 3,
    "interval": "PT10S"
  }
}
```

**Proč tento krok?**
Webhook payload obsahuje pouze základní info. Pro AI analýzu potřebujeme:
- Kompletní popis úkolu (`comment.content`)
- Všechny komentáře (`comments[]`)
- Custom fields (`custom_fields[]`)
- Prioritu, štítky, atd.

---

### 6. Parse Task Detail

**Název akce:** `Parse_Task_Detail`
**Typ:** `Parse JSON`

#### Content
```
@{body('Get_Task_Detail')}
```

#### Schema
```json
{
  "type": "object",
  "properties": {
    "id": {
      "type": "integer"
    },
    "name": {
      "type": "string"
    },
    "date_add": {
      "type": "string"
    },
    "date_edited_at": {
      "type": "string"
    },
    "due_date": {
      "type": ["string", "null"]
    },
    "priority_enum": {
      "type": ["string", "null"]
    },
    "parent_task_id": {
      "type": ["integer", "null"]
    },
    "worker": {
      "type": ["object", "null"],
      "properties": {
        "id": {
          "type": "integer"
        },
        "fullname": {
          "type": "string"
        }
      }
    },
    "comment": {
      "type": ["object", "null"],
      "properties": {
        "content": {
          "type": ["string", "null"]
        }
      }
    },
    "comments": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer"
          },
          "content": {
            "type": "string"
          },
          "author": {
            "type": "object",
            "properties": {
              "fullname": {
                "type": "string"
              }
            }
          },
          "date_add": {
            "type": "string"
          }
        }
      }
    },
    "comments_count": {
      "type": "integer"
    },
    "labels": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string"
          }
        }
      }
    },
    "custom_fields": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": {
            "type": "string"
          },
          "value": {
            "type": ["string", "null"]
          }
        }
      }
    },
    "project": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer"
        },
        "name": {
          "type": "string"
        }
      }
    },
    "tasklist": {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer"
        },
        "name": {
          "type": "string"
        }
      }
    }
  }
}
```

---

### 7. Compose AI Prompt

**Název akce:** `Compose_AI_Prompt`
**Typ:** `Compose`

#### Inputs
```
Analyzuj následující úkol z projektového systému a identifikuj problémy:

ÚKOL:
- ID: @{body('Parse_Task_Detail')?['id']}
- Název: @{body('Parse_Task_Detail')?['name']}
- Popis: @{body('Parse_Task_Detail')?['comment']?['content']}
- Přiřazeno: @{coalesce(body('Parse_Task_Detail')?['worker']?['fullname'], 'Nepřiřazeno')}
- Termín: @{coalesce(body('Parse_Task_Detail')?['due_date'], 'Není stanoven')}
- Priorita: @{coalesce(body('Parse_Task_Detail')?['priority_enum'], 'Není stanovena')}
- Vytvořeno: @{body('Parse_Task_Detail')?['date_add']}
- Poslední úprava: @{body('Parse_Task_Detail')?['date_edited_at']}
- Projekt: @{body('Parse_Task_Detail')?['project']?['name']}
- Tasklist: @{body('Parse_Task_Detail')?['tasklist']?['name']}
- Štítky: @{if(empty(body('Parse_Task_Detail')?['labels']), 'Žádné', join(select(body('Parse_Task_Detail')?['labels'], 'name'), ', '))}
- Počet komentářů: @{body('Parse_Task_Detail')?['comments_count']}

POSLEDNÍ KOMENTÁŘE (nejnovější 3):
@{if(greater(body('Parse_Task_Detail')?['comments_count'], 0),
     join(take(body('Parse_Task_Detail')?['comments'], 3), '\n'),
     'Žádné komentáře')}

CUSTOM FIELDS:
@{if(empty(body('Parse_Task_Detail')?['custom_fields']),
     'Žádné',
     join(select(body('Parse_Task_Detail')?['custom_fields'], concat(item()?['name'], ': ', coalesce(item()?['value'], 'nevyplněno'))), '\n'))}

KONTROLUJ:
1. CHYBĚJÍCÍ INFORMACE:
   - Není přiřazený pracovník
   - Chybí termín u úkolu staršího 3 dnů
   - Název je příliš krátký (< 5 znaků) nebo nejasný
   - Chybí popis u důležitých úkolů (priorita H)
   - Chybějící custom field "Plánované spuštění"

2. KOMUNIKAČNÍ PROBLÉMY:
   - Nejasná formulace v názvu nebo popisu
   - Chybějící kontext nebo požadavky
   - Používání nejednoznačných termínů
   - Příliš obecný popis bez konkrétního cíle

3. NESTANDARDNOSTI:
   - Úkol bez aktivity > 7 dní (žádné komentáře/změny)
   - Překročený termín bez komentáře
   - Priorita neodpovídá termínu
   - Žádné štítky u úkolu staršího 2 dnů

4. DUPLICITY/NEKONZISTENCE:
   - Konfliktní informace v komentářích
   - Protichůdné požadavky

ODPOVĚĎ VE FORMÁTU JSON:
{
  "has_issues": true/false,
  "severity": "low" | "medium" | "high",
  "issues": [
    {
      "category": "chybějící_informace" | "komunikace" | "nestandardnost" | "nekonzistence",
      "description": "Stručný popis problému (max 100 znaků)",
      "recommendation": "Konkrétní doporučení k řešení (max 150 znaků)"
    }
  ]
}
```

**Tip:** Pro lepší formátování použijte expression:
```
concat('Analyzuj následující úkol...', '\n\n', 'ÚKOL:', '\n', '- ID: ', body('Parse_Task_Detail')?['id'], ...)
```

---

### 8. Call AI API

**Název akce:** `Analyze_Task_with_AI`
**Typ:** `HTTP`

#### Pro OpenAI API:
```
Method: POST
URI: https://api.openai.com/v1/chat/completions

Headers:
  - Authorization: Bearer @{variables('varOpenAiApiKey')}
  - Content-Type: application/json

Body:
{
  "model": "gpt-4-turbo-preview",
  "temperature": 0.3,
  "max_tokens": 1000,
  "response_format": { "type": "json_object" },
  "messages": [
    {
      "role": "system",
      "content": "Jsi expertní projektový manažer analyzující kvalitu úkolů. Odpovídej pouze ve formátu JSON."
    },
    {
      "role": "user",
      "content": "@{outputs('Compose_AI_Prompt')}"
    }
  ]
}
```

#### Pro Azure OpenAI:
```
Method: POST
URI: https://<YOUR-RESOURCE>.openai.azure.com/openai/deployments/<YOUR-DEPLOYMENT>/chat/completions?api-version=2024-02-15-preview

Headers:
  - api-key: @{variables('varOpenAiApiKey')}
  - Content-Type: application/json

Body:
{
  "temperature": 0.3,
  "max_tokens": 1000,
  "messages": [
    {
      "role": "system",
      "content": "Jsi expertní projektový manažer analyzující kvalitu úkolů. Odpovídej pouze ve formátu JSON."
    },
    {
      "role": "user",
      "content": "@{outputs('Compose_AI_Prompt')}"
    }
  ]
}
```

#### Retry Policy
```json
{
  "retryPolicy": {
    "type": "exponential",
    "count": 3,
    "interval": "PT10S",
    "maximumInterval": "PT1M"
  }
}
```

---

### 9. Parse AI Response

**Název akce:** `Parse_AI_Analysis`
**Typ:** `Parse JSON`

#### Content
```
@{body('Analyze_Task_with_AI')?['choices']?[0]?['message']?['content']}
```

#### Schema
```json
{
  "type": "object",
  "properties": {
    "has_issues": {
      "type": "boolean"
    },
    "severity": {
      "type": "string"
    },
    "issues": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "category": {
            "type": "string"
          },
          "description": {
            "type": "string"
          },
          "recommendation": {
            "type": "string"
          }
        }
      }
    }
  }
}
```

---

### 10. Condition: If Issues Found

**Název akce:** `Check_If_Issues_Found`
**Typ:** `Condition`

#### Podmínka
```
Expression:
@{body('Parse_AI_Analysis')?['has_issues']}

Equals: true
```

#### True branch: Write to Excel

**A) Run Office Script**

```
Action: Excel Online (Business) - Run script
Location: OneDrive for Business
Document Library: OneDrive
File: @{variables('varExcelFileLocation')}
Script: FreeloProblemLogger

Script Parameters:
{
  "taskId": @{body('Parse_Task_Detail')?['id']},
  "taskName": "@{body('Parse_Task_Detail')?['name']}",
  "projectName": "@{body('Parse_Task_Detail')?['project']?['name']}",
  "tasklistName": "@{body('Parse_Task_Detail')?['tasklist']?['name']}",
  "workerName": "@{coalesce(body('Parse_Task_Detail')?['worker']?['fullname'], 'Nepřiřazeno')}",
  "severity": "@{body('Parse_AI_Analysis')?['severity']}",
  "issues": @{body('Parse_AI_Analysis')?['issues']},
  "projectId": @{body('Parse_Task_Detail')?['project']?['id']}
}
```

**B) Send Notification (volitelné - pouze pro high severity)**

```
Action: Send an email (V2)
Condition: @{equals(body('Parse_AI_Analysis')?['severity'], 'high')}

To: project-manager@company.com
Subject: ⚠️ Freelo - Problém s úkolem @{body('Parse_Task_Detail')?['name']}
Body:
<html>
<body>
  <h2>AI detekovala vysokou závažnost problému</h2>
  <p><strong>Úkol:</strong> @{body('Parse_Task_Detail')?['name']}</p>
  <p><strong>Projekt:</strong> @{body('Parse_Task_Detail')?['project']?['name']}</p>
  <p><strong>Problémy:</strong></p>
  <ul>
    @{join(select(body('Parse_AI_Analysis')?['issues'], concat('<li>', item()?['description'], '</li>')), '')}
  </ul>
  <p><a href="https://app.freelo.io/project/@{body('Parse_Task_Detail')?['project']?['id']}/task/@{body('Parse_Task_Detail')?['id']}">Otevřít úkol ve Freelu</a></p>
</body>
</html>

Importance: High
```

#### False branch (Žádné problémy)

**Log to Excel (volitelné)**
- Můžete logovat i úkoly bez problémů do separátního listu "Zkontrolované"

---

### 11. Response: Return HTTP 200 OK

**Název akce:** `Response`
**Typ:** `Response`

**⚠️ Důležité:** Musí být na konci Flow (po všech větvích)!

#### Configuration
```
Status Code: 200
Headers:
  Content-Type: application/json

Body:
{
  "status": "success",
  "task_id": @{variables('varTaskId')},
  "event_type": "@{variables('varEventType')}",
  "has_issues": @{body('Parse_AI_Analysis')?['has_issues']},
  "severity": "@{coalesce(body('Parse_AI_Analysis')?['severity'], 'none')}",
  "processed_at": "@{utcNow()}"
}
```

**Poznámka:** Freelo očekává HTTP 200 do 30 sekund. Pokud Flow trvá déle:
1. Okamžitě vraťte HTTP 202 Accepted
2. Spusťte child flow pro zpracování

---

## Error Handling

### Scope Try-Catch Pattern

Obalte celou logiku (kroky 5-10) do Scope:

#### Scope: Try
```
[Všechny kroky 5-10]
```

#### Scope: Catch
**Configure run after:** has failed, has timed out, is skipped

**Actions:**

**A) Log Error to Excel**
```
Action: Excel Online - Run script
Script: LogError

Parameters:
{
  "task_id": @{variables('varTaskId')},
  "error": "@{result('Try')?[0]?['error']?['message']}",
  "timestamp": "@{utcNow()}"
}
```

**B) Send Error Email**
```
Action: Send an email (V2)
To: admin@company.com
Subject: Freelo Webhook Error - Task @{variables('varTaskId')}
Body: Error details: @{result('Try')}
```

**C) Response HTTP 200**
```
Action: Response
Status Code: 200
Body:
{
  "status": "error",
  "message": "Processing failed, but logged"
}
```

**Důvod:** I při chybě vraťte HTTP 200, jinak Freelo bude webhook opakovat.

---

## Optimalizace

### 1. Async Processing (pro dlouhé AI analýzy)

Pokud AI analýza trvá > 20s:

**Flow 1 (Webhook Receiver):**
```
1. HTTP Trigger
2. Parse Webhook
3. Přidat zprávu do Azure Storage Queue
4. Response HTTP 202 Accepted
```

**Flow 2 (Processor):**
```
1. Trigger: When a message arrives in Queue
2. Get Task Detail
3. AI Analysis
4. Write to Excel
```

### 2. Batch Processing

Pokud dostáváte mnoho webhooků:
- Ukládejte do Queue
- Každých 5 minut zpracujte batch (10-20 úkolů najednou)

### 3. Caching

Implementujte cache pro duplikáty:
```
1. Před zpracováním: zkontroluj Excel
2. Pokud task_id existuje s timestampem < 5 minut → skip
3. Jinak → zpracuj
```

---

## Monitoring

### Application Insights (pokročilé)

Přidejte na začátek Flow:

```
Action: HTTP
Method: POST
URI: https://<APP-INSIGHTS>.azurewebsites.net/api/log

Body:
{
  "event": "webhook_received",
  "task_id": @{variables('varTaskId')},
  "event_type": "@{variables('varEventType')}",
  "timestamp": "@{utcNow()}"
}
```

### Flow Run History

1. https://make.powerautomate.com
2. **My flows** → Flow
3. **28-day run history**
4. Filtrovat podle:
   - ✅ Succeeded
   - ❌ Failed
   - ⏸️ Running

### Analytics v Excelu

Vytvořte list "FlowLogs":
```typescript
function logFlowRun(taskId: number, eventType: string, duration: number, status: string) {
  // Log každého Flow run
}
```

---

## Testování

### Test 1: Manuální HTTP Request

```bash
curl -X POST "https://prod-xx.westeurope.logic.azure.com:443/workflows/.../invoke?..." \
  -H "Content-Type: application/json" \
  -d '{
    "type": "comment_added",
    "created_at": "2024-10-04T10:30:00+02:00",
    "author": {
      "id": 134181,
      "fullname": "Test User"
    },
    "data": {
      "id": 9909080,
      "name": "Test Task",
      "project": {
        "id": 60686,
        "name": "Test Project"
      },
      "tasklist": {
        "id": 1598657,
        "name": "Test Tasklist"
      }
    }
  }'
```

### Test 2: Freelo Test Button

1. Ve Freelu → Nastavení projektu → Webhooks
2. Klikněte **Test** vedle webhooku
3. Zkontrolujte Run history v Power Automate

### Test 3: Real Webhook

1. Ve Freelu přidejte komentář k úkolu
2. Během 1-2s by měl být spuštěn Flow
3. Zkontrolujte Excel výstup

---

## Srovnání: Webhook vs Scheduled Flow

| Aspekt | Webhook Flow | Scheduled Flow |
|--------|--------------|----------------|
| **Trigger** | HTTP Request | Recurrence (2h) |
| **Latence** | < 1s | 0-2 hodiny |
| **Komplexita** | Vyšší | Nižší |
| **API calls** | Pouze při událostech | Pravidelně (i když nic nového) |
| **Náklady AI** | Pouze aktivní úkoly | Všechny úkoly |
| **Spolehlivost** | Závisí na webhooks | Garantovaný běh |

---

## Troubleshooting

### Problém 1: Webhook se nevolá

**Příčina:** Flow není uložen nebo webhook není aktivní

**Řešení:**
1. Uložte Flow (Save)
2. Zkontrolujte webhook ve Freelu (☑️ Aktivní)

### Problém 2: HTTP 401 z Freelo API

**Příčina:** Neplatný API klíč

**Řešení:**
1. Regenerujte API klíč
2. Aktualizujte `varFreeloApiKey`

### Problém 3: AI API error 429

**Příčina:** Rate limit

**Řešení:**
1. Snižte frekvenci webhooků (vypněte `task_edited`)
2. Implementujte exponential backoff

### Problém 4: Flow timeout

**Příčina:** AI analýza trvá příliš dlouho

**Řešení:**
1. Použijte async processing (Queue)
2. Vraťte HTTP 202 Accepted okamžitě

---

## Checklist před spuštěním

- [ ] HTTP Trigger je nastaven
- [ ] JSON Schema je nakonfigurovaná
- [ ] Webhook URL je zkopírovaná
- [ ] Freelo API klíč je nastaven
- [ ] OpenAI API klíč je nastaven
- [ ] Excel soubor existuje na OneDrive
- [ ] Office Script je nahrán
- [ ] Filtrování událostí funguje
- [ ] Error handling je implementován
- [ ] Response HTTP 200 je na konci
- [ ] Manuální test proběhl úspěšně

---

**Vytvořeno:** 2024-10-04
**Verze:** 2.0.0 (Webhook-based)
