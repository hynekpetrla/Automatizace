/**
 * Office Script: Freelo Problem Logger
 *
 * Zaznamenává problémy nalezené AI analýzou úkolů z Freela do Excel souboru
 *
 * @param workbook - Excel workbook
 * @param dataJson - JSON string s Task Detail + AI Response + SubTasks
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
  taskSubtasks?: {
    subtasks: Array<unknown>;
  };
  aiResponse: {
    has_issues: boolean;
    issues: Array<{
      severity: string;
      category: string;
      description: string;
      recommendation: string;
    }>;
  };
}

function main(workbook: ExcelScript.Workbook, dataJson: string): void {
  try {
    console.log(`Received dataJson type: ${typeof dataJson}`);

    // Parse JSON string na objekt, nebo použij přímo objekt (Power Automate může poslat objekt)
    let data: CompleteData;
    if (typeof dataJson === "string") {
      console.log("Parsing JSON string...");
      data = JSON.parse(dataJson);
    } else {
      // Power Automate někdy posílá přímo objekt místo stringu
      console.log("Using object directly...");
      data = dataJson as unknown as CompleteData;
    }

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

    // Nastavit vlastní šířku sloupců (po autofitu)
    applyColumnWidths(sheet);

    console.log(`Successfully logged ${data.aiResponse.issues.length} issue(s) for task ${data.taskDetail.id}`);

  } catch (error) {
    // Lepší error handling pro debugging
    let errorMessage = "Unknown error";
    if (error instanceof Error) {
      errorMessage = `${error.name}: ${error.message}`;
      if (error.stack) {
        console.log(`Stack trace: ${error.stack}`);
      }
    } else if (typeof error === "string") {
      errorMessage = error;
    } else {
      errorMessage = JSON.stringify(error);
    }

    console.log(`Error processing data: ${errorMessage}`);
    throw new Error(`Failed to process data: ${errorMessage}`);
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
    "Název úkolu",
    "Tasklist",
    "Závažnost",
    "Kategorie",
    "Popis problému",
    "Doporučení",
    "Stav řešení",
    "Přiřazeno",
    "Projekt",
    "Task ID",
    "Link",
    "Počet výskytů",
    "Task Detail JSON",
    "SubTask Detail JSON"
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

  // Nastavit vlastní šířku sloupců
  applyColumnWidths(sheet);

  // Nastavit data validaci pro sloupec H (Stav řešení)
  applyDataValidation(sheet);

  console.log("Headers initialized");
}

/**
 * Aplikuje vlastní šířku sloupců a word wrap
 */
function applyColumnWidths(sheet: ExcelScript.Worksheet): void {
  // Sloupec B - Název úkolu
  sheet.getRange("B:B").getFormat().setColumnWidth(130);

  // Sloupec C - Tasklist
  sheet.getRange("C:C").getFormat().setColumnWidth(40);

  // Sloupec F - Popis problému
  sheet.getRange("F:F").getFormat().setColumnWidth(300);
  sheet.getRange("F:F").getFormat().setWrapText(true);

  // Sloupec G - Doporučení
  sheet.getRange("G:G").getFormat().setColumnWidth(250);
  sheet.getRange("G:G").getFormat().setWrapText(true);

  // Sloupec N - Task Detail JSON
  sheet.getRange("N:N").getFormat().setColumnWidth(80);

  // Sloupec O - SubTask Detail JSON
  sheet.getRange("O:O").getFormat().setColumnWidth(80);
}

/**
 * Aplikuje data validaci na sloupec H (Stav řešení)
 */
function applyDataValidation(sheet: ExcelScript.Worksheet): void {
  // Získat celý sloupec H (od řádku 2 dolů, přeskočit hlavičku)
  const validationRange = sheet.getRange("H:H");

  // Vytvořit list validation rule
  const validationRule: ExcelScript.ListDataValidation = {
    inCellDropDown: true,
    source: "='db'!$A$1:$A$10"
  };

  // Aplikovat validaci
  const dataValidation = validationRange.getDataValidation();
  dataValidation.setRule({
    list: validationRule
  });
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
  const taskDetailJson = JSON.stringify(data.taskDetail);
  const subtaskDetailJson = data.taskSubtasks ? JSON.stringify(data.taskSubtasks) : "{}";

  data.aiResponse.issues.forEach((issue) => {
    const taskLink = `https://app.freelo.io/task/${taskId}`;

    // Zkontrolovat duplicity
    const existingRow = findDuplicateRow(sheet, taskId, issue.category, issue.description);

    if (existingRow !== -1) {
      // Našli jsme duplicitu
      const statusCell = sheet.getRangeByIndexes(existingRow, 7, 1, 1);
      const statusValue = statusCell.getValue();
      const status = typeof statusValue === "string" ? statusValue : "";

      if (status === "Ignor") {
        console.log(`Skipping ignored duplicate: Task ${taskId}, Category ${issue.category}`);
        return;
      }

      if (status === "Done") {
        console.log(`Re-adding Done task (not actually resolved): Task ${taskId}, Category ${issue.category}`);
        // Přidat jako nový řádek
        addNewProblemRow(sheet, taskId, taskName, projectName, projectId, tasklistName, workerName, issue, taskLink, taskDetailJson, subtaskDetailJson);
      } else {
        // Zvýšit počítadlo výskytů
        incrementOccurrenceCount(sheet, existingRow);
        console.log(`Incremented occurrence count for: Task ${taskId}, Category ${issue.category}`);
      }
    } else {
      // Nová položka
      addNewProblemRow(sheet, taskId, taskName, projectName, projectId, tasklistName, workerName, issue, taskLink, taskDetailJson, subtaskDetailJson);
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
    const rowTaskId = values[i][10]; // Sloupec K (Task ID)
    const rowCategory = values[i][4]; // Sloupec E (Kategorie)
    const rowDescription = values[i][5]; // Sloupec F (Popis problému)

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
  const countCell = sheet.getRangeByIndexes(row, 12, 1, 1); // Sloupec M (Počet výskytů)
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
  issue: { severity: string; category: string; description: string; recommendation: string },
  taskLink: string,
  taskDetailJson: string,
  subtaskDetailJson: string
): void {
  const usedRange = sheet.getUsedRange();
  const lastRow = usedRange ? usedRange.getRowCount() : 1;

  const rowData = [
    formatCurrentDateTime(),
    taskName,
    tasklistName,
    translateSeverity(issue.severity),
    translateCategory(issue.category),
    issue.description,
    issue.recommendation,
    "New",
    workerName,
    projectName,
    taskId,
    taskLink,
    1,
    taskDetailJson,
    subtaskDetailJson
  ];

  // Zapsat data do řádku
  const dataRange = sheet.getRangeByIndexes(lastRow, 0, 1, rowData.length);
  dataRange.setValues([rowData]);

  // Formátování závažnosti s barvou
  applySeverityFormatting(sheet, lastRow, issue.severity);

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
  const severityCell = sheet.getRangeByIndexes(row, 3, 1, 1);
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
  const linkCell = sheet.getRangeByIndexes(row, 11, 1, 1);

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
  const categoryCell = sheet.getRangeByIndexes(row, 4, 1, 1);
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
