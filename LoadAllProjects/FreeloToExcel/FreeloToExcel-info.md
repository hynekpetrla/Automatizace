# Freelo to Excel Exporter

Export úkolů z Freelo projektu do přehledné Excel tabulky s automatickým shrnutím.

## Funkce

- Načtení všech úkolů z konkrétního Freelo projektu
- Získání detailů včetně komentářů
- Automatické generování shrnutí pro každý úkol
- Export do formátovaného Excel souboru

## Instalace

1. Zkopírujte `.env.example` na `.env`:
```bash
copy .env.example .env
```

2. Vyplňte své Freelo přihlašovací údaje v `.env`:
```env
FREELO_EMAIL=vas@email.cz
FREELO_API_KEY=vase_api_key
PROJECT_ID=520016
```

API klíč najdete na: https://app.freelo.io/profil/nastaveni

3. Nainstalujte závislosti:
```bash
npm install
```

## Použití

### 1. Export úkolů z Freelo

Spusťte export:
```bash
npm start
```

Nebo pro development s auto-reloadem:
```bash
npm run dev
```

### 2. Prioritizace úkolů pomocí AI

Po exportu můžete automaticky prioritizovat úkoly:

1. Nastavte `AI_API_KEY` a `EXCEL_FILE` v `.env`:
```env
AI_API_KEY=your_anthropic_api_key
EXCEL_FILE=output/freelo-project-520016-2025-10-09.xlsx
```

2. Spusťte prioritizaci:
```bash
npm run prioritize
```

AI analyzuje každý úkol a přiřadí prioritu 1-N (kde 1 = nejvyšší priorita). Vytvoří se nový soubor s příponou `-prioritized.xlsx`.

## Výstup

Excel soubor se vytvoří ve složce `output/` s názvem:
```
freelo-project-{PROJECT_ID}-{datum}.xlsx
```

### Struktura tabulky:

| Sloupec | Popis |
|---------|-------|
| ID | ID úkolu |
| ToDo list | Název todo listu |
| Název úkolu | Název úkolu |
| Termín | Termín dokončení |
| Stav | Aktuální stav úkolu |
| Přiřazeno | Přiřazená osoba |
| Shrnutí | Detailní shrnutí včetně popisu a komentářů |
| Priorita | AI priorita 1-N (pouze v prioritized verzi) |

### Barevné kódování priorit:

- 🔴 **Červená (1-10)**: Vysoká priorita - urgentní úkoly
- 🟡 **Žlutá (11-20)**: Střední priorita
- 🟢 **Zelená (21+)**: Nižší priorita

## Rate Limiting

Script respektuje Freelo API limit 25 požadavků za minutu (2.5s delay mezi požadavky).

## Technologie

- TypeScript
- Node.js
- axios (HTTP klient)
- exceljs (generování Excel souborů)
- dotenv (správa konfigurace)
- @anthropic-ai/sdk (AI prioritizace pomocí Claude)
