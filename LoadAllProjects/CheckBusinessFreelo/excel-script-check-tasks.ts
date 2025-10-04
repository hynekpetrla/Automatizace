/**
 * Office Script: Freelo Problem Logger
 *
 * Zaznamenává problémy nalezené AI analýzou úkolů z Freela do Excel souboru
 *
 * @param workbook - Excel workbook
 * @param dataJson - JSON string s Task Detail + AI Response
 */

interface CompleteData {
  taskDetail: {
    id: number;
    name: string;
    project: {
      id: number;
      name: string;
    };
    tasklist: {
      name: string;
    };
    worker?: {
      fullname: string;
    };
  };
  aiResponse: {
    has_issues: boolean;
    severity: string;
    issues: Array<{
      category: string;
      description: string;
      recommendation: string;
    }>;
  };
}

function main(workbook: ExcelScript.Workbook, dataJson: string) {
  try {
    // Parse JSON string na objekt
    const data: CompleteData = JSON.parse(dataJson);

    console.log(`Processing task ${data.taskDetail.id}: ${data.taskDetail.name}`);

    // Pokud AI nenašla problémy, nic nezapisuj
    if (!data.aiResponse.has_issues || data.aiResponse.issues.length === 0) {
      console.log(`No issues found for task ${data.taskDetail.id}`);
      return;
    }

    // Získat nebo vytvořit list "FreeloProblemy"
    const sheet = getOrCreateSheet(workbook, "FreeloProblemy");

    // Inicializovat hlavičky pokud list je prázdný
    initializeHeaders(sheet);

    // Přidat řádky pro každý problém
    addProblems(sheet, data);

    // Auto-fit sloupce pro lepší čitelnost
    const usedRange = sheet.getUsedRange();
    if (usedRange) {
      usedRange.getFormat().autofitColumns();
    }

    console.log(`Successfully logged ${data.aiResponse.issues.length} issue(s) for task ${data.taskDetail.id}`);

  } catch (error) {
    console.log(`Error processing data: ${error}`);
    throw new Error(`Failed to process data: ${error}`);
  }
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
function addProblems(sheet: ExcelScript.Worksheet, data: CompleteData): void {
  const usedRange = sheet.getUsedRange();
  const lastRow = usedRange ? usedRange.getRowCount() : 1;

  const taskId = data.taskDetail.id;
  const taskName = data.taskDetail.name;
  const projectName = data.taskDetail.project.name;
  const projectId = data.taskDetail.project.id;
  const tasklistName = data.taskDetail.tasklist.name;
  const workerName = data.taskDetail.worker?.fullname || "Nepřiřazeno";
  const severity = data.aiResponse.severity;

  data.aiResponse.issues.forEach((issue, index) => {
    const row = lastRow + index;
    const taskLink = `https://app.freelo.io/project/${projectId}/task/${taskId}`;

    const rowData = [
      formatCurrentDateTime(),
      taskId,
      taskName,
      projectName,
      tasklistName,
      workerName,
      translateSeverity(severity),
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
    applySeverityFormatting(sheet, row, severity);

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
    "povinná_pole": "Povinná pole",
    "workflow": "Workflow",
    "specifická_agenda": "Specifická agenda",
    "předávání": "Předávání",
    "integrace": "Integrace",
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
  const categoryLower = category.toLowerCase();

  if (categoryLower === "chybějící_informace" || categoryLower === "povinná_pole") {
    format.getFill().setColor("#FFE6E6"); // Světle červená
  } else if (categoryLower === "komunikace") {
    format.getFill().setColor("#E6F3FF"); // Světle modrá
  } else if (categoryLower === "nestandardnost") {
    format.getFill().setColor("#FFF4E6"); // Světle oranžová
  } else if (categoryLower === "nekonzistence") {
    format.getFill().setColor("#F3E6FF"); // Světle fialová
  } else if (categoryLower === "workflow") {
    format.getFill().setColor("#FFF9E6"); // Světle béžová
  } else if (categoryLower === "specifická_agenda") {
    format.getFill().setColor("#E6FFED"); // Světle zelená
  } else if (categoryLower === "předávání") {
    format.getFill().setColor("#FFE6F0"); // Světle růžová
  } else if (categoryLower === "integrace") {
    format.getFill().setColor("#F0E6FF"); // Světle fialovo-modrá
  }
}
