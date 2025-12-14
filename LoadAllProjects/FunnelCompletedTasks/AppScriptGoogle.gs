const FREELO_KEY = "FbdalK5fngLMYmJJkCsTIOzX1WR96QlHUV9RcmyDKtV";
const FREELO_EMAIL = "petrla@sabservis.cz";

const PROJECT_ID = 446399;
const DAYS_BACK = 10; // Pouze poslední rok


const AGG_SHEET = "Agregace úkolů";

/**
 * Vypočítá číslo týdne v roce podle ISO 8601 a vrátí také správný rok
 * @param {Date} date - Datum pro výpočet
 * @returns {Object} - Objekt s year (rok) a week (číslo týdne)
 */
function getWeekNumberAndYear(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return {
    year: d.getUTCFullYear(),
    week: weekNo
  };
}

/**
 * Vytvoří formát YYYY-WW z datumu
 * @param {Date} date - Datum
 * @returns {string} - Formát YYYY-WW
 */
function getYearWeek(date) {
  const weekData = getWeekNumberAndYear(date);
  return weekData.year + '-' + String(weekData.week).padStart(2, '0');
}

/**
 * Vytvoří formát YYYY-MM z datumu
 * @param {Date} date - Datum
 * @returns {string} - Formát YYYY-MM
 */
function getYearMonth(date) {
  const month = date.getMonth() + 1; // getMonth() vrací 0-11, potřebujeme 1-12
  return date.getFullYear() + '-' + String(month).padStart(2, '0');
}

function fetchFinishedTasksAggregateAll() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(AGG_SHEET) || SpreadsheetApp.getActiveSpreadsheet().insertSheet(AGG_SHEET);
  sheet.clear();
  sheet.appendRow(["Datum", "Počet úkolů", "YYYY-WW", "YYYY-MM"]);

  const oneYearAgo = new Date();
  oneYearAgo.setDate(oneYearAgo.getDate() - DAYS_BACK);
  const today = new Date();

  const counterByDate = {};

  // Sestavení URL parametru pro projekt
  const projectParams = `projects_ids[]=${PROJECT_ID}`;

  let page = 0;
  let hasMore = true;

  // Načíst všechny úkoly bez ohledu na stav (aktivní i dokončené)
  while (hasMore) {
    const url = `https://api.freelo.io/v1/all-tasks?${projectParams}&p=${page}`;
    const response = UrlFetchApp.fetch(url, getOptions("get"));

    if (response.getResponseCode() !== 200) {
      Logger.log(`Chyba při načítání stránky ${page}: ${response.getResponseCode()}`);
      break;
    }

    const json = JSON.parse(response.getContentText());
    const tasks = (json.data && json.data.tasks) || [];

    for (const task of tasks) {
      // Filtrovat pouze hlavní úkoly (ne podúkoly)
      if (task.parent_task_id !== null && task.parent_task_id !== undefined) continue;

      // Použít date_add (datum vytvoření)
      if (!task.date_add) continue;

      const createdDate = new Date(task.date_add);
      if (createdDate < oneYearAgo) continue;

      const dateKey = Utilities.formatDate(createdDate, Session.getScriptTimeZone(), "yyyy-MM-dd");
      counterByDate[dateKey] = (counterByDate[dateKey] || 0) + 1;
    }

    if (tasks.length < json.per_page) {
      hasMore = false;
    } else {
      page++;
    }
  }

  // Vygenerovat všechny dny v rozsahu včetně dnů s 0 dokončenými úkoly
  const currentDate = new Date(oneYearAgo);
  const endDate = new Date(today);

  while (currentDate <= endDate) {
    const dateKey = Utilities.formatDate(currentDate, Session.getScriptTimeZone(), "yyyy-MM-dd");
    const count = counterByDate[dateKey] || 0;
    const yearWeek = getYearWeek(currentDate);
    const yearMonth = getYearMonth(currentDate);
    sheet.appendRow([dateKey, count, yearWeek, yearMonth]);

    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Nastavit sloupce C (YYYY-WW) a D (YYYY-MM) jako textové
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 3, lastRow - 1, 2).setNumberFormat('@');
  }

  Logger.log("Agregace vytvořených úkolů z celého projektu (s paginací) byla zapsána.");
}

/**
 * Inkrementální aktualizace - přidá/aktualizuje pouze dnešní data
 */
function fetchFinishedTasksToday() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(AGG_SHEET);

  if (!sheet) {
    Logger.log("Sheet neexistuje. Nejprve spusťte fetchFinishedTasksAggregateAll()");
    return;
  }

  const today = new Date();
  const timeZone = Session.getScriptTimeZone();
  const dateToday = Utilities.formatDate(today, timeZone, "yyyy-MM-dd");

  Logger.log(`=== START fetchFinishedTasksToday ===`);
  Logger.log(`Časová zóna: ${timeZone}`);
  Logger.log(`Aktuální čas: ${today}`);
  Logger.log(`Dnešní datum (formátované): ${dateToday}`);
  Logger.log(`PROJECT_ID: ${PROJECT_ID}`);

  // Sestavení URL parametru pro projekt
  const projectParams = `projects_ids[]=${PROJECT_ID}`;

  let taskCount = 0;
  let page = 0;
  let hasMore = true;

  // Načtení všech úkolů (aktivních i dokončených) - řazené podle data vytvoření (nejnovější první)
  while (hasMore) {
    const url = `https://api.freelo.io/v1/all-tasks?${projectParams}&order_by=date_add&order=desc&p=${page}`;
    Logger.log(`Načítám URL: ${url}`);
    const response = UrlFetchApp.fetch(url, getOptions("get"));

    if (response.getResponseCode() !== 200) {
      Logger.log(`Chyba při načítání stránky ${page}: ${response.getResponseCode()}`);
      Logger.log(`Response: ${response.getContentText()}`);
      break;
    }

    const json = JSON.parse(response.getContentText());
    const tasks = (json.data && json.data.tasks) || [];
    Logger.log(`Stránka ${page}: Načteno ${tasks.length} úkolů z celkových ${json.total || 'neznámo'} (per_page: ${json.per_page || 'neznámo'})`);
    Logger.log(`Dnes je: ${dateToday}`);

    // Pokud není žádný úkol, vypsat celý JSON odpověď
    if (tasks.length === 0) {
      Logger.log(`⚠️ API nevrátilo žádné úkoly! Response:`);
      Logger.log(JSON.stringify(json, null, 2));
    }

    // Debug: ukázat první 3 úkoly
    if (page === 0 && tasks.length > 0) {
      Logger.log(`=== UKÁZKA PRVNÍCH ${Math.min(3, tasks.length)} ÚKOLŮ ===`);
      for (let i = 0; i < Math.min(3, tasks.length); i++) {
        const t = tasks[i];
        Logger.log(`  ${i+1}. ID: ${t.id}, Název: "${t.name}", parent_task_id: ${t.parent_task_id}, date_add: ${t.date_add}`);
      }
      Logger.log(`=== KONEC UKÁZKY ===`);
    }

    let foundTodayTask = false;
    let skippedSubtasks = 0;
    let skippedNoDate = 0;
    let processedTasks = 0;

    for (const task of tasks) {
      // Kontrola podúkolů
      if (task.parent_task_id !== null && task.parent_task_id !== undefined) {
        skippedSubtasks++;
        continue;
      }

      // Kontrola datum vytvoření
      if (!task.date_add) {
        skippedNoDate++;
        Logger.log(`⚠️ Úkol #${task.id} nemá date_add!`);
        continue;
      }

      processedTasks++;

      // Ověření, že úkol byl skutečně vytvořen dnes
      const createdDate = new Date(task.date_add);
      const createdDateKey = Utilities.formatDate(createdDate, Session.getScriptTimeZone(), "yyyy-MM-dd");

      // Debug: ukázat všechny datumy z první stránky
      if (page === 0 && processedTasks <= 10) {
        Logger.log(`  Úkol #${task.id}: date_add="${task.date_add}" → formátováno jako "${createdDateKey}"`);
      }

      if (createdDateKey === dateToday) {
        taskCount++;
        foundTodayTask = true;
        Logger.log(`✓ Úkol #${task.id}: "${task.name}" - vytvořen ${createdDateKey} - ZAPOČÍTÁN! (celkem: ${taskCount})`);
      }
    }

    Logger.log(`Stránka ${page} - Statistika: ${tasks.length} celkem, ${skippedSubtasks} podúkolů přeskočeno, ${skippedNoDate} bez data, ${processedTasks} zpracováno`);
    Logger.log(`Na stránce ${page}: ${foundTodayTask ? 'Nalezeny' : 'Nenalezeny'} dnešní úkoly`);

    if (tasks.length < json.per_page) {
      hasMore = false;
    } else {
      page++;
    }
  }

  // Najít řádek s dnešním datem nebo přidat nový
  const data = sheet.getDataRange().getValues();
  let rowFound = false;

  for (let i = 1; i < data.length; i++) { // Začínáme od 1, protože 0 je hlavička
    const rowDate = data[i][0];

    // Pokud je to datum, převedeme ho na string pro porovnání
    let rowDateString = "";
    if (rowDate instanceof Date) {
      rowDateString = Utilities.formatDate(rowDate, Session.getScriptTimeZone(), "yyyy-MM-dd");
    } else {
      rowDateString = rowDate.toString();
    }

    if (rowDateString === dateToday) {
      // Aktualizace existujícího řádku
      const yearWeek = getYearWeek(today);
      const yearMonth = getYearMonth(today);
      sheet.getRange(i + 1, 2).setValue(taskCount);
      sheet.getRange(i + 1, 3).setValue(yearWeek).setNumberFormat('@');
      sheet.getRange(i + 1, 4).setValue(yearMonth).setNumberFormat('@');
      rowFound = true;
      Logger.log(`Aktualizován řádek ${i + 1} pro datum ${dateToday}: ${taskCount} úkolů, týden ${yearWeek}, měsíc ${yearMonth}`);
      break;
    }
  }

  if (!rowFound) {
    // Přidání nového řádku na konec
    const yearWeek = getYearWeek(today);
    const yearMonth = getYearMonth(today);
    sheet.appendRow([dateToday, taskCount, yearWeek, yearMonth]);
    // Nastavit formát nového řádku jako textový pro sloupce C a D
    const newRow = sheet.getLastRow();
    sheet.getRange(newRow, 3, 1, 2).setNumberFormat('@');
    Logger.log(`Přidán nový řádek pro datum ${dateToday}: ${taskCount} úkolů, týden ${yearWeek}, měsíc ${yearMonth}`);
  }

  Logger.log(`=== KONEC: Celkem započítáno ${taskCount} úkolů pro ${dateToday} ===`);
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
