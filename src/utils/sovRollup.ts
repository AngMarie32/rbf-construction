import { sovCompleted, sovContract } from './sovPdfExport';

/**
 * Display-only rollups for the Schedule of Values. Nothing is saved: the lines stay as they are
 * in the database (and on payment applications); this only changes what the page, its PDF and
 * its CSV show.
 */

export type SovRollupMode = 'lines' | 'category' | 'small';

export interface RollupLine {
  id: string;
  item_number: string;
  category: string;
  subcategory: string | null;
  description: string;
  scheduled_value: number;
  change_orders: number;
  previous_applications: number;
  this_period: number;
  materials_stored: number;
  retainage_percentage: number;
}

export type RollupRow<T extends RollupLine> = T & {
  /** Set on a rolled-up row: the lines it stands for, in item order. */
  rolledUp?: T[];
};

const num = (v: unknown) => Number(v) || 0;
const round2 = (n: number) => Math.round(n * 100) / 100;
const catName = (c: string | null | undefined) => (c || '').trim() || 'Other';

/** Item numbers like "1", "1.2", "10", "A3" in natural order. */
export const compareItemNumbers = (a: string, b: string) =>
  String(a || '').localeCompare(String(b || ''), undefined, { numeric: true, sensitivity: 'base' });

function group<T extends RollupLine>(category: string, lines: T[], label: string): RollupRow<T> {
  const first = lines[0];
  const completed = lines.reduce((s, l) => s + sovCompleted(l), 0);
  const retainage = lines.reduce((s, l) => s + (sovCompleted(l) * num(l.retainage_percentage)) / 100, 0);
  return {
    ...first,
    id: `rollup:${category}:${label}`,
    item_number: first.item_number,
    category,
    subcategory: null,
    description: label,
    scheduled_value: round2(lines.reduce((s, l) => s + num(l.scheduled_value), 0)),
    change_orders: round2(lines.reduce((s, l) => s + num(l.change_orders), 0)),
    previous_applications: round2(lines.reduce((s, l) => s + num(l.previous_applications), 0)),
    this_period: round2(lines.reduce((s, l) => s + num(l.this_period), 0)),
    materials_stored: round2(lines.reduce((s, l) => s + num(l.materials_stored), 0)),
    // A blended rate, so retainage on the rolled-up row equals the sum of its lines
    retainage_percentage: completed ? (retainage / completed) * 100 : num(first.retainage_percentage),
    rolledUp: lines,
  };
}

/**
 * - lines: every line as is.
 * - category: one row per category.
 * - small: lines whose value (scheduled + changes) is under `threshold` roll into one row per
 *   category; larger lines stay on their own. A category with a single small line keeps it as is.
 * In category mode every category is one row, even one with a single line.
 * Rows come back in item order, a rolled-up row taking the place of its first line.
 */
export function rollupSov<T extends RollupLine>(lines: T[], mode: SovRollupMode, threshold = 0): RollupRow<T>[] {
  const sorted = [...lines].sort((a, b) => compareItemNumbers(a.item_number, b.item_number));
  if (mode === 'lines') return sorted;

  const byCat = new Map<string, T[]>();
  for (const l of sorted) {
    if (mode === 'small' && Math.abs(sovContract(l)) >= threshold) continue;
    const k = catName(l.category);
    byCat.set(k, [...(byCat.get(k) || []), l]);
  }

  const out: RollupRow<T>[] = [];
  const placed = new Set<string>();
  for (const l of sorted) {
    const k = catName(l.category);
    const members = byCat.get(k);
    const rolled = !!members && members.includes(l) && (mode === 'category' || members.length > 1);
    if (!rolled) {
      out.push(l);
      continue;
    }
    if (placed.has(k)) continue;
    placed.add(k);
    const label = mode === 'category' ? k : `${k}: ${members!.length} smaller items`;
    out.push(group(k, members!, label));
  }
  return out;
}
