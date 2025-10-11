// Freelo API configuration
const PROJECT_ID = 520016;
const FREELO_API_BASE = "https://api.freelo.io/v1";

// TODO: Vyplňte své Freelo přihlašovací údaje
const FREELO_EMAIL = "petrla@sabservis.cz";  // Váš email pro přihlášení do Freelo
const FREELO_API_KEY = "FbdalK5fngLMYmJJkCsTIOzX1WR96QlHUV9RcmyDKtV"; // API klíč z https://app.freelo.io/profil/nastaveni

async function main(workbook: ExcelScript.Workbook) {
  // Get or create worksheet
  const worksheet = workbook.getWorksheet("Freelo Úkoly - Přehled");
  let targetSheet: ExcelScript.Worksheet;

  if (!worksheet) {
    targetSheet = workbook.addWorksheet("Freelo Úkoly - Přehled");
  } else {
    targetSheet = worksheet;
  }

  // Setup worksheet
  setupWorksheet(targetSheet);

  // Collect all tasks from project
  const allTasks: FreeloTaskDetail[] = await collectProjectTasks();
  console.log(`Total tasks collected: ${allTasks.length}`);

  if (allTasks.length === 0) {
    console.log("No tasks found");
    return;
  }

  // Process and write data
  const excelData = await processTasksWithSummary(allTasks);
  writeDataToExcel(targetSheet, excelData);

  // Add summary info
  addSummaryInfo(targetSheet, allTasks.length);

  console.log(`Successfully loaded ${excelData.length} tasks into Excel`);
}

// Utility function for Base64 encoding
function base64Encode(text: string): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  let i = 0;

  while (i < text.length) {
    const a = text.charCodeAt(i++);
    const b = i < text.length ? text.charCodeAt(i++) : 0;
    const c = i < text.length ? text.charCodeAt(i++) : 0;

    const bitmap = (a << 16) | (b << 8) | c;

    result += chars.charAt((bitmap >> 18) & 63);
    result += chars.charAt((bitmap >> 12) & 63);
    result += i - 2 < text.length ? chars.charAt((bitmap >> 6) & 63) : '=';
    result += i - 1 < text.length ? chars.charAt(bitmap & 63) : '=';
  }

  return result;
}

// Utility function for sleep
function sleep(milliseconds: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, milliseconds);
  });
}

// Function to format date for Excel
function formatDate(dateString: string): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("cs-CZ") + " " + date.toLocaleTimeString("cs-CZ", { hour: '2-digit', minute: '2-digit' });
  } catch (error) {
    return dateString;
  }
}

// Function to format due date
function formatDueDate(dueDateString: string, dueDateEndString: string): string {
  const dateToUse = dueDateString || dueDateEndString;
  if (!dateToUse) return "";

  try {
    const date = new Date(dateToUse);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  } catch (error) {
    return "";
  }
}

// Strip HTML tags from content
function stripHtml(html: string): string {
  if (!html) return "";
  // Remove HTML tags
  let text = html.replace(/<[^>]*>/g, '');
  // Decode HTML entities
  text = text.replace(/&nbsp;/g, ' ');
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&quot;/g, '"');
  // Clean up extra whitespace
  text = text.replace(/\s+/g, ' ').trim();
  return text;
}

// Interfaces
interface FreeloApiResponse {
  total: number;
  count: number;
  page: number;
  per_page: number;
  data: {
    tasks: FreeloTask[];
  };
}

interface FreeloTask {
  id: number;
  name: string;
  date_add: string;
  date_edited_at: string;
  due_date?: string;
  due_date_end?: string;
  parent_task_id?: number | null;
  count_comments: number;
  tasklist?: {
    id: number;
    name: string;
  };
  project?: {
    id: number;
    name: string;
  };
}

interface FreeloTaskDetail {
  id: number;
  name: string;
  date_add: string;
  date_edited_at: string;
  due_date?: string;
  due_date_end?: string;
  parent_task_id?: number | null;
  tasklist?: {
    id: number;
    name: string;
  };
  project?: {
    id: number;
    name: string;
  };
  comments?: Array<{
    id: number;
    content: string;
    date_add: string;
    author: {
      id: number;
      fullname: string;
    };
    is_description: boolean;
  }>;
  worker?: {
    id: number;
    fullname: string;
  };
  priority_enum?: string;
  state?: {
    id: number;
    state: string;
  };
}

// Function to make API calls directly to Freelo
async function makeApiCall(url: string, pageNumber: number): Promise<FreeloApiResponse | null> {
  try {
    // Create Basic Auth header
    const authString = `${FREELO_EMAIL}:${FREELO_API_KEY}`;
    const authHeader = `Basic ${base64Encode(authString)}`;

    const fetchResult = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": authHeader,
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "OfficeScriptsFreeloLoader/1.0"
      }
    });

    if (!fetchResult.ok) {
      console.log(`Freelo API call failed with status ${fetchResult.status}: ${fetchResult.statusText}`);
      try {
        const errorText = await fetchResult.text();
        console.log(`Error response body: ${errorText}`);
      } catch (e) {
        console.log("Could not read error response body");
      }
      return null;
    }

    const responseText = await fetchResult.text();

    if (!responseText || responseText.trim() === "" || responseText.length === 0) {
      console.log("ERROR: Empty response from Freelo API");
      return null;
    }

    let jsonData: FreeloApiResponse;
    try {
      jsonData = JSON.parse(responseText) as FreeloApiResponse;
    } catch (parseError) {
      console.log(`JSON parse error: ${parseError}`);
      return null;
    }

    if (jsonData.data && jsonData.data.tasks) {
      return jsonData;
    }

    return null;
  } catch (error) {
    console.log(`API call failed: ${(error as Error).message}`);
    return null;
  }
}

// Function to get task detail with comments
async function getTaskDetail(taskId: number): Promise<FreeloTaskDetail | null> {
  try {
    const url = `${FREELO_API_BASE}/task/${taskId}`;

    // Create Basic Auth header
    const authString = `${FREELO_EMAIL}:${FREELO_API_KEY}`;
    const authHeader = `Basic ${base64Encode(authString)}`;

    const fetchResult = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": authHeader,
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "OfficeScriptsFreeloLoader/1.0"
      }
    });

    if (!fetchResult.ok) {
      console.log(`Failed to get task detail for task ${taskId}`);
      return null;
    }

    const responseText = await fetchResult.text();
    if (!responseText) return null;

    let taskDetail: FreeloTaskDetail;
    try {
      taskDetail = JSON.parse(responseText) as FreeloTaskDetail;
      return taskDetail;
    } catch (parseError) {
      console.log(`Failed to parse task detail for task ${taskId}`);
      return null;
    }
  } catch (error) {
    console.log(`Error getting task detail for task ${taskId}: ${(error as Error).message}`);
    return null;
  }
}

// Collect all tasks from project
async function collectProjectTasks(): Promise<FreeloTaskDetail[]> {
  const allTasks: FreeloTaskDetail[] = [];
  let currentPage = 0;
  let hasMorePages = true;

  console.log(`Starting to fetch tasks from project ${PROJECT_ID}...`);

  while (hasMorePages) {
    const url = `${FREELO_API_BASE}/all-tasks?state_id=1&projects_ids[]=${PROJECT_ID}&p=${currentPage}`;
    const response: FreeloApiResponse | null = await makeApiCall(url, currentPage);

    if (!response || !response.data || !response.data.tasks) {
      break;
    }

    const tasks: FreeloTask[] = response.data.tasks;

    if (tasks.length === 0) {
      hasMorePages = false;
      break;
    }

    // Filter only main tasks (not subtasks)
    const mainTasks = tasks.filter((task: FreeloTask) =>
      task.hasOwnProperty('parent_task_id') && task.parent_task_id === null
    );

    console.log(`Page ${currentPage}: ${mainTasks.length}/${tasks.length} main tasks`);

    // Get detailed information for each task
    for (const task of mainTasks) {
      console.log(`Fetching details for task ${task.id}...`);
      const taskDetail = await getTaskDetail(task.id);
      if (taskDetail) {
        allTasks.push(taskDetail);
      }
      // Small delay to avoid rate limiting (max 25 requests per minute)
      await sleep(2500);
    }

    // Check if there are more pages
    if (response.page !== undefined && response.total !== undefined && response.per_page !== undefined) {
      const totalPages = Math.ceil(response.total / response.per_page);
      if (response.page < totalPages - 1) {
        currentPage++;
      } else {
        hasMorePages = false;
      }
    } else {
      hasMorePages = false;
    }

    await sleep(2500);
  }

  return allTasks;
}

// Generate summary for task
function generateTaskSummary(task: FreeloTaskDetail): string {
  let summary = "";

  // Task name
  summary += `Úkol: ${task.name}\n\n`;

  // Worker assignment
  if (task.worker) {
    summary += `Přiřazeno: ${task.worker.fullname}\n`;
  }

  // Priority
  if (task.priority_enum) {
    const priority = task.priority_enum === 'h' ? 'Vysoká' :
                    task.priority_enum === 'm' ? 'Střední' : 'Nízká';
    summary += `Priorita: ${priority}\n`;
  }

  summary += "\n";

  // Description (first comment with is_description flag)
  if (task.comments && task.comments.length > 0) {
    const description = task.comments.find(c => c.is_description);
    if (description) {
      const cleanContent = stripHtml(description.content);
      if (cleanContent) {
        summary += `Popis:\n${cleanContent}\n\n`;
      }
    }

    // Other comments
    const otherComments = task.comments.filter(c => !c.is_description);
    if (otherComments.length > 0) {
      summary += `Komentáře (${otherComments.length}):\n`;
      otherComments.forEach((comment, index) => {
        const cleanContent = stripHtml(comment.content);
        if (cleanContent) {
          summary += `${index + 1}. ${comment.author.fullname} (${formatDate(comment.date_add)}):\n${cleanContent}\n\n`;
        }
      });
    }
  }

  return summary.trim();
}

// Setup worksheet
function setupWorksheet(worksheet: ExcelScript.Worksheet): void {
  const range = worksheet.getUsedRange();
  if (range) {
    const rowCount = range.getRowCount();
    if (rowCount > 1) {
      worksheet.getRange(`A2:G${rowCount}`).clear();
    }
  }

  const headers = ["ID", "ToDo list", "Název úkolu", "Termín", "Stav", "Přiřazeno", "Shrnutí"];
  const headerRow = worksheet.getRange("A1:G1");
  headerRow.setValues([headers]);
  headerRow.getFormat().getFill().setColor("#4472C4");
  headerRow.getFormat().getFont().setColor("white");
  headerRow.getFormat().getFont().setBold(true);
}

// Process tasks with summary
async function processTasksWithSummary(allTasks: FreeloTaskDetail[]): Promise<(string | number)[][]> {
  const excelData: (string | number)[][] = [];

  allTasks.forEach((task: FreeloTaskDetail) => {
    const summary = generateTaskSummary(task);
    const state = task.state ? task.state.state : "";
    const worker = task.worker ? task.worker.fullname : "";

    const row: (string | number)[] = [
      task.id || "",
      task.tasklist ? task.tasklist.name || "" : "",
      task.name || "",
      formatDueDate(task.due_date || "", task.due_date_end || ""),
      state,
      worker,
      summary
    ];
    excelData.push(row);
  });

  return excelData;
}

// Write data to Excel
function writeDataToExcel(worksheet: ExcelScript.Worksheet, excelData: (string | number)[][]): void {
  if (excelData.length > 0) {
    const dataRange = worksheet.getRange(`A2:G${excelData.length + 1}`);
    dataRange.setValues(excelData);

    // Auto-fit columns
    dataRange.getFormat().autofitColumns();

    // Set wrap text for summary column
    const summaryColumn = worksheet.getRange(`G2:G${excelData.length + 1}`);
    summaryColumn.getFormat().setWrapText(true);

    // Set column widths
    worksheet.getRange("A:A").getFormat().setColumnWidth(60);  // ID
    worksheet.getRange("B:B").getFormat().setColumnWidth(150); // ToDo list
    worksheet.getRange("C:C").getFormat().setColumnWidth(200); // Název
    worksheet.getRange("D:D").getFormat().setColumnWidth(80);  // Termín
    worksheet.getRange("E:E").getFormat().setColumnWidth(80);  // Stav
    worksheet.getRange("F:F").getFormat().setColumnWidth(120); // Přiřazeno
    worksheet.getRange("G:G").getFormat().setColumnWidth(400); // Shrnutí
  }
}

// Add summary info
function addSummaryInfo(worksheet: ExcelScript.Worksheet, taskCount: number): void {
  const summaryRange: ExcelScript.Range = worksheet.getRange(`I1:J3`);
  const summaryData: (string | number)[][] = [
    ["Celkem úkolů:", taskCount],
    ["Aktualizace:", new Date().toLocaleString("cs-CZ")],
    ["Projekt ID:", PROJECT_ID]
  ];
  summaryRange.setValues(summaryData);
  summaryRange.getFormat().getFont().setBold(true);
}
