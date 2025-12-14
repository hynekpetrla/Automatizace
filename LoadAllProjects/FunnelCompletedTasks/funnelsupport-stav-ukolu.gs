const FREELO_KEY = "FbdalK5fngLMYmJJkCsTIOzX1WR96QlHUV9RcmyDKtV";
const FREELO_EMAIL = "petrla@sabservis.cz";
const projectId1 = 305791;


const SHEET_NAME = "Součet projektů";


// const projectId2 = 282320;
const todoListNames1 = [
  "NOVÝ POŽADAVEK",
  "Převzatý požadavek",
  "Čekající/odloženo",
  "Zadání v přípravě - Backlog",
  "Zadání v přípravě",
  "Backlog vývoj",
  "Zadáno",
  "Rozpracováno",
  "V code review",
  "K testování (interní test)",
  "K testování PODPORY (staging)",
  "Čeká na merge",
  "K nasazení",
  "Schváleno k nasazení",
  "Nasazeno/Dokončeno"

];
const projectIds = [446399]; // Sem vložte ID projektů

function fetchAndLogTasksPerTodoList() {
  const sheet = getOrCreateSheet(SHEET_NAME);

  const today = new Date();
  const formattedDate = Utilities.formatDate(today, Session.getScriptTimeZone(), "yyyy-MM-dd");

  let todoListCounts = {};

  try {
    // Initialize the todoListCounts with 0 for all todoListNames1
    todoListNames1.forEach(todoListName => {
      todoListCounts[todoListName] = 0;
    });

    // Fetch data for each project and count tasks for the specified To-Do lists
    projectIds.forEach(projectId => {
      const projectData = fetchProjectData(projectId);
      const taskCounts = getFilteredTaskCountsForProject(projectData, todoListNames1);

      // Update counts for each To-Do list in todoListNames1
      Object.entries(taskCounts).forEach(([todoListName, count]) => {
        if (todoListNames1.includes(todoListName)) {
          todoListCounts[todoListName] += count;
        }
      });
    });

    // Ensure the first row contains headers (Date + To-Do list names in order)
    if (sheet.getLastRow() === 0) {
      const headers = ["Datum"].concat(todoListNames1);
      sheet.appendRow(headers);
    }

    // Prepare the data row to be logged, preserving the order in todoListNames1
    const row = [formattedDate];
    todoListNames1.forEach(todoListName => {
      row.push(todoListCounts[todoListName]);
    });

    // Append the data row to the sheet
    sheet.appendRow(row);

    Logger.log("Počty úkolů byly úspěšně zapsány.");
  } catch (error) {
    Logger.log("Chyba při získávání dat: " + error.message);
  }
}

function getFilteredTaskCountsForProject(projectData, filterList) {
  const taskCounts = {};

  if (projectData.tasklists) {
    projectData.tasklists.forEach(tasklist => {
      if (filterList.includes(tasklist.name)) { // Filter by todoListNames1
        const tasks = tasklist.tasks || [];
        const count = tasks.filter(task => task.parent_task_id === null).length;
        taskCounts[tasklist.name] = count;
      }
    });
  }

  return taskCounts;
}


function fetchProjectData(projectId) {
  const apiUrl = `https://api.freelo.io/v1/project/${projectId}`;
  const response = UrlFetchApp.fetch(apiUrl, getOptions("get"));

  if (response.getResponseCode() !== 200) {
    throw new Error(`Chyba při získávání dat projektu ${projectId}: ${response.getContentText()}`);
  }

  return JSON.parse(response.getContentText());
}

function getTaskCountsForProject(projectData) {
  const taskCounts = {};

  if (projectData.tasklists) {
    projectData.tasklists.forEach(tasklist => {
      const tasks = tasklist.tasks || [];
      const count = tasks.filter(task => task.parent_task_id === null).length;
      taskCounts[tasklist.name] = count;
    });
  }

  return taskCounts;
}

function getOptions(method) {
  const headers = {
    "Authorization": "Basic " + Utilities.base64Encode(FREELO_EMAIL + ":" + FREELO_KEY),
    "User-Agent": "GoogleAppsScriptFreeloLoader (your-email@company.com)"
  };

  return {
    method: method || "get",
    headers: headers,
    muteHttpExceptions: true
  };
}

function getOrCreateSheet(sheetName) {
  let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet) {
    sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet(sheetName);
  }
  return sheet;
}