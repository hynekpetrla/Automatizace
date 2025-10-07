import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Načtení .env souboru ze složky Tests
dotenv.config({ path: path.join(__dirname, '.env') });

interface TestCase {
  id: string;
  name: string;
  CURRENT_DATE?: string;
  input: {
    CONTEXT_DATA: string;
    LAST_COMMENT: string;
    TASK_SUBTASKS: string;
  };
  expect: {
    has_issues: boolean;
    issues?: Array<{
      severity?: string;
      category?: string;
      description_match?: string;
      recommendation_match?: string;
    }>;
    must_not_contain?: string[];
    match_mode?: 'all' | 'any';
  };
}

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  duration: number;
  response?: any;
  validations: Array<{
    check: string;
    passed: boolean;
    message?: string;
  }>;
  errors: string[];
}

interface TestReport {
  timestamp: string;
  total: number;
  passed: number;
  failed: number;
  duration: number;
  results: TestResult[];
}

class PromptTester {
  private apiUrl: string;
  private apiKey: string;
  private systemPrompt: string;

  constructor() {
    // Načtení konfigurace
    this.apiUrl = process.env.AI_API_URL || 'https://ai.mydock.cz/api/chat/completions';
    this.apiKey = process.env.AI_API_KEY || '';

    if (!this.apiKey) {
      throw new Error('AI_API_KEY not found in environment variables. Please set it in .env file.');
    }

    // Načtení system promptu
    const promptPath = path.join(__dirname, '../Prompt/ai-system-prompt.txt');
    this.systemPrompt = fs.readFileSync(promptPath, 'utf-8');
  }

  async runTests(testCaseIds?: string[]): Promise<TestReport> {
    console.log('🧪 Testing Business Freelo Quality Checker');
    console.log('━'.repeat(80));
    console.log('');

    const testCasesDir = path.join(__dirname, 'test-cases');
    const allFiles = fs.readdirSync(testCasesDir).filter(f => f.endsWith('.json'));

    let testFiles = allFiles;
    if (testCaseIds && testCaseIds.length > 0) {
      testFiles = allFiles.filter(f => testCaseIds.some(id => f.includes(id)));
    }

    const startTime = Date.now();
    const results: TestResult[] = [];

    for (let i = 0; i < testFiles.length; i++) {
      const file = testFiles[i];
      const testCase = JSON.parse(
        fs.readFileSync(path.join(testCasesDir, file), 'utf-8')
      ) as TestCase;

      console.log(`[${i + 1}/${testFiles.length}] ${testCase.id}: ${testCase.name}`);

      const result = await this.runTestCase(testCase);
      results.push(result);

      // Výpis výsledků
      result.validations.forEach(v => {
        const icon = v.passed ? '✅' : '❌';
        console.log(`  ${icon} ${v.check}${v.message ? ': ' + v.message : ''}`);
      });

      if (result.errors.length > 0) {
        result.errors.forEach(err => {
          console.log(`  ❌ ERROR: ${err}`);
        });
      }

      console.log(`  ⏱️  Time: ${(result.duration / 1000).toFixed(1)}s`);
      console.log('');
    }

    const totalDuration = Date.now() - startTime;
    const passed = results.filter(r => r.passed).length;
    const failed = results.length - passed;

    console.log('━'.repeat(80));
    console.log(`Results: ${passed}/${results.length} PASSED (${((passed / results.length) * 100).toFixed(1)}%)`);

    if (failed > 0) {
      const failedIds = results.filter(r => !r.passed).map(r => r.id);
      console.log(`Failed: ${failedIds.join(', ')}`);
    }

    console.log('');
    console.log(`Total time: ${(totalDuration / 1000).toFixed(1)}s`);

    const report: TestReport = {
      timestamp: new Date().toISOString(),
      total: results.length,
      passed,
      failed,
      duration: totalDuration,
      results
    };

    // Uložení reportu
    const reportPath = path.join(
      __dirname,
      'results',
      `test-report-${new Date().toISOString().replace(/[:.]/g, '-')}.json`
    );
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`📄 Report saved to: ${reportPath}`);

    return report;
  }

  private async runTestCase(testCase: TestCase): Promise<TestResult> {
    const startTime = Date.now();
    const validations: Array<{ check: string; passed: boolean; message?: string }> = [];
    const errors: string[] = [];

    try {
      // Nahrazení variables v promptu
      let promptWithData = this.systemPrompt;
      promptWithData = promptWithData.replace('{{CONTEXT_DATA}}', testCase.input.CONTEXT_DATA);
      promptWithData = promptWithData.replace('{{LAST_COMMENT}}', testCase.input.LAST_COMMENT);
      promptWithData = promptWithData.replace('{{TASK_SUBTASKS}}', testCase.input.TASK_SUBTASKS);

      // Nahrazení CURRENT_DATE pokud je definováno v testovacím případu
      const currentDate = testCase.CURRENT_DATE || new Date().toISOString().split('T')[0];
      promptWithData = promptWithData.replace(/\{\{CURRENT_DATE\}\}/g, currentDate);

      // Sestavení requestu
      const requestBody = {
        stream: false,
        chat_id: 'test',
        model: 'freelo-issue-checker-test',
        messages: [
          {
            role: 'system',
            content: promptWithData
          },
          {
            role: 'user',
            content: 'Analyzuj úkol podle dat v system message.'
          }
        ],
        params: {
          reasoning_effort: 'minimal'
        },
        features: {
          image_generation: false,
          code_interpreter: false,
          web_search: false,
          dictation: false
        },
        tool_ids: []
      };

      // Volání API
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`API returned ${response.status}: ${response.statusText}`);
      }

      const data = await response.json() as any;
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        throw new Error('No content in API response');
      }

      // Validace JSON
      let parsed: any;
      try {
        parsed = JSON.parse(content);
        validations.push({ check: 'Valid JSON', passed: true });
      } catch (e) {
        validations.push({ check: 'Valid JSON', passed: false, message: (e as Error).message });
        errors.push(`JSON parse error: ${(e as Error).message}`);

        // Uložení chybné odpovědi do souboru pro debug
        const debugPath = path.join(__dirname, 'results', `debug-${testCase.id}-${Date.now()}.txt`);
        fs.writeFileSync(debugPath, content);
        errors.push(`Full response saved to: ${debugPath}`);

        return {
          id: testCase.id,
          name: testCase.name,
          passed: false,
          duration: Date.now() - startTime,
          response: content,
          validations,
          errors
        };
      }

      // Validace struktury
      if (typeof parsed.has_issues !== 'boolean') {
        validations.push({ check: 'has_issues is boolean', passed: false });
        errors.push('has_issues is not a boolean');
      } else {
        validations.push({ check: 'has_issues is boolean', passed: true });
      }

      if (!Array.isArray(parsed.issues)) {
        validations.push({ check: 'issues is array', passed: false });
        errors.push('issues is not an array');
      } else {
        validations.push({ check: 'issues is array', passed: true });
      }

      // Validace očekávaných hodnot
      if (parsed.has_issues !== testCase.expect.has_issues) {
        validations.push({
          check: `has_issues = ${testCase.expect.has_issues}`,
          passed: false,
          message: `got ${parsed.has_issues}`
        });
        errors.push(`Expected has_issues=${testCase.expect.has_issues}, got ${parsed.has_issues}`);
      } else {
        validations.push({ check: `has_issues = ${testCase.expect.has_issues}`, passed: true });
      }

      // Validace issues
      if (testCase.expect.issues && testCase.expect.issues.length > 0) {
        const matchMode = testCase.expect.match_mode || 'all';

        if (matchMode === 'any') {
          // Alespoň jedna issue musí odpovídat
          let anyMatched = false;

          for (const expectedIssue of testCase.expect.issues) {
            const found = parsed.issues.find((issue: any) => {
              let match = true;

              // Severity pouze pro informaci - neovlivňuje výsledek testu
              // Jen vypíšeme upozornění pokud se liší
              if (expectedIssue.severity && issue.severity !== expectedIssue.severity) {
                // Pouze poznámka - test neselže kvůli severity
                // Upozornění bude zobrazeno v console
              }

              if (expectedIssue.category && issue.category !== expectedIssue.category) {
                match = false;
              }

              if (expectedIssue.description_match) {
                const regex = new RegExp(expectedIssue.description_match, 'i');
                if (!regex.test(issue.description)) {
                  match = false;
                }
              }

              return match;
            });

            if (found) {
              anyMatched = true;
              break;
            }
          }

          if (anyMatched) {
            validations.push({ check: `At least one expected issue found`, passed: true });
          } else {
            validations.push({ check: `At least one expected issue found`, passed: false });
            errors.push(`None of the expected issues were found`);
          }
        } else {
          // Standardní režim - všechny musí být nalezeny
          for (const expectedIssue of testCase.expect.issues) {
            const found = parsed.issues.find((issue: any) => {
              let match = true;

              // Severity pouze pro informaci - neovlivňuje výsledek testu
              // Jen vypíšeme upozornění pokud se liší
              if (expectedIssue.severity && issue.severity !== expectedIssue.severity) {
                // Pouze poznámka - test neselže kvůli severity
                // Upozornění bude zobrazeno v console
              }

              if (expectedIssue.category && issue.category !== expectedIssue.category) {
                match = false;
              }

              if (expectedIssue.description_match) {
                const regex = new RegExp(expectedIssue.description_match, 'i');
                if (!regex.test(issue.description)) {
                  match = false;
                }
              }

              return match;
            });

            if (found) {
              const desc = expectedIssue.description_match || `${expectedIssue.severity} ${expectedIssue.category}`;

              // Kontrola severity a případné upozornění
              if (expectedIssue.severity && found.severity !== expectedIssue.severity) {
                validations.push({
                  check: `Found issue: ${desc}`,
                  passed: true,
                  message: `⚠️ Severity: expected '${expectedIssue.severity}', got '${found.severity}'`
                });
              } else {
                validations.push({ check: `Found issue: ${desc}`, passed: true });
              }
            } else {
              const desc = expectedIssue.description_match || `${expectedIssue.severity} ${expectedIssue.category}`;
              validations.push({ check: `Found issue: ${desc}`, passed: false });
              errors.push(`Expected issue not found: ${desc}`);
            }
          }
        }
      }

      // Validace zakázaných textů
      if (testCase.expect.must_not_contain) {
        for (const forbidden of testCase.expect.must_not_contain) {
          if (typeof forbidden === 'string') {
            // Stará jednoduchá verze - kontrola na string
            const contentStr = JSON.stringify(parsed);
            if (contentStr.includes(forbidden)) {
              validations.push({
                check: `Does NOT contain "${forbidden}"`,
                passed: false
              });
              errors.push(`Found forbidden text: "${forbidden}"`);
            } else {
              validations.push({
                check: `Does NOT contain "${forbidden}"`,
                passed: true
              });
            }
          } else if (typeof forbidden === 'object') {
            // Nová verze - kontrola na regex pattern
            const reason = (forbidden as any).reason || 'Forbidden pattern';
            let foundForbidden = false;
            let foundIn = '';

            // Kontrola description_match
            if ((forbidden as any).description_match) {
              const regex = new RegExp((forbidden as any).description_match, 'i');
              for (const issue of parsed.issues || []) {
                if (regex.test(issue.description)) {
                  foundForbidden = true;
                  foundIn = `description: "${issue.description}"`;
                  break;
                }
              }
            }

            // Kontrola recommendation_match
            if (!foundForbidden && (forbidden as any).recommendation_match) {
              const regex = new RegExp((forbidden as any).recommendation_match, 'i');
              for (const issue of parsed.issues || []) {
                if (regex.test(issue.recommendation)) {
                  foundForbidden = true;
                  foundIn = `recommendation: "${issue.recommendation}"`;
                  break;
                }
              }
            }

            if (foundForbidden) {
              validations.push({
                check: `Must NOT contain: ${reason}`,
                passed: false,
                message: `Found in ${foundIn}`
              });
              errors.push(`${reason}: Found in ${foundIn}`);
            } else {
              validations.push({
                check: `Must NOT contain: ${reason}`,
                passed: true
              });
            }
          }
        }
      }

      const passed = errors.length === 0;

      return {
        id: testCase.id,
        name: testCase.name,
        passed,
        duration: Date.now() - startTime,
        response: parsed,
        validations,
        errors
      };

    } catch (error) {
      errors.push(`Test execution error: ${(error as Error).message}`);

      return {
        id: testCase.id,
        name: testCase.name,
        passed: false,
        duration: Date.now() - startTime,
        validations,
        errors
      };
    }
  }
}

// CLI
async function main() {
  const args = process.argv.slice(2);

  try {
    const tester = new PromptTester();
    await tester.runTests(args);
  } catch (error) {
    console.error('❌ Error:', (error as Error).message);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
