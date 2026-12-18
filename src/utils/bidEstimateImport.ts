import { mapHeaders } from './takeoffImport';
import { GROUP_LABELS } from './estimateMath';

/** One cost line read from an uploaded bid, before it is saved as an estimate line. */
export interface ImportedBidLine {
  group_key: string;
  section_name: string;
  name: string;
  quantity: number | null;
  unit: string | null;
  unit_cost: number | null;
  /** The line total exactly as the uploaded bid states it. */
  amount: number;
}

const NUM_RE = /^\(?-?\$?-?(\d{1,3}(,\d{3})+|\d+)?(\.\d+)?\)?$/;
const MONEY_RE = /\$|\d,\d{3}|\.\d{2}\)?$/;
const UNITS = new Set([
  'LS', 'EA', 'EACH', 'SF', 'SY', 'SQ', 'LF', 'CY', 'CF', 'TON', 'TONS', 'TN', 'HR', 'HRS', 'DAY', 'DAYS', 'WK', 'WKS',
  'MO', 'MOS', 'GAL', 'LB', 'LBS', 'LOT', 'BF', 'MBF', 'AC', 'ALLOW', 'ALW', 'VLF', 'SFCA', 'CWT', 'OPNG', 'PR', 'SET',
]);

const toNum = (v: unknown): number | null => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const s = String(v ?? '').trim().replace(/\s+/g, '');
  if (!s || !/\d/.test(s) || !NUM_RE.test(s)) return null;
  const negative = /^\(.*\)$/.test(s) || s.includes('-');
  const n = parseFloat(s.replace(/[$,()\-]/g, ''));
  if (!Number.isFinite(n)) return null;
  return negative ? -n : n;
};

const isTotalRow = (text: string) =>
  /^(sub[-\s]?)?totals?\b|^grand\s+total|\btotal\s+(bid|price|cost|amount|proposal|base\s+bid|estimate|contract)\b|^(base\s+)?bid\s+(total|amount|price)|^amount\s+due|^balance\b|^page\b/i.test(
    text.trim()
  );

/** A grand-total row (not a subtotal), whose amount is the bid's own stated total. */
const isGrandTotalRow = (text: string) => {
  const t = text.trim();
  if (/sub[-\s]?total/i.test(t)) return false;
  return /^(grand\s+)?totals?\b|\btotal\s+(bid|price|cost|amount|proposal|base\s+bid|estimate|contract)\b|^(base\s+)?bid\s+(total|amount|price)/i.test(t);
};

const HEADER_WORD = /^(description|desc|item|items|scope|qty|quantity|unit|units|uom|rate|price|cost|total|amount|extended|division|category|no\.?|#)$/i;

/** Which part of the estimate a line belongs to, from its section and scope name. */
export function guessGroup(section: string, name: string): string {
  const text = `${section} ${name}`.toLowerCase();
  const siteish = /\bsite|civil|earthwork|excavat|grading|paving|asphalt|utilit|storm|sewer|water main|landscap|curb|erosion|parking lot/.test(text);
  if (/overhead|profit|\bfee\b|contingen|\bbond|insurance|permit|\btax\b|escalation/.test(text)) return 'other';
  if (/general (conditions|requirements)|supervis|superintend|mobiliz|temporary|dumpster|project manage|field office/.test(text))
    return siteish ? 'site_gc' : 'building_gc';
  return siteish ? 'site' : 'building';
}

const makeLine = (
  section: string,
  name: string,
  quantity: number | null,
  unit: string | null,
  unitCost: number | null,
  total: number | null
): ImportedBidLine | null => {
  let amount = total;
  if (amount == null && quantity != null && unitCost != null) amount = quantity * unitCost;
  if (amount == null && unitCost != null) amount = unitCost;
  if (!amount) return null;
  let q = quantity;
  let uc = unitCost;
  let u = unit;
  if (!q) {
    q = 1;
    uc = amount;
    u = u || 'LS';
  } else if (uc == null || !uc) {
    uc = amount / q;
  }
  const sectionName = section.trim() || 'General';
  return { group_key: guessGroup(sectionName, name), section_name: sectionName, name, quantity: q, unit: u || 'EA', unit_cost: uc, amount };
};

/** Spreadsheet with a recognizable header row (Description, Qty, Unit, Unit cost, Total…). */
function parseWithHeader(rows: unknown[][]): ParsedRows | null {
  let hi = -1;
  let map: Record<string, number> = {};
  for (let i = 0; i < Math.min(rows.length, 25); i++) {
    const headers = (rows[i] || []).map((c) => String(c ?? ''));
    const m = mapHeaders(headers);
    // "Item #" style columns are line numbers; prefer a real description column when there is one.
    const better = headers.findIndex((h) => /desc|scope|work/i.test(h));
    if (better >= 0 && better !== m.description) {
      for (const k of Object.keys(m)) if (m[k] === better) delete m[k];
      m.description = better;
    }
    if (m.description !== undefined && (m.quantity !== undefined || m.unit_cost !== undefined || m.total !== undefined)) {
      hi = i;
      map = m;
      break;
    }
  }
  if (hi < 0) return null;
  const out: ImportedBidLine[] = [];
  let section = '';
  let statedTotal: number | null = null;
  for (const r of rows.slice(hi + 1)) {
    const name = String(r?.[map.description] ?? '').trim();
    if (name && isGrandTotalRow(name)) {
      const t = (map.total !== undefined ? toNum(r[map.total]) : null) ?? lastNumber(r);
      if (t) statedTotal = t;
    }
    if (!name || isTotalRow(name)) continue;
    const quantity = map.quantity !== undefined ? toNum(r[map.quantity]) : null;
    const unitCost = map.unit_cost !== undefined ? toNum(r[map.unit_cost]) : null;
    const total = map.total !== undefined ? toNum(r[map.total]) : null;
    if (!quantity && !unitCost && !total) {
      // A row with a name and no numbers is a section heading for the lines under it.
      if (name.length <= 80) section = name;
      continue;
    }
    const category = map.category !== undefined ? String(r[map.category] ?? '').trim() : '';
    const unit = map.unit !== undefined ? String(r[map.unit] ?? '').trim() : '';
    const line = makeLine(category || section, name, quantity, unit || null, unitCost, total);
    if (line) out.push(line);
  }
  return { lines: out, statedTotal };
}

/** The last number in a row, for total rows whose amount sits in another column. */
function lastNumber(r: unknown[]): number | null {
  for (let i = (r?.length ?? 0) - 1; i >= 0; i--) {
    const n = toNum(r[i]);
    if (n) return n;
  }
  return null;
}

interface Token {
  text: string;
  typed: boolean;
}

/** PDF text rows and spreadsheets without a header: scope name first, numbers at the end of the row. */
function parseLoose(rows: unknown[][]): ParsedRows {
  const out: ImportedBidLine[] = [];
  let section = '';
  let statedTotal: number | null = null;
  for (const r of rows) {
    const tokens: Token[] = [];
    for (const c of r || []) {
      if (typeof c === 'number') tokens.push({ text: String(c), typed: true });
      else String(c ?? '').trim().split(/\s+/).filter(Boolean).forEach((t) => tokens.push({ text: t, typed: false }));
    }
    if (!tokens.length) continue;
    const full = tokens.map((t) => t.text).join(' ');

    // Peel numbers and a unit off the end of the row.
    let end = tokens.length;
    const nums: { n: number; money: boolean }[] = [];
    let unit: string | null = null;
    while (end > 0) {
      const t = tokens[end - 1];
      const n = toNum(t.typed ? Number(t.text) : t.text);
      if (n != null) nums.unshift({ n, money: t.typed || MONEY_RE.test(t.text) });
      else if (t.text === '$' || t.text === '@' || t.text === 'x' || t.text === '=') { /* separators */ }
      else if (!unit && UNITS.has(t.text.replace(/[.,]$/, '').toUpperCase())) unit = t.text.replace(/[.,]$/, '').toUpperCase();
      else break;
      end -= 1;
    }
    // Drop a leading line number such as "1", "12." or "2.03".
    let start = 0;
    if (end > 1 && /^(\d{1,4}[.)]?|\d+(\.\d+)+)$/.test(tokens[0].text)) start = 1;
    const name = tokens.slice(start, end).map((t) => t.text).join(' ').replace(/[\s.·:\-–]+$/, '').trim();

    if (!nums.length) {
      const words = full.split(' ');
      const headerish = words.filter((w) => HEADER_WORD.test(w)).length >= 2;
      if (!headerish && /[a-z]{3}/i.test(full) && full.length <= 60 && words.length <= 8 && !/[.!?,]$/.test(full) && !/@|www\.|\d{3}[-.)\s]\d{3}/.test(full) && !isTotalRow(full))
        section = full.replace(/:$/, '');
      continue;
    }
    const last = nums[nums.length - 1];
    if (isGrandTotalRow(name) && last.n) statedTotal = last.n;
    if (!/[a-z]{2}/i.test(name) || isTotalRow(name)) continue;
    if (!last.money || !last.n) continue;
    let quantity: number | null = null;
    let unitCost: number | null = null;
    if (nums.length >= 3) {
      const q = nums[nums.length - 3].n;
      const uc = nums[nums.length - 2].n;
      if (Math.abs(q * uc - last.n) <= Math.max(Math.abs(last.n) * 0.02, 1)) {
        quantity = q;
        unitCost = uc;
      }
    }
    if (quantity == null && nums.length >= 2 && unit && nums[nums.length - 2].n > 0) quantity = nums[nums.length - 2].n;
    const line = makeLine(section, name, quantity, quantity != null ? unit : null, unitCost, last.n);
    if (line) out.push(line);
  }
  return { lines: out, statedTotal };
}

interface ParsedRows {
  lines: ImportedBidLine[];
  /** The bid's own grand total, when it states one. */
  statedTotal: number | null;
}

/** Reads bid lines and the stated total from rows of cells — a spreadsheet sheet, or one text row per PDF line. */
export function parseBidSheet(rows: unknown[][]): ParsedRows {
  const withHeader = parseWithHeader(rows);
  if (withHeader && withHeader.lines.length) return withHeader;
  return parseLoose(rows);
}

/** Reads bid lines from rows of cells — a spreadsheet sheet, or one text row per PDF line. */
export function parseBidRows(rows: unknown[][]): ImportedBidLine[] {
  return parseBidSheet(rows).lines;
}

/** One sheet (or the whole PDF) read from an uploaded bid. */
export interface BidSheet {
  name: string;
  lines: ImportedBidLine[];
  statedTotal: number | null;
}

/** Everything read from an uploaded bid file. */
export interface ParsedBid {
  sheets: BidSheet[];
  /** Index of the sheet picked by default: the one with the most priced lines. */
  best: number;
  /** Notes the reader wants the estimator to see (alternates, exclusions, unclear lines). */
  notes: string[];
  /** How the bid was read. */
  method: 'file' | 'ai';
}

/** Lines from every sheet, combined, for workbooks that split the bid across sheets. */
export function combineSheets(sheets: BidSheet[]): BidSheet {
  const stated = sheets.map((s) => s.statedTotal);
  return {
    name: 'All sheets',
    lines: sheets.flatMap((s) => s.lines.map((l) => ({ ...l, section_name: l.section_name === 'General' ? s.name : l.section_name }))),
    statedTotal: stated.every((t) => t != null) ? stated.reduce((a, b) => a + (b as number), 0) : null,
  };
}

/** How the line total compares with the total printed on the bid. */
export function totalCheck(lineTotal: number, statedTotal: number | null) {
  if (statedTotal == null) return { state: 'unknown' as const, difference: 0 };
  const difference = lineTotal - statedTotal;
  return { state: Math.abs(difference) < 1 ? ('match' as const) : ('mismatch' as const), difference };
}

/** Turns lines returned by the AI bid reader into checked import lines. */
export function linesFromAi(raw: unknown): ImportedBidLine[] {
  if (!Array.isArray(raw)) return [];
  const out: ImportedBidLine[] = [];
  for (const r of raw as Record<string, unknown>[]) {
    const name = String(r?.name ?? '').trim();
    if (!name || isTotalRow(name)) continue;
    const n = (v: unknown) => (v == null || v === '' ? null : toNum(v));
    const line = makeLine(String(r?.section ?? ''), name, n(r?.quantity), r?.unit ? String(r.unit).trim() : null, n(r?.unit_cost), n(r?.amount));
    if (line) out.push(line);
  }
  return out;
}

/** Full-precision sum of the uploaded line totals. */
export const importedBidTotal = (lines: Pick<ImportedBidLine, 'amount'>[]) =>
  lines.reduce((s, l) => s + Number(l.amount || 0), 0);

/** Estimate-line rows for the uploaded bid. The uploaded amount becomes the baseline. */
export function toEstimateLineRows(estimateId: string, lines: ImportedBidLine[], fileName: string) {
  return lines.map((l, i) => ({
    estimate_id: estimateId,
    group_key: l.group_key,
    group_name: GROUP_LABELS[l.group_key] ?? GROUP_LABELS.building,
    section_name: l.section_name || 'General',
    name: l.name,
    baseline_amount: l.amount,
    quantity: l.quantity,
    unit: l.unit,
    unit_cost: l.unit_cost,
    confidence: 'B',
    status: 'Imported',
    basis: 'Carried over from the uploaded bid.',
    source: `Uploaded bid: ${fileName}`,
    sort_order: i,
  }));
}

async function pdfRows(data: ArrayBuffer): Promise<unknown[][]> {
  const pdfjs = await import('pdfjs-dist');
  const workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
  const doc = await pdfjs.getDocument({ data }).promise;
  const rows: unknown[][] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    const lines = new Map<number, { x: number; t: string }[]>();
    for (const item of tc.items as any[]) {
      if (!item.str?.trim()) continue;
      const y = Math.round(item.transform[5]);
      const key = [...lines.keys()].find((k) => Math.abs(k - y) <= 2) ?? y;
      const arr = lines.get(key) ?? [];
      arr.push({ x: item.transform[4], t: item.str });
      lines.set(key, arr);
    }
    [...lines.entries()]
      .sort((a, b) => b[0] - a[0])
      .forEach(([, items]) => rows.push([items.sort((a, b) => a.x - b.x).map((i) => i.t).join(' ')]));
  }
  return rows;
}

/** True for bid files the browser can only read with AI help (photos and scans). */
export const isImageFile = (file: File) => /^image\//.test(file.type) || /\.(png|jpe?g|webp|heic)$/i.test(file.name);
export const isPdfFile = (file: File) => /\.pdf$/i.test(file.name) || file.type === 'application/pdf';

/** The workbook as plain text, one block per sheet, for the AI reader. */
export async function workbookText(file: File): Promise<string> {
  const XLSX = await import('xlsx');
  const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
  return wb.SheetNames.map((n) => `=== Sheet: ${n} ===\n${XLSX.utils.sheet_to_csv(wb.Sheets[n], { blankrows: false })}`).join('\n\n');
}

/** Reads an existing bid from an Excel, CSV or PDF file, in the browser. */
export async function parseBidFile(file: File): Promise<ParsedBid> {
  const data = await file.arrayBuffer();
  if (isPdfFile(file)) {
    const rows = await pdfRows(data);
    if (!rows.length) throw new Error('This PDF has no readable text (it looks like a scan).');
    const sheet = parseBidSheet(rows);
    if (!sheet.lines.length) throw new Error('No priced lines were found in this PDF.');
    return { sheets: [{ name: file.name, ...sheet }], best: 0, notes: [], method: 'file' };
  }
  const XLSX = await import('xlsx');
  const wb = XLSX.read(data, { type: 'array' });
  const sheets: BidSheet[] = [];
  for (const name of wb.SheetNames) {
    const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[name], { header: 1, defval: '' });
    const sheet = parseBidSheet(rows);
    if (sheet.lines.length) sheets.push({ name, ...sheet });
  }
  if (!sheets.length) throw new Error('No priced lines were found in this file.');
  const best = sheets.reduce((b, sh, i) => (sh.lines.length > sheets[b].lines.length ? i : b), 0);
  return { sheets, best, notes: [], method: 'file' };
}
