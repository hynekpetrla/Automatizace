/**
 * Office Script: Freelo Problem Logger
 *
 * Zaznamenává problémy nalezené AI analýzou úkolů z Freela do Excel souboru
 *
 * @param workbook - Excel workbook
 * @param problemData - Data o problému z Power Automate
 */

interface ProblemData {
  taskId: number;
  taskName: string;
  projectName: string;
  tasklistName: string;
  workerName: string;
  severity: string;
  issues: Array<{
    category: string;
    description: string;
    recommendation: string;
  }>;
  projectId: number;
}

function main(workbook: ExcelScript.Workbook, problemData: ProblemData) {
  console.log(`Processing task ${problemData.taskId}: ${problemData.taskName}`);

  // Získat nebo vytvořit list "FreeloProblemy"
  const sheet = getOrCreateSheet(workbook, "FreeloProblemy");

  // Inicializovat hlavičky pokud list je prázdný
  initializeHeaders(sheet);

  // Přidat řádky pro každý problém
  addProblems(sheet, problemData);

  // Auto-fit sloupce pro lepší čitelnost
  sheet.getUsedRange().getFormat().autofitColumns();

  console.log(`Successfully logged ${problemData.issues.length} issue(s) for task ${problemData.taskId}`);
}

/**
 * Získá existující list nebo vytvoří nový
 */
function getOrCreateSheet(workbook: ExcelScript.Workbook, sheetName: string): ExcelScript.Worksheet {
  let sheet = workbook.getWorksheet(sheetName);

  if (!sheet) {
    sheet = workbook.addWorksheet(sheetName);
    console.log(`Created new worksheet: ${sheetName}`);
  }

  return sheet;
}

/**
 * Inicializuje hlavičky tabulky
 */
function initializeHeaders(sheet: ExcelScript.Worksheet): void {
  // Zkontrolovat zda list má již hlavičky
  const usedRange = sheet.getUsedRange();
  if (usedRange && usedRange.getRowCount() > 0) {
    return; // Hlavičky již existují
  }

  const headers = [
    "Datum detekce",
    "Task ID",
    "Název úkolu",
    "Projekt",
    "Tasklist",
    "Přiřazeno",
    "Závažnost",
    "Kategorie",
    "Popis problému",
    "Doporučení",
    "Link",
    "Stav řešení"
  ];

  // Nastavit hlavičky
  const headerRange = sheet.getRangeByIndexes(0, 0, 1, headers.length);
  headerRange.setValues([headers]);

  // Formátování hlavičky
  const headerFormat = headerRange.getFormat();
  headerFormat.getFill().setColor("#4472C4");
  headerFormat.getFont().setColor("white");
  headerFormat.getFont().setBold(true);
  headerFormat.setHorizontalAlignment(ExcelScript.HorizontalAlignment.center);

  console.log("Headers initialized");
}

/**
 * Přidá řádky s problémy do tabulky
 */
function addProblems(sheet: ExcelScript.Worksheet, problemData: ProblemData): void {
  const usedRange = sheet.getUsedRange();
  const lastRow = usedRange ? usedRange.getRowCount() : 1;

  problemData.issues.forEach((issue, index) => {
    const row = lastRow + index;
    const taskLink = `https://app.freelo.io/project/${problemData.projectId}/task/${problemData.taskId}`;

    const rowData = [
      formatCurrentDateTime(),
      problemData.taskId,
      problemData.taskName,
      problemData.projectName,
      problemData.tasklistName,
      problemData.workerName || "Nepřiřazeno",
      translateSeverity(problemData.severity),
      translateCategory(issue.category),
      issue.description,
      issue.recommendation,
      taskLink,
      "Nový"
    ];

    // Zapsat data do řádku
    const dataRange = sheet.getRangeByIndexes(row, 0, 1, rowData.length);
    dataRange.setValues([rowData]);

    // Formátování závažnosti s barvou
    applySeverityFormatting(sheet, row, problemData.severity);

    // Formátování linku jako hyperlink
    formatLinkColumn(sheet, row, taskLink);

    // Formátování kategorie
    formatCategoryColumn(sheet, row, issue.category);

    console.log(`Added row ${row + 1}: ${issue.category} - ${issue.description}`);
  });
}

/**
 * Formátuje aktuální datum a čas pro český formát
 */
function formatCurrentDateTime(): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');

  return `${day}.${month}.${year} ${hours}:${minutes}`;
}

/**
 * Překládá severity do češtiny
 */
function translateSeverity(severity: string): string {
  const translations: { [key: string]: string } = {
    "high": "Vysoká",
    "medium": "Střední",
    "low": "Nízká"
  };

  return translations[severity.toLowerCase()] || severity;
}

/**
 * Překládá category do češtiny
 */
function translateCategory(category: string): string {
  const translations: { [key: string]: string } = {
    "chybějící_informace": "Chybějící informace",
    "komunikace": "Komunikace",
    "nestandardnost": "Nestandardnost",
    "nekonzistence": "Nekonzistence"
  };

  return translations[category.toLowerCase()] || category;
}

/**
 * Aplikuje barevné formátování podle závažnosti
 */
function applySeverityFormatting(sheet: ExcelScript.Worksheet, row: number, severity: string): void {
  const severityCell = sheet.getRangeByIndexes(row, 6, 1, 1);
  const format = severityCell.getFormat();

  switch (severity.toLowerCase()) {
    case "high":
      format.getFill().setColor("#FF6B6B"); // Červená
      format.getFont().setColor("white");
      format.getFont().setBold(true);
      break;
    case "medium":
      format.getFill().setColor("#FFD93D"); // Žlutá
      format.getFont().setColor("#000000");
      format.getFont().setBold(true);
      break;
    case "low":
      format.getFill().setColor("#95E1D3"); // Světle zelená
      format.getFont().setColor("#000000");
      break;
  }

  format.setHorizontalAlignment(ExcelScript.HorizontalAlignment.center);
}

/**
 * Formátuje sloupec s odkazem jako hyperlink
 */
function formatLinkColumn(sheet: ExcelScript.Worksheet, row: number, url: string): void {
  const linkCell = sheet.getRangeByIndexes(row, 10, 1, 1);

  // Nastavit hodnotu
  linkCell.setValues([["Otevřít úkol"]]);

  // Přidat hyperlink
  linkCell.setHyperlink({
    address: url,
    screenTip: "Otevřít úkol ve Freelu"
  });

  // Formátování
  const format = linkCell.getFormat();
  format.getFont().setColor("#0563C1");
  format.getFont().setUnderline(ExcelScript.RangeUnderlineStyle.single);
}

/**
 * Formátuje sloupec kategorie
 */
function formatCategoryColumn(sheet: ExcelScript.Worksheet, row: number, category: string): void {
  const categoryCell = sheet.getRangeByIndexes(row, 7, 1, 1);
  const format = categoryCell.getFormat();

  // Lehké zvýraznění podle kategorie
  switch (category.toLowerCase()) {
    case "chybějící_informace":
      format.getFill().setColor("#FFE6E6"); // Světle červená
      break;
    case "komunikace":
      format.getFill().setColor("#E6F3FF"); // Světle modrá
      break;
    case "nestandardnost":
      format.getFill().setColor("#FFF4E6"); // Světle oranžová
      break;
    case "nekonzistence":
      format.getFill().setColor("#F3E6FF"); // Světle fialová
      break;
  }
}

/**
 * Vytvoří statistický přehled (volitelné, zavolat samostatně)
 */
function updateStatistics(workbook: ExcelScript.Workbook) {
  const problemsSheet = workbook.getWorksheet("FreeloProblemy");
  if (!problemsSheet) {
    console.log("FreeloProblemy sheet not found");
    return;
  }

  const statsSheet = getOrCreateSheet(workbook, "Statistiky");

  // Vyčistit existující data
  const usedRange = statsSheet.getUsedRange();
  if (usedRange) {
    usedRange.clear();
  }

  // Nadpis
  const titleRange = statsSheet.getRangeByIndexes(0, 0, 1, 2);
  titleRange.setValues([["Freelo - Statistiky problémů", ""]]);
  titleRange.merge(true);
  const titleFormat = titleRange.getFormat();
  titleFormat.getFont().setBold(true);
  titleFormat.getFont().setSize(16);
  titleFormat.getFill().setColor("#2E75B6");
  titleFormat.getFont().setColor("white");

  // Datum aktualizace
  statsSheet.getRangeByIndexes(1, 0, 1, 1).setValues([["Aktualizace:"]]);
  statsSheet.getRangeByIndexes(1, 1, 1, 1).setValues([[formatCurrentDateTime()]]);

  // Celkový počet problémů
  const dataRange = problemsSheet.getUsedRange();
  if (!dataRange) {
    return;
  }

  const totalProblems = dataRange.getRowCount() - 1; // -1 pro hlavičku
  statsSheet.getRangeByIndexes(3, 0, 1, 1).setValues([["Celkem problémů:"]]);
  statsSheet.getRangeByIndexes(3, 1, 1, 1).setValues([[totalProblems]]);

  // Formátování
  statsSheet.getRangeByIndexes(0, 0, 10, 2).getFormat().autofitColumns();

  console.log("Statistics updated");
}
