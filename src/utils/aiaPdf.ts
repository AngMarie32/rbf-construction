import jsPDF from 'jspdf';
import {
  lineBalance,
  lineCompleted,
  lineContract,
  linePercent,
  lineRetainage,
  payAppTotals,
  type PayAppLine,
  type PayAppSettings,
} from './paymentAppMath';

/**
 * Application and Certification for Payment (G702 layout) and Continuation Sheet
 * (G703 layout) as plain black-and-white vector PDFs in landscape, using the
 * layout and wording of the app's original G702/G703 documents.
 */

export interface PayAppDoc {
  applicationNumber: number;
  periodFrom?: string | null;
  periodTo: string;
  applicationDate?: string | null;
  contractDate?: string | null;
  projectNumber?: string | null;
  architectProjectNo?: string | null;
  contractFor?: string | null;
  project: { name: string; address?: string | null; client?: string | null };
  ownerName?: string | null;
  ownerAddress?: string | null;
  architectName?: string | null;
  contractorName?: string | null;
  contractorAddress?: string | null;
  contractorPhone?: string | null;
  signatory?: string | null;
  signatoryTitle?: string | null;
  signature?: string | null; // data URL
  signedDate?: string | null;
  /** Change orders approved before this period vs. during it (additions positive, deductions negative). */
  changeOrderSummary?: { previousAdd: number; previousDeduct: number; thisAdd: number; thisDeduct: number };
  distribution?: { owner?: boolean; architect?: boolean; contractor?: boolean; field?: boolean; other?: boolean };
  lines: PayAppLine[];
  settings: PayAppSettings;
  /** Project contingency (from the project's contingency settings); shown as its own G703 row. */
  contingency?: number;
}

/** "2026-11-01" -> "11/01/2026" without the UTC off-by-one-day shift. */
export const fmtISO = (iso?: string | null) => {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}/${y}`;
};

const usd = (n: number) => {
  const v = Number(n) || 0;
  const s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return v < 0 ? `(${s})` : s;
};

const slug = (s: string) => (s || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/* -------------------------------------------------------------- drawing helpers */

class Form {
  pdf: jsPDF;
  W: number;
  H: number;
  M = 10;
  constructor(pdf: jsPDF) {
    this.pdf = pdf;
    this.W = pdf.internal.pageSize.getWidth();
    this.H = pdf.internal.pageSize.getHeight();
  }
  f(size: number, style: 'normal' | 'bold' | 'italic' = 'normal') {
    this.pdf.setFont('helvetica', style);
    this.pdf.setFontSize(size);
    this.pdf.setTextColor(0, 0, 0);
  }
  line(x1: number, y1: number, x2: number, y2: number, w = 0.2) {
    this.pdf.setDrawColor(0, 0, 0);
    this.pdf.setLineWidth(w);
    this.pdf.line(x1, y1, x2, y2);
  }
  box(x: number, y: number, w: number, h: number, lw = 0.25) {
    this.pdf.setDrawColor(0, 0, 0);
    this.pdf.setLineWidth(lw);
    this.pdf.rect(x, y, w, h);
  }
  check(x: number, y: number, on?: boolean) {
    this.box(x, y - 2.4, 2.6, 2.6, 0.2);
    if (on) {
      this.f(7, 'bold');
      this.pdf.text('X', x + 0.55, y - 0.25);
    }
  }
  /** Label in small caps with a value after it. */
  field(label: string, value: string | null | undefined, x: number, y: number, w: number) {
    this.f(6.3, 'bold');
    this.pdf.text(label.toUpperCase(), x, y);
    const lw = this.pdf.getTextWidth(label.toUpperCase()) + 2;
    this.f(8);
    const lines = this.pdf.splitTextToSize(value || '', Math.max(10, w - lw)) as string[];
    this.pdf.text(lines.slice(0, 2), x + lw, y);
  }
  wrap(text: string, x: number, y: number, w: number, size: number, lh: number, style: 'normal' | 'bold' | 'italic' = 'normal') {
    this.f(size, style);
    const lines = this.pdf.splitTextToSize(text, w) as string[];
    this.pdf.text(lines, x, y, { lineHeightFactor: lh / (size * 0.3528) });
    return y + lines.length * lh;
  }
  /** "Label ............ $ value" row */
  leader(label: string, value: string, x: number, y: number, w: number, opts: { bold?: boolean; size?: number; indent?: number; valueW?: number } = {}) {
    const size = opts.size ?? 7.6;
    const vw = opts.valueW ?? 30;
    this.f(size, opts.bold ? 'bold' : 'normal');
    const lx = x + (opts.indent ?? 0);
    this.pdf.text(label, lx, y);
    const end = x + w - vw - 4;
    const start = lx + this.pdf.getTextWidth(label) + 1.5;
    if (end > start) {
      this.f(size);
      const dot = this.pdf.getTextWidth('. ');
      const n = Math.floor((end - start) / dot);
      if (n > 0) this.pdf.text('. '.repeat(n), start, y);
    }
    this.f(size, opts.bold ? 'bold' : 'normal');
    this.pdf.text('$', x + w - vw - 2, y);
    this.pdf.text(value, x + w, y, { align: 'right' });
    this.line(x + w - vw, y + 0.9, x + w, y + 0.9, 0.15);
  }
}

/* -------------------------------------------------------------- G702 */
// Layout and wording follow the app's original G702 document (G702Document.tsx),
// drawn as a vector PDF on one landscape page.

const DEFAULT_FROM = { name: 'RBF Construction, Inc.', address: '1411 W. Hill Rd, Flint, MI 48507', phone: '810-938-8498' };

const dollars = (n: number) => {
  const v = Number(n) || 0;
  const s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return v < 0 ? `-${s}` : s;
};

function drawG702(pdf: jsPDF, d: PayAppDoc, _pageLabel: string) {
  // Follows the AIA G702 layout: owner/contractor, project/architect, application details and
  // distribution across the top; the application (lines 1-9 with the column references to the
  // G703) and change order summary on the left; contractor certification with notary, then the
  // architect's certificate, on the right.
  const F = new Form(pdf);
  F.M = 12;
  const { M, W } = F;
  const t = payAppTotals(d.lines, d.settings);
  const cw = W - M * 2;
  const gap = 8;
  const half = (cw - gap) / 2;
  const L = M;
  const R = M + half + gap;
  const fromName = d.contractorName || DEFAULT_FROM.name;
  const fromAddr = d.contractorAddress || DEFAULT_FROM.address;
  const fromPhone = d.contractorPhone || DEFAULT_FROM.phone;
  const clip = (s: string | null | undefined, w: number) => ((pdf.splitTextToSize(s || '', w) as string[])[0] || '');

  // Title and heavy rule
  F.f(14, 'bold');
  pdf.text('APPLICATION AND CERTIFICATE FOR PAYMENT', L, M + 5);
  F.line(L, M + 7.5, W - M, M + 7.5, 0.6);

  /* ---- top block: four columns */
  let y = M + 12;
  const c2 = L + cw * 0.29;
  const c3 = L + cw * 0.565;
  const labelV = (label: string, x: number, yy: number) => {
    F.f(7.8, 'bold');
    pdf.text(label, x, yy);
  };
  const val = (lines: (string | null | undefined)[], x: number, yy: number, w: number) => {
    F.f(7.8);
    lines.filter(Boolean).forEach((ln, i) => pdf.text(clip(ln, w), x, yy + i * 3.6));
  };
  const colW = cw * 0.27;
  labelV('TO OWNER:', L, y);
  val([d.ownerName || d.project.client || 'Client Name', d.ownerAddress || d.project.address || ''], L, y + 4, colW);
  labelV('FROM CONTRACTOR:', L, y + 16);
  val([fromName, fromAddr, fromPhone], L, y + 20, colW);

  labelV('PROJECT:', c2, y);
  val([d.project.name, d.project.address || ''], c2, y + 4, colW);
  labelV('VIA ARCHITECT:', c2, y + 16);
  val([d.architectName || ''], c2, y + 20, colW);

  const detail = (label: string, value: string, yy: number) => {
    labelV(label, c3, yy);
    F.f(7.8);
    pdf.text(clip(value, cw * 0.2), c3 + 33, yy);
  };
  detail('APPLICATION NO:', String(d.applicationNumber), y);
  detail('PERIOD TO:', fmtISO(d.periodTo), y + 5.5);
  detail('CONTRACT FOR:', d.contractFor || '', y + 11);
  detail('CONTRACT DATE:', fmtISO(d.contractDate), y + 16.5);
  detail('PROJECT NOS:', [d.projectNumber, d.architectProjectNo].map((v) => v || '').join('  /  ').replace(/^\s*\/\s*$/, ''), y + 22);

  const dx = W - M;
  F.f(7.8, 'bold');
  pdf.text('Distribution to:', dx, y, { align: 'right' });
  F.line(dx - pdf.getTextWidth('Distribution to:'), y + 0.8, dx, y + 0.8, 0.2);
  const dist = d.distribution || { owner: true };
  (
    [
      ['OWNER', dist.owner],
      ['ARCHITECT', dist.architect],
      ['CONTRACTOR', dist.contractor],
      ['FIELD', dist.field],
      ['OTHER', dist.other],
    ] as [string, boolean | undefined][]
  ).forEach(([label, on], i) => {
    const cy = y + 5 + i * 4.4;
    F.check(dx - 2.6, cy, !!on);
    F.f(7);
    pdf.text(label, dx - 4.5, cy, { align: 'right' });
  });

  const top = y + 31;
  F.line(L, top, W - M, top, 0.6);

  /* ---- left column: contractor's application for payment */
  y = top + 5.5;
  F.f(10, 'bold');
  pdf.text("CONTRACTOR'S APPLICATION FOR PAYMENT", L, y);
  F.f(7.2);
  pdf.text('Application is made for payment, as shown below, in connection with the Contract.', L, y + 4);
  pdf.text('Continuation Sheet (G703) is attached.', L, y + 7.4);
  y += 13;

  const outerR = L + half; // right edge of the main amount column
  const innerR = L + half - 40; // right edge of the inner column (5a, 5b, 9)
  const amtW = 30;
  /** One numbered line: label in caps, optional italic note after it or under it, dotted leader, $ amount. */
  const row = (
    label: string,
    value: number | null,
    o: { note?: string; noteBelow?: boolean; inner?: boolean; bold?: boolean; box?: boolean; indent?: number; caps?: boolean } = {}
  ) => {
    const x = L + (o.indent ?? 0);
    const right = o.inner ? innerR : outerR;
    F.f(7.8, o.bold || o.caps !== false ? 'bold' : 'normal');
    if (o.caps === false) F.f(7.6);
    pdf.text(label, x, y);
    let end = x + pdf.getTextWidth(label) + 2;
    if (o.note && !o.noteBelow) {
      F.f(7.2, 'italic');
      pdf.text(o.note, end, y);
      end += pdf.getTextWidth(o.note) + 1.2;
    }
    if (value !== null) {
      const stop = right - amtW - (o.box ? 5.5 : 3);
      F.f(7.4);
      const dot = pdf.getTextWidth('. ');
      const n = Math.floor((stop - end) / dot);
      if (n > 0 && !o.inner) pdf.text('. '.repeat(n), end, y);
      F.f(7.8, o.bold ? 'bold' : 'normal');
      if (o.box) F.box(right - amtW - 4, y - 4, amtW + 4, 5.6, 0.3);
      pdf.text('$', right - amtW - 2.5, y);
      pdf.text(dollars(value), right - 1, y, { align: 'right' });
      if (!o.box) F.line(right - amtW, y + 0.9, right, y + 0.9, 0.15);
    }
    if (o.note && o.noteBelow) {
      F.f(7.2, 'italic');
      pdf.text(o.note, x + 5, y + 3.6);
      y += 3.6;
    }
    y += 5.4;
  };

  row('1. ORIGINAL CONTRACT SUM', t.originalContractSum);
  row('2. NET CHANGE BY CHANGE ORDERS', t.netChangeOrders);
  row('3. CONTRACT SUM TO DATE', t.contractSumToDate, { note: '(Line 1 \u00B1 2)' });
  row('4. TOTAL COMPLETED & STORED TO DATE', t.completedAndStored, { note: '(Column G on G703)' });
  row('5. RETAINAGE:', null);
  y -= 1;
  const pct = (n: number) => `${Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  row(`a.  ${pct(d.settings.retainageWorkPct)} % of Completed Work`, t.retainageWork, { inner: true, indent: 5, caps: false, note: '(Columns D + E on G703)', noteBelow: true });
  row(`b.  ${pct(d.settings.retainageStoredPct)} % of Stored Material`, t.retainageStored, { inner: true, indent: 5, caps: false, note: '(Column F on G703)', noteBelow: true });
  row('Total Retainage', t.totalRetainage, { indent: 5, caps: false, note: '(Lines 5a + 5b, or Total in Column I of G703)' });
  row('6. TOTAL EARNED LESS RETAINAGE', t.earnedLessRetainage, { note: '(Line 4 minus Line 5 Total)', noteBelow: true });
  row('7. LESS PREVIOUS CERTIFICATES FOR PAYMENT', t.lessPrevious, { note: '(Line 6 from prior Certificate)', noteBelow: true });
  y += 0.6;
  row('8. CURRENT PAYMENT DUE', t.currentPaymentDue, { bold: true, box: true });
  row('9. BALANCE TO FINISH, INCLUDING RETAINAGE', null);
  y -= 5.4;
  y += 3.6;
  F.f(7.2, 'italic');
  pdf.text('(Line 3 minus Line 6)', L + 5, y);
  F.f(7.8);
  pdf.text('$', innerR - amtW - 2.5, y);
  pdf.text(dollars(t.balanceToFinish), innerR - 1, y, { align: 'right' });
  F.line(innerR - amtW, y + 0.9, innerR, y + 0.9, 0.15);
  y += 5;

  // Change order summary
  const net = t.netChangeOrders;
  const co = d.changeOrderSummary || { previousAdd: 0, previousDeduct: 0, thisAdd: Math.max(net, 0), thisDeduct: Math.min(net, 0) };
  const k1 = L + half * 0.6;
  const k2 = L + half * 0.8;
  const rh = 5;
  const rows: [string, string, string, boolean][] = [
    ['Total changes approved in previous months by Owner', `$ ${dollars(co.previousAdd)}`, `$ ${dollars(Math.abs(co.previousDeduct))}`, false],
    ['Total approved this Month', `$ ${dollars(co.thisAdd)}`, `$ ${dollars(Math.abs(co.thisDeduct))}`, false],
    ['TOTAL', `$ ${dollars(co.previousAdd + co.thisAdd)}`, `$ ${dollars(Math.abs(co.previousDeduct + co.thisDeduct))}`, true],
  ];
  F.box(L, y, half, rh * 5, 0.25);
  F.f(7.2);
  pdf.text('CHANGE ORDER SUMMARY', L + 1.5, y + 3.5);
  pdf.text('ADDITIONS', (k1 + k2) / 2, y + 3.5, { align: 'center' });
  pdf.text('DEDUCTIONS', (k2 + L + half) / 2, y + 3.5, { align: 'center' });
  rows.forEach(([label, add, ded, isTotal], i) => {
    const ry = y + rh * (i + 1);
    F.line(L, ry, L + half, ry, 0.25);
    F.f(7.2);
    if (isTotal) pdf.text(label, k1 - 2, ry + 3.5, { align: 'right' });
    else pdf.text(label, L + 1.5, ry + 3.5);
    pdf.text(add, k2 - 1.5, ry + 3.5, { align: 'right' });
    pdf.text(ded, L + half - 1.5, ry + 3.5, { align: 'right' });
  });
  F.line(L, y + rh * 4, L + half, y + rh * 4, 0.25);
  F.line(k1, y, k1, y + rh * 5, 0.25);
  F.line(k2, y, k2, y + rh * 4, 0.25);
  F.f(7.2);
  pdf.text('NET CHANGES by Change Order', L + 1.5, y + rh * 4 + 3.5);
  pdf.text(`$ ${dollars(co.previousAdd + co.thisAdd + co.previousDeduct + co.thisDeduct)}`, k2 - 1.5, y + rh * 4 + 3.5, { align: 'right' });

  /* ---- right column: contractor certification + notary */
  let ry = top + 4;
  ry = F.wrap(
    "The undersigned Contractor certifies that to the best of the Contractor's knowledge, information and belief the Work covered by this Application for Payment has been completed in accordance with the Contract Documents, that all amounts have been paid by the Contractor for Work for which previous Certificates for Payment were issued and payments received from the Owner, and that current payment shown herein is now due.",
    R,
    ry,
    half,
    7.4,
    3.1
  );
  ry += 2;
  F.f(8, 'bold');
  pdf.text(`CONTRACTOR: ${clip(fromName.toUpperCase(), half - 26)}`, R, ry);
  ry += 7;
  if (d.signature) {
    try {
      const p = pdf.getImageProperties(d.signature);
      const h = 8;
      pdf.addImage(d.signature, 'PNG', R + 7, ry - 6.5, Math.min(half * 0.45, (p.width / p.height) * h), h);
    } catch {
      /* unreadable signature image */
    }
  }
  F.f(7.8);
  pdf.text('By:', R, ry);
  F.line(R + 6, ry + 0.8, R + half * 0.62, ry + 0.8, 0.2);
  pdf.text('Date:', R + half * 0.7, ry);
  F.line(R + half * 0.7 + 9, ry + 0.8, R + half, ry + 0.8, 0.2);
  if (d.signedDate) pdf.text(fmtISO(d.signedDate), R + half * 0.7 + 11, ry);
  if (d.signatory) {
    F.f(6.5, 'italic');
    pdf.text([d.signatory, d.signatoryTitle].filter(Boolean).join(', '), R + 6, ry + 3.4);
  }
  ry += 7;
  F.f(7.6);
  const blank = (label: string, yy: number, x = R, w = half * 0.5) => {
    pdf.text(label, x, yy);
    F.line(x + pdf.getTextWidth(label) + 1.5, yy + 0.8, x + w, yy + 0.8, 0.15);
  };
  blank('State of:', ry);
  blank('County of:', ry + 4.6);
  pdf.text('Subscribed and sworn to before', R, ry + 9.2);
  pdf.text('me this', R, ry + 13.2);
  F.line(R + 11, ry + 14, R + 26, ry + 14, 0.15);
  pdf.text('day of', R + 28, ry + 13.2);
  F.line(R + 38, ry + 14, R + half * 0.62, ry + 14, 0.15);
  blank('Notary Public:', ry + 18.4, R, half * 0.62);
  blank('My commission expires:', ry + 22.8, R, half * 0.62);
  ry += 27;

  // Architect's certificate
  F.line(R, ry, R + half, ry, 0.6);
  ry += 5.5;
  F.f(10, 'bold');
  pdf.text("ARCHITECT'S CERTIFICATE FOR PAYMENT", R, ry);
  ry += 4;
  ry = F.wrap(
    "In accordance with the Contract Documents, based on on-site observations and the data comprising this application, the Architect certifies to the Owner that to the best of the Architect's knowledge, information and belief the Work has progressed as indicated, the quality of the Work is in accordance with the Contract Documents, and the Contractor is entitled to payment of the AMOUNT CERTIFIED.",
    R,
    ry,
    half,
    7.4,
    3.1
  );
  ry += 3;
  F.f(8, 'bold');
  pdf.text('AMOUNT CERTIFIED', R, ry);
  {
    const start = R + pdf.getTextWidth('AMOUNT CERTIFIED') + 1.5;
    const stop = R + half - amtW - 4;
    F.f(7.4);
    const n = Math.floor((stop - start) / pdf.getTextWidth('. '));
    if (n > 0) pdf.text('. '.repeat(n), start, ry);
    F.f(7.8);
    pdf.text('$', R + half - amtW - 2.5, ry);
    F.line(R + half - amtW, ry + 0.9, R + half, ry + 0.9, 0.15);
  }
  ry += 3.6;
  ry = F.wrap(
    '(Attach explanation if amount certified differs from the amount applied. Initial all figures on this Application and on the Continuation Sheet that are changed to conform with the amount certified.)',
    R,
    ry,
    half,
    7,
    2.9,
    'italic'
  );
  ry += 2;
  F.f(8, 'bold');
  pdf.text(`ARCHITECT:${d.architectName ? ` ${clip(d.architectName, half - 22)}` : ''}`, R, ry);
  ry += 6;
  F.f(7.8);
  pdf.text('By:', R, ry);
  F.line(R + 6, ry + 0.8, R + half * 0.62, ry + 0.8, 0.2);
  pdf.text('Date:', R + half * 0.7, ry);
  F.line(R + half * 0.7 + 9, ry + 0.8, R + half, ry + 0.8, 0.2);
  ry += 5;
  F.wrap(
    'This Certificate is not negotiable. The AMOUNT CERTIFIED is payable only to the Contractor named herein. Issuance, payment and acceptance of payment are without prejudice to any rights of the Owner or Contractor under this Contract.',
    R,
    ry,
    half,
    7.2,
    3
  );
}

/* -------------------------------------------------------------- G703 */
// Layout and wording follow the app's original G703 document (G703Document.tsx),
// columns A–L, in landscape so every column fits.

function drawG703(pdf: jsPDF, d: PayAppDoc, startPage: number, totalPages: number) {
  const F = new Form(pdf);
  F.M = 12;
  const { M, W, H } = F;
  const cw = W - M * 2;
  const t = payAppTotals(d.lines, d.settings);
  const fromName = d.contractorName || DEFAULT_FROM.name;
  const fromAddr = d.contractorAddress || DEFAULT_FROM.address;
  const fromPhone = d.contractorPhone || DEFAULT_FROM.phone;

  // Columns as on the AIA G703: A item, B description, C scheduled value, D from previous, E this period,
  // F materials stored, G total completed and stored, % (G / C), H balance to finish, I retainage.
  // Change orders are part of the scheduled value in C, so C always matches the contract sum to date.
  const shares = [5, 24, 10, 10, 10, 10, 10, 6, 10, 9];
  const sum = shares.reduce((a, b) => a + b, 0);
  const widths = shares.map((s) => (s / sum) * cw);
  const xs = widths.map((_, i) => M + widths.slice(0, i).reduce((a, b) => a + b, 0));
  const heads = [
    ['ITEM', 'NO.'],
    ['DESCRIPTION OF WORK'],
    ['SCHEDULED', 'VALUE'],
    ['FROM PREVIOUS', 'APPLICATION', '(D + E)'],
    ['THIS PERIOD'],
    ['MATERIALS', 'PRESENTLY', 'STORED', '(NOT IN', 'D OR E)'],
    ['TOTAL', 'COMPLETED', 'AND STORED', 'TO DATE', '(D+E+F)'],
    ['%', '(G \u00F7 C)'],
    ['BALANCE', 'TO', 'FINISH', '(C - G)'],
    ['RETAINAGE', '(IF VARIABLE', 'RATE)'],
  ];
  // Letter row: G sits over both "total completed" and "%", as on the form.
  const letterCells: { l: string; from: number; to: number }[] = [
    { l: 'A', from: 0, to: 0 },
    { l: 'B', from: 1, to: 1 },
    { l: 'C', from: 2, to: 2 },
    { l: 'D', from: 3, to: 3 },
    { l: 'E', from: 4, to: 4 },
    { l: 'F', from: 5, to: 5 },
    { l: 'G', from: 6, to: 7 },
    { l: 'H', from: 8, to: 8 },
    { l: 'I', from: 9, to: 9 },
  ];
  const right = (i: number) => xs[i] + widths[i];

  const header = (page: number) => {
    // Title block
    F.f(13, 'bold');
    pdf.text('CONTINUATION SHEET', W / 2, M + 5, { align: 'center' });
    F.f(8.5, 'bold');
    pdf.text('DOCUMENT G703', W / 2, M + 9.5, { align: 'center' });
    F.f(7);
    pdf.text('APPLICATION AND CERTIFICATE FOR PAYMENT', W / 2, M + 13, { align: 'center' });
    F.f(7.4);
    pdf.text(`APPLICATION NUMBER: ${d.applicationNumber}`, W - M, M + 5, { align: 'right' });
    pdf.text(`PERIOD TO: ${fmtISO(d.periodTo)}`, W - M, M + 9, { align: 'right' });
    if (totalPages > 1) pdf.text(`PAGE ${page} OF ${totalPages}`, W - M, M + 13, { align: 'right' });

    // FROM / TO boxes
    const by = M + 17;
    const bw = (cw - 6) / 2;
    const bh = 18;
    F.box(M, by, bw, bh, 0.25);
    F.box(M + bw + 6, by, bw, bh, 0.25);
    F.f(7.2, 'bold');
    pdf.text('FROM:', M + 2, by + 4);
    pdf.text('TO:', M + bw + 8, by + 4);
    F.f(7.2);
    [fromName, fromAddr, fromPhone].forEach((ln, i) => pdf.text(ln, M + 2, by + 7.8 + i * 3.4));
    [d.ownerName || d.project.client || 'Client Name', d.project.address || 'Project Address'].forEach((ln, i) => pdf.text(ln, M + bw + 8, by + 7.8 + i * 3.4));
    F.f(7.2, 'bold');
    pdf.text(`PROJECT: ${d.project.name}`, M + bw + 8, by + 15.4);

    // Table header: letters row, then the labels; WORK COMPLETED is a band over D and E only.
    let y = by + bh + 4;
    const LH = 4.6; // letters row
    const BH = 18; // labels area
    const WB = 4.4; // WORK COMPLETED band
    pdf.setFillColor(243, 244, 246);
    pdf.rect(M, y, cw, LH + BH, 'F');
    F.f(7, 'bold');
    letterCells.forEach((c) => {
      pdf.text(c.l, (xs[c.from] + right(c.to)) / 2, y + 3.3, { align: 'center' });
      if (c.from > 0) F.line(xs[c.from], y, xs[c.from], y + LH, 0.3);
    });
    F.line(M, y + LH, W - M, y + LH, 0.3);
    const ly = y + LH;
    F.f(6.6, 'bold');
    pdf.text('WORK COMPLETED', (xs[3] + right(4)) / 2, ly + 3.1, { align: 'center' });
    F.line(xs[3], ly + WB, right(4), ly + WB, 0.3);
    heads.forEach((h, i) => {
      F.f(6);
      const lines = h.flatMap((part) => pdf.splitTextToSize(part, widths[i] - 1.4) as string[]);
      const top = i === 3 || i === 4 ? ly + WB : ly;
      const mid = (top + ly + BH) / 2;
      const startY = mid - ((lines.length - 1) * 2.4) / 2 + 0.9;
      lines.forEach((ln, li) => pdf.text(ln, xs[i] + widths[i] / 2, startY + li * 2.4, { align: 'center' }));
    });
    // Column rules through the labels area (D|E divider starts under the WORK COMPLETED band)
    widths.forEach((_, i) => {
      if (!i) return;
      F.line(xs[i], i === 4 ? ly + WB : ly, xs[i], ly + BH, 0.3);
    });
    F.box(M, y, cw, LH + BH, 0.3);
    return ly + BH;
  };

  let page = startPage;
  let y = header(page);
  const bottom = H - M - 4;
  let zebra = false;
  const drawRow = (cells: string[], opts: { bold?: boolean; fill?: [number, number, number]; spanAB?: boolean } = {}) => {
    F.f(7, opts.bold ? 'bold' : 'normal');
    const desc = opts.spanAB ? [cells[1]] : (pdf.splitTextToSize(cells[1], widths[1] - 2) as string[]);
    const h = desc.length * 3 + 2.6;
    if (y + h > bottom) {
      pdf.addPage();
      page += 1;
      y = header(page);
      zebra = false;
    }
    if (opts.fill) {
      pdf.setFillColor(...opts.fill);
      pdf.rect(M, y, cw, h, 'F');
    } else if (zebra) {
      pdf.setFillColor(249, 250, 251);
      pdf.rect(M, y, cw, h, 'F');
    }
    widths.forEach((_, i) => {
      if (i === 0 || (opts.spanAB && i === 1)) return;
      F.line(xs[i], y, xs[i], y + h, 0.25);
    });
    F.line(M, y, M, y + h, 0.25);
    F.line(W - M, y, W - M, y + h, 0.25);
    F.f(7, opts.bold ? 'bold' : 'normal');
    if (opts.spanAB) {
      pdf.text(cells[1], (xs[0] + xs[2]) / 2, y + 3.7, { align: 'center' });
    } else {
      pdf.text(cells[0], xs[0] + widths[0] / 2, y + 3.7, { align: 'center' });
      desc.forEach((ln, li) => pdf.text(ln, xs[1] + 1, y + 3.7 + li * 3));
    }
    for (let i = 2; i < cells.length; i++) pdf.text(cells[i], xs[i] + widths[i] - 1, y + 3.7, { align: 'right' });
    y += h;
    zebra = !zebra;
  };

  const $ = (n: number) => `$${(Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  d.lines
    .filter((l) => (l.description || '').trim() || Number(l.scheduledValue) > 0 || Number(l.changeOrders))
    .forEach((l) =>
      drawRow([
        l.itemNumber,
        l.description || '',
        $(lineContract(l)),
        $(l.previous),
        $(l.thisPeriod),
        $(l.stored),
        $(lineCompleted(l)),
        `${linePercent(l).toFixed(2)}%`,
        $(lineBalance(l)),
        $(lineRetainage(l, d.settings)),
      ])
    );
  // Contingency row, as on the original form (skipped if the SOV already has a contingency line)
  const hasContingencyLine = d.lines.some((l) => /contingency/i.test(`${l.category || ''} ${l.description || ''}`));
  const cont = hasContingencyLine ? 0 : Math.max(0, Number(d.contingency) || 0);
  if (cont > 0)
    drawRow(['C', 'Contingency', $(cont), $(0), $(0), $(0), $(0), '0.00%', $(cont), $(0)], { fill: [239, 246, 255] });
  const contractTotal = t.sovTotal + cont;
  drawRow(
    [
      '',
      'GRAND TOTALS',
      $(contractTotal),
      $(d.lines.reduce((a, l) => a + (Number(l.previous) || 0), 0)),
      $(t.thisPeriod),
      $(t.stored),
      $(t.completedAndStored),
      `${(contractTotal ? (t.completedAndStored / contractTotal) * 100 : 0).toFixed(2)}%`,
      $(contractTotal - t.completedAndStored),
      $(t.totalRetainage),
    ],
    { bold: true, fill: [229, 231, 235], spanAB: true }
  );
  F.line(M, y, W - M, y, 0.3);
  return page;
}

/* -------------------------------------------------------------- page count + API */

/** How many continuation-sheet pages the lines need (matches drawG703's paging). */
function g703Pages(d: PayAppDoc) {
  const probe = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });
  const last = drawG703(probe, d, 1, 99);
  return last;
}

const newDoc = () => new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'letter' });

export async function generateG702(d: PayAppDoc, mode: 'save' | 'blob' = 'save') {
  const pdf = newDoc();
  drawG702(pdf, d, 'PAGE 1 OF 1 PAGES');
  if (mode === 'blob') return pdf.output('blob');
  pdf.save(`G702-app-${d.applicationNumber}-${slug(d.project.name)}.pdf`);
}

export async function generateG703(d: PayAppDoc, mode: 'save' | 'blob' = 'save') {
  const pdf = newDoc();
  drawG703(pdf, d, 1, g703Pages(d));
  if (mode === 'blob') return pdf.output('blob');
  pdf.save(`G703-app-${d.applicationNumber}-${slug(d.project.name)}.pdf`);
}

/** G702 on page 1 and the G703 continuation sheet after it, numbered as one set. */
export async function generatePayAppPackage(d: PayAppDoc, mode: 'save' | 'blob' = 'save') {
  const pdf = newDoc();
  const total = 1 + g703Pages(d);
  drawG702(pdf, d, `PAGE 1 OF ${total} PAGES`);
  pdf.addPage();
  drawG703(pdf, d, 2, total);
  if (mode === 'blob') return pdf.output('blob');
  pdf.save(`pay-app-${d.applicationNumber}-${slug(d.project.name)}.pdf`);
}
