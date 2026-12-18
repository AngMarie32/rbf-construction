import { describe, expect, test } from 'bun:test';
import { combineSheets, guessGroup, importedBidTotal, linesFromAi, parseBidRows, parseBidSheet, toEstimateLineRows, totalCheck } from './bidEstimateImport';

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

describe('checking an uploaded bid against its own total', () => {
  test('the grand total is read, subtotals are not', () => {
    const sheet = parseBidSheet([
      ['Description', 'Total'],
      ['Earthwork', 40000],
      ['Storm sewer', 25000],
      ['Subtotal', 65000],
      ['General conditions', 5000],
      ['Grand Total', 70000],
    ]);
    expect(sheet.lines.map((l) => l.name)).toEqual(['Earthwork', 'Storm sewer', 'General conditions']);
    expect(sheet.statedTotal).toBe(70000);
    expect(totalCheck(importedBidTotal(sheet.lines), sheet.statedTotal).state).toBe('match');
  });

  test('PDF text: total bid row is the stated total and a missing line shows as a difference', () => {
    const sheet = parseBidRows([['Concrete $10,000.00'], ['Masonry $5,000.00'], ['Total Bid $20,000.00']]);
    const parsed = parseBidSheet([['Concrete $10,000.00'], ['Masonry $5,000.00'], ['Total Bid $20,000.00']]);
    expect(sheet.length).toBe(2);
    expect(parsed.statedTotal).toBe(20000);
    expect(totalCheck(importedBidTotal(parsed.lines), parsed.statedTotal)).toEqual({ state: 'mismatch', difference: -5000 });
    expect(totalCheck(100, null).state).toBe('unknown');
  });

  test('sheets combine, and each sheet name becomes the section for unlabelled lines', () => {
    const site = { name: 'Site', lines: parseBidRows([['Description', 'Total'], ['Asphalt', 100]]), statedTotal: 100 };
    const bldg = { name: 'Building', lines: parseBidRows([['Description', 'Total'], ['Roofing', 200]]), statedTotal: 200 };
    const all = combineSheets([site, bldg]);
    expect(all.lines.map((l) => `${l.section_name}:${l.name}`)).toEqual(['Site:Asphalt', 'Building:Roofing']);
    expect(all.statedTotal).toBe(300);
    expect(combineSheets([site, { ...bldg, statedTotal: null }]).statedTotal).toBeNull();
  });

  test('AI lines are cleaned: totals dropped, text numbers read, lump sums filled in', () => {
    const lines = linesFromAi([
      { section: 'Sitework', name: 'Storm sewer', quantity: 420, unit: 'LF', unit_cost: 85, amount: 35700 },
      { section: '', name: 'Mobilization', amount: '$12,500.00' },
      { section: '', name: 'Subtotal', amount: 48200 },
      { section: '', name: 'Unreadable', amount: null },
    ]);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatchObject({ group_key: 'site', quantity: 420, unit: 'LF', unit_cost: 85, amount: 35700 });
    expect(lines[1]).toMatchObject({ section_name: 'General', quantity: 1, unit: 'LS', unit_cost: 12500, amount: 12500 });
    expect(linesFromAi('nope')).toEqual([]);
  });
});
