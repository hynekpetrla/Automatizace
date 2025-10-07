function main(workbook: ExcelScript.Workbook, jsonInput: string): string {
    // Parsování vstupního JSON
    const data: Record<string, unknown> = JSON.parse(jsonInput);

    // Najít custom_fields
    let targetObject: Record<string, unknown> = data;

    // Pokud má strukturu body.body (z HTTP response)
    if (data.body && typeof data.body === 'object') {
        targetObject = data.body as Record<string, unknown>;
    }

    // Zjednodušení custom_fields
    if (targetObject.custom_fields && Array.isArray(targetObject.custom_fields)) {
        targetObject.custom_fields = targetObject.custom_fields.map((field: Record<string, unknown>) => ({
            name: field.name,
            value: field.value
        }));
    }

    // Vrácení jako string
    return JSON.stringify(data);
}