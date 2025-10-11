import * as ExcelJS from 'exceljs';
import * as dotenv from 'dotenv';
import * as path from 'path';
import Anthropic from '@anthropic-ai/sdk';

dotenv.config();

const EXCEL_FILE = process.env.EXCEL_FILE || 'output/freelo-project-520016-2025-10-09.xlsx';
const AI_API_KEY = process.env.AI_API_KEY || '';

interface TaskData {
  row: number;
  id: string | number;
  todoList: string;
  name: string;
  deadline: string;
  state: string;
  assignedTo: string;
  summary: string;
}

async function loadExcelData(): Promise<{ workbook: ExcelJS.Workbook; tasks: TaskData[] }> {
  const workbook = new ExcelJS.Workbook();
  const filePath = path.join(__dirname, EXCEL_FILE);

  await workbook.xlsx.readFile(filePath);
  const worksheet = workbook.getWorksheet('Freelo Úkoly - Přehled');

  if (!worksheet) {
    throw new Error('Worksheet "Freelo Úkoly - Přehled" not found');
  }

  const tasks: TaskData[] = [];

  // Skip header row (row 1), start from row 2
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // Skip header

    const values = row.values as (string | number)[];

    tasks.push({
      row: rowNumber,
      id: values[1] || '',
      todoList: String(values[2] || ''),
      name: String(values[3] || ''),
      deadline: String(values[4] || ''),
      state: String(values[5] || ''),
      assignedTo: String(values[6] || ''),
      summary: String(values[7] || ''),
    });
  });

  // Remove header task if it exists
  const filteredTasks = tasks.filter(t => t.row > 1);

  console.log(`Loaded ${filteredTasks.length} tasks from Excel`);
  return { workbook, tasks: filteredTasks };
}

async function prioritizeTasksWithAI(tasks: TaskData[]): Promise<Map<number, number>> {
  if (!AI_API_KEY) {
    throw new Error('AI_API_KEY not set in .env file');
  }

  const anthropic = new Anthropic({
    apiKey: AI_API_KEY,
  });

  console.log('\nAnalyzing tasks with AI...');

  // Prepare task list for AI
  const tasksList = tasks.map((task, index) => {
    return `${index + 1}. [${task.todoList}] ${task.name}
   Termín: ${task.deadline}
   Stav: ${task.state}
   Přiřazeno: ${task.assignedTo}
   Shrnutí: ${task.summary.substring(0, 500)}...
`;
  }).join('\n');

  const prompt = `Analyzuj následující ${tasks.length} úkolů z projektu a přiřaď každému prioritu od 1 do ${tasks.length}, kde:
- 1 = nejvyšší priorita (nejdůležitější, urgentní, kritické úkoly)
- ${tasks.length} = nejnižší priorita (méně důležité, odkládatelné úkoly)

Kritéria pro stanovení priority:
1. Termín dokončení (blízké termíny = vyšší priorita)
2. Stav úkolu (aktivní úkoly = vyšší priorita než dokončené)
3. Závislosti a dopad na projekt
4. Komplexita a časová náročnost
5. Kritičnost pro projekt

DŮLEŽITÉ: Každá priorita (1-${tasks.length}) musí být použita právě jednou. Nesmí se opakovat!

Seznam úkolů:

${tasksList}

Vrať odpověď POUZE jako JSON pole čísel v tomto formátu, bez dalšího textu:
[priority_ukolu_1, priority_ukolu_2, priority_ukolu_3, ...]

Kde každé číslo odpovídá prioritě úkolu v pořadí, jak jsou uvedeny výše.`;

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: prompt
      }]
    });

    const responseText = message.content[0].type === 'text'
      ? message.content[0].text
      : '';

    console.log('\nAI Response:', responseText);

    // Extract JSON array from response
    const jsonMatch = responseText.match(/\[[\d,\s]+\]/);
    if (!jsonMatch) {
      throw new Error('Could not extract JSON array from AI response');
    }

    const priorities: number[] = JSON.parse(jsonMatch[0]);

    if (priorities.length !== tasks.length) {
      throw new Error(`Expected ${tasks.length} priorities, got ${priorities.length}`);
    }

    // Validate priorities are 1 to tasks.length
    const uniquePriorities = new Set(priorities);
    if (uniquePriorities.size !== tasks.length) {
      console.warn('Warning: Some priorities are duplicated. AI did not follow instructions.');
    }

    // Create map of row number to priority
    const priorityMap = new Map<number, number>();
    tasks.forEach((task, index) => {
      priorityMap.set(task.row, priorities[index]);
    });

    return priorityMap;

  } catch (error) {
    console.error('Error calling AI API:', error);
    throw error;
  }
}

async function updateExcelWithPriorities(
  workbook: ExcelJS.Workbook,
  priorityMap: Map<number, number>
): Promise<void> {
  const worksheet = workbook.getWorksheet('Freelo Úkoly - Přehled');

  if (!worksheet) {
    throw new Error('Worksheet not found');
  }

  // Add "Priorita" header in column H
  const headerRow = worksheet.getRow(1);
  headerRow.getCell(8).value = 'Priorita';
  headerRow.getCell(8).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.getCell(8).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' },
  };
  headerRow.getCell(8).alignment = { vertical: 'middle', horizontal: 'center' };

  // Update each row with priority
  priorityMap.forEach((priority, rowNumber) => {
    const row = worksheet.getRow(rowNumber);
    row.getCell(8).value = priority;
    row.getCell(8).alignment = { horizontal: 'center', vertical: 'middle' };

    // Color code by priority (top 10 = red, 11-20 = yellow, rest = green)
    if (priority <= 10) {
      row.getCell(8).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFF6B6B' }, // Light red
      };
      row.getCell(8).font = { bold: true };
    } else if (priority <= 20) {
      row.getCell(8).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFFFD93D' }, // Light yellow
      };
    } else {
      row.getCell(8).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF95E1D3' }, // Light green
      };
    }
  });

  // Set column width
  worksheet.getColumn(8).width = 12;

  // Save updated file
  const outputPath = path.join(__dirname, EXCEL_FILE.replace('.xlsx', '-prioritized.xlsx'));
  await workbook.xlsx.writeFile(outputPath);

  console.log(`\n✓ Updated Excel file saved: ${outputPath}`);
}

async function main() {
  try {
    console.log('=== Freelo Tasks Prioritization ===\n');

    // Load Excel data
    console.log('Loading Excel file...');
    const { workbook, tasks } = await loadExcelData();

    // Prioritize with AI
    const priorityMap = await prioritizeTasksWithAI(tasks);

    // Update Excel
    console.log('\nUpdating Excel file with priorities...');
    await updateExcelWithPriorities(workbook, priorityMap);

    console.log('\n✓ Prioritization completed successfully!');
    console.log(`\nPriority legend:`);
    console.log('  🔴 1-10: High priority (red)');
    console.log('  🟡 11-20: Medium priority (yellow)');
    console.log('  🟢 21+: Lower priority (green)');

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();
