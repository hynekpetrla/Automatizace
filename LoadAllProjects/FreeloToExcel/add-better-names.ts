import * as ExcelJS from 'exceljs';
import * as path from 'path';

const EXCEL_FILE = 'output/freelo-project-520016-2025-10-09-prioritized.xlsx';

// Better task names based on full context analysis
const betterNames = [
  // 1. Vytěžování dokumentů (PDF → portfolio) - PRIORITA
  "Automatické vytěžení PDF smluv do portfolia a myPLANN s potvrzením poradcem",

  // 2. Úkolovník
  "Migrace dat úkolovníku, responzivita a dynamické termíny ve workflow",

  // 3. myPLANN ↔ Aktivity
  "Export důležitých chatů z myPLANN do Aktivit (výběr pasáží)",

  // 4. myNOTE
  "Přímý skok do konkrétní poznámky navázané na úkol (bez mezikroku)",

  // 5. Výkonnost / rychlost
  "Optimalizace rychlosti uvolnění rezervního fondu a celkového výkonu",

  // 6. Vyhledávání ve smlouvách
  "Fulltextové vyhledávání v pojistných podmínkách a centrální úložiště dokumentů",

  // 7. API & integrace
  "Zpřístupnění API pro Stone (portfolio, klienti, aktivity) + Dashboard",

  // 8. Sdílení klienta - PRIORITA
  "Granularita sdílení klienta (částečné portfolio) a handshake model mezi poradci",

  // 9. Měření práce asistentek
  "Time tracking nad case/úkoly pro asistenky",

  // 10. Aktivity – vyhledávání & timeline
  "Plný fulltext v Aktivitách, filtry, lepší timeline a uložení chatů z myPLANN",

  // 11. „Dotahování" releasů
  "Dovést každou změnu do plné použitelnosti před navazováním dalších features",

  // 12. Viditelnost roadmapy - PRIORITA
  "Transparentní přehled běžících projektů a jejich stavu pro poradce (projekt červenec 2026)",

  // 13. Externí modelace
  "Napojení vlastních finančních plánů (Numbers/Excel) přes sběrné formuláře",

  // 14. Personalizace & metodiky
  "Nastavení stylu komunikace AI bota (nyní přes General prompt)",

  // 15. Požadavek na další metodiky
  "Přidání metodik: hypoteční, pojistky ŽP, NEZ + ukázkové prompty",

  // 16. Hlas / Real‑Time
  "Hlasová konverzace v reálném čase (RT) včetně sumarizací odpovědí",

  // 17. Paměť
  "Zapnutí paměti AI pro kontinuální práci s poradcem/týmem (vyladit v BIP)",

  // 18. Akce nad smlouvou - Ukončit
  "Tlačítko Ukončit u smluv s předvyplněním žádosti a tiskem/emailem",

  // 19. Rozsah
  "AI asistent nad celou kartou klienta, ne jen v Aktivitách",

  // 20. Vytěžování dokumentů
  "Hodit PDF do myDOCK → načíst portfolio s finálním potvrzením poradcem",

  // 21. Opakované činnosti
  "Generování emailů/žádostí (výpovědi, změny), pojmenovávání, upozornění na dožití",

  // 22. Leady & kontext
  "Projití veřejných info o klientovi (LI/FB) pro zvýšení kontextu (s consent)",

  // 23. Diktování → strukturované záznamy
  "Nadiktování schůzky → AI roztřídí do Aktivit/Úkolů a navrhne další kroky",

  // 24. Onboarding klienta/poradce
  "Připravené avatary/prompty pro jednotný rozhovor a automatické doplňování polí",

  // 25. „Teploměr" myPLANN
  "Indikátor úplnosti profilu s doporučeními co doplnit pro správné použití",

  // 26. Nejde vytvářet asistenty
  "Fix: Aktuálně nejde vytvářat asistenty (Kroupa, Hynek) - zvážit dokončení",

  // 27. Další pokračování AI - Cena a termíny
  "Podmínky rozšíření AI v myDOCK včetně měsíce zdarma pro firemní týmy",

  // 28. Nadesignovaný ideální klient
  "Šablona ideálního klienta s automatickými doporučeními AI co doplnit",

  // 29. ZZJ
  "Předvyplnění ZZJ na základě hlasové zprávy do myNOTE (jako 4FIN)",

  // 30. Rekalkulace k neživotu
  "Přidání kalkulace producenta do SAB pro srovnání s předpisem pro klienta",

  // 31. Jak používat AI v myDOCKu
  "Report nad klientem: celková suma plateb + rozdělení nahrané schůzky AI do modulů",

  // 32. Nový sazebník na AI
  "Změna sazebníku: AI jenom PRO balíček, už ne START - komunikace a prodej",

  // 33. Umožnit v myDOCK převod PDF
  "Převod PDF do Portfolia, OkO + budoucí možnost nahrání přímo klientem",

  // 34. Hromadné akce nad klientem
  "Hromadné operace: např. poslat newsletter všem klientům s hypotékou u ČSOB",

  // 35. Mít možnost si vytvářet vlastní asistenty - GPTs
  "Funkce pro vytváření vlastních AI asistentů (GPTs) - opakovaný požadavek Koprla",

  // 36. BIP - Rychlost asistentů
  "Optimalizace rychlosti všeználka v BIP (Koprla: pomalejší než ChatGPT)"
];

async function addBetterNames() {
  const workbook = new ExcelJS.Workbook();
  const filePath = path.join(__dirname, EXCEL_FILE);

  console.log('Loading prioritized Excel file...');
  await workbook.xlsx.readFile(filePath);
  const worksheet = workbook.getWorksheet('Freelo Úkoly - Přehled');

  if (!worksheet) {
    throw new Error('Worksheet not found');
  }

  console.log('Adding "Lepší název" column...');

  // Insert new column after "Název úkolu" (column C)
  // This shifts everything to the right
  worksheet.spliceColumns(4, 0, []);

  // Update header row
  const headerRow = worksheet.getRow(1);
  headerRow.getCell(4).value = 'Lepší název úkolu';
  headerRow.getCell(4).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.getCell(4).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' },
  };
  headerRow.getCell(4).alignment = { vertical: 'middle', horizontal: 'center' };

  // Add better names to each row
  betterNames.forEach((betterName, index) => {
    const rowNumber = index + 2; // Row 2 onwards
    const row = worksheet.getRow(rowNumber);
    row.getCell(4).value = betterName;
    row.getCell(4).alignment = { wrapText: true, vertical: 'top' };
  });

  // Set column width
  worksheet.getColumn(4).width = 60;

  // Save updated file
  const outputPath = path.join(__dirname, EXCEL_FILE.replace('-prioritized.xlsx', '-final.xlsx'));
  await workbook.xlsx.writeFile(outputPath);

  console.log(`\n✓ Excel file updated successfully!`);
  console.log(`   Output: ${outputPath}`);
  console.log('\nStructure:');
  console.log('  - Column A: ID');
  console.log('  - Column B: ToDo list');
  console.log('  - Column C: Původní název úkolu');
  console.log('  - Column D: Lepší název úkolu (NOVÝ)');
  console.log('  - Column E: Termín');
  console.log('  - Column F: Stav');
  console.log('  - Column G: Přiřazeno');
  console.log('  - Column H: Shrnutí');
  console.log('  - Column I: Priorita');
}

addBetterNames().catch(console.error);
