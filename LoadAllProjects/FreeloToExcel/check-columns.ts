import * as ExcelJS from 'exceljs';

async function checkColumns() {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile('output/freelo-project-520016-2025-10-09-final.xlsx');
  const ws = wb.getWorksheet('Freelo Úkoly - Přehled');

  if (!ws) {
    console.log('Worksheet not found');
    return;
  }

  const headerRow = ws.getRow(1);
  console.log('Sloupce:');
  headerRow.eachCell((cell, colNumber) => {
    console.log(`  ${colNumber}: ${cell.value}`);
  });
}

checkColumns();
