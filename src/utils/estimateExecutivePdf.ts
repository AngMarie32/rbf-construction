import { DocKit, fileSlug, loadCompany, usd, type Company } from './pdfDocKit';
import { GROUP_LABELS, GROUP_ORDER, lineAmount, type EstimateLine, type EstimateRollup } from './estimateMath';

export interface EstimateExecutivePdfInput {
  estimate: {
    name: string;
    location: string | null;
    area_sf: number;
    scope_summary: string | null;
    assumptions: string[];
    contingency_pct: number;
    overhead_pct: number;
    profit_pct: number;
    bond_pct: number;
  };
  lines: EstimateLine[];
  totals: EstimateRollup;
}

const quantity = (value: number | null) =>
  value == null ? '—' : value.toLocaleString('en-US', { maximumFractionDigits: 3 });

/** Build the searchable vector PDF separately so its content and pagination can be tested. */
export function createEstimateExecutivePdf(input: EstimateExecutivePdfInput, company: Company): DocKit {
  const { estimate, lines, totals } = input;
  const doc = new DocKit(company, 'Budget Estimate');
  doc.letterhead([
    { label: 'Recommended', value: usd(totals.recommendedBid) },
    { label: 'Bid / SF', value: estimate.area_sf > 0 ? usd(totals.bidPerSf) : '—' },
    { label: 'Cost lines', value: String(lines.length) },
  ]);

  doc.infoBoxes([
    {
      title: 'Project',
      lines: [estimate.name, estimate.location, estimate.area_sf > 0 ? `${estimate.area_sf.toLocaleString('en-US')} SF` : null],
    },
    {
      title: 'Estimate basis',
      lines: ['Current position with original baseline retained', `${lines.length} traceable cost lines`],
    },
  ]);

  doc.heading('Executive summary');
  doc.totals([
    { label: 'Direct construction', value: usd(totals.directConstruction) },
    { label: 'General conditions', value: usd(totals.totalGc) },
    { label: 'Other project costs', value: usd(totals.other) },
    { label: `Contingency (${estimate.contingency_pct}%)`, value: usd(totals.contingency) },
    { label: `Overhead (${estimate.overhead_pct}%)`, value: usd(totals.overhead) },
    { label: `Profit (${estimate.profit_pct}%)`, value: usd(totals.profit) },
    { label: `Bond / insurance (${estimate.bond_pct}%)`, value: usd(totals.bond) },
    { label: 'Total Budget Estimate', value: usd(totals.recommendedBid) },
  ]);

  doc.heading('Scenario range');
  doc.table(
    [
      { header: 'Position', width: 48 },
      { header: 'Amount', width: 26, align: 'right' },
      { header: 'Purpose', width: 46 },
    ],
    [
      ['Low', usd(totals.low), 'Aggressive scenario'],
      [{ text: 'Expected / recommended', bold: true }, { text: usd(totals.recommendedBid), bold: true }, 'Current working position'],
      ['Conservative / high', usd(totals.high), 'Risk-adjusted scenario'],
    ],
  );

  doc.heading('Cost breakdown');
  const groups = GROUP_ORDER.filter((key) => lines.some((line) => line.group_key === key));
  doc.table(
    [
      { header: 'Cost group', width: 52 },
      { header: 'Original baseline', width: 28, align: 'right' },
      { header: 'Current position', width: 28, align: 'right' },
    ],
    groups.map((key) => {
      const own = lines.filter((line) => line.group_key === key);
      return [
        GROUP_LABELS[key],
        usd(own.reduce((sum, line) => sum + Number(line.baseline_amount), 0)),
        { text: usd(own.reduce((sum, line) => sum + lineAmount(line), 0)), bold: true },
      ];
    }),
  );

  const reviewLines = lines.filter((line) => line.confidence === 'REVIEW' || line.status === 'REVIEW');
  if (reviewLines.length) {
    doc.heading('Allowances and review items');
    doc.table(
      [
        { header: 'Scope', width: 54 },
        { header: 'Qty', width: 12, align: 'right' },
        { header: 'Unit', width: 12, align: 'center' },
        { header: 'Current', width: 24, align: 'right' },
      ],
      reviewLines.map((line) => [line.name, quantity(line.quantity), line.unit || '—', usd(lineAmount(line))]),
    );
  }

  if (estimate.scope_summary?.trim()) {
    doc.heading('Scope clarifications');
    doc.paragraph(estimate.scope_summary, 9);
  }
  if (estimate.assumptions?.length) {
    doc.heading('Assumptions');
    doc.bullets(estimate.assumptions.filter((item) => item.trim()), 8.5);
  }

  doc.paragraph('Scenario amounts are planning ranges, not guaranteed outcomes. Original baseline amounts remain available for comparison.', 8);
  return doc;
}

export async function exportEstimateExecutivePDF(input: EstimateExecutivePdfInput) {
  const company = await loadCompany();
  const doc = createEstimateExecutivePdf(input, company);
  doc.save(`Budget-Estimate-${fileSlug(input.estimate.name)}.pdf`);
}
