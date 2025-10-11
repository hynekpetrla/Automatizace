import * as ExcelJS from 'exceljs';
import * as path from 'path';

const EXCEL_FILE = 'output/freelo-project-520016-2025-10-09.xlsx';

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

async function loadAndPrioritize() {
  const workbook = new ExcelJS.Workbook();
  const filePath = path.join(__dirname, EXCEL_FILE);

  await workbook.xlsx.readFile(filePath);
  const worksheet = workbook.getWorksheet('Freelo Úkoly - Přehled');

  if (!worksheet) {
    throw new Error('Worksheet not found');
  }

  const tasks: TaskData[] = [];

  // Load all tasks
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

  console.log('\n=== Načtené úkoly ===\n');
  tasks.forEach((task, index) => {
    console.log(`${index + 1}. [${task.todoList}] ${task.name}`);
    console.log(`   Termín: ${task.deadline} | Stav: ${task.state} | Přiřazeno: ${task.assignedTo}`);
    console.log(`   Shrnutí: ${task.summary.substring(0, 200)}...`);
    console.log('');
  });

  console.log(`\nCelkem úkolů: ${tasks.length}`);
  console.log('\nNyní můžete Claude požádat o přiřazení priorit 1-${tasks.length}');
}

loadAndPrioritize().catch(console.error);
