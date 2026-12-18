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
  /** Billed or completed to date, when the sheet is a schedule of values that tracks progress. */
  billed?: number;
  /** The sheet's own item number, when it has one. */
  item_number?: string;
}

const round2 = (n: number) => Math.round(n * 100) / 100;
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
  const siteish =
    /\bsite|civil|earthwork|excavat|grading|paving|asphalt|utilit|storm|sewer|sanitary|water main|landscap|curb|erosion|sesc|silt|parking lot|land balanc|pump station|manhole|catch basin|detention|topsoil|top soil|sidewalk|driveway|gravel|laydown|lay-down|lay down/.test(
      text
    );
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
  // Schedule-of-values columns: the scheduled value is the line amount; billed / % complete is progress.
  const headers = (rows[hi] || []).map((c) => String(c ?? '').trim());
  const find = (re: RegExp, not: number[] = []) => headers.findIndex((h, i) => !!h && re.test(h) && !not.includes(i));
  const scheduled = find(/scheduled\s*value|contract\s*(sum|value|amount)|^value$|original\s*contract/i);
  if (scheduled >= 0) map.total = scheduled;
  const taken = [map.description, map.total].filter((v) => v !== undefined) as number[];
  let billedCol = find(/total\s*completed|completed\s*(and\s*stored\s*)?to\s*date|billed/i, taken);
  if (billedCol < 0) billedCol = find(/work\s*completed|previous(ly)?\s*(billed|completed|applications?)?$/i, taken);
  const pctCol = find(/^%|%\s*comp|percent|amount\s*complete|pct/i, [...taken, billedCol]);
  let itemCol = -1;
  if (map.description !== undefined) {
    const c = find(/^(item|no\.?|#|item\s*(no\.?|#|number))$/i, taken);
    if (c >= 0 && c !== map.description) itemCol = c;
  }
  const out: ImportedBidLine[] = [];
  // A heading just above the column headers (for example "Sanitary Main") is the first section.
  let section = '';
  for (let i = hi - 1; i >= Math.max(0, hi - 3); i--) {
    const cells = (rows[i] || []).map((c) => String(c ?? '').trim()).filter(Boolean);
    if (cells.length === 1 && /[a-z]{3}/i.test(cells[0]) && cells[0].length <= 60 && !isTotalRow(cells[0])) {
      section = cells[0];
      break;
    }
    if (cells.length) break;
  }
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
    if (line) {
      if (billedCol >= 0) {
        const b = toNum(r[billedCol]);
        if (b) line.billed = round2(b);
      } else if (pctCol >= 0) {
        let p = toNum(String(r[pctCol] ?? '').replace('%', ''));
        if (p) {
          if (Math.abs(p) > 1.0001) p /= 100;
          line.billed = round2(p * line.amount);
        }
      }
      if (itemCol >= 0) {
        const it = String(r[itemCol] ?? '').trim();
        if (it) line.item_number = it;
      }
      out.push(line);
    }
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
  /** What was done to build this view of the bid (sheets skipped, summary items added). */
  notes?: string[];
}

/** Picker value for the whole bid, read with duplicate sheets removed and summary-only items added. */
export const WHOLE_BID = -2;

/** Everything read from an uploaded bid file. */
export interface ParsedBid {
  sheets: BidSheet[];
  /** Default pick: WHOLE_BID, or a sheet index. */
  best: number;
  /** The whole bid with duplicate sheets removed and summary-only items (allowances, bond) added. */
  whole?: BidSheet;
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

const lineKey = (l: ImportedBidLine) => `${l.name.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}|${Math.round(l.amount)}`;
const words = (t: string) =>
  t
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !/^(total|and|the|sheet|work|group|cost|costs)$/.test(w));
/** "San" ↔ "Sanitary", "Land Bal" ↔ "Land Balancing", "Gen Reqs" ↔ "General Requirements". */
const namesMatch = (a: string, b: string) => {
  const wa = words(a);
  const wb = words(b);
  return wa.length > 0 && wb.length > 0 && wa.some((x) => wb.some((y) => x.startsWith(y) || y.startsWith(x)));
};
const SUMMARY_ONLY = /allowance|alternate|contingen|\bbond|insurance|\bfee\b|overhead|profit|permit|\btax\b|escalation/i;

/**
 * Builds the whole bid from a workbook without double counting:
 * - a sheet that repeats the lines of two or more other sheets (a schedule of values) is skipped;
 * - a summary sheet whose rows match the detail sheets' totals is used for the bid total, and its rows that
 *   are not on any detail sheet (allowances, alternates, bond) are added as lines;
 * - a summary row that names a detail sheet but carries a different amount gets an adjustment line.
 */
export function wholeBid(sheets: BidSheet[]): BidSheet {
  const notes: string[] = [];
  const sum = (sh: BidSheet) => importedBidTotal(sh.lines);

  // 1. Skip aggregate sheets whose lines all appear on two or more other sheets.
  const kept = new Set(sheets.map((_, i) => i));
  [...sheets.keys()]
    .sort((a, b) => sheets[b].lines.length - sheets[a].lines.length)
    .forEach((i) => {
      const others = [...kept].filter((j) => j !== i);
      if (sheets[i].lines.length < 2 || others.length < 2) return;
      const seen = new Map<string, number>();
      others.forEach((j) => sheets[j].lines.forEach((l) => seen.set(lineKey(l), j)));
      const sources = new Set<number>();
      let covered = 0;
      sheets[i].lines.forEach((l) => {
        const j = seen.get(lineKey(l));
        if (j !== undefined) {
          covered += 1;
          sources.add(j);
        }
      });
      if (covered / sheets[i].lines.length >= 0.9 && sources.size >= 2) {
        kept.delete(i);
        notes.push(`Skipped sheet "${sheets[i].name}": it repeats the lines on the other sheets.`);
      }
    });

  // 2. Find a summary sheet: two or more of its rows equal other sheets' totals.
  let summary = -1;
  let bestMatches = 1;
  [...kept].forEach((i) => {
    const totals = [...kept].filter((j) => j !== i).map((j) => sum(sheets[j]));
    const matches = sheets[i].lines.filter((l) => totals.some((t) => Math.abs(t - l.amount) < 1)).length;
    if (matches > bestMatches || (matches === bestMatches && summary >= 0 && sheets[i].lines.length < sheets[summary].lines.length)) {
      bestMatches = matches;
      summary = i;
    }
  });

  if (summary < 0) {
    const parts = [...kept].map((i) => sheets[i]);
    const combined = parts.length === 1 ? { ...parts[0], lines: parts[0].lines.map((l) => ({ ...l })) } : combineSheets(parts);
    return { name: 'Whole bid', lines: carryBilled(alignGroups(combined.lines), sheets, notes), statedTotal: combined.statedTotal, notes };
  }

  // 3. Walk the summary rows: detail sheets for the rows that have one, summary-only items for the rest.
  const sum_ = sheets[summary];
  kept.delete(summary);
  const unused = new Set(kept);
  const lines: ImportedBidLine[] = [];
  const extras: ImportedBidLine[] = [];
  const use = (j: number) => {
    unused.delete(j);
    sheets[j].lines.forEach((l) =>
      lines.push(l.section_name === 'General' ? { ...l, section_name: sheets[j].name, group_key: guessGroup(sheets[j].name, l.name) } : { ...l })
    );
  };
  for (const row of sum_.lines) {
    if (!row.amount) continue;
    const byAmount = [...unused].find((j) => Math.abs(sum(sheets[j]) - row.amount) < 1);
    if (byAmount !== undefined) {
      use(byAmount);
      continue;
    }
    const byName = [...unused].find((j) => namesMatch(row.name, sheets[j].name));
    if (byName !== undefined) {
      const diff = round2(row.amount - sum(sheets[byName]));
      use(byName);
      extras.push({
        group_key: 'other',
        section_name: 'Bid summary',
        name: `${row.name}: adjusted to the bid summary`,
        quantity: 1,
        unit: 'LS',
        unit_cost: diff,
        amount: diff,
      });
      notes.push(
        `"${row.name}" is ${row.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} on "${sum_.name}" but sheet "${sheets[byName].name}" adds up to ${sum(sheets[byName]).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}, so an adjustment line of ${diff.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} keeps the bid total.`
      );
      continue;
    }
    extras.push({
      ...row,
      section_name: 'Bid summary',
      group_key: SUMMARY_ONLY.test(row.name) ? 'other' : row.group_key,
    });
    notes.push(`Added "${row.name}" (${row.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}) from "${sum_.name}"; it is not itemized on another sheet.`);
  }
  unused.forEach((j) => {
    if (!sum(sheets[j])) return;
    use(j);
    notes.push(`Sheet "${sheets[j].name}" is not on "${sum_.name}"; its lines are included, so check the total.`);
  });
  notes.unshift(`Used "${sum_.name}" as the bid summary.`);
  return { name: 'Whole bid', lines: carryBilled([...alignGroups(lines), ...extras], sheets, notes), statedTotal: sum_.statedTotal, notes };
}

/** Progress billed on a skipped schedule-of-values sheet is copied onto the matching lines. */
function carryBilled(lines: ImportedBidLine[], sheets: BidSheet[], notes: string[]): ImportedBidLine[] {
  if (lines.some((l) => l.billed)) return lines;
  const pool = new Map<string, number[]>();
  sheets.forEach((sh) =>
    sh.lines.forEach((l) => {
      if (!l.billed) return;
      const k = lineKey(l);
      pool.set(k, [...(pool.get(k) ?? []), l.billed]);
    })
  );
  if (!pool.size) return lines;
  let moved = 0;
  const out = lines.map((l) => {
    const left = pool.get(lineKey(l));
    if (!left?.length) return l;
    moved += 1;
    return { ...l, billed: left.shift() };
  });
  if (moved) notes.push(`Billed to date was taken from the schedule of values for ${moved} line${moved === 1 ? '' : 's'}.`);
  return out;
}

/** On a bid that is mostly site work, lines that could go either way are put under site (and site general conditions). */
export function alignGroups(lines: ImportedBidLine[]): ImportedBidLine[] {
  const amt = (k: string) => lines.filter((l) => l.group_key === k).reduce((s, l) => s + Math.abs(l.amount), 0);
  const site = amt('site') + amt('site_gc');
  const building = amt('building') + amt('building_gc');
  if (site + building === 0 || site / (site + building) < 0.7) return lines;
  return lines.map((l) => (l.group_key === 'building' ? { ...l, group_key: 'site' } : l.group_key === 'building_gc' ? { ...l, group_key: 'site_gc' } : l));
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
  if (sheets.length === 1) return { sheets, best: 0, notes: [], method: 'file' };
  return { sheets, best: WHOLE_BID, whole: wholeBid(sheets), notes: [], method: 'file' };
}

/** Schedule of Values rows for a project from uploaded lines. Billed to date becomes "previous applications". */
export function toSovRows(
  projectId: string,
  lines: ImportedBidLine[],
  { startNumber = 1, retainage = 10, includeBilled = true, keepItemNumbers = false }: { startNumber?: number; retainage?: number; includeBilled?: boolean; keepItemNumbers?: boolean } = {}
) {
  let next = startNumber;
  return lines.map((l) => ({
    project_id: projectId,
    item_number: keepItemNumbers && l.item_number ? l.item_number : String(next++).padStart(3, '0'),
    category: l.section_name || 'General',
    subcategory: null,
    description: l.name,
    scheduled_value: round2(l.amount),
    previous_applications: includeBilled ? round2(l.billed || 0) : 0,
    this_period: 0,
    materials_stored: 0,
    percent_complete: includeBilled && l.amount ? Math.min(100, round2(((l.billed || 0) / l.amount) * 100)) : 0,
    change_orders: 0,
    retainage_percentage: retainage,
  }));
}
