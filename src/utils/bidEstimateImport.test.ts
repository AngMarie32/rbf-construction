import { describe, expect, test } from 'bun:test';
import { guessGroup, importedBidTotal, parseBidRows, toEstimateLineRows } from './bidEstimateImport';

describe('uploading an existing bid into the Bid Estimator', () => {
  test('spreadsheet with a header keeps sections, skips totals and matches the bid total', () => {
    const lines = parseBidRows([
      ['RBF Construction'],
      ['Item #', 'Description', 'Qty', 'Unit', 'Unit Price', 'Total'],
      ['', '03 - Concrete', '', '', '', ''],
      [1, 'Footings', 120.5, 'CY', 185.255, 22323.23],
      [2, 'Slab on grade', 4000, 'SF', 6.5, 26000],
      ['', 'Subtotal', '', '', '', 48323.23],
      ['', 'Sitework', '', '', '', ''],
      [3, 'Asphalt paving', '', '', '', '$85,000.00'],
      ['', 'Total Bid', '', '', '', 133323.23],
    ]);
    expect(lines.map((l) => l.name)).toEqual(['Footings', 'Slab on grade', 'Asphalt paving']);
    expect(lines[0]).toMatchObject({ section_name: '03 - Concrete', quantity: 120.5, unit: 'CY', unit_cost: 185.255, amount: 22323.23, group_key: 'building' });
    expect(lines[2]).toMatchObject({ section_name: 'Sitework', quantity: 1, unit: 'LS', unit_cost: 85000, amount: 85000, group_key: 'site' });
    expect(importedBidTotal(lines)).toBeCloseTo(133323.23, 6);
  });

  test('PDF text rows: scope name first, numbers last; addresses, phones and totals are ignored', () => {
    const lines = parseBidRows([
      ['RBF Construction'],
      ['1411 W Hill Rd, Flint, MI 48507'],
      ['810-938-8498'],
      ['Description Qty Unit Unit Price Total'],
      ['Division 09 Finishes'],
      ['1 Gypsum board partitions 2,400 SF $4.25 $10,200.00'],
      ['2 Interior painting $18,500.00'],
      ['Proposal valid for 30 days'],
      ['General conditions $42,000.00'],
      ['Overhead and profit $7,070.00'],
      ['Total $77,770.00'],
    ]);
    expect(lines.map((l) => l.name)).toEqual(['Gypsum board partitions', 'Interior painting', 'General conditions', 'Overhead and profit']);
    expect(lines[0]).toMatchObject({ section_name: 'Division 09 Finishes', quantity: 2400, unit: 'SF', unit_cost: 4.25, amount: 10200 });
    expect(lines[1]).toMatchObject({ quantity: 1, unit: 'LS', amount: 18500 });
    expect(lines[2].group_key).toBe('building_gc');
    expect(lines[3].group_key).toBe('other');
    expect(importedBidTotal(lines)).toBe(77770);
  });

  test('scope is sorted into building, site, general conditions and other costs', () => {
    expect(guessGroup('Sitework', 'Storm sewer')).toBe('site');
    expect(guessGroup('Sitework', 'Site supervision')).toBe('site_gc');
    expect(guessGroup('General', 'Building permit')).toBe('other');
    expect(guessGroup('05 - Metals', 'Structural steel')).toBe('building');
  });

  test('the uploaded amount is saved as the baseline', () => {
    const [line] = parseBidRows([['Description', 'Total'], ['Roofing', 51234.567]]);
    const [row] = toEstimateLineRows('est-1', [line], 'bid.xlsx');
    expect(row).toMatchObject({ estimate_id: 'est-1', baseline_amount: 51234.567, group_name: 'BUILDING DIRECT COST', source: 'Uploaded bid: bid.xlsx', sort_order: 0 });
  });
});
