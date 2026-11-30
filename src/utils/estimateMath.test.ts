import { describe, expect, test } from 'bun:test';
import { lineAmount, measuredAmount, withEditedMeasurement, type EstimateLine } from './estimateMath';

const line: EstimateLine = {
  id: 'line-1', group_key: 'building', group_name: 'BUILDING DIRECT COST', section_name: '03 - Concrete',
  name: 'Footings', baseline_amount: 1000, override_amount: null, quantity: 10, unit: 'CY', unit_cost: 100,
  confidence: 'B', status: 'Modeled', basis: null, source: 'Plan takeoff', sort_order: 1,
};

describe('estimate line editing', () => {
  test('quantity edits recalculate the current amount without destroying the baseline', () => {
    const edited = withEditedMeasurement(line, 'quantity', '10.255');
    expect(edited.baseline_amount).toBe(1000);
    expect(edited.unit_cost).toBe(100);
    expect(edited.override_amount).toBe(1025.5);
    expect(lineAmount(edited)).toBe(1025.5);
  });

  test('unit-cost edits preserve three-decimal precision until display', () => {
    const edited = withEditedMeasurement(line, 'unit_cost', '100.255');
    expect(edited.baseline_amount).toBe(1000);
    expect(edited.override_amount).toBe(1002.55);
    expect(lineAmount(edited)).toBe(1002.55);
  });

  test('manual lines use exact quantity times unit cost with no premature rounding', () => {
    expect(measuredAmount(10.255, 14.505)).toBeCloseTo(148.748775, 10);
  });
});
