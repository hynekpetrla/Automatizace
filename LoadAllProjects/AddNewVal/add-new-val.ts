// Freelo Webhook Change Tracker
// Systém pro sledování změn úkolů ve Freelu prostřednictvím webhooků

async function main(workbook: ExcelScript.Workbook, webhookPayloadString: string) {
  try {
    console.log(`Received payload string: ${webhookPayloadString}`);

    // Parse webhook payload - it might already be the body
    let webhookData: WebhookPayload | WebhookBody;
    try {
      webhookData = JSON.parse(webhookPayloadString);
    } catch (parseError) {
      console.log(`Failed to parse webhook payload: ${parseError}`);
      return { success: false, error: "Failed to parse webhook payload" };
    }

    console.log(`Parsed data structure: ${JSON.stringify(Object.keys(webhookData))}`);

    // Check if we received the body directly or wrapped in a payload
    let bodyData: WebhookBody = (webhookData as WebhookPayload).body || (webhookData as WebhookBody);

    // Validate payload structure
    if (!bodyData) {
      console.log("Invalid payload structure - missing data");
      return { success: false, error: "Invalid payload structure - missing data" };
    }

    // Log the type for debugging
    console.log(`Event type: ${bodyData.type}`);

    // Check if it's a task_edited or task_finished event
    if (!bodyData.type) {
      console.log("Missing event type in payload");
      return { success: false, error: "Missing event type in payload" };
    }

    if (bodyData.type !== "task_edited" && bodyData.type !== "task_finished") {
      console.log(`Skipping webhook type: ${bodyData.type}`);
      return { success: true, message: "Not a task_edited or task_finished event" };
    }

    const taskData: WebhookTaskData = bodyData.data;
    const taskId: number = taskData.id;

    console.log(`Processing ${bodyData.type} for task ID: ${taskId}`);

    // Skip subtasks - only process parent tasks
    if (taskData.parent_task_id !== null) {
      console.log(`Skipping task ${taskId} - it's a subtask (parent_task_id: ${taskData.parent_task_id})`);
      return { success: true, message: "Skipping subtask" };
    }

    // Handle task_finished event
    if (bodyData.type === "task_finished") {
      console.log(`Task ${taskId} finished`);
      const existingTask = getExistingTask(workbook, taskId);

      if (!existingTask) {
        console.log(`Task ${taskId} not found in database, skipping finish event`);
        return { success: true, message: "Task not in database, skipping" };
      }

      // Log task completion
      const changeRecords = logTaskCompletion(workbook, taskId, existingTask, bodyData.author.fullname);

      console.log(`Successfully logged completion for task ${taskId}`);
      return {
        success: true,
        message: `Task ${taskId} marked as completed`,
        changeRecords: changeRecords
      };
    }

    // Extract new values from webhook
    const newValues = extractTaskValues(taskData);

    // Get existing task from Excel
    const existingTask = getExistingTask(workbook, taskId);

    if (!existingTask) {
      // New task - add to database
      console.log(`Task ${taskId} not found in database, adding new record`);
      addNewTask(workbook, taskId, newValues, bodyData.author.fullname);
      return { success: true, message: "New task added to database" };
    }

    // Compare values
    const changes: ChangeDetails = compareTaskValues(existingTask, newValues);

    if (!changes.hasChanges) {
      console.log(`No changes detected for task ${taskId}`);
      return { success: true, message: "No changes detected" };
    }

    // Log changes to Changes table and get the change records
    const changeRecords = logChanges(workbook, taskId, changes, existingTask, newValues, bodyData.author.fullname);

    // Update task in Freelo db table
    updateTask(workbook, taskId, newValues);

    console.log(`Successfully processed changes for task ${taskId}`);
    return {
      success: true,
      message: `Changes logged for task ${taskId}`,
      changes: changes,
      changeRecords: changeRecords
    };

  } catch (error) {
    console.log(`Error processing webhook: ${error}`);
    return {
      success: false,
      error: (error as Error).message
    };
  }
}

function extractTaskValues(taskData: WebhookTaskData): TaskRecord {
  // Extract Plánované spuštění from custom fields
  let planovaneSpusteni: string = "";
  if (taskData.custom_fields && Array.isArray(taskData.custom_fields)) {
    const plannedField = taskData.custom_fields.find(
      (field: CustomField) => field.name === "Plánované spuštění"
    );
    if (plannedField && plannedField.value) {
      planovaneSpusteni = formatDate(plannedField.value);
    }
  }

  return {
    id: taskData.id,
    datumAktualizace: formatDateTime(taskData.date_edited_at || taskData.date_add),
    todoList: taskData.tasklist ? taskData.tasklist.name : "",
    nazev: taskData.name || "",
    planovaneSpusteni: planovaneSpusteni
  };
}

function getExistingTask(workbook: ExcelScript.Workbook, taskId: number): TaskRecord | null {
  const worksheet = workbook.getWorksheet("Freelo db");
  if (!worksheet) {
    console.log("Worksheet 'Freelo db' not found");
    return null;
  }

  const dataRange = worksheet.getUsedRange();
  if (!dataRange) {
    return null;
  }

  const values: (string | number | boolean)[][] = dataRange.getValues();
  const headers: string[] = values[0] as string[];

  // Find column indices
  const idCol: number = headers.indexOf("ID");
  const datumCol = headers.indexOf("Datum aktualizace");
  const todoCol = headers.indexOf("ToDo list");
  const nazevCol = headers.indexOf("Název");
  const planovaneCol = headers.indexOf("Plánované spuštění");

  // Find the task row
  for (let i = 1; i < values.length; i++) {
    if (Number(values[i][idCol]) === taskId) {
      return {
        id: taskId,
        datumAktualizace: String(values[i][datumCol] || ""),
        todoList: String(values[i][todoCol] || ""),
        nazev: String(values[i][nazevCol] || ""),
        planovaneSpusteni: String(values[i][planovaneCol] || "")
      };
    }
  }

  return null;
}

function compareTaskValues(existing: TaskRecord, newValues: TaskRecord): ChangeDetails {
  const changes: ChangeDetails = {
    hasChanges: false,
    todoList: { changed: false, oldValue: "", newValue: "" },
    planovaneSpusteni: { changed: false, oldValue: "", newValue: "" }
  };

  // Normalize values for comparison (treat null, undefined, and empty string as equivalent)
  const normalizeValue = (value: string): string => {
    if (value === null || value === undefined || value === "") return "";
    return value.trim();
  };

  // Normalize date values for comparison
  const normalizeDateValue = (value: string): string => {
    if (!value || value === null || value === undefined) return "";
    let cleaned = value.trim();

    // Remove day abbreviations (po, út, st, čt, pá, so, ne, pon, úte, stř, čtv, pát, sob, ned)
    cleaned = cleaned.replace(/\b(po|pon|út|úte|st|stř|čt|čtv|pá|pát|so|sob|ne|ned|ušt)\w*$/i, '').trim();

    // Remove extra spaces around dots (e.g., "30. 09. 2025" -> "30.09.2025")
    cleaned = cleaned.replace(/\s*\.\s*/g, '.');

    // Try to parse as date and reformat consistently to DD.MM.YYYY
    const datePattern = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/;
    const match = cleaned.match(datePattern);

    if (match) {
      const day = match[1].padStart(2, '0');
      const month = match[2].padStart(2, '0');
      const year = match[3];
      return `${day}.${month}.${year}`;
    }

    // If not matching expected format, try parsing as Date
    try {
      const date = new Date(cleaned);
      if (!isNaN(date.getTime())) {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const year = date.getFullYear();
        return `${day}.${month}.${year}`;
      }
    } catch (error) {
      // If parsing fails, return cleaned string
    }

    return cleaned;
  };

  const existingTodoList = normalizeValue(existing.todoList);
  const newTodoList = normalizeValue(newValues.todoList);
  const existingPlanovane = normalizeDateValue(existing.planovaneSpusteni);
  const newPlanovane = normalizeDateValue(newValues.planovaneSpusteni);

  // Log for debugging
  console.log(`Comparing TodoList: "${existingTodoList}" vs "${newTodoList}"`);
  console.log(`Comparing Plánované: "${existingPlanovane}" vs "${newPlanovane}"`);

  // Compare ToDo list
  if (existingTodoList !== newTodoList) {
    changes.todoList = {
      changed: true,
      oldValue: existing.todoList,
      newValue: newValues.todoList
    };
    changes.hasChanges = true;
  }

  // Compare Plánované spuštění
  if (existingPlanovane !== newPlanovane) {
    changes.planovaneSpusteni = {
      changed: true,
      oldValue: existing.planovaneSpusteni,
      newValue: newValues.planovaneSpusteni
    };
    changes.hasChanges = true;
  }

  console.log(`Changes detected - TodoList: ${changes.todoList.changed}, Plánované: ${changes.planovaneSpusteni.changed}`);

  return changes;
}

function isLastRowIdentical(
  worksheet: ExcelScript.Worksheet,
  newRow: (string | number | boolean)[]
): boolean {
  const dataRange: ExcelScript.Range | undefined = worksheet.getUsedRange();

  // If no data or only headers, it's not identical
  if (!dataRange || dataRange.getRowCount() <= 1) {
    return false;
  }

  const values: (string | number | boolean)[][] = dataRange.getValues();
  const lastRowIndex = values.length - 1;
  const lastRow = values[lastRowIndex];

  // Compare columns: ID (0), Typ změny (2), Název (3), ToDo list původní (4),
  // ToDo list nový (5), Plánované spuštění původní (6), Plánované spuštění nový (7)
  // Skip: Datum aktualizace (1) and Změnil (8)
  const columnsToCompare = [0, 2, 3, 4, 5, 6, 7];

  for (const colIndex of columnsToCompare) {
    const lastValue = String(lastRow[colIndex] || "").trim();
    const newValue = String(newRow[colIndex] || "").trim();

    if (lastValue !== newValue) {
      return false;
    }
  }

  console.log("Last row is identical to new row - skipping");
  return true;
}

function logTaskCompletion(
  workbook: ExcelScript.Workbook,
  taskId: number,
  existingTask: TaskRecord,
  authorName: string
): ChangeRecord[] {
  let worksheet = workbook.getWorksheet("Changes");
  const changeRecords: ChangeRecord[] = [];

  // Create worksheet if it doesn't exist
  if (!worksheet) {
    worksheet = workbook.addWorksheet("Changes");
    setupChangesWorksheet(worksheet);
  }

  // Find the last row
  const dataRange: ExcelScript.Range | undefined = worksheet.getUsedRange();
  const lastRow: number = dataRange ? dataRange.getRowCount() + 1 : 2;

  const currentDateTime = formatDateTime(new Date().toISOString());

  // Create completion record
  const completionChange = [
    taskId,
    currentDateTime,
    "Dokončeno",  // Typ změny
    existingTask.nazev,  // Current name for reference
    existingTask.todoList,  // Original TODO list value
    "Dokončeno",  // New value
    "",  // Empty for planovaneSpusteni columns
    "",
    authorName  // Who made the change
  ];

  // Check if last row is identical (ignoring datetime and author)
  if (!isLastRowIdentical(worksheet, completionChange)) {
    const completionRange = worksheet.getRange(`A${lastRow}:I${lastRow}`);
    completionRange.setValues([completionChange]);

    changeRecords.push({
      id: taskId,
      datumAktualizace: currentDateTime,
      typZmeny: "Dokončeno",
      nazev: existingTask.nazev,
      todoListPuvodni: existingTask.todoList,
      todoListNovy: "Dokončeno",
      planovaneSpusteniPuvodni: "",
      planovaneSpusteniNovy: "",
      zmenil: authorName
    });

    console.log(`Logged task completion for task ${taskId}`);
  } else {
    console.log(`Skipping duplicate completion change for task ${taskId}`);
  }

  return changeRecords;
}

function logChanges(
  workbook: ExcelScript.Workbook,
  taskId: number,
  changes: ChangeDetails,
  existing: TaskRecord,
  newValues: TaskRecord,
  authorName: string
): ChangeRecord[] {
  let worksheet = workbook.getWorksheet("Changes");
  const changeRecords: ChangeRecord[] = [];

  // Create worksheet if it doesn't exist
  if (!worksheet) {
    worksheet = workbook.addWorksheet("Changes");
    setupChangesWorksheet(worksheet);
  }

  // Only log if there are actual changes to todoList or planovaneSpusteni
  if (!changes.todoList.changed && !changes.planovaneSpusteni.changed) {
    console.log("No changes to todoList or planovaneSpusteni - skipping log");
    return changeRecords;
  }

  // Find the last row
  const dataRange: ExcelScript.Range | undefined = worksheet.getUsedRange();
  const lastRow: number = dataRange ? dataRange.getRowCount() + 1 : 2;

  const currentDateTime = formatDateTime(new Date().toISOString());

  // Create separate records for each change
  if (changes.todoList.changed) {
    const todoListChange = [
      taskId,
      currentDateTime,
      "ToDo list",  // Typ změny
      newValues.nazev,  // Current name for reference
      existing.todoList,  // Old value
      newValues.todoList, // New value
      "",  // Empty for planovaneSpusteni columns
      "",
      authorName  // Who made the change
    ];

    // Check if last row is identical (ignoring datetime and author)
    if (!isLastRowIdentical(worksheet, todoListChange)) {
      const todoListRange = worksheet.getRange(`A${lastRow}:I${lastRow}`);
      todoListRange.setValues([todoListChange]);

      changeRecords.push({
        id: taskId,
        datumAktualizace: currentDateTime,
        typZmeny: "ToDo list",
        nazev: newValues.nazev,
        todoListPuvodni: existing.todoList,
        todoListNovy: newValues.todoList,
        planovaneSpusteniPuvodni: "",
        planovaneSpusteniNovy: "",
        zmenil: authorName
      });
    } else {
      console.log(`Skipping duplicate TodoList change for task ${taskId}`);
    }
  }

  // If both changed, add planovaneSpusteni change to next row
  if (changes.planovaneSpusteni.changed) {
    const nextRow = changes.todoList.changed ? lastRow + 1 : lastRow;
    const planovaneChange = [
      taskId,
      currentDateTime,
      "Plánované spuštění",  // Typ změny
      newValues.nazev,  // Current name for reference
      existing.todoList,  // Original TODO list value
      "",  // Empty for new todoList column
      existing.planovaneSpusteni,  // Old value
      newValues.planovaneSpusteni,  // New value
      authorName  // Who made the change
    ];

    // Check if last row is identical (ignoring datetime and author)
    if (!isLastRowIdentical(worksheet, planovaneChange)) {
      const planovaneRange = worksheet.getRange(`A${nextRow}:I${nextRow}`);
      planovaneRange.setValues([planovaneChange]);

      changeRecords.push({
        id: taskId,
        datumAktualizace: currentDateTime,
        typZmeny: "Plánované spuštění",
        nazev: newValues.nazev,
        todoListPuvodni: existing.todoList,
        todoListNovy: "",
        planovaneSpusteniPuvodni: existing.planovaneSpusteni,
        planovaneSpusteniNovy: newValues.planovaneSpusteni,
        zmenil: authorName
      });
    } else {
      console.log(`Skipping duplicate Planovane Spusteni change for task ${taskId}`);
    }
  }

  return changeRecords;
}

function updateTask(
  workbook: ExcelScript.Workbook,
  taskId: number,
  newValues: TaskRecord
): void {
  const worksheet = workbook.getWorksheet("Freelo db");
  if (!worksheet) {
    console.log("Worksheet 'Freelo db' not found");
    return;
  }

  const dataRange = worksheet.getUsedRange();
  if (!dataRange) {
    return;
  }

  const values: (string | number | boolean)[][] = dataRange.getValues();
  const headers: string[] = values[0] as string[];

  // Find column indices
  const idCol: number = headers.indexOf("ID");
  const datumCol = headers.indexOf("Datum aktualizace");
  const todoCol = headers.indexOf("ToDo list");
  const nazevCol = headers.indexOf("Název");
  const planovaneCol = headers.indexOf("Plánované spuštění");

  // Find and update the task row
  let taskRowIndex = -1;
  for (let i = 1; i < values.length; i++) {
    if (Number(values[i][idCol]) === taskId) {
      taskRowIndex = i;
      break;
    }
  }

  if (taskRowIndex !== -1) {
    // Update the row
    const rowRange = worksheet.getRange(`A${taskRowIndex + 1}:F${taskRowIndex + 1}`);
    const updatedRow = [
      taskId,
      newValues.datumAktualizace,
      newValues.todoList,
      newValues.nazev,
      "", // Termín column (not updated from webhook)
      newValues.planovaneSpusteni
    ];
    rowRange.setValues([updatedRow]);
    console.log(`Updated task ${taskId} in row ${taskRowIndex + 1}`);
  }
}

function addNewTask(
  workbook: ExcelScript.Workbook,
  taskId: number,
  newValues: TaskRecord,
  authorName: string
): void {
  let worksheet: ExcelScript.Worksheet | undefined = workbook.getWorksheet("Freelo db");
  if (!worksheet) {
    console.log("Worksheet 'Freelo db' not found, creating new one");
    worksheet = workbook.addWorksheet("Freelo db");
    setupFreeloDbWorksheet(worksheet);
  }

  const dataRange: ExcelScript.Range | undefined = worksheet.getUsedRange();
  const lastRow: number = dataRange ? dataRange.getRowCount() + 1 : 2;

  // Add new task record
  const newTaskRecord = [
    taskId,
    newValues.datumAktualizace,
    newValues.todoList,
    newValues.nazev,
    "", // Termín column
    newValues.planovaneSpusteni
  ];

  const newRange = worksheet.getRange(`A${lastRow}:F${lastRow}`);
  newRange.setValues([newTaskRecord]);
  console.log(`Added new task ${taskId} in row ${lastRow}`);

  // Log new task creation to Changes table
  logNewTaskCreation(workbook, taskId, newValues, authorName);
}

function logNewTaskCreation(
  workbook: ExcelScript.Workbook,
  taskId: number,
  newValues: TaskRecord,
  authorName: string
): void {
  let worksheet = workbook.getWorksheet("Changes");

  // Create worksheet if it doesn't exist
  if (!worksheet) {
    worksheet = workbook.addWorksheet("Changes");
    setupChangesWorksheet(worksheet);
  }

  // Find the last row
  const dataRange: ExcelScript.Range | undefined = worksheet.getUsedRange();
  let lastRow: number = dataRange ? dataRange.getRowCount() + 1 : 2;

  // Log new ToDo list (if not empty)
  if (newValues.todoList && newValues.todoList.trim()) {
    const todoListNewRecord = [
      taskId,
      formatDateTime(new Date().toISOString()),
      "ToDo list",  // Typ změny
      newValues.nazev,
      "", // Empty for original value
      newValues.todoList, // New value
      "", // Empty for planovaneSpusteni columns
      "",
      authorName
    ];
    const todoListRange = worksheet.getRange(`A${lastRow}:I${lastRow}`);
    todoListRange.setValues([todoListNewRecord]);
    lastRow++;
  }

  console.log(`Logged new task creation for task ${taskId}`);
}

function setupFreeloDbWorksheet(worksheet: ExcelScript.Worksheet): void {
  const headers = ["ID", "Datum aktualizace", "ToDo list", "Název", "Termín", "Plánované spuštění"];
  const headerRow = worksheet.getRange("A1:F1");
  headerRow.setValues([headers]);
  headerRow.getFormat().getFill().setColor("#4472C4");
  headerRow.getFormat().getFont().setColor("white");
  headerRow.getFormat().getFont().setBold(true);
}

function setupChangesWorksheet(worksheet: ExcelScript.Worksheet): void {
  const headers = [
    "ID",
    "Datum aktualizace",
    "Typ změny",
    "Název",
    "ToDo list - Původní",
    "ToDo list - Nový",
    "Plánované spuštění - Původní",
    "Plánované spuštění - Nový",
    "Změnil"
  ];

  const headerRow = worksheet.getRange("A1:I1");
  headerRow.setValues([headers]);
  headerRow.getFormat().getFill().setColor("#E74C3C");
  headerRow.getFormat().getFont().setColor("white");
  headerRow.getFormat().getFont().setBold(true);
}

function formatDate(dateString: string): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return "";
    }
    // Format as DD.MM.YYYY without spaces
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  } catch (error) {
    return "";
  }
}

function formatDateTime(dateString: string): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString;
    }
    // Format as DD.MM.YYYY HH:MM without spaces around dots
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${day}.${month}.${year} ${hours}:${minutes}`;
  } catch (error) {
    return dateString;
  }
}

// Interfaces and types
interface WebhookBody {
  type: string;
  created_at: string;
  author: {
    id: number;
    fullname: string;
  };
  data: WebhookTaskData;
}

interface WebhookPayload {
  body: WebhookBody;
  headers: {
    [key: string]: string;
  };
}

interface CustomField {
  field_uuid: string;
  custom_fields_types_uuid: string;
  project_id: number;
  name: string;
  priority: number;
  field_date_add: string;
  value_uuid: string | null;
  value_author_id: number | null;
  value: string | null;
  value_date_add: string | null;
  value_date_edited_at: string | null;
  custom_field_enum_uuid: string | null;
}

interface TaskRecord {
  id: number;
  datumAktualizace: string;
  todoList: string;
  nazev: string;
  planovaneSpusteni: string;
}

interface ChangeRecord {
  id: number;
  datumAktualizace: string;
  typZmeny?: string;
  nazev: string;
  todoListPuvodni: string;
  todoListNovy: string;
  planovaneSpusteniPuvodni: string;
  planovaneSpusteniNovy: string;
  zmenil: string;
}

interface ChangeDetails {
  hasChanges: boolean;
  todoList: {
    changed: boolean;
    oldValue: string;
    newValue: string;
  };
  planovaneSpusteni: {
    changed: boolean;
    oldValue: string;
    newValue: string;
  };
}

interface WebhookTaskData {
  id: number;
  name: string;
  priority_enum: string | null;
  due_date: string | null;
  due_date_end: string | null;
  date_add: string;
  date_edited_at?: string;
  author: {
    id: number;
    fullname: string;
  };
  worker: unknown;
  tasklist: {
    id: number;
    name: string;
    state: {
      id: number;
      state: string;
    };
  };
  project: {
    id: number;
    name: string;
    state: {
      id: number;
      state: string;
    };
  };
  state: {
    id: number;
    state: string;
  };
  parent_task_id: number | null;
  labels: unknown[];
  custom_fields: CustomField[];
}