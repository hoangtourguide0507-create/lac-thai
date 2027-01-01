import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const source = readFileSync('scripts/google-apps-script/dat-ban.gs', 'utf8');

/** Runs doPost with fake Google services and returns the rows it wrote and its answer. */
function submit(fields: Record<string, string>) {
  const rows: unknown[][] = [];
  const cache = new Map<string, string>();
  const sheet = {
    getLastRow: () => 1,
    getRange: () => ({ getValue: () => 'Trạng thái' }),
    appendRow: (row: unknown[]) => rows.push(row),
  };
  const context: Record<string, unknown> = {
    console,
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    CacheService: {
      getScriptCache: () => ({ get: (k: string) => cache.get(k) ?? null, put: (k: string, v: string) => cache.set(k, v) }),
    },
    Utilities: { formatDate: (d: Date) => d.toISOString().slice(0, 10) },
    SpreadsheetApp: { openById: () => ({ getSheets: () => [sheet] }) },
    MailApp: { getRemainingDailyQuota: () => 100, sendEmail: () => {} },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (text: string) => ({ setMimeType: () => text }),
    },
  };
  const record = {
    id: 'LT-1',
    title: 'Chi nhánh Xuân Thủy',
    fullname: 'Nguyễn An',
    phone: '0900000000',
    email: '',
    date: new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10),
    time: '18:00',
    quantity: '2',
    message: '',
    ...fields,
  };
  context.e = { postData: { contents: JSON.stringify({ record }) } };
  const answer = JSON.parse(runInNewContext(`${source}\ndoPost(e)`, context) as string);
  return { rows, answer };
}

describe('dat-ban.gs', () => {
  it('writes an ordinary booking unchanged', () => {
    const { rows, answer } = submit({ message: 'Bàn gần cửa sổ' });
    expect(answer.ok).toBe(true);
    expect(rows[0][3]).toBe('Nguyễn An');
    expect(rows[0][9]).toBe('Bàn gần cửa sổ');
  });

  it.each(['id', 'title', 'fullname', 'email', 'message'])('never writes a formula from %s', (field) => {
    for (const start of ['=', '+', '-', '@']) {
      const { rows, answer } = submit({ [field]: `${start}A("x@y.vn")` });
      // An email with two @ is refused, so nothing is written for it.
      expect(answer.ok).toBe(!(field === 'email' && start === '@'));
      expect(rows.flat().filter((c) => typeof c === 'string' && /^[=+\-@]/.test(c))).toEqual([]);
    }
  });
});
