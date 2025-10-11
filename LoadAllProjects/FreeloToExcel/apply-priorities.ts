import * as ExcelJS from 'exceljs';
import * as path from 'path';

const EXCEL_FILE = 'output/freelo-project-520016-2025-10-09.xlsx';

// Priorities assigned by Claude based on analysis
const priorities = [
  1,  // 1. Vytěžování dokumentů (PDF → portfolio) - PRIORITA
  10, // 2. Úkolovník
  23, // 3. myPLANN ↔ Aktivity
  13, // 4. myNOTE
  11, // 5. Výkonnost / rychlost
  24, // 6. Vyhledávání ve smlouvách
  3,  // 7. API & integrace
  2,  // 8. Sdílení klienta - PRIORITA
  29, // 9. Měření práce asistentek
  26, // 10. Aktivity – vyhledávání & timeline
  12, // 11. „Dotahování" releasů
  25, // 12. Viditelnost roadmapy - PRIORITA
  14, // 13. Externí modelace
  27, // 14. Personalizace & metodiky
  9,  // 15. Požadavek na další metodiky
  30, // 16. Hlas / Real‑Time
  16, // 17. Paměť
  31, // 18. Akce nad smlouvou - Ukončit
  15, // 19. Rozsah
  4,  // 20. Vytěžování dokumentů (AI)
  28, // 21. Opakované činnosti
  32, // 22. Leady & kontext
  17, // 23. Diktování → strukturované záznamy
  33, // 24. Onboarding klienta/poradce
  34, // 25. „Teploměr" myPLANN
  6,  // 26. Nejde vytvářet asistenty
  21, // 27. Další pokračování AI - Cena a termíny
  20, // 28. Nadesignovaný ideální klient
  18, // 29. ZZJ
  19, // 30. Rekalkulace k neživotu
  36, // 31. Jak používat AI v myDOCKu...
  8,  // 32. Nový sazebník na AI
  5,  // 33. Umožnit v myDOCK převod PDF
  35, // 34. Hromadné akce nad klientem
  7,  // 35. Mít možnost si vytvářet vlastní asistenty - GPTs
  22  // 36. BIP - Rychlost asistentů
];

async function applyPriorities() {
  const workbook = new ExcelJS.Workbook();
  const filePath = path.join(__dirname, EXCEL_FILE);

  console.log('Loading Excel file...');
  await workbook.xlsx.readFile(filePath);
  const worksheet = workbook.getWorksheet('Freelo Úkoly - Přehled');

  if (!worksheet) {
    throw new Error('Worksheet not found');
  }

  console.log('Adding priority column...');

  // Add "Priorita" header in column H
  const headerRow = worksheet.getRow(1);
  headerRow.getCell(8).value = 'Priorita';
  headerRow.getCell(8).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.getCell(8).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' },
  };
  headerRow.getCell(8).alignment = { vertical: 'middle', horizontal: 'center' };

  // Apply priorities to each row
  priorities.forEach((priority, index) => {
    const rowNumber = index + 2; // Row 2 onwards (row 1 is header)
    const row = worksheet.getRow(rowNumber);
    row.getCell(8).value = priority;
    row.getCell(8).alignment = { horizontal: 'center', vertical: 'middle' };

    // Color code by priority
    if (priority <= 10) {
      // High priority - Red
      row.getCell(8).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFF6B6B' },
      };
      row.getCell(8).font = { bold: true };
    } else if (priority <= 20) {
      // Medium priority - Yellow
      row.getCell(8).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFD93D' },
      };
    } else {
      // Lower priority - Green
      row.getCell(8).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF95E1D3' },
      };
    }
  });

  // Set column width
  worksheet.getColumn(8).width = 12;

  // Save updated file
  const outputPath = path.join(__dirname, EXCEL_FILE.replace('.xlsx', '-prioritized.xlsx'));
  await workbook.xlsx.writeFile(outputPath);

  console.log(`\n✓ Excel file updated successfully!`);
  console.log(`   Output: ${outputPath}`);
  console.log('\nPriority legend:');
  console.log('  🔴 1-10: High priority (red) - Critical/Urgent');
  console.log('  🟡 11-20: Medium priority (yellow) - Important');
  console.log('  🟢 21-36: Lower priority (green) - Nice to have');
}

applyPriorities().catch(console.error);
