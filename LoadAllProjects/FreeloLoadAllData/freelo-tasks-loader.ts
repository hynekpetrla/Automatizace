// Freelo API credentials and configuration
const FREELO_KEY = "FbdalK5fngLMYmJJkCsTIOzX1WR96QlHUV9RcmyDKtV";
const FREELO_EMAIL = "petrla@sabservis.cz";
const PROJECT_IDS = [60686, 282320];
const EXCLUDED_TODOLISTS = ["9. Zrušené a zamítnuté projekty", "7. Plánované projekty_XXX"];

// Power Automate Flow URL
const POWER_AUTOMATE_URL = "https://default5dfefe86a068414684f6b1fcde566b.37.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/092f93d3159e4f6e89a17068b8220f3e/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=p_mLKby1snaN_vtk5ZnXkWEApRX4dL6U9TI9VG66d00";


async function main(workbook: ExcelScript.Workbook) {

  // Get or create worksheet
  const worksheet = workbook.getWorksheet("Freelo db");
  if (!worksheet) {
    console.log("Sheet Freelo db neexistuje");
    return;
  }

  // Setup worksheet
  setupWorksheet(worksheet);

  // Collect all tasks
  const allTasks: FreeloTask[] = await collectAllTasks();
  console.log(`Total tasks collected: ${allTasks.length}`);

  if (allTasks.length === 0) {
    console.log("No tasks found");
    return;
  }

  // Process and write data
  const excelData = processTasksData(allTasks);
  writeDataToExcel(worksheet, excelData);

  // Add summary
  addSummaryInfo(worksheet, allTasks.length);

  console.log(`Successfully loaded ${excelData.length} tasks into Excel`);
}

// Utility functions for Office Scripts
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

// Function to format due date - updated logic
function formatDueDate(dueDateString: string, dueDateEndString: string): string {
  // Implement logic: if due_date is not null, use due_date; otherwise use due_date_end
  const dateToUse = dueDateString || dueDateEndString;

  if (!dateToUse) return "";

  try {
    const date = new Date(dateToUse);
    // Format as DD.MM.YYYY
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}.${month}.${year}`;
  } catch (error) {
    return "";
  }
}

// Function to get custom field value by name
function getCustomFieldValue(task: FreeloTask, fieldName: string): string {
  if (!task.custom_fields) return "";

  const field = task.custom_fields.find(f => f.name === fieldName);
  if (!field || !field.value) return "";

  // Check if the value looks like a date (YYYY-MM-DD format)
  if (/^\d{4}-\d{2}-\d{2}$/.test(field.value)) {
    try {
      const [year, month, day] = field.value.split('-');
      return `${day}.${month}.${year}`;
    } catch (error) {
      return field.value;
    }
  }

  return field.value;
}

// Interface for Freelo API response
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
  tasklist?: {
    id: number;
    name: string;
  };
  project?: {
    id: number;
    name: string;
  };
  custom_fields?: Array<{
    field_uuid: string;
    custom_fields_types_uuid: string;
    project_id: number;
    name: string;
    priority: number;
    field_date_add: string;
    value_uuid: string;
    value_author_id: number;
    value: string;
    value_date_add: string;
    value_date_edited_at: string | null;
  }>;
}


// Function to make API calls via Power Automate proxy
async function makeApiCall(url: string, pageNumber: number): Promise<FreeloApiResponse | null> {
  try {
    // Prepare payload for Power Automate
    const payload = {
      url: url,
      page: pageNumber
    };

    const fetchResult = await fetch(POWER_AUTOMATE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "*/*",
        "User-Agent": "OfficeScriptsFreeloLoader/1.0",
        "Connection": "keep-alive"
      },
      body: JSON.stringify(payload)
    });


    if (!fetchResult.ok) {
      console.log(`Power Automate call failed with status ${fetchResult.status}: ${fetchResult.statusText}`);
      // Try to read response body for more details
      try {
        const errorText = await fetchResult.text();
        console.log(`Error response body: ${errorText}`);
      } catch (e) {
        console.log("Could not read error response body");
      }
      return null;
    }

    // Try to read response text first
    const responseText = await fetchResult.text();

    // Check if response body has content
    if (!responseText || responseText.trim() === "" || responseText.length === 0) {
      console.log("ERROR: Empty response from Power Automate (body length: 0)");
      return null;
    }

    console.log(`Response body length: ${responseText.length} characters`);

    // Try to parse JSON
    let jsonData: FreeloApiResponse | { body?: string | FreeloApiResponse } | null;
    try {
      jsonData = JSON.parse(responseText) as FreeloApiResponse | { body?: string | FreeloApiResponse };
    } catch (parseError) {
      console.log(`JSON parse error: ${parseError}`);
      console.log(`Response text: ${responseText}`);
      return null;
    }

    // Check if the response is wrapped or direct
    const apiResponse = jsonData as FreeloApiResponse;
    if (apiResponse.data && apiResponse.data.tasks) {
      // Successfully parsed JSON
    } else {
      // Try to handle wrapped response from Power Automate
      const wrappedResponse = jsonData as { body?: string | FreeloApiResponse };
      if (wrappedResponse.body) {
        try {
          const nestedData: FreeloApiResponse = typeof wrappedResponse.body === 'string'
            ? JSON.parse(wrappedResponse.body) as FreeloApiResponse
            : wrappedResponse.body as FreeloApiResponse;
          if (nestedData.data && nestedData.data.tasks) {
            jsonData = nestedData;
          }
        } catch (nestedError) {
          console.log("Could not parse nested body");
        }
      }
    }

    return jsonData as FreeloApiResponse;
  } catch (error) {
    console.log(`API call failed: ${(error as Error).message}`);
    return null;
  }
}

// Collect all tasks from all pages
async function collectAllTasks(): Promise<FreeloTask[]> {
  const allTasks: FreeloTask[] = [];
  let currentPage: number = 0;
  let hasMorePages: boolean = true;

  console.log("Starting to fetch tasks from Freelo API...");

  while (hasMorePages) {
    // Build URL with project IDs and pagination
    let projectParams: string = "";
    for (let i = 0; i < PROJECT_IDS.length; i++) {
      if (i > 0) projectParams += "&";
      projectParams += `projects_ids[]=${PROJECT_IDS[i]}`;
    }
    const url: string = `https://api.freelo.io/v1/all-tasks?state_id=1&${projectParams}&p=${currentPage}`;

    const response: FreeloApiResponse | null = await makeApiCall(url, currentPage);

    if (!response || !response.data || !response.data.tasks) {
      break;
    }

    const tasks: FreeloTask[] = response.data.tasks;

    if (tasks.length === 0) {
      hasMorePages = false;
      break;
    }

    // Filter tasks to only include those with parent_task_id: null
    const filteredTasks: FreeloTask[] = tasks.filter((task: FreeloTask) => {
      // First check if task has parent_task_id property and it's null
      if (task.hasOwnProperty('parent_task_id') && task.parent_task_id === null) {
        // Also filter out excluded todo lists
        if (!task.tasklist || !task.tasklist.name) return true;
        return !EXCLUDED_TODOLISTS.includes(task.tasklist.name);
      }
      return false;
    });

    allTasks.push(...filteredTasks);
    console.log(`Page ${currentPage}: ${filteredTasks.length}/${tasks.length} tasks`);

    // Check if there are more pages - updated for new API format
    if (response.page !== undefined && response.total !== undefined && response.per_page !== undefined) {
      const totalPages = Math.ceil(response.total / response.per_page);
      if (response.page < totalPages - 1) {  // API pages are 0-indexed
        currentPage++;
      } else {
        hasMorePages = false;
      }
    } else {
      hasMorePages = false;
    }

    // Add a small delay to avoid hitting rate limits
    await sleep(100);
  }

  return allTasks;
}

// Setup worksheet headers and formatting
function setupWorksheet(worksheet: ExcelScript.Worksheet): void {
  // Clear existing data except headers
  const range = worksheet.getUsedRange();
  if (range) {
    const rowCount = range.getRowCount();
    if (rowCount > 1) {
      worksheet.getRange(`A2:F${rowCount}`).clear();
    }
  }

  // Set up headers
  const headers = ["ID", "Datum aktualizace", "ToDo list", "Název", "Termín", "Plánované spuštění"];
  const headerRow = worksheet.getRange("A1:F1");
  headerRow.setValues([headers]);
  headerRow.getFormat().getFill().setColor("#4472C4");
  headerRow.getFormat().getFont().setColor("white");
  headerRow.getFormat().getFont().setBold(true);
}

// Process tasks data for Excel
function processTasksData(allTasks: FreeloTask[]): (string | number)[][] {
  const excelData: (string | number)[][] = [];

  allTasks.forEach((task: FreeloTask) => {
    const row: (string | number)[] = [
      task.id || "",
      formatDate(task.date_edited_at || task.date_add || ""),
      task.tasklist ? task.tasklist.name || "" : "",
      task.name || "",
      formatDueDate(task.due_date || "", task.due_date_end || ""),
      getCustomFieldValue(task, "Plánované spuštění")
    ];
    excelData.push(row);
  });

  return excelData;
}

// Write data to Excel and format
function writeDataToExcel(worksheet: ExcelScript.Worksheet, excelData: (string | number)[][]): void {
  if (excelData.length > 0) {
    const dataRange = worksheet.getRange(`A2:F${excelData.length + 1}`);
    dataRange.setValues(excelData);

    // Format the data range
    dataRange.getFormat().autofitColumns();

    // Format date columns (simplified for Office Scripts compatibility)
    // Office Scripts will auto-detect date formats from string values

    // Border formatting skipped - Office Scripts has limited border API
  }
}

// Add summary information
function addSummaryInfo(worksheet: ExcelScript.Worksheet, taskCount: number): void {
  const summaryRange: ExcelScript.Range = worksheet.getRange(`H1:I3`);
  const summaryData: (string | number)[][] = [
    ["Celkem úkolů:", taskCount],
    ["Aktualizace:", new Date().toLocaleString("cs-CZ")],
    ["Projekty:", PROJECT_IDS.join(", ")]
  ];
  summaryRange.setValues(summaryData);
  summaryRange.getFormat().getFont().setBold(true);
}
