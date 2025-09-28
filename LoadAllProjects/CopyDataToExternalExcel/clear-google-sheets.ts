// Clear Worksheet Data
// Script pro vymazání všech dat z worksheetu ChangesP v aktuálním Excel sešitu

async function main(workbook: ExcelScript.Workbook): Promise<ClearResult> {
  try {
    console.log("Starting clear operation for ChangesP worksheet");

    // Najít worksheet ChangesP
    let worksheet = workbook.getWorksheet("ChangesP");

    if (!worksheet) {
      console.log("Worksheet 'ChangesP' not found, creating new one");
      worksheet = workbook.addWorksheet("ChangesP");
      setupHeaders(worksheet);
      return {
        success: true,
        message: "Created new ChangesP worksheet with headers",
        rowsDeleted: 0
      };
    }

    // Získat použitý rozsah
    const usedRange = worksheet.getUsedRange();

    if (!usedRange) {
      console.log("Worksheet is already empty");
      setupHeaders(worksheet);
      return {
        success: true,
        message: "Worksheet was empty, added headers",
        rowsDeleted: 0
      };
    }

    // Získat počet řádků
    const rowCount = usedRange.getRowCount();

    if (rowCount <= 2) {
      console.log("Only headers and template row present, nothing to clear");

      // Ujistit se, že máme správné formátování
      if (rowCount === 1) {
        console.log("Setting up headers (missing headers)");
        setupHeaders(worksheet);
      }

      return {
        success: true,
        message: "No data to clear (only headers and template row)",
        rowsDeleted: 0
      };
    }

    // Jednodušší přístup: smazat všechny řádky kromě prvního a znovu nastavit
    const dataRowCount = rowCount - 1; // Počet řádků k smazání (všechny kromě hlaviček)
    console.log(`Total rows: ${rowCount}, will delete all data rows`);

    // Smazat celý worksheet kromě hlaviček a znovu nastavit
    const dataRange = worksheet.getRange(`A2:H${rowCount}`);
    dataRange.delete(ExcelScript.DeleteShiftDirection.up);

    // Přidat prázdný template řádek
    const templateRow = worksheet.getRange("A2:H2");
    //templateRow.setValues([["", "", "", "", "", "", "", ""]]);

    // Nastavit normální formátování pro template řádek
    const templateFormat = templateRow.getFormat();
    templateFormat.getFill().clear();
    templateFormat.getFont().setColor("#000000");
    templateFormat.getFont().setBold(false);

    console.log(`Successfully deleted ${dataRowCount} rows and added template row`);

    return {
      success: true,
      message: `Deleted ${dataRowCount} data rows from ChangesP`,
      rowsDeleted: dataRowCount
    };

  } catch (error) {
    console.log(`Error during clear operation: ${error}`);
    return {
      success: false,
      error: (error as Error).message,
      rowsDeleted: 0
    };
  }
}

function setupHeaders(worksheet: ExcelScript.Worksheet): void {
  console.log("Setting up headers for ChangesP worksheet");

  const headers = [
    "ID",
    "DatumAktualizace",
    "Název",
    "ToDo list - Původní",
    "ToDo list - Nový",
    "Plánované spuštění - Původní",
    "Plánované spuštění - Nový",
    "Změnil"
  ];

  try {
    // Nastavit hlavičky
    const headerRange = worksheet.getRange("A1:H1");
    headerRange.setValues([headers]);

    // Formátovat hlavičky
    const headerFormat = headerRange.getFormat();
    headerFormat.getFill().setColor("#4472C4");
    headerFormat.getFont().setColor("white");
    headerFormat.getFont().setBold(true);

    console.log("Headers set successfully");

    // Přidat prázdný template řádek
    const templateRow = worksheet.getRange("A2:H2");
    templateRow.setValues([["", "", "", "", "", "", "", ""]]);

    // Nastavit normální formátování pro template řádek
    const templateFormat = templateRow.getFormat();
    templateFormat.getFill().clear();
    templateFormat.getFont().setColor("#000000");
    templateFormat.getFont().setBold(false);

    console.log("Template row added successfully");

  } catch (error) {
    console.log(`Error setting up headers: ${error}`);
    throw error;
  }
}


// Interface
interface ClearResult {
  success: boolean;
  message?: string;
  error?: string;
  rowsDeleted?: number;
}