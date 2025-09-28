// Office Script pro Power Automate - přijímá data z Freelo API
// Power Automate flow musí volat Freelo API a předat data tomuto scriptu

interface FreeloTask {
  id: number;
  name: string;
  date_add: string;
  date_edited_at: string;
  due_date?: string;
  due_date_end?: string;
  tasklist?: {
    id: number;
    name: string;
  };
  project?: {
    id: number;
    name: string;
  };
}

interface PowerAutomateInput {
  tasks: FreeloTask[];
  currentPage: number;
  totalPages: number;
}

const EXCLUDED_TODOLISTS = ["9. Zrušené a zamítnuté projekty", "7. Plánované projekty_XXX"];

function main(workbook: ExcelScript.Workbook, data: PowerAutomateInput): void {
  console.log(`Processing page ${data.currentPage + 1} of ${data.totalPages + 1}`);
  console.log(`Received ${data.tasks.length} tasks`);

  // Get or create worksheet
  let worksheet = workbook.getWorksheet("Freelo db");
  if (!worksheet) {
    worksheet = workbook.addWorksheet("Freelo db");
    setupWorksheet(worksheet);
  }

  // On first page, clear existing data
  if (data.currentPage === 0) {
    clearWorksheetData(worksheet);
    setupWorksheet(worksheet);
  }

  // Filter and process tasks
  const filteredTasks = data.tasks.filter((task: FreeloTask) => {
    if (!task.tasklist || !task.tasklist.name) return true;
    return !EXCLUDED_TODOLISTS.includes(task.tasklist.name);
  });

  console.log(`After filtering: ${filteredTasks.length} tasks`);

  if (filteredTasks.length === 0) {
    console.log("No tasks to add after filtering");
    return;
  }

  // Process and append data
  const excelData = processTasksData(filteredTasks);
  appendDataToExcel(worksheet, excelData);

  // Add summary on last page
  if (data.currentPage === data.totalPages) {
    addSummaryInfo(worksheet);
  }

  console.log(`Successfully added ${excelData.length} tasks to Excel`);
}

// Setup worksheet headers and formatting
function setupWorksheet(worksheet: ExcelScript.Worksheet): void {
  // Set up headers
  const headers = ["ID", "Datum aktualizace", "ToDo list", "Název", "Termín", "Plánované spuštění"];
  const headerRow = worksheet.getRange("A1:F1");
  headerRow.setValues([headers]);
  headerRow.getFormat().getFill().setColor("#4472C4");
  headerRow.getFormat().getFont().setColor("white");
  headerRow.getFormat().getFont().setBold(true);
}

// Clear existing data except headers
function clearWorksheetData(worksheet: ExcelScript.Worksheet): void {
  const range = worksheet.getUsedRange();
  if (range) {
    const rowCount = range.getRowCount();
    if (rowCount > 1) {
      worksheet.getRange(`A2:F${rowCount}`).clear();
    }
  }
}

// Process tasks data for Excel
function processTasksData(tasks: FreeloTask[]): (string | number)[][] {
  const excelData: (string | number)[][] = [];

  tasks.forEach((task: FreeloTask) => {
    const row: (string | number)[] = [
      task.id || "",
      formatDate(task.date_edited_at || task.date_add || ""),
      task.tasklist ? task.tasklist.name || "" : "",
      task.name || "",
      formatDueDate(task.due_date || "", task.due_date_end || ""),
      task.due_date ? new Date(task.due_date).toLocaleDateString("cs-CZ") : ""
    ];
    excelData.push(row);
  });

  return excelData;
}

// Append data to Excel
function appendDataToExcel(worksheet: ExcelScript.Worksheet, excelData: (string | number)[][]): void {
  if (excelData.length === 0) return;

  // Find the last row with data
  const usedRange = worksheet.getUsedRange();
  let startRow = 2; // Default if no data

  if (usedRange) {
    startRow = usedRange.getRowCount() + 1;
  }

  // Write data
  const dataRange = worksheet.getRange(`A${startRow}:F${startRow + excelData.length - 1}`);
  dataRange.setValues(excelData);
  dataRange.getFormat().autofitColumns();
}

// Add summary information
function addSummaryInfo(worksheet: ExcelScript.Worksheet): void {
  const usedRange = worksheet.getUsedRange();
  const taskCount = usedRange ? usedRange.getRowCount() - 1 : 0; // Subtract header row

  const summaryRange: ExcelScript.Range = worksheet.getRange(`H1:I3`);
  const summaryData: (string | number)[][] = [
    ["Celkem úkolů:", taskCount],
    ["Aktualizace:", new Date().toLocaleString("cs-CZ")],
    ["Filtrováno:", EXCLUDED_TODOLISTS.join(", ")]
  ];
  summaryRange.setValues(summaryData);
  summaryRange.getFormat().getFont().setBold(true);
}

// Format date for Excel
function formatDate(dateString: string): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("cs-CZ") + " " + date.toLocaleTimeString("cs-CZ", { hour: '2-digit', minute: '2-digit' });
  } catch (error) {
    return dateString;
  }
}

// Format due date
function formatDueDate(dueDateString: string, dueDateEndString: string): string {
  if (!dueDateString) return "";
  try {
    const startDate = new Date(dueDateString);
    let result = startDate.toLocaleDateString("cs-CZ");

    if (dueDateEndString) {
      const endDate = new Date(dueDateEndString);
      const endDateStr = endDate.toLocaleDateString("cs-CZ");
      if (result !== endDateStr) {
        result += " - " + endDateStr;
      }
    }

    return result;
  } catch (error) {
    return dueDateString;
  }
}