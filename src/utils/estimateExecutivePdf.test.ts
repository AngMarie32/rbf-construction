import { describe, expect, test } from 'bun:test';
import { createEstimateExecutivePdf } from './estimateExecutivePdf';
import { rollup, type EstimateLine } from './estimateMath';

const lines: EstimateLine[] = [{
  id: 'line-1', group_key: 'building', group_name: 'BUILDING DIRECT COST', section_name: '03 - Concrete',
  name: 'Footings', baseline_amount: 1000, override_amount: 1025.5, quantity: 10.255, unit: 'CY', unit_cost: 100,
  confidence: 'REVIEW', status: 'REVIEW', basis: 'Plan takeoff', source: 'Sheet S-101', sort_order: 1,
}];

describe('executive Budget Estimate PDF', () => {
  test('creates a real vector PDF from the current totals and retained baseline', async () => {
    const totals = rollup(lines, { contingency_pct: 5, overhead_pct: 4, profit_pct: 6, bond_pct: 1 }, 2000);
    const doc = createEstimateExecutivePdf({
      estimate: {
        name: 'Test Project', location: 'Flint, MI', area_sf: 2000, scope_summary: 'Foundations and slab.',
        assumptions: ['Normal soil conditions.'], contingency_pct: 5, overhead_pct: 4, profit_pct: 6, bond_pct: 1,
      },
      lines,
      totals,
    }, { name: 'RBF Construction', address: '1411 W Hill Rd, Flint, MI 48507', phone: '810-938-8498', email: '', logo: null });

    const bytes = new Uint8Array(await doc.output().arrayBuffer());
    expect(String.fromCharCode(...bytes.slice(0, 4))).toBe('%PDF');
    expect(bytes.length).toBeGreaterThan(5000);
    expect(doc.pdf.getNumberOfPages()).toBeLessThanOrEqual(2);
    expect(totals.recommendedBid).toBeCloseTo(1198.9071276, 8);
  });
});
