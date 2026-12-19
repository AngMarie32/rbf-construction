import { describe, expect, test } from 'bun:test';
import { rollupSov, type RollupLine } from './sovRollup';

// Sample data only
const line = (item: string, category: string, value: number, billed = 0, ret = 10): RollupLine => ({
  id: item,
  item_number: item,
  category,
  subcategory: null,
  description: `Line ${item}`,
  scheduled_value: value,
  change_orders: 0,
  previous_applications: billed,
  this_period: 0,
  materials_stored: 0,
  retainage_percentage: ret,
});

const lines = [
  line('10', 'Site', 50000, 5000),
  line('2', 'General', 800, 800),
  line('1', 'General', 1200, 0),
  line('3', 'Site', 900, 0),
  line('4', 'Site', 400, 400, 5),
  line('5', 'Paving', 300, 0),
];
const total = (rows: RollupLine[]) => rows.reduce((s, r) => s + r.scheduled_value, 0);

describe('rollupSov', () => {
  test('every line, in item order', () => {
    const rows = rollupSov(lines, 'lines');
    expect(rows.map((r) => r.item_number)).toEqual(['1', '2', '3', '4', '5', '10']);
  });

  test('one row per category, totals unchanged', () => {
    const rows = rollupSov(lines, 'category');
    expect(rows.map((r) => r.description)).toEqual(['General', 'Site', 'Paving']);
    expect(rows.find((r) => r.description === 'Site')!.scheduled_value).toBe(51300);
    expect(rows.find((r) => r.description === 'Site')!.rolledUp!.length).toBe(3);
    // A category with one line still shows under the category name
    expect(rows.find((r) => r.category === 'Paving')!.rolledUp!.length).toBe(1);
    expect(total(rows)).toBe(total(lines));
  });

  test('only small lines roll up; big lines stay on their own', () => {
    const rows = rollupSov(lines, 'small', 1000);
    expect(rows.map((r) => r.description)).toEqual(['Line 1', 'Line 2', 'Site: 2 smaller items', 'Line 5', 'Line 10']);
    expect(total(rows)).toBe(total(lines));
  });

  test('rolled-up retainage equals the sum of its lines', () => {
    const site = rollupSov(lines, 'small', 1000).find((r) => r.rolledUp)!;
    const billed = site.previous_applications + site.this_period + site.materials_stored;
    expect((billed * site.retainage_percentage) / 100).toBeCloseTo(400 * 0.05, 6);
  });
});
