# Office Script pro načítání úkolů z Freelo API

## Cíl
Office Script pro načítání úkolů z Freelo API do Excelu prostřednictvím Power Automate proxy.

## Prostředí
- **Platforma**: Office Scripts v Excel Online
- **Spouštění**: Power Automate
- **Soubor**: Jeden soubor `freelo-tasks-loader.ts`

## Architektura řešení
Script volá Power Automate flow jako proxy pro Freelo API (Office Scripts nemají přímý přístup k externím API s custom autorizací).

### Power Automate Flow struktura:
1. **When a HTTP request is received** - přijímá požadavek z Office Script
2. **HTTP** - volá Freelo API s autorizací
3. **Response** - vrací data zpět do Office Script

## Excel struktura

### Sheet název
`Freelo db`

### Sloupce
1. **ID** - ID úkolu z Freelo
2. **Datum aktualizace** - Datum poslední aktualizace (formát: dd.mm.yyyy hh:mm)
3. **ToDo list** - Název ToDo listu
4. **Název** - Název úkolu
5. **Termín** - Termín dokončení (může být rozsah)
6. **Plánované spuštění** - Datum začátku (formát: dd.mm.yyyy, pouze datum bez času)

## Konfigurace

### API credentials
```typescript
const FREELO_KEY = "FbdalK5fngLMYmJJkCsTIOzX1WR96QlHUV9RcmyDKtV";
const FREELO_EMAIL = "petrla@sabservis.cz";
```

### Projekty
```typescript
const PROJECT_IDS = [527817, 428638];
```

### Vyloučené ToDo listy
```typescript
const EXCLUDED_TODOLISTS = ["9. Zrušené a zamítnuté projekty", "7. Plánované projekty_XXX"];
```

### Power Automate URL
URL endpointu Power Automate flow pro proxy volání.

## API volání

### Freelo API endpoint
```
https://api.freelo.io/v1/all-tasks?projects_ids[]=527817&projects_ids[]=428638&p={page}
```

### Autorizace (v Power Automate)
```
Headers:
  Authorization: Bearer {FREELO_KEY}
  X-User-Email: {FREELO_EMAIL}
  Accept: application/json
```

## Stránkování
Script automaticky prochází všechny stránky API odpovědi pomocí pagination informací.

## Error handling
- Kontrola prázdných odpovědí z Power Automate
- Validace struktury dat (podporuje vnořené i přímé odpovědi)
- Fallback pro chybějící pagination data
- Logování chyb do konzole

## Další dokumentace
- [Office Scripts External Calls](https://learn.microsoft.com/cs-cz/office/dev/scripts/develop/external-calls)
- Freelo API specifikace: `freelo.txt`
- Oprava Power Automate: `power-automate-fix.md`
