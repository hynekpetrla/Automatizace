import axios, { AxiosInstance } from 'axios';
import * as ExcelJS from 'exceljs';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables
dotenv.config();

// Configuration
const FREELO_EMAIL = process.env.FREELO_EMAIL || '';
const FREELO_API_KEY = process.env.FREELO_API_KEY || '';
const PROJECT_ID = parseInt(process.env.PROJECT_ID || '520016');
const FREELO_API_BASE = 'https://api.freelo.io/v1';

// Interfaces
interface FreeloApiResponse {
  total: number;
  count: number;
  page: number;
  per_page: number;
  data: {
    tasks: FreeloTask[];
  };
}

interface FreeloTask {
  id: number;
  name: string;
  date_add: string;
  date_edited_at: string;
  due_date?: string;
  due_date_end?: string;
  parent_task_id?: number | null;
  count_comments: number;
  tasklist?: {
    id: number;
    name: string;
  };
  project?: {
    id: number;
    name: string;
  };
}

interface FreeloTaskDetail {
  id: number;
  name: string;
  date_add: string;
  date_edited_at: string;
  due_date?: string;
  due_date_end?: string;
  parent_task_id?: number | null;
  tasklist?: {
    id: number;
    name: string;
  };
  project?: {
    id: number;
    name: string;
  };
  comments?: Array<{
    id: number;
    content: string;
    date_add: string;
    author: {
      id: number;
      fullname: string;
    };
    is_description: boolean;
  }>;
  worker?: {
    id: number;
    fullname: string;
  };
  priority_enum?: string;
  state?: {
    id: number;
    state: string;
  };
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

// Utility functions
function sleep(milliseconds: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

function formatDate(dateString: string): string {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('cs-CZ') + ' ' + date.toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });
  } catch (error) {
    return dateString;
  }
}

function formatDueDate(dueDateString: string, dueDateEndString: string): string {
  const dateToUse = dueDateString || dueDateEndString;
  if (!dateToUse) return '';

  try {
    const date = new Date(dateToUse);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  } catch (error) {
    return '';
  }
}

function stripHtml(html: string): string {
  if (!html) return '';
  let text = html.replace(/<[^>]*>/g, '');
  text = text.replace(/&nbsp;/g, ' ');
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/\s+/g, ' ').trim();
  return text;
}

// API functions
async function getTaskDetail(apiClient: AxiosInstance, taskId: number): Promise<FreeloTaskDetail | null> {
  try {
    const response = await apiClient.get<FreeloTaskDetail>(`/task/${taskId}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to get task detail for task ${taskId}:`, error);
    return null;
  }
}

async function collectProjectTasks(apiClient: AxiosInstance): Promise<FreeloTaskDetail[]> {
  const allTasks: FreeloTaskDetail[] = [];
  let currentPage = 0;
  let hasMorePages = true;

  console.log(`Starting to fetch tasks from project ${PROJECT_ID}...`);

  while (hasMorePages) {
    try {
      const response = await apiClient.get<FreeloApiResponse>('/all-tasks', {
        params: {
          state_id: 1,
          'projects_ids[]': PROJECT_ID,
          p: currentPage,
        },
      });

      const tasks = response.data.data.tasks;

      if (tasks.length === 0) {
        hasMorePages = false;
        break;
      }

      // Filter only main tasks (not subtasks)
      const mainTasks = tasks.filter((task: FreeloTask) =>
        task.parent_task_id === null
      );

      console.log(`Page ${currentPage}: ${mainTasks.length}/${tasks.length} main tasks`);

      // Get detailed information for each task
      for (const task of mainTasks) {
        console.log(`Fetching details for task ${task.id}...`);
        const taskDetail = await getTaskDetail(apiClient, task.id);
        if (taskDetail) {
          allTasks.push(taskDetail);
        }
        // Small delay to avoid rate limiting (max 25 requests per minute)
        await sleep(2500);
      }

      // Check if there are more pages
      const totalPages = Math.ceil(response.data.total / response.data.per_page);
      if (response.data.page < totalPages - 1) {
        currentPage++;
      } else {
        hasMorePages = false;
      }

      await sleep(2500);
    } catch (error) {
      console.error(`Error fetching page ${currentPage}:`, error);
      break;
    }
  }

  return allTasks;
}

function generateTaskSummary(task: FreeloTaskDetail): string {
  let summary = '';

  // Task name
  summary += `Úkol: ${task.name}\n\n`;

  // Worker assignment
  if (task.worker) {
    summary += `Přiřazeno: ${task.worker.fullname}\n`;
  }

  // Priority
  if (task.priority_enum) {
    const priority = task.priority_enum === 'h' ? 'Vysoká' :
                    task.priority_enum === 'm' ? 'Střední' : 'Nízká';
    summary += `Priorita: ${priority}\n`;
  }

  summary += '\n';

  // Description (first comment with is_description flag)
  if (task.comments && task.comments.length > 0) {
    const description = task.comments.find(c => c.is_description);
    if (description) {
      const cleanContent = stripHtml(description.content);
      if (cleanContent) {
        summary += `Popis:\n${cleanContent}\n\n`;
      }
    }

    // Other comments
    const otherComments = task.comments.filter(c => !c.is_description);
    if (otherComments.length > 0) {
      summary += `Komentáře (${otherComments.length}):\n`;
      otherComments.forEach((comment, index) => {
        const cleanContent = stripHtml(comment.content);
        if (cleanContent) {
          summary += `${index + 1}. ${comment.author.fullname} (${formatDate(comment.date_add)}):\n${cleanContent}\n\n`;
        }
      });
    }
  }

  return summary.trim();
}

async function createExcelFile(tasks: FreeloTaskDetail[]): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Freelo Úkoly - Přehled');

  // Setup headers
  const headers = ['ID', 'ToDo list', 'Název úkolu', 'Termín', 'Stav', 'Přiřazeno', 'Shrnutí'];
  worksheet.addRow(headers);

  // Style headers
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' },
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };

  // Add data
  tasks.forEach((task) => {
    const summary = generateTaskSummary(task);
    const state = task.state ? task.state.state : '';
    const worker = task.worker ? task.worker.fullname : '';

    worksheet.addRow([
      task.id || '',
      task.tasklist ? task.tasklist.name || '' : '',
      task.name || '',
      formatDueDate(task.due_date || '', task.due_date_end || ''),
      state,
      worker,
      summary,
    ]);
  });

  // Set column widths
  worksheet.getColumn(1).width = 10;  // ID
  worksheet.getColumn(2).width = 25;  // ToDo list
  worksheet.getColumn(3).width = 35;  // Název
  worksheet.getColumn(4).width = 15;  // Termín
  worksheet.getColumn(5).width = 15;  // Stav
  worksheet.getColumn(6).width = 20;  // Přiřazeno
  worksheet.getColumn(7).width = 80;  // Shrnutí

  // Wrap text in summary column
  worksheet.getColumn(7).alignment = { wrapText: true, vertical: 'top' };

  // Add summary info
  worksheet.getCell('I1').value = 'Celkem úkolů:';
  worksheet.getCell('J1').value = tasks.length;
  worksheet.getCell('I2').value = 'Aktualizace:';
  worksheet.getCell('J2').value = new Date().toLocaleString('cs-CZ');
  worksheet.getCell('I3').value = 'Projekt ID:';
  worksheet.getCell('J3').value = PROJECT_ID;

  worksheet.getColumn(9).font = { bold: true };

  // Save file
  const outputDir = path.join(__dirname, 'output');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const fileName = `freelo-project-${PROJECT_ID}-${new Date().toISOString().split('T')[0]}.xlsx`;
  const filePath = path.join(outputDir, fileName);

  await workbook.xlsx.writeFile(filePath);
  console.log(`\nExcel file created: ${filePath}`);
}

// Main function
async function main() {
  try {
    console.log('=== Freelo to Excel Exporter ===\n');

    // Create API client
    const apiClient = createApiClient();
    console.log('API client created successfully\n');

    // Collect tasks
    const tasks = await collectProjectTasks(apiClient);
    console.log(`\nTotal tasks collected: ${tasks.length}`);

    if (tasks.length === 0) {
      console.log('No tasks found. Exiting...');
      return;
    }

    // Create Excel file
    console.log('\nCreating Excel file...');
    await createExcelFile(tasks);

    console.log('\n✓ Export completed successfully!');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

// Run the script
main();
