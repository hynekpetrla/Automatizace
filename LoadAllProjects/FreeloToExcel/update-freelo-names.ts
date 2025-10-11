import axios, { AxiosInstance } from 'axios';
import * as ExcelJS from 'exceljs';
import * as dotenv from 'dotenv';
import * as path from 'path';
import * as readline from 'readline';

dotenv.config();

const FREELO_EMAIL = process.env.FREELO_EMAIL || '';
const FREELO_API_KEY = process.env.FREELO_API_KEY || '';
const FREELO_API_BASE = 'https://api.freelo.io/v1';
const EXCEL_FILE = 'output/freelo-project-520016-2025-10-09-final.xlsx';

interface TaskUpdate {
  taskId: number;
  oldName: string;
  newName: string;
  todoList: string;
  priority: number;
}

// Create axios instance with auth
function createApiClient(): AxiosInstance {
  if (!FREELO_EMAIL || !FREELO_API_KEY) {
    throw new Error('FREELO_EMAIL and FREELO_API_KEY must be set in .env file');
  }

  return axios.create({
    baseURL: FREELO_API_BASE,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'User-Agent': 'FreeloToExcel/1.0',
    },
    auth: {
      username: FREELO_EMAIL,
      password: FREELO_API_KEY,
    },
  });
}

// Load task updates from Excel
async function loadTaskUpdates(): Promise<TaskUpdate[]> {
  const workbook = new ExcelJS.Workbook();
  const filePath = path.join(__dirname, EXCEL_FILE);

  await workbook.xlsx.readFile(filePath);
  const worksheet = workbook.getWorksheet('Freelo Úkoly - Přehled');

  if (!worksheet) {
    throw new Error('Worksheet not found');
  }

  const updates: TaskUpdate[] = [];

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // Skip header

    const values = row.values as (string | number)[];

    updates.push({
      taskId: Number(values[1]),
      priority: Number(values[2] || 999),
      todoList: String(values[3] || ''),
      oldName: String(values[4] || ''),
      newName: String(values[5] || ''),
    });
  });

  return updates;
}

// Ask user for confirmation
function askConfirmation(question: string): Promise<boolean> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question + ' (y/n/q): ', (answer) => {
      rl.close();
      const normalized = answer.toLowerCase().trim();
      if (normalized === 'q' || normalized === 'quit') {
        console.log('\nUkončuji...');
        process.exit(0);
      }
      resolve(normalized === 'y' || normalized === 'yes' || normalized === 'a' || normalized === 'ano');
    });
  });
}

// Update task name in Freelo
async function updateTaskName(apiClient: AxiosInstance, taskId: number, newName: string): Promise<boolean> {
  try {
    await apiClient.post(`/task/${taskId}`, {
      name: newName,
    });
    return true;
  } catch (error) {
    console.error(`  ❌ Chyba při aktualizaci: ${error}`);
    return false;
  }
}

// Delay function
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  console.log('=== Aktualizace názvů úkolů ve Freelo ===\n');

  // Create API client
  const apiClient = createApiClient();
  console.log('✓ API client vytvořen\n');

  // Load updates
  console.log('Načítám úkoly z Excelu...');
  const updates = await loadTaskUpdates();
  console.log(`✓ Načteno ${updates.length} úkolů\n`);

  // Sort by priority
  updates.sort((a, b) => a.priority - b.priority);

  let updated = 0;
  let skipped = 0;

  console.log('Začínám procházet úkoly (seřazeno podle priority):\n');
  console.log('Příkazy: y/ano = aktualizovat, n/ne = přeskočit, q/quit = ukončit\n');
  console.log('='.repeat(80) + '\n');

  for (let i = 0; i < updates.length; i++) {
    const task = updates[i];

    console.log(`\n${i + 1}/${updates.length} | Priorita: ${task.priority} | ID: ${task.taskId}`);
    console.log(`Todo list: ${task.todoList}`);
    console.log(`\n📋 PŮVODNÍ název:`);
    console.log(`   "${task.oldName}"`);
    console.log(`\n✨ NOVÝ název:`);
    console.log(`   "${task.newName}"`);
    console.log('');

    const confirmed = await askConfirmation('Aktualizovat tento úkol?');

    if (confirmed) {
      console.log('  ⏳ Aktualizuji...');
      const success = await updateTaskName(apiClient, task.taskId, task.newName);

      if (success) {
        console.log('  ✅ Úspěšně aktualizováno!');
        updated++;
        // Rate limiting - 25 requests per minute
        await sleep(2500);
      }
    } else {
      console.log('  ⏭️  Přeskočeno');
      skipped++;
    }

    console.log('-'.repeat(80));
  }

  console.log('\n' + '='.repeat(80));
  console.log('\n📊 SOUHRN:');
  console.log(`   ✅ Aktualizováno: ${updated}`);
  console.log(`   ⏭️  Přeskočeno: ${skipped}`);
  console.log(`   📝 Celkem: ${updates.length}`);
  console.log('\n✓ Hotovo!');
}

main().catch(console.error);
