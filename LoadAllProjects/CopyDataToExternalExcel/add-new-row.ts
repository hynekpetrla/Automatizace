// Excel to Excel Sync
// Synchronizuje data z externího Excel souboru (přes Power Automate) do jiného Excel sešitu
// Může také přijímat data přímo z webhook trackeru pro přidání změn do Excel tabulky

function main(workbook: ExcelScript.Workbook, inputData?: object) {
  try {
    console.log("Starting Excel to Excel synchronization");
    console.log(`Received data from Power Automate: ${JSON.stringify(inputData).substring(0, 200)}...`);

    // Check for missing input data
    if (!inputData) {
      console.log("No input data received");
      const errorResult: SyncResult = {
        success: false,
        error: "No input data received",
        rowCount: 0
      };
      return errorResult;
    }

    let processedData: ExcelData;
    let isWebhookData = false;

    // Check if this is webhook data or table data
    const dataObj: InputData = inputData as InputData;
    const changeRecords: ChangeRecord[] | undefined = dataObj.changeRecords;
    const value: TableRow[] | undefined = dataObj.value;

    if (changeRecords && Array.isArray(changeRecords)) {
      // This is data from webhook tracker
      console.log("Processing webhook change data");
      isWebhookData = true;

      if (changeRecords.length === 0) {
        console.log("No change records in webhook data");
        const errorResult: SyncResult = {
          success: false,
          error: "No change records found",
          rowCount: 0
        };
        return errorResult;
      }

      // Process webhook change records
      processedData = processWebhookData(changeRecords);
    } else if (value && Array.isArray(value)) {
      // This is regular table data
      const rows: TableRow[] = value;
      console.log(`Found ${rows.length} rows from external Excel table`);

      if (rows.length === 0) {
        console.log("No data rows to process");
        const errorResult: SyncResult = {
          success: false,
          error: "No data found in source table",
          rowCount: 0
        };
        return errorResult;
      }

      // Zpracovat data z Power Automate
      processedData = processExternalData(rows);
    } else {
      // Invalid data structure
      console.log("Invalid input data structure - no value or changeRecords found");
      const errorResult: SyncResult = {
        success: false,
        error: "Invalid input data structure",
        rowCount: 0
      };
      return errorResult;
    }

    // Připravit data pro Excel tabulku
    const excelData = formatDataForExcel(processedData);

    console.log("Data prepared for Excel");
    console.log(`Headers: ${excelData.headers.length} columns`);
    console.log(`Data rows: ${excelData.rows.length}`);

    // Zapsat data přímo do Excel tabulky
    const writeResult = writeDataToWorksheet(workbook, excelData, isWebhookData);

    if (!writeResult.success) {
      console.log(`Error writing to Excel: ${writeResult.error}`);
      const errorResult: SyncResult = {
        success: false,
        error: writeResult.error || "Failed to write data to Excel",
        rowCount: 0
      };
      return errorResult;
    }

    console.log(`Successfully wrote ${excelData.rows.length} rows to Excel worksheet`);

    // Vrátit výsledek pro Power Automate
    const result: SyncResult = {
      success: true,
      message: writeResult.message || (isWebhookData ? "New change records added to Excel" : "Data replaced in Excel"),
      rowCount: excelData.rows.length,
      headers: excelData.headers,
      data: excelData.rows,
      isAppend: isWebhookData
    };

    return result;

  } catch (error) {
    console.log(`Error during synchronization: ${error}`);
    const errorResult: SyncResult = {
      success: false,
      error: String(error),
      rowCount: 0
    };
    return errorResult;
  }
}

function processWebhookData(changeRecords: ChangeRecord[]): ExcelData {
  const dataRows: RowData[] = [];

  for (const record of changeRecords) {
    dataRows.push({
      id: String(record.id),
      datumAktualizace: record.datumAktualizace,
      typZmeny: record.typZmeny || "",
      nazev: record.nazev,
      todoListPuvodni: record.todoListPuvodni,
      todoListNovy: record.todoListNovy,
      planovaneSpusteniPuvodni: record.planovaneSpusteniPuvodni,
      planovaneSpusteniNovy: record.planovaneSpusteniNovy,
      zmenil: record.zmenil
    });
  }

  return {
    headers: [
      "ID",
      "Datum aktualizace",
      "Typ změny",
      "Název",
      "ToDo list - Původní",
      "ToDo list - Nový",
      "Plánovaný termín - Původní",
      "Plánovaný termín - Nový",
      "Změnil"
    ],
    rows: dataRows
  };
}

function processExternalData(rows: TableRow[]): ExcelData {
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
      typZmeny: formatValue(
        row["Typ změny"] ||
        row["typ_zmeny"] ||
        row.typZmeny ||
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
        row["Plánovaný termín - Původní"] ||
        row["Plánovaný termín Původní"] ||
        row.planovaneSpusteniPuvodni ||
        ""
      ),
      planovaneSpusteniNovy: formatValue(
        row["Plánovaný termín - Nový"] ||
        row["Plánovaný termín Nový"] ||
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
      "Typ změny",
      "Název",
      "ToDo list - Původní",
      "ToDo list - Nový",
      "Plánovaný termín - Původní",
      "Plánovaný termín - Nový",
      "Změnil"
    ],
    rows: dataRows
  };
}

function getExcelTableData(workbook: ExcelScript.Workbook): ExcelData | null {
  // Najít worksheet s daty
  const worksheet: ExcelScript.Worksheet | undefined = workbook.getWorksheet("ChangesP");

  if (!worksheet) {
    console.log("Worksheet 'ChangesP' not found, trying to find table by name");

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
      typZmeny: formatValue(row[columnMap.typZmeny]),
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
      typZmeny: formatValue(row[columnMap.typZmeny]),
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
    typZmeny: findColumn(["typ změny", "typ zmeny", "type"]),
    nazev: findColumn(["název", "nazev", "name", "úkol"]),
    todoListPuvodni: findColumn(["todo list - původní", "todo list původní", "todo původní", "list původní"]),
    todoListNovy: findColumn(["todo list - nový", "todo list nový", "todo nový", "list nový"]),
    planovaneSpusteniPuvodni: findColumn(["plánovaný termín - původní", "plánovaný termín původní", "plánované původní", "spuštění původní"]),
    planovaneSpusteniNovy: findColumn(["plánovaný termín - nový", "plánovaný termín nový", "plánované nový", "spuštění nový"]),
    zmenil: findColumn(["změnil", "zmenil", "změněno", "author", "autor"])
  };
}

function formatValue(value: string | number | boolean | Date | null | undefined): string {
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

function writeDataToWorksheet(
  workbook: ExcelScript.Workbook,
  data: ExcelOutputData,
  isAppend: boolean
): { success: boolean; message?: string; error?: string } {
  try {
    // Najít nebo vytvořit worksheet ChangesP
    let worksheet = workbook.getWorksheet("ChangesP");

    if (!worksheet) {
      console.log("Creating new worksheet 'ChangesP'");
      worksheet = workbook.addWorksheet("ChangesP");
    }

    if (isAppend) {
      // Přidat data na konec existující tabulky
      const usedRange = worksheet.getUsedRange();

      if (!usedRange) {
        // Prázdný worksheet - přidat hlavičky a data
        console.log("Empty worksheet, adding headers and data");

        // Přidat hlavičky
        const headerRange = worksheet.getRange("A1:I1");
        headerRange.setValues([data.headers]);
        headerRange.getFormat().getFill().setColor("#4472C4");
        headerRange.getFormat().getFont().setColor("white");
        headerRange.getFormat().getFont().setBold(true);

        // Přidat data
        if (data.rows.length > 0) {
          const dataRange = worksheet.getRange(`A2:I${1 + data.rows.length}`);
          dataRange.setValues(data.rows);
        }
      } else {
        // Přidat data na konec
        const lastRow = usedRange.getRowCount() + 1;
        console.log(`Appending data starting at row ${lastRow}`);

        if (data.rows.length > 0) {
          const dataRange = worksheet.getRange(`A${lastRow}:I${lastRow + data.rows.length - 1}`);
          dataRange.setValues(data.rows);
        }
      }

      return {
        success: true,
        message: `Added ${data.rows.length} rows to ChangesP worksheet`
      };

    } else {
      // Nahradit všechna data
      console.log("Replacing all data in worksheet");

      // Vymazat existující data
      const usedRange = worksheet.getUsedRange();
      if (usedRange) {
        usedRange.clear();
      }

      // Přidat hlavičky
      const headerRange = worksheet.getRange("A1:I1");
      headerRange.setValues([data.headers]);
      headerRange.getFormat().getFill().setColor("#4472C4");
      headerRange.getFormat().getFont().setColor("white");
      headerRange.getFormat().getFont().setBold(true);

      // Přidat data
      if (data.rows.length > 0) {
        const dataRange = worksheet.getRange(`A2:I${1 + data.rows.length}`);
        dataRange.setValues(data.rows);
      }

      return {
        success: true,
        message: `Replaced all data with ${data.rows.length} rows in ChangesP worksheet`
      };
    }

  } catch (error) {
    console.log(`Error writing to worksheet: ${error}`);
    return {
      success: false,
      error: String(error)
    };
  }
}

function formatDataForExcel(sourceData: ExcelData): ExcelOutputData {
  // Definovat hlavičky pro Excel tabulku ChangesP
  const excelHeaders = [
    "ID",
    "Datum aktualizace",
    "Typ změny",
    "Název",
    "ToDo list - Původní",
    "ToDo list - Nový",
    "Plánovaný termín - Původní",
    "Plánovaný termín - Nový",
    "Změnil"
  ];

  // Převést data do formátu pole polí pro Excel
  const excelRows = sourceData.rows.map(row => [
    row.id,
    row.datumAktualizace,
    row.typZmeny || "",
    row.nazev,
    row.todoListPuvodni,
    row.todoListNovy,
    row.planovaneSpusteniPuvodni,
    row.planovaneSpusteniNovy,
    row.zmenil
  ]);

  return {
    headers: excelHeaders,
    rows: excelRows
  };
}

// Interfaces

// Kombinovaný typ pro vstupní data
interface InputData {
  // Properties from ExternalTableData
  value?: TableRow[];
  "@odata.context"?: string;
  "@odata.count"?: number;

  // Properties from WebhookChangeData
  success?: boolean;
  message?: string;
  changeRecords?: ChangeRecord[];
  changes?: {
    hasChanges: boolean;
    todoList?: {
      changed: boolean;
      oldValue: string;
      newValue: string;
    };
    planovaneSpusteni?: {
      changed: boolean;
      oldValue: string;
      newValue: string;
    };
  };
}

// Struktura dat z Power Automate "List rows present in a table"
interface ExternalTableData {
  value: TableRow[];  // Pole řádků z Excel tabulky
  "@odata.context"?: string;
  "@odata.count"?: number;
}

interface RowData {
  id: string;
  datumAktualizace: string;
  typZmeny?: string;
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

interface ExcelOutputData {
  headers: string[];
  rows: (string | number)[][];
}

// Type for table row data
interface TableRow {
  ID?: string | number;
  id?: string | number;
  "Datum aktualizace"?: string;
  datum_aktualizace?: string;
  datumAktualizace?: string;
  "Typ změny"?: string;
  typ_zmeny?: string;
  typZmeny?: string;
  "Název"?: string;
  Nazev?: string;
  nazev?: string;
  name?: string;
  "ToDo list - Původní"?: string;
  "ToDo list Původní"?: string;
  todoListPuvodni?: string;
  "ToDo list - Nový"?: string;
  "ToDo list Nový"?: string;
  todoListNovy?: string;
  "Plánovaný termín - Původní"?: string;
  "Plánovaný termín Původní"?: string;
  planovaneSpusteniPuvodni?: string;
  "Plánovaný termín - Nový"?: string;
  "Plánovaný termín Nový"?: string;
  planovaneSpusteniNovy?: string;
  "Změnil"?: string;
  Zmenil?: string;
  zmenil?: string;
  author?: string;
}

interface ColumnMapping {
  id: number;
  datumAktualizace: number;
  typZmeny: number;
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
  data?: (string | number)[][];
  isAppend?: boolean;
}

// Data from webhook tracker
interface WebhookChangeData {
  success: boolean;
  message?: string;
  changeRecords?: ChangeRecord[];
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