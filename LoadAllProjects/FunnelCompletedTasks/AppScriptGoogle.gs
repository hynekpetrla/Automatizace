const FREELO_KEY = "";
const FREELO_EMAIL = "petrla@sabservis.cz";

const TASKLIST_IDS = [1117265, 962089, 141914, 679192]; //, 962089, 141914, 679192

const PROJECT_ID = 60686;
const TASKLIST_ID = 1117265;
const DAYS_BACK = 365*2;


const AGG_SHEET = "Agregace dokončených";

function fetchFinishedTasksAggregateAll() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(AGG_SHEET) || SpreadsheetApp.getActiveSpreadsheet().insertSheet(AGG_SHEET);
  sheet.clear();
  sheet.appendRow(["Datum", "Počet úkolů"]);

  const oneYearAgo = new Date();
  oneYearAgo.setDate(oneYearAgo.getDate() - DAYS_BACK);

  const counterByDate = {};

  for (const tasklistId of TASKLIST_IDS) {
    let page = 0;
    let hasMore = true;

    while (hasMore) {
      const url = `https://api.freelo.io/v1/tasklist/${tasklistId}/finished-tasks?p=${page}`;
      const response = UrlFetchApp.fetch(url, getOptions("get"));

      if (response.getResponseCode() !== 200) {
        Logger.log(`Chyba při načítání tasklistu ${tasklistId}, stránka ${page}`);
        break;
      }

      const json = JSON.parse(response.getContentText());
      const tasks = json.data?.finished_tasks || [];

      for (const task of tasks) {
        // Filtrovat pouze hlavní úkoly (ne podúkoly)
        if (task.parent_task_id !== null) continue;

        const finishedDate = new Date(task.date_finished);
        if (finishedDate < oneYearAgo) continue;

        const dateKey = Utilities.formatDate(finishedDate, Session.getScriptTimeZone(), "yyyy-MM-dd");
        counterByDate[dateKey] = (counterByDate[dateKey] || 0) + 1;
      }

      if (tasks.length < 1) {
        hasMore = false;
      } else {
        page++;
      }
    }
  }

  const sortedDates = Object.keys(counterByDate).sort();

  for (const date of sortedDates) {
    sheet.appendRow([date, counterByDate[date]]);
  }

  Logger.log("Agregace dokončených úkolů ze všech tasklistů (s paginací) byla zapsána.");
}

function getOptions(method) {
  const headers = {
    "Authorization": "Basic " + Utilities.base64Encode(FREELO_EMAIL + ":" + FREELO_KEY),
    "User-Agent": "FreeloMultiAggregate (hynek.petrla@blogic.cz)"
  };

  return {
    "method": method || "get",
    "headers": headers,
    "muteHttpExceptions": true
  };
}