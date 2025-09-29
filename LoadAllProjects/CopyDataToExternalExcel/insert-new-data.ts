// Excel to Google Sheets Sync
// Synchronizuje data z externího Excel souboru (přes Power Automate) do Google Sheets tabulky ChangesP

async function main(workbook: ExcelScript.Workbook, excelTableData: ExternalTableData): Promise<SyncResult> {
  try {
    console.log("Starting Excel to Google Sheets synchronization");
    console.log(`Received data from Power Automate: ${JSON.stringify(excelTableData).substring(0, 200)}...`);

    // Validovat vstupní data
    if (!excelTableData || !excelTableData.value || !Array.isArray(excelTableData.value)) {
      console.log("Invalid input data structure");
      return {
        success: false,
        error: "Invalid input data from Power Automate",
        rowCount: 0
      };
    }

    const rows = excelTableData.value;
    console.log(`Found ${rows.length} rows from external Excel table`);

    if (rows.length === 0) {
      console.log("No data rows to process");
      return {
        success: false,
        error: "No data found in source table",
        rowCount: 0
      };
    }

    // Zpracovat data z Power Automate
    const processedData = processExternalData(rows);

    // Připravit data pro Google Sheets
    const sheetsData = formatDataForGoogleSheets(processedData);

    console.log("Data prepared for Google Sheets");
    console.log(`Headers: ${sheetsData.headers.length} columns`);
    console.log(`Data rows: ${sheetsData.rows.length}`);

    // Vrátit data pro Power Automate
    // Power Automate flow pak:
    // 1. Vymaže existující data v Google Sheets tabulce ChangesP
    // 2. Vloží nová data
    return {
      success: true,
      message: "Data ready for Google Sheets",
      rowCount: sheetsData.rows.length,
      headers: sheetsData.headers,
      data: sheetsData.rows
    };

  } catch (error) {
    console.log(`Error during synchronization: ${error}`);
    return {
      success: false,
      error: (error as Error).message,
      rowCount: 0
    };
  }
}

function processExternalData(rows: any[]): ExcelData {
  const dataRows: RowData[] = [];

  for (const row of rows) {
    // Přeskočit prázdné řádky
    if (!row.ID && !row.Název && !row["Název"]) {
      continue;
    }

    // Mapovat pole z Power Automate na naši strukturu
    // Power Automate vrací data s názvy sloupců jako klíče
    dataRows.push({
      id: formatValue(row.ID || row.id || ""),
      datumAktualizace: formatValue(
        row["Datum aktualizace"] ||
        row["datum_aktualizace"] ||
        row.datumAktualizace ||
        ""
      ),
      nazev: formatValue(
        row["Název"] ||
        row.Nazev ||
        row.nazev ||
        row.name ||
        ""
      ),
      todoListPuvodni: formatValue(
        row["ToDo list - Původní"] ||
        row["ToDo list Původní"] ||
        row.todoListPuvodni ||
        ""
      ),
      todoListNovy: formatValue(
        row["ToDo list - Nový"] ||
        row["ToDo list Nový"] ||
        row.todoListNovy ||
        ""
      ),
      planovaneSpusteniPuvodni: formatValue(
        row["Plánované spuštění - Původní"] ||
        row["Plánované spuštění Původní"] ||
        row.planovaneSpusteniPuvodni ||
        ""
      ),
      planovaneSpusteniNovy: formatValue(
        row["Plánované spuštění - Nový"] ||
        row["Plánované spuštění Nový"] ||
        row.planovaneSpusteniNovy ||
        ""
      ),
      zmenil: formatValue(
        row["Změnil"] ||
        row.Zmenil ||
        row.zmenil ||
        row.author ||
        ""
      )
    });
  }

  return {
    headers: [
      "ID",
      "Datum aktualizace",
      "Název",
      "ToDo list - Původní",
      "ToDo list - Nový",
      "Plánované spuštění - Původní",
      "Plánované spuštění - Nový",
      "Změnil"
    ],
    rows: dataRows
  };
}

function getExcelTableData(workbook: ExcelScript.Workbook): ExcelData | null {
  // Najít worksheet s daty
  const worksheet = workbook.getWorksheet("Changes");

  if (!worksheet) {
    console.log("Worksheet 'Changes' not found, trying to find table by name");

    // Zkusit najít tabulku napříč všemi worksheety
    const tables = workbook.getTables();
    const changesTable = tables.find(t =>
      t.getName().toLowerCase().includes("change") ||
      t.getName().toLowerCase().includes("zmeny")
    );

    if (changesTable) {
      return getDataFromTable(changesTable);
    }

    console.log("No suitable table found");
    return null;
  }

  // Získat data z worksheetu
  const usedRange = worksheet.getUsedRange();
  if (!usedRange) {
    console.log("No data in worksheet");
    return null;
  }

  const values = usedRange.getValues();
  if (values.length < 2) {
    console.log("Not enough data (need headers + at least one data row)");
    return null;
  }

  // První řádek jsou hlavičky
  const headers = values[0] as string[];

  // Mapovat sloupce podle názvů
  const columnMap = mapColumns(headers);

  // Extrahovat datové řádky
  const dataRows: RowData[] = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i];

    // Přeskočit prázdné řádky
    if (!row[columnMap.id] && !row[columnMap.nazev]) {
      continue;
    }

    dataRows.push({
      id: formatValue(row[columnMap.id]),
      datumAktualizace: formatValue(row[columnMap.datumAktualizace]),
      nazev: formatValue(row[columnMap.nazev]),
      todoListPuvodni: formatValue(row[columnMap.todoListPuvodni]),
      todoListNovy: formatValue(row[columnMap.todoListNovy]),
      planovaneSpusteniPuvodni: formatValue(row[columnMap.planovaneSpusteniPuvodni]),
      planovaneSpusteniNovy: formatValue(row[columnMap.planovaneSpusteniNovy]),
      zmenil: formatValue(row[columnMap.zmenil])
    });
  }

  return {
    headers: headers,
    rows: dataRows
  };
}

function getDataFromTable(table: ExcelScript.Table): ExcelData | null {
  // Získat hlavičky
  const headerRange = table.getHeaderRowRange();
  if (!headerRange) {
    console.log("No header row in table");
    return null;
  }

  const headers = headerRange.getValues()[0] as string[];

  // Získat data (bez hlaviček)
  const dataRange = table.getRangeBetweenHeaderAndTotal();
  if (!dataRange) {
    console.log("No data in table");
    return {
      headers: headers,
      rows: []
    };
  }

  const values = dataRange.getValues();
  const columnMap = mapColumns(headers);

  const dataRows: RowData[] = [];
  for (let i = 0; i < values.length; i++) {
    const row = values[i];

    // Přeskočit prázdné řádky
    if (!row[columnMap.id] && !row[columnMap.nazev]) {
      continue;
    }

    dataRows.push({
      id: formatValue(row[columnMap.id]),
      datumAktualizace: formatValue(row[columnMap.datumAktualizace]),
      nazev: formatValue(row[columnMap.nazev]),
      todoListPuvodni: formatValue(row[columnMap.todoListPuvodni]),
      todoListNovy: formatValue(row[columnMap.todoListNovy]),
      planovaneSpusteniPuvodni: formatValue(row[columnMap.planovaneSpusteniPuvodni]),
      planovaneSpusteniNovy: formatValue(row[columnMap.planovaneSpusteniNovy]),
      zmenil: formatValue(row[columnMap.zmenil])
    });
  }

  return {
    headers: headers,
    rows: dataRows
  };
}

function mapColumns(headers: string[]): ColumnMapping {
  // Najít indexy sloupců podle názvů
  // Flexibilní matching pro různé varianty názvů

  const findColumn = (variations: string[]): number => {
    for (const variant of variations) {
      const index = headers.findIndex(h =>
        h.toLowerCase().includes(variant.toLowerCase())
      );
      if (index !== -1) return index;
    }
    return -1;
  };

  return {
    id: findColumn(["id", "ID"]),
    datumAktualizace: findColumn(["datum aktualizace", "datum", "aktualizace", "updated"]),
    nazev: findColumn(["název", "nazev", "name", "úkol"]),
    todoListPuvodni: findColumn(["todo list - původní", "todo list původní", "todo původní", "list původní"]),
    todoListNovy: findColumn(["todo list - nový", "todo list nový", "todo nový", "list nový"]),
    planovaneSpusteniPuvodni: findColumn(["plánované spuštění - původní", "plánované původní", "spuštění původní"]),
    planovaneSpusteniNovy: findColumn(["plánované spuštění - nový", "plánované nový", "spuštění nový"]),
    zmenil: findColumn(["změnil", "zmenil", "změněno", "author", "autor"])
  };
}

function formatValue(value: any): string {
  if (value === null || value === undefined) {
    return "";
  }

  // Pokud je to datum, zformátovat
  if (value instanceof Date) {
    return formatDateTime(value.toISOString());
  }

  // Pokud to vypadá jako ISO datum string
  if (typeof value === "string" && isISODateString(value)) {
    return formatDateTime(value);
  }

  return String(value);
}

function isISODateString(str: string): boolean {
  if (!str) return false;
  // Základní kontrola ISO formátu
  return /^\d{4}-\d{2}-\d{2}/.test(str);
}

function formatDateTime(dateString: string): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    // Formát: DD.MM.YYYY HH:MM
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

function formatDataForGoogleSheets(excelData: ExcelData): GoogleSheetsData {
  // Definovat hlavičky pro Google Sheets tabulku ChangesP
  const sheetsHeaders = [
    "ID",
    "Datum aktualizace",
    "Název",
    "ToDo list - Původní",
    "ToDo list - Nový",
    "Plánované spuštění - Původní",
    "Plánované spuštění - Nový",
    "Změnil"
  ];

  // Převést data do formátu pole polí pro Google Sheets
  const sheetsRows = excelData.rows.map(row => [
    row.id,
    row.datumAktualizace,
    row.nazev,
    row.todoListPuvodni,
    row.todoListNovy,
    row.planovaneSpusteniPuvodni,
    row.planovaneSpusteniNovy,
    row.zmenil
  ]);

  return {
    headers: sheetsHeaders,
    rows: sheetsRows
  };
}

// Interfaces

// Struktura dat z Power Automate "List rows present in a table"
interface ExternalTableData {
  value: any[];  // Pole řádků z Excel tabulky
  "@odata.context"?: string;
  "@odata.count"?: number;
}

interface RowData {
  id: string;
  datumAktualizace: string;
  nazev: string;
  todoListPuvodni: string;
  todoListNovy: string;
  planovaneSpusteniPuvodni: string;
  planovaneSpusteniNovy: string;
  zmenil: string;
}

interface ExcelData {
  headers: string[];
  rows: RowData[];
}

interface GoogleSheetsData {
  headers: string[];
  rows: string[][];
}

interface ColumnMapping {
  id: number;
  datumAktualizace: number;
  nazev: number;
  todoListPuvodni: number;
  todoListNovy: number;
  planovaneSpusteniPuvodni: number;
  planovaneSpusteniNovy: number;
  zmenil: number;
}

interface SyncResult {
  success: boolean;
  message?: string;
  error?: string;
  rowCount: number;
  headers?: string[];
  data?: string[][];
}