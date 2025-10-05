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

function main(workbook: ExcelScript.Workbook, dataJson: string): void {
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
    "Počet výskytů",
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
  const taskId = data.taskDetail.id;
  const taskName = data.taskDetail.name;
  const projectName = data.taskDetail.project.name;
  const projectId = data.taskDetail.project.id;
  const tasklistName = data.taskDetail.tasklist.name;
  const workerName = data.taskDetail.worker?.fullname || "Nepřiřazeno";
  const severity = data.aiResponse.severity;

  data.aiResponse.issues.forEach((issue) => {
    const taskLink = `https://app.freelo.io/task/${taskId}`;

    // Zkontrolovat duplicity
    const existingRow = findDuplicateRow(sheet, taskId, issue.category, issue.description);

    if (existingRow !== -1) {
      // Našli jsme duplicitu
      const statusCell = sheet.getRangeByIndexes(existingRow, 12, 1, 1);
      const statusValue = statusCell.getValue();
      const status = typeof statusValue === "string" ? statusValue : "";

      if (status === "Ignor") {
        console.log(`Skipping ignored duplicate: Task ${taskId}, Category ${issue.category}`);
        return;
      }

      if (status === "Done") {
        console.log(`Re-adding Done task (not actually resolved): Task ${taskId}, Category ${issue.category}`);
        // Přidat jako nový řádek
        addNewProblemRow(sheet, taskId, taskName, projectName, projectId, tasklistName, workerName, severity, issue, taskLink);
      } else {
        // Zvýšit počítadlo výskytů
        incrementOccurrenceCount(sheet, existingRow);
        console.log(`Incremented occurrence count for: Task ${taskId}, Category ${issue.category}`);
      }
    } else {
      // Nová položka
      addNewProblemRow(sheet, taskId, taskName, projectName, projectId, tasklistName, workerName, severity, issue, taskLink);
    }
  });
}

/**
 * Hledá duplicitní řádek podle Task ID, Kategorie a Popisu
 */
function findDuplicateRow(sheet: ExcelScript.Worksheet, taskId: number, category: string, description: string): number {
  const usedRange = sheet.getUsedRange();
  if (!usedRange || usedRange.getRowCount() <= 1) {
    return -1; // Pouze hlavička nebo prázdný list
  }

  const values = usedRange.getValues();
  const translatedCategory = translateCategory(category);

  // Začít od řádku 1 (přeskočit hlavičku)
  for (let i = 1; i < values.length; i++) {
    const rowTaskId = values[i][1]; // Sloupec B (Task ID)
    const rowCategory = values[i][7]; // Sloupec H (Kategorie)
    const rowDescription = values[i][8]; // Sloupec I (Popis problému)

    if (rowTaskId === taskId && rowCategory === translatedCategory && rowDescription === description) {
      return i; // Vrátit index řádku
    }
  }

  return -1; // Duplicita nenalezena
}

/**
 * Zvýší počítadlo výskytů u existujícího řádku
 */
function incrementOccurrenceCount(sheet: ExcelScript.Worksheet, row: number): void {
  const countCell = sheet.getRangeByIndexes(row, 11, 1, 1); // Sloupec L (Počet výskytů)
  const currentValue = countCell.getValue();

  let newCount = 1;
  if (typeof currentValue === "number") {
    newCount = currentValue + 1;
  } else if (typeof currentValue === "string" && currentValue !== "") {
    const parsed = parseInt(currentValue, 10);
    newCount = isNaN(parsed) ? 1 : parsed + 1;
  }

  countCell.setValue(newCount);

  // Aktualizovat datum detekce
  const dateCell = sheet.getRangeByIndexes(row, 0, 1, 1);
  dateCell.setValue(formatCurrentDateTime());
}

/**
 * Přidá nový řádek s problémem
 */
function addNewProblemRow(
  sheet: ExcelScript.Worksheet,
  taskId: number,
  taskName: string,
  projectName: string,
  projectId: number,
  tasklistName: string,
  workerName: string,
  severity: string,
  issue: { category: string; description: string; recommendation: string },
  taskLink: string
): void {
  const usedRange = sheet.getUsedRange();
  const lastRow = usedRange ? usedRange.getRowCount() : 1;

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
    1,
    "New"
  ];

  // Zapsat data do řádku
  const dataRange = sheet.getRangeByIndexes(lastRow, 0, 1, rowData.length);
  dataRange.setValues([rowData]);

  // Formátování závažnosti s barvou
  applySeverityFormatting(sheet, lastRow, severity);

  // Formátování linku jako hyperlink
  formatLinkColumn(sheet, lastRow, taskLink);

  // Formátování kategorie
  formatCategoryColumn(sheet, lastRow, issue.category);

  console.log(`Added row ${lastRow + 1}: ${issue.category} - ${issue.description}`);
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
