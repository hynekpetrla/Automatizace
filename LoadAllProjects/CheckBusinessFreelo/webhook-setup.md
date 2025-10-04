# Freelo Webhook Konfigurace

Návod k nastavení webhooků ve Freelu pro real-time notifikace o změnách úkolů.

## Co jsou Freelo Webhooks?

Webhooks jsou HTTP callbacky, které Freelo automaticky volá při určitých událostech (např. přidání komentáře, vytvoření úkolu, úprava úkolu). Místo periodického dotazování API (polling) dostanete okamžitou notifikaci.

## Podporované události

| Událost | Popis | Kdy použít |
|---------|-------|------------|
| `comment_added` | Přidán komentář k úkolu | ✅ **Doporučeno** - Zachytí diskusi a kontext |
| `task_added` | Vytvořen nový úkol | ✅ **Doporučeno** - Kontrola nových úkolů |
| `task_edited` | Upraven existující úkol | ⚠️ Volitelné - Může generovat mnoho notifikací |

## Přehled procesu

```
1. Vytvoření Power Automate Flow
   └─ Získání webhook URL

2. Konfigurace webhooků ve Freelu
   └─ Pro každý projekt

3. Testování
   └─ Přidání komentáře ve Freelu

4. Verifikace
   └─ Kontrola Flow run history
```

---

## Krok 1: Získání Webhook URL z Power Automate

Nejprve musíte vytvořit Power Automate Flow s HTTP triggerem, který vygeneruje webhook URL.

### 1.1 Vytvoření Flow

1. Přejděte na https://make.powerautomate.com
2. **+ Create** → **Automated cloud flow**
3. Pojmenujte: `Freelo Webhook - AI Task Check`
4. Zvolte trigger: **When a HTTP request is received**
5. Klikněte **Create**

### 1.2 Konfigurace HTTP Trigger

V **When a HTTP request is received** triggeru:

**Request Body JSON Schema** (volitelné, ale doporučené):
```json
{
  "type": "object",
  "properties": {
    "type": {
      "type": "string"
    },
    "created_at": {
      "type": "string"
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
          "type": "integer"
        },
        "name": {
          "type": "string"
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
}
```

### 1.3 Uložení a získání URL

1. Klikněte **Save** (důležité!)
2. Vraťte se do triggeru
3. Zkopírujte **HTTP POST URL**
   - Formát: `https://prod-xx.westeurope.logic.azure.com:443/workflows/xxx/triggers/manual/paths/invoke?api-version=2016-06-01&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=xxx`

**⚠️ Důležité:** URL se vygeneruje až po prvním uložení Flow!

**💡 Tip:** Pro vyšší bezpečnost použijte **Method: POST** a přidejte autentizaci (viz sekce Zabezpečení níže)

---

## Krok 2: Konfigurace Webhooků ve Freelu

### 2.1 Přístup k nastavení projektu

1. Přihlaste se do Freelo: https://app.freelo.io
2. Otevřete projekt, který chcete monitorovat
3. Klikněte na **⚙️ Nastavení projektu** (vpravo nahoře)
4. V menu vlevo zvolte **Webhooks**

### 2.2 Přidání nového webhooku

Klikněte **+ Přidat webhook**

**Konfigurace:**

| Pole | Hodnota | Poznámka |
|------|---------|----------|
| **URL** | `<Power Automate HTTP POST URL>` | URL z Kroku 1.3 |
| **Události** | ☑️ `comment_added`<br>☑️ `task_added`<br>☐ `task_edited` | Zaškrtnout dle potřeby |
| **Aktivní** | ☑️ Ano | Webhook je aktivní |

### 2.3 Testování webhooku

1. Klikněte **Uložit**
2. Ve Freelu klikněte na tlačítko **Test** vedle webhooku
3. Freelo pošle testovací HTTP request
4. **Očekávaný výsledek:** HTTP 200 OK

### 2.4 Opakování pro další projekty

Opakujte Krok 2.1 - 2.3 pro každý projekt, který chcete monitorovat.

**💡 Tip:** Můžete použít stejnou webhook URL pro všechny projekty.

---

## Krok 3: Struktura Webhook Payload

Když Freelo pošle webhook, payload obsahuje informace o události.

### Příklad: comment_added

```json
{
  "type": "comment_added",
  "created_at": "2024-10-04T10:30:15+02:00",
  "author": {
    "id": 134181,
    "fullname": "Jan Novák"
  },
  "data": {
    "id": 9909080,
    "name": "Implementovat dashboard",
    "project": {
      "id": 60686,
      "name": "Web aplikace",
      "state": {
        "id": 1,
        "state": "active"
      }
    },
    "tasklist": {
      "id": 1598657,
      "name": "V řešení",
      "state": {
        "id": 1,
        "state": "active"
      }
    },
    "comment": {
      "id": 12345678,
      "content": "Přidal jsem nový požadavek na export do PDF",
      "date_add": "2024-10-04T10:30:15+02:00"
    }
  }
}
```

### Příklad: task_added

```json
{
  "type": "task_added",
  "created_at": "2024-10-04T11:00:00+02:00",
  "author": {
    "id": 134181,
    "fullname": "Jan Novák"
  },
  "data": {
    "id": 9909081,
    "name": "Nový úkol bez popisu",
    "date_add": "2024-10-04T11:00:00+02:00",
    "due_date": null,
    "worker": null,
    "project": {
      "id": 60686,
      "name": "Web aplikace"
    },
    "tasklist": {
      "id": 1598657,
      "name": "V řešení"
    },
    "state": {
      "id": 1,
      "state": "active"
    }
  }
}
```

### Příklad: task_edited

```json
{
  "type": "task_edited",
  "created_at": "2024-10-04T12:15:30+02:00",
  "author": {
    "id": 134182,
    "fullname": "Petra Svobodová"
  },
  "data": {
    "id": 9909080,
    "name": "Implementovat dashboard - upraveno",
    "date_edited_at": "2024-10-04T12:15:30+02:00",
    "worker": {
      "id": 134182,
      "fullname": "Petra Svobodová"
    },
    "project": {
      "id": 60686,
      "name": "Web aplikace"
    },
    "tasklist": {
      "id": 1598657,
      "name": "V řešení"
    }
  }
}
```

---

## Krok 4: Zpracování Webhooku v Power Automate

Po obdržení webhooku musíte získat kompletní detail úkolu pomocí Freelo API.

### 4.1 Parse webhook payload

```
Action: Parse JSON
Content: @{triggerBody()}
Schema: [viz Krok 1.2]
```

### 4.2 Získání Task ID

```
Variable: taskId
Value: @{body('Parse_JSON')?['data']?['id']}
```

### 4.3 HTTP Request - Get Task Detail

```
Action: HTTP
Method: GET
URI: https://api.freelo.io/v1/task/@{variables('taskId')}

Headers:
  Authorization: Basic @{base64(concat(variables('varFreeloEmail'), ':', variables('varFreeloApiKey')))}
  Content-Type: application/json
  User-Agent: FreeloAICheck/1.0
```

**Proč je potřeba další API call?**
- Webhook obsahuje pouze základní info
- Pro AI analýzu potřebujeme:
  - Kompletní popis úkolu (`comment.content`)
  - Všechny komentáře (`comments[]`)
  - Custom fields (`custom_fields[]`)
  - Prioritu (`priority_enum`)
  - Štítky (`labels[]`)

### 4.4 Parse Task Detail Response

```
Action: Parse JSON
Content: @{body('HTTP_Get_Task_Detail')}
```

**Response obsahuje:**
```json
{
  "id": 9909080,
  "name": "Implementovat dashboard",
  "comment": {
    "content": "Dashboard by měl obsahovat:\n- Graf aktivních úkolů\n- Přehled termínů"
  },
  "comments": [
    {
      "id": 12345678,
      "content": "Přidal jsem nový požadavek na export do PDF",
      "author": {
        "fullname": "Jan Novák"
      },
      "date_add": "2024-10-04T10:30:15+02:00"
    }
  ],
  "comments_count": 5,
  "worker": {
    "id": 134182,
    "fullname": "Petra Svobodová"
  },
  "due_date": "2024-10-15T23:59:59+02:00",
  "priority_enum": "high",
  "labels": [
    {
      "name": "backend"
    }
  ],
  "custom_fields": [
    {
      "name": "Plánované spuštění",
      "value": "2024-10-20"
    }
  ]
}
```

Nyní máte všechna data pro AI analýzu!

---

## Zabezpečení

### Varianta 1: IP Whitelisting (nejjednodušší)

Power Automate IP adresy jsou veřejné, ale můžete:
1. V Power Automate přidat **Condition** na začátku
2. Kontrolovat `X-Freelo-Signature` header (pokud Freelo podporuje)

### Varianta 2: Shared Secret

1. V Power Automate přidejte **Query Parameter** do URL:
   ```
   https://prod-xx.westeurope.logic.azure.com/.../invoke?api-version=...&secret=YOUR_SECRET_KEY
   ```

2. V triggeru přidejte **Condition**:
   ```
   @equals(triggerOutputs()?['queries']?['secret'], 'YOUR_SECRET_KEY')
   ```

3. Pokud secret nesedí → vrátit HTTP 401

### Varianta 3: Azure API Management (pokročilé)

Pro enterprise použití:
1. Vytvořte Azure API Management
2. Nakonfigurujte OAuth 2.0 nebo API Key
3. Proxy webhooky přes APIM

---

## Monitoring a Debugging

### Kontrola webhook volání ve Freelu

1. V nastavení projektu → Webhooks
2. Klikněte na webhook
3. Sekce **Poslední doručení**
   - Status: 200 OK ✅ / 4xx-5xx ❌
   - Response time
   - Payload preview

### Kontrola v Power Automate

1. https://make.powerautomate.com
2. **My flows** → Vyberte flow
3. **Run history**
4. Klikněte na konkrétní běh
5. Zkontrolujte:
   - Trigger data
   - Každý krok
   - Případné chyby

### Logy

Pro debugging přidejte do Flow:

```
Action: Compose
Inputs:
{
  "webhook_type": "@{body('Parse_JSON')?['type']}",
  "task_id": "@{body('Parse_JSON')?['data']?['id']}",
  "timestamp": "@{utcNow()}"
}
```

---

## Troubleshooting

### Problém 1: Webhook se nevolá

**Možné příčiny:**
- ❌ Flow není uložen
- ❌ Webhook není aktivní ve Freelu
- ❌ Událost není zaškrtnutá

**Řešení:**
1. Ověřte, že Flow je uložen
2. Ve Freelu zkontrolujte ☑️ Aktivní
3. Klikněte **Test** ve Freelu

### Problém 2: HTTP 401 Unauthorized z Freelo API

**Příčina:** Neplatný API klíč při volání GET /task/{id}

**Řešení:**
1. Regenerujte API klíč ve Freelu
2. Aktualizujte proměnnou `varFreeloApiKey`
3. Zkontrolujte Base64 encoding

### Problém 3: HTTP 5xx z Power Automate

**Příčina:** Flow má chybu nebo timeout

**Řešení:**
1. Zkontrolujte Run history
2. Přidejte **Scope** s try-catch
3. Zvyšte timeout u HTTP akcí

### Problém 4: Příliš mnoho webhook volání

**Příčina:** `task_edited` generuje mnoho notifikací

**Řešení:**
1. Vypněte `task_edited` událost
2. Nebo přidejte filtr v Power Automate:
   ```
   Condition: @not(equals(body('Parse_JSON')?['type'], 'task_edited'))
   ```

### Problém 5: Webhook payload je prázdný

**Příčina:** Freelo neposlal data nebo jiný formát

**Řešení:**
1. Přidejte **Compose** s `@{triggerBody()}`
2. Zkontrolujte raw output v Run history
3. Upravte JSON schema

---

## Best Practices

### 1. Filtrování událostí

Nezpracovávejte všechny události:
```
Condition:
  OR(
    equals(body('Parse_JSON')?['type'], 'comment_added'),
    equals(body('Parse_JSON')?['type'], 'task_added')
  )
```

### 2. Idempotence

Webhook může být doručen vícekrát. Přidejte kontrolu duplicit:
```
- Uložte task_id + timestamp do Excel
- Před zpracováním zkontrolujte, zda již existuje záznam < 5 minut starý
```

### 3. Async zpracování

Pro dlouhotrvající AI analýzu:
1. Webhook okamžitě vrátí HTTP 200
2. Spustí se child flow async
3. AI analýza běží na pozadí

### 4. Error handling

```
Scope: Try
  └─ [veškerá logika]

Scope: Catch (Configure run after: has failed)
  └─ Send error email
  └─ Log to Excel
```

### 5. Rate limiting

Pokud dostáváte mnoho webhooků:
- Implementujte queue (Azure Storage Queue)
- Zpracovávejte v batch (každých 5 minut)

---

## Srovnání: Webhook vs Polling

| Aspekt | Webhook (Real-time) | Polling (Scheduled) |
|--------|---------------------|---------------------|
| **Latence** | < 1s | 2 hodiny (podle nastavení) |
| **API volání** | Pouze když dojde k události | Pravidelně (i když nic nového) |
| **Náklady** | Nízké | Vyšší (více API calls) |
| **Komplexita** | Vyšší (konfigurace) | Nižší (jednodušší) |
| **Reliability** | Závisí na dostupnosti PA | Větší kontrola |
| **Doporučeno pro** | Production | Testing, batch processing |

---

## Časté otázky (FAQ)

**Q: Mohu použít jeden webhook URL pro více projektů?**
A: Ano! Webhook payload obsahuje `project.id`, podle kterého můžete filtrovat.

**Q: Co když webhook selže?**
A: Freelo se nepokusí o retry. Implementujte fallback s periodic polling.

**Q: Podporuje Freelo webhook signing?**
A: Ne (k datu 2024-10-04). Použijte secret v query parametru.

**Q: Kolik webhooků mohu vytvořit?**
A: Limit není oficiálně zdokumentován, ale prakticky 1-5 webhooků per projekt.

**Q: Jak dlouho Freelo čeká na odpověď?**
A: Typicky 30s timeout. Flow by měl odpovědět co nejdříve.

---

## Další kroky

Po úspěšné konfiguraci webhooků:

1. ✅ Implementujte kompletní Power Automate Flow
   - Viz: [power-automate-flow.md](power-automate-flow.md)

2. ✅ Nakonfigurujte AI analýzu
   - Viz: [ai-prompt-template.md](ai-prompt-template.md)

3. ✅ Přidejte Office Script pro Excel
   - Viz: [excel-script-check-tasks.ts](excel-script-check-tasks.ts)

4. ✅ Nasaďte do produkce
   - Viz: [deployment-guide.md](deployment-guide.md)

---

## Reference

- 📚 [Freelo API Dokumentace](https://api.freelo.io/docs)
- 🔗 [Power Automate HTTP Trigger](https://learn.microsoft.com/en-us/power-automate/triggers-introduction)
- 🛠️ [Webhook Best Practices](https://docs.microsoft.com/en-us/azure/architecture/patterns/webhook)

---

**Vytvořeno:** 2024-10-04
**Verze:** 1.0.0 (Webhook-based)
