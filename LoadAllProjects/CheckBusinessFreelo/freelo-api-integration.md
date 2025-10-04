# Freelo API Integrace

Dokumentace k integraci s Freelo API pro získání dat o úkolech.

## Přehled

Freelo API umožňuje:
- ✅ Získávat seznam všech úkolů
- ✅ Filtrovat úkoly podle projektů, stavů, atd.
- ✅ Získat detailní informace o úkolu včetně komentářů
- ✅ Přistupovat k custom fields
- ✅ Získat informace o přiřazených uživatelích

## Získání API přístupu

### 1. Vytvoření API klíče

1. Přihlaste se do Freelo: https://app.freelo.io
2. Klikněte na svůj profil (pravý horní roh)
3. Zvolte **Nastavení profilu**
4. V záložce **API** klikněte na **Vygenerovat API klíč**
5. Zkopírujte API klíč a uložte na bezpečné místo

**⚠️ Varování:** API klíč je jako heslo - nikdy ho nesdílejte a neukládejte v plain textu v kódu!

### 2. Autentizace

Freelo API používá **Basic Authentication**.

**Formát:**
```
Authorization: Basic base64(email:api_key)
```

**Příklad:**
```
Email: john.doe@company.com
API Key: abc123def456

Base64 encoded: am9obi5kb2VAY29tcGFueS5jb206YWJjMTIzZGVmNDU2
Authorization header: Basic am9obi5kb2VAY29tcGFueS5jb206YWJjMTIzZGVmNDU2
```

## Důležité endpointy

### 1. Získat všechny úkoly

**Endpoint:**
```
GET https://api.freelo.io/v1/all-tasks
```

**Query parametry:**

| Parametr | Typ | Popis | Příklad |
|----------|-----|-------|---------|
| `state_id` | integer | Stav úkolu (1=active, 2=completed, 3=archived) | `1` |
| `projects_ids[]` | array | ID projektů k filtrování | `60686` |
| `order_by` | string | Řazení | `date_edited_at` |
| `order` | string | Směr řazení | `desc` |
| `per_page` | integer | Počet výsledků na stránku (max 100) | `100` |
| `p` | integer | Číslo stránky (0-indexed) | `0` |

**Příklad requestu:**
```http
GET https://api.freelo.io/v1/all-tasks?state_id=1&projects_ids[]=60686&projects_ids[]=282320&order_by=date_edited_at&order=desc&per_page=100&p=0
Authorization: Basic am9obi5kb2VAY29tcGFueS5jb206YWJjMTIzZGVmNDU2
Content-Type: application/json
Accept: application/json
```

**Odpověď:**
```json
{
  "total": 245,
  "count": 100,
  "page": 0,
  "per_page": 100,
  "data": {
    "tasks": [
      {
        "id": 15620513,
        "name": "Implementovat dashboard",
        "date_add": "2024-09-20T10:30:00+02:00",
        "date_edited_at": "2024-10-03T15:45:00+02:00",
        "due_date": "2024-10-15T23:59:59+02:00",
        "due_date_end": null,
        "parent_task_id": null,
        "priority_enum": "high",
        "worker": {
          "id": 134181,
          "fullname": "Jan Novák",
          "email": "jan.novak@company.com"
        },
        "tasklist": {
          "id": 1598657,
          "name": "V řešení",
          "state": {
            "id": 1,
            "state": "active"
          }
        },
        "project": {
          "id": 60686,
          "name": "Web aplikace",
          "state": {
            "id": 1,
            "state": "active"
          }
        },
        "state": {
          "id": 1,
          "state": "active"
        },
        "labels": [
          {
            "id": 12345,
            "name": "backend",
            "color": "#FF5733"
          }
        ],
        "custom_fields": [
          {
            "field_uuid": "a5aed3c7-fcde-4a84-80ab-3f79543ccac6",
            "name": "Plánované spuštění",
            "value": "2024-10-20",
            "custom_fields_types_uuid": "5ccee93e-032c-4b55-bf79-961111d5133e"
          }
        ]
      }
    ]
  }
}
```

### 2. Získat detail úkolu

**Endpoint:**
```
GET https://api.freelo.io/v1/task/{task_id}
```

**Příklad requestu:**
```http
GET https://api.freelo.io/v1/task/15620513
Authorization: Basic am9obi5kb2VAY29tcGFueS5jb206YWJjMTIzZGVmNDU2
Content-Type: application/json
```

**Odpověď:**
```json
{
  "id": 15620513,
  "name": "Implementovat dashboard",
  "comment": {
    "id": 98765,
    "content": "Dashboard by měl obsahovat:\n- Graf aktivních úkolů\n- Přehled termínů\n- Statistiky týmu",
    "author": {
      "id": 134181,
      "fullname": "Jan Novák"
    },
    "date_add": "2024-09-20T10:30:00+02:00"
  },
  "comments_count": 12,
  "comments": [
    {
      "id": 98766,
      "content": "Přidám také export do PDF",
      "author": {
        "id": 134182,
        "fullname": "Petra Svobodová"
      },
      "date_add": "2024-09-21T14:20:00+02:00"
    }
  ],
  "date_add": "2024-09-20T10:30:00+02:00",
  "date_edited_at": "2024-10-03T15:45:00+02:00",
  "due_date": "2024-10-15T23:59:59+02:00",
  "worker": {
    "id": 134181,
    "fullname": "Jan Novák"
  },
  "tasklist": {
    "id": 1598657,
    "name": "V řešení"
  },
  "project": {
    "id": 60686,
    "name": "Web aplikace"
  },
  "labels": [
    {
      "id": 12345,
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

### 3. Získat projekty

**Endpoint:**
```
GET https://api.freelo.io/v1/projects
```

**Odpověď:**
```json
[
  {
    "id": 60686,
    "name": "Web aplikace",
    "state": {
      "id": 1,
      "state": "active"
    },
    "date_add": "2024-01-15T09:00:00+02:00"
  }
]
```

## Pagination

Pro velké množství dat používejte pagination:

```javascript
let allTasks = [];
let currentPage = 0;
let hasMorePages = true;

while (hasMorePages) {
  const response = await fetch(
    `https://api.freelo.io/v1/all-tasks?state_id=1&per_page=100&p=${currentPage}`,
    {
      headers: {
        'Authorization': `Basic ${base64Credentials}`,
        'Content-Type': 'application/json'
      }
    }
  );

  const data = await response.json();
  allTasks.push(...data.data.tasks);

  const totalPages = Math.ceil(data.total / data.per_page);
  hasMorePages = (currentPage < totalPages - 1);
  currentPage++;
}
```

## Filtrování úkolů

### Získat pouze hlavní úkoly (bez subtasků)

```javascript
const mainTasks = allTasks.filter(task => task.parent_task_id === null);
```

### Vyloučit specifické tasklisty

```javascript
const EXCLUDED_TODOLISTS = [
  "9. Zrušené a zamítnuté projekty",
  "7. Plánované projekty_XXX"
];

const filteredTasks = allTasks.filter(task => {
  return !EXCLUDED_TODOLISTS.includes(task.tasklist?.name);
});
```

### Úkoly bez přiřazeného pracovníka

```javascript
const unassignedTasks = allTasks.filter(task => task.worker === null);
```

### Úkoly s překročeným termínem

```javascript
const now = new Date();
const overdueTasks = allTasks.filter(task => {
  if (!task.due_date) return false;
  return new Date(task.due_date) < now;
});
```

## Custom Fields

### Získání hodnoty custom fieldu

```javascript
function getCustomFieldValue(task, fieldName) {
  if (!task.custom_fields) return null;

  const field = task.custom_fields.find(f => f.name === fieldName);
  return field ? field.value : null;
}

// Použití
const plannedStart = getCustomFieldValue(task, "Plánované spuštění");
```

### Formátování datových custom fields

```javascript
function formatCustomFieldDate(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const [year, month, day] = value.split('-');
  return `${day}.${month}.${year}`;
}
```

## Rate Limiting

Freelo API má rate limity:
- **100 requestů za minutu**
- **1000 requestů za hodinu**

### Implementace rate limit handleru

```javascript
async function makeApiCallWithRetry(url, options, maxRetries = 3) {
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      const response = await fetch(url, options);

      if (response.status === 429) {
        // Rate limit exceeded
        const retryAfter = response.headers.get('Retry-After') || 60;
        console.log(`Rate limit exceeded, waiting ${retryAfter}s`);
        await sleep(retryAfter * 1000);
        attempt++;
        continue;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      attempt++;
      if (attempt >= maxRetries) {
        throw error;
      }
      await sleep(1000 * attempt); // Exponential backoff
    }
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
```

## Error Handling

### Běžné HTTP status kódy

| Status | Význam | Řešení |
|--------|--------|--------|
| 200 | OK | Úspěch |
| 400 | Bad Request | Zkontrolovat parametry requestu |
| 401 | Unauthorized | Zkontrolovat API klíč a autentizaci |
| 403 | Forbidden | Nedostatečná oprávnění |
| 404 | Not Found | Úkol nebo projekt neexistuje |
| 429 | Too Many Requests | Rate limit, počkat a zkusit znovu |
| 500 | Internal Server Error | Problém na straně Freelo, zkusit později |

### Příklad error handlingu

```javascript
async function getFreeloTask(taskId, credentials) {
  try {
    const response = await fetch(
      `https://api.freelo.io/v1/task/${taskId}`,
      {
        headers: {
          'Authorization': `Basic ${credentials}`,
          'Content-Type': 'application/json'
        }
      }
    );

    if (!response.ok) {
      switch (response.status) {
        case 401:
          throw new Error('Neplatný API klíč nebo email');
        case 404:
          throw new Error(`Úkol ${taskId} nenalezen`);
        case 429:
          throw new Error('Rate limit překročen');
        default:
          throw new Error(`API error: ${response.status}`);
      }
    }

    return await response.json();
  } catch (error) {
    console.error('Chyba při volání Freelo API:', error.message);
    throw error;
  }
}
```

## Testování API

### cURL příklady

**Get all tasks:**
```bash
curl -X GET "https://api.freelo.io/v1/all-tasks?state_id=1&per_page=10" \
  -H "Authorization: Basic <BASE64_CREDENTIALS>" \
  -H "Content-Type: application/json"
```

**Get task detail:**
```bash
curl -X GET "https://api.freelo.io/v1/task/15620513" \
  -H "Authorization: Basic <BASE64_CREDENTIALS>" \
  -H "Content-Type: application/json"
```

### Postman Collection

Vytvořte Postman collection s následujícími requesty:

1. **Get All Tasks**
   - Method: GET
   - URL: `{{baseUrl}}/all-tasks?state_id=1&per_page=10`
   - Auth: Basic (email, API key)

2. **Get Task Detail**
   - Method: GET
   - URL: `{{baseUrl}}/task/{{taskId}}`
   - Auth: Basic (email, API key)

3. **Get Projects**
   - Method: GET
   - URL: `{{baseUrl}}/projects`
   - Auth: Basic (email, API key)

**Environment variables:**
```json
{
  "baseUrl": "https://api.freelo.io/v1",
  "email": "your-email@company.com",
  "apiKey": "your-api-key"
}
```

## Best Practices

### 1. Caching
Cachujte data na přiměřenou dobu (např. 5-15 minut):
```javascript
const cache = {
  data: null,
  timestamp: null,
  ttl: 5 * 60 * 1000 // 5 minut
};

async function getTasksWithCache() {
  const now = Date.now();

  if (cache.data && (now - cache.timestamp) < cache.ttl) {
    return cache.data;
  }

  cache.data = await fetchTasksFromApi();
  cache.timestamp = now;
  return cache.data;
}
```

### 2. Batch processing
Zpracovávejte úkoly v dávkách místo jednotlivě:
```javascript
const BATCH_SIZE = 10;

for (let i = 0; i < tasks.length; i += BATCH_SIZE) {
  const batch = tasks.slice(i, i + BATCH_SIZE);
  await Promise.all(batch.map(task => processTask(task)));
  await sleep(1000); // Pauza mezi dávkami
}
```

### 3. Logování
Logujte všechna API volání pro debugging:
```javascript
function logApiCall(method, url, status, duration) {
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    method,
    url,
    status,
    duration_ms: duration
  }));
}
```

### 4. Bezpečnost
- ✅ Ukládejte API klíč jako secret/environment variable
- ✅ Nelogujte API klíč
- ✅ Používejte HTTPS
- ✅ Rotujte API klíče pravidelně

## Webhooks (budoucí rozšíření)

Freelo podporuje webhooks pro real-time notifikace:

**Typy událostí:**
- `task_added` - Nový úkol
- `task_edited` - Úprava úkolu
- `task_completed` - Dokončení úkolu
- `comment_added` - Nový komentář

**Konfigurace:**
1. V nastavení projektu → Webhooks
2. Přidat URL endpointu
3. Vybrat události k monitorování

## Dodatečné zdroje

- 📚 [Oficiální Freelo API dokumentace](https://api.freelo.io/docs)
- 🔧 [Freelo API changelog](https://api.freelo.io/changelog)
- 💬 [Freelo podpora](https://www.freelo.io/podpora)

---

**Vytvořeno:** 2025-10-04
**Verze:** 1.0.0
