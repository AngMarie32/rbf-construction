import { describe, expect, test } from 'bun:test';
import { alignGroups, wholeBid, toSovRows, combineSheets, guessGroup, importedBidTotal, linesFromAi, parseBidRows, parseBidSheet, toEstimateLineRows, totalCheck } from './bidEstimateImport';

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

describe('workbooks with a summary, detail sheets and a schedule of values', () => {
  const sheet = (name: string, rows: unknown[][]) => ({ name, ...parseBidSheet(rows) });
  const head = ['Item', 'QTY', 'Unit', 'Price Per', 'Price Total'];
  const sanitary = sheet('San', [['Sanitary Main'], head, ['8" SDR', 100, 'lf', 10, 1000], ['Manhole', 2, 'ea', 500, 1000]]);
  const water = sheet('Water', [['Water Main'], head, ['6" DI', 50, 'lf', 40, 2000]]);
  const alternates = sheet('Alternates', [head, ['Demo coop', 1, 'lsum', 500, 500]]);
  const sov = sheet('Sched of Values', [
    head,
    ['8" SDR', 100, 'lf', 10, 1000],
    ['Manhole', 2, 'ea', 500, 1000],
    ['6" DI', 50, 'lf', 40, 2000],
    ['Demo coop', 1, 'lsum', 500, 500],
  ]);
  const summary = sheet('Total Project', [
    ['Site Work Group', 'Cost'],
    ['Sanitary', 2000],
    ['Water', 2000],
    ['Alternates', 350],
    ['Allowance', 1000],
    ['Sub-Total', 5350],
    ['Bond Fee (3%)', 160],
    ['Total', 5510],
  ]);

  test('nothing is counted twice and summary-only items are added, so the bid total matches', () => {
    const whole = wholeBid([sov, summary, sanitary, water, alternates]);
    expect(whole.lines.filter((l) => l.name === '8" SDR')).toHaveLength(1);
    expect(whole.lines.map((l) => l.name)).toEqual([
      '8" SDR',
      'Manhole',
      '6" DI',
      'Demo coop',
      'Alternates: adjusted to the bid summary',
      'Allowance',
      'Bond Fee (3%)',
    ]);
    expect(whole.statedTotal).toBe(5510);
    expect(importedBidTotal(whole.lines)).toBeCloseTo(5510, 6);
    expect(whole.lines.find((l) => l.name === 'Allowance')?.group_key).toBe('other');
    expect(whole.lines.find((l) => l.name === 'Manhole')?.section_name).toBe('Sanitary Main');
    expect(whole.notes?.some((n) => n.includes('Sched of Values'))).toBe(true);
  });

  test('two identical sheets (two of the same building) are both kept', () => {
    const a = sheet('Building A', [head, ['Roofing', 1, 'lsum', 100, 100], ['Siding', 1, 'lsum', 50, 50]]);
    const b = sheet('Building B', [head, ['Roofing', 1, 'lsum', 100, 100], ['Siding', 1, 'lsum', 50, 50]]);
    expect(importedBidTotal(wholeBid([a, b]).lines)).toBe(300);
  });

  test('a mostly site bid puts every line under site', () => {
    const lines = alignGroups([
      { group_key: 'site', section_name: 'Storm', name: 'Pipe', quantity: 1, unit: 'LS', unit_cost: 900, amount: 900 },
      { group_key: 'building', section_name: 'Misc', name: 'Bollards', quantity: 1, unit: 'LS', unit_cost: 100, amount: 100 },
      { group_key: 'building_gc', section_name: 'General Requirements', name: 'Mobilization', quantity: 1, unit: 'LS', unit_cost: 50, amount: 50 },
    ]);
    expect(lines.map((l) => l.group_key)).toEqual(['site', 'site', 'site_gc']);
  });
});

describe('schedule of values uploads', () => {
  test('AIA G703 style: scheduled value is the amount and total completed is billed', () => {
    const { lines } = parseBidSheet([
      ['Item No.', 'Description of Work', 'Scheduled Value', 'From Previous Application', 'This Period', 'Materials Presently Stored', 'Total Completed and Stored to Date', '%', 'Balance to Finish'],
      ['1', 'Mobilization', 10000, 5000, 0, 0, 5000, 0.5, 5000],
      ['2', 'Storm sewer', 35700, 0, 0, 0, 0, 0, 35700],
      ['', 'Grand Total', 45700, 5000, 0, 0, 5000, '', 40700],
    ]);
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatchObject({ name: 'Mobilization', amount: 10000, billed: 5000, item_number: '1' });
    expect(lines[1].billed).toBeUndefined();
  });

  test('percent complete fills billed when there is no billed column', () => {
    const { lines } = parseBidSheet([
      ['Description', 'Total', '% Complete'],
      ['Silt fence', 5500, '50%'],
      ['Silt sack', 1800, 0.25],
    ]);
    expect(lines.map((l) => l.billed)).toEqual([2750, 450]);
  });

  test('SOV rows: numbered from the start number, billed becomes previous applications', () => {
    const lines = parseBidRows([['Description', 'Total', 'Billed Amount'], ['Mobilization', 10000, 5000], ['GPS', 5000, '']]);
    const rows = toSovRows('p1', lines, { startNumber: 4, retainage: 5 });
    expect(rows[0]).toMatchObject({ item_number: '004', description: 'Mobilization', scheduled_value: 10000, previous_applications: 5000, percent_complete: 50, retainage_percentage: 5 });
    expect(rows[1]).toMatchObject({ item_number: '005', previous_applications: 0 });
    expect(toSovRows('p1', lines, { includeBilled: false })[0].previous_applications).toBe(0);
  });
});
