import { readFile, writeFile } from 'node:fs/promises';

const input = new URL('../data/kc_snapshot_gviz.json', import.meta.url);
const output = new URL('../data/kc_snapshot.js', import.meta.url);
const sourceUrl = 'https://docs.google.com/spreadsheets/d/1jlrQ4bHg4R5fVEJC85AjsSbSQ3-sYFlClhUlZ7n7hV0/gviz/tq?gid=338487331&tqx=out:json';

function unwrapGviz(text) {
  const match = text.match(/setResponse\((\{[\s\S]*\})\);?\s*$/);
  if (!match) throw new Error('Google Visualization response has an unexpected format.');
  return JSON.parse(match[1]);
}

function value(cell) {
  if (!cell || cell.v === null || cell.v === undefined || String(cell.v).trim() === '') return null;
  if (typeof cell.v === 'number') return cell.v;
  const normalized = String(cell.v).trim().replace(/\./g, '').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(normalized) ? Number(normalized) : null;
}

function original(cell) {
  if (!cell || cell.v === null || cell.v === undefined) return null;
  return cell.f ?? String(cell.v);
}

const response = unwrapGviz(await readFile(input, 'utf8'));
const sourceRows = response.table.rows.slice(1); // first row contains month labels
const rows = sourceRows
  .map((sourceRow, index) => {
    const cells = sourceRow.c || [];
    const text = (column) => original(cells[column])?.trim() || null;
    const number = (column) => value(cells[column]);
    const raw = Object.fromEntries(cells.map((cell, column) => [String(column), original(cell)]));
    return {
      id: text(1) || `row-${index + 2}`,
      sourceRow: index + 2,
      stt: text(0),
      code: text(1),
      name: text(2),
      activeIngredient: text(3),
      strength: text(4),
      exports2025: Array.from({ length: 12 }, (_, month) => number(5 + month)),
      exports2026: Array.from({ length: 12 }, (_, month) => number(17 + month)),
      endingStock2026: Array.from({ length: 12 }, (_, month) => number(29 + month)),
      currentStock: number(41),
      monthsUsed: number(42),
      averageUse: number(43),
      monthsNoExport: number(44),
      coverage: number(45),
      classification: text(46),
      notes: text(47),
      raw,
    };
  })
  .filter((row) => row.code && row.name && row.code !== '#N/A');

const snapshot = {
  generatedAt: new Date().toISOString(),
  source: {
    spreadsheetId: '1jlrQ4bHg4R5fVEJC85AjsSbSQ3-sYFlClhUlZ7n7hV0',
    tab: 'KC',
    gid: '338487331',
    url: sourceUrl,
    signature: response.sig,
  },
  rowCount: rows.length,
  nullPolicy: 'Ô trống được giữ là null (không tự động quy đổi thành 0).',
  rows,
};

await writeFile(output, `/* Generated from data/kc_snapshot_gviz.json. Do not edit manually. */\nwindow.KC_SNAPSHOT = ${JSON.stringify(snapshot)};\n`);
console.log(`Normalized ${rows.length} medicine rows to ${output.pathname}`);
