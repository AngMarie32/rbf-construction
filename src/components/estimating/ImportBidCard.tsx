import { forwardRef, useMemo, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { AlertTriangle, CheckCircle2, FileText, Info, Loader2, Plus, Sparkles, X } from 'lucide-react';
import { GROUP_LABELS, GROUP_ORDER, currency2, rollup, type EstimateLine } from '@/utils/estimateMath';
import {
  BidSheet,
  ImportedBidLine,
  ParsedBid,
  WHOLE_BID,
  combineSheets,
  guessGroup,
  importedBidTotal,
  isImageFile,
  isPdfFile,
  linesFromAi,
  parseBidFile,
  toEstimateLineRows,
  totalCheck,
  workbookText,
} from '@/utils/bidEstimateImport';

interface Props {
  companyId: string | null;
  onSaved: (estimateId: string) => void;
}

const STANDARD = { contingency_pct: 5, overhead_pct: 4, profit_pct: 6, bond_pct: 1 };
const NONE = { contingency_pct: 0, overhead_pct: 0, profit_pct: 0, bond_pct: 0 };
const GROUP_SHORT: Record<string, string> = {
  building: 'Building',
  site: 'Site / civil',
  building_gc: 'Building general conditions',
  site_gc: 'Site general conditions',
  other: 'Other project costs',
};
const ALL = -1;
const ADJUSTMENT_NAME = 'Adjustment to match the uploaded bid total';

/** The lines plus one adjustment line, so the estimate equals the bid total. */
function withAdjustment(lines: ImportedBidLine[], adjustment: number): ImportedBidLine[] {
  if (!adjustment) return lines;
  const name = lines.length ? ADJUSTMENT_NAME : 'Uploaded bid (lump sum)';
  return [
    ...lines,
    { group_key: lines.length ? 'other' : 'building', section_name: 'Uploaded bid', name, quantity: 1, unit: 'LS', unit_cost: adjustment, amount: adjustment },
  ];
}

/** Sends the bid to the estimator function, which reads it with AI (scans, photos and odd layouts). */
async function readBidWithAi(file: File): Promise<ParsedBid> {
  const { data: session } = await supabase.auth.getSession();
  const body: Record<string, unknown> = { mode: 'read_bid', name: file.name };
  if (isPdfFile(file) || isImageFile(file)) {
    const userId = session?.session?.user?.id ?? 'anon';
    const ext = file.name.split('.').pop() || 'pdf';
    const path = `estimates/${userId}/bids/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('plan_documents').upload(path, file, { contentType: file.type || undefined });
    if (error) throw error;
    const { data: pub } = supabase.storage.from('plan_documents').getPublicUrl(path);
    body.file = { url: pub.publicUrl, name: file.name, fileType: file.type || (isPdfFile(file) ? 'application/pdf' : '') };
  } else {
    body.text = await workbookText(file);
  }
  const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-estimate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string,
      Authorization: `Bearer ${session?.session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify(body),
  });
  const out = await res.json().catch(() => null);
  if (!res.ok || !out) {
    // An older estimator function answers "At least one plan file is required": it needs redeploying.
    const msg = String(out?.error || '');
    if (/plan file is required/i.test(msg)) throw new Error('The AI bid reader is not set up yet. Redeploy the generate-estimate function, then try again.');
    throw new Error(msg || `The AI reader failed (${res.status}).`);
  }
  const lines = linesFromAi(out.lines);
  if (!lines.length) throw new Error('The AI could not find priced lines in this bid.');
  return {
    sheets: [{ name: file.name, lines, statedTotal: typeof out.stated_total === 'number' ? out.stated_total : null }],
    best: 0,
    notes: Array.isArray(out.notes) ? out.notes : [],
    method: 'ai',
  };
}

/** Upload an existing bid (Excel, CSV, PDF or a photo), review the lines and save it as an estimate. */
export const ImportBidCard = forwardRef<HTMLDivElement, Props>(({ companyId, onSaved }, ref) => {
  const fileRef = useRef<HTMLInputElement>(null);
  // Files picked but not read yet, then the files the current lines came from.
  const [queue, setQueue] = useState<File[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [parsed, setParsed] = useState<ParsedBid | null>(null);
  const [sheetIdx, setSheetIdx] = useState(0);
  const [lines, setLines] = useState<ImportedBidLine[]>([]);
  const [statedTotal, setStatedTotal] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [areaSf, setAreaSf] = useState('');
  const [addMarkup, setAddMarkup] = useState(false);
  // Exact mode: the estimate starts at the bid's own total, whatever the reader found.
  const [exact, setExact] = useState(true);
  const [bidTotalText, setBidTotalText] = useState('');
  const [totalOnly, setTotalOnly] = useState(false);
  const [reading, setReading] = useState<'' | 'file' | 'ai'>('');
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);

  const fileName = files.map((f) => f.name).join(', ');
  const [progress, setProgress] = useState('');
  const [howRead, setHowRead] = useState<string[]>([]);

  const pickSheet = (p: ParsedBid, idx: number) => {
    const sheet: BidSheet = idx === WHOLE_BID && p.whole ? p.whole : idx === ALL || idx === WHOLE_BID ? combineSheets(p.sheets) : p.sheets[idx];
    setSheetIdx(idx);
    setHowRead(sheet.notes ?? []);
    setLines(sheet.lines.map((l) => ({ ...l })));
    setStatedTotal(sheet.statedTotal);
    setBidTotalText(sheet.statedTotal != null ? String(Math.round(sheet.statedTotal * 100) / 100) : '');
  };

  const load = (fs: File[], p: ParsedBid) => {
    setFiles(fs);
    setQueue([]);
    setTotalOnly(false);
    setParsed(p);
    pickSheet(p, p.best);
    if (!name) setName(fs[0].name.replace(/\.[^.]+$/, ''));
  };

  /** Adds picked or dropped files to the list waiting to be read (no reading yet). */
  const addToQueue = (list?: FileList | File[] | null) => {
    const picked = Array.from(list ?? []);
    if (!picked.length) return;
    setQueue((q) => {
      const seen = new Set(q.map((f) => `${f.name}|${f.size}`));
      return [...q, ...picked.filter((f) => !seen.has(`${f.name}|${f.size}`))];
    });
  };

  /** Reads one file in the browser, falling back to AI for scans, photos and odd layouts. */
  const readOne = async (f: File, forceAi: boolean): Promise<ParsedBid> => {
    if (forceAi || isImageFile(f)) {
      setReading('ai');
      return readBidWithAi(f);
    }
    try {
      setReading('file');
      return await parseBidFile(f);
    } catch (e) {
      toast.message(`${f.name}: ${(e as Error).message || 'could not be read directly.'} Reading it with AI instead…`);
      setReading('ai');
      return readBidWithAi(f);
    }
  };

  /** Reads every file and puts their lines together. Each file (and each sheet of a workbook) can be picked or combined. */
  const readAll = async (fs: File[], forceAi = false) => {
    if (!fs.length) return;
    const results: { file: File; bid: ParsedBid }[] = [];
    const failed: string[] = [];
    for (let i = 0; i < fs.length; i++) {
      setProgress(fs.length > 1 ? `file ${i + 1} of ${fs.length}: ${fs[i].name}` : fs[i].name);
      try {
        results.push({ file: fs[i], bid: await readOne(fs[i], forceAi) });
      } catch (e) {
        failed.push(`${fs[i].name}: ${(e as Error).message || 'could not be read'}`);
      }
    }
    setReading('');
    setProgress('');
    if (failed.length) toast.error(`Not read: ${failed.join('; ')}`);
    if (!results.length) return;
    const multi = results.length > 1;
    const sheets = results.flatMap(({ file, bid }) =>
      bid.sheets.map((sh) => ({
        ...sh,
        name: !multi ? sh.name : bid.sheets.length > 1 ? `${file.name} · ${sh.name}` : file.name,
      }))
    );
    // Each file's own whole bid (duplicates removed), then the files added together.
    const perFile = results.map(({ file, bid }) => {
      const sh = bid.whole ?? (bid.best >= 0 ? bid.sheets[bid.best] : combineSheets(bid.sheets));
      return { ...sh, name: file.name, notes: (sh.notes ?? []).map((n) => (multi ? `${file.name}: ${n}` : n)) };
    });
    const whole: BidSheet | undefined = multi
      ? { ...combineSheets(perFile), name: 'Whole bid', notes: perFile.flatMap((f) => f.notes ?? []) }
      : results[0].bid.whole;
    const merged: ParsedBid = {
      sheets,
      whole,
      best: multi ? WHOLE_BID : results[0].bid.best,
      notes: results.flatMap(({ file, bid }) => bid.notes.map((n) => (multi ? `${file.name}: ${n}` : n))),
      method: results.some((r) => r.bid.method === 'ai') ? 'ai' : 'file',
    };
    load(results.map((r) => r.file), merged);
    const count = merged.best === WHOLE_BID && whole ? whole.lines.length : merged.best >= 0 ? sheets[merged.best].lines.length : combineSheets(sheets).lines.length;
    toast.success(`${count} lines read from ${results.length} file${multi ? 's' : ''}. Check them before saving.`);
  };

  const update = (i: number, patch: Partial<ImportedBidLine>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  const num = (v: string) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : 0;
  };

  const addLine = () =>
    setLines((ls) => [
      ...ls,
      { group_key: 'building', section_name: ls[ls.length - 1]?.section_name || 'General', name: '', quantity: 1, unit: 'LS', unit_cost: 0, amount: 0 },
    ]);

  const lineTotal = importedBidTotal(lines);
  const check = totalCheck(lineTotal, statedTotal);
  const bidTotal = parseFloat(bidTotalText.replace(/[$,\s]/g, ''));
  const hasBidTotal = Number.isFinite(bidTotal) && bidTotal > 0;
  // In exact mode the difference between the lines and the bid total is carried as one visible adjustment line.
  const adjustment = exact && hasBidTotal ? Math.round((bidTotal - lineTotal) * 100) / 100 : 0;
  const finalLines = useMemo(() => withAdjustment(lines, adjustment), [lines, adjustment]);
  const settings = addMarkup && !exact ? STANDARD : NONE;
  const bid = useMemo(
    () =>
      rollup(
        finalLines.map((l) => ({ group_key: l.group_key, baseline_amount: l.amount, override_amount: null })) as unknown as EstimateLine[],
        settings,
        Number(areaSf) || 0
      ).recommendedBid,
    [finalLines, settings, areaSf]
  );

  const reset = () => {
    setFiles([]);
    setQueue([]);
    setHowRead([]);
    setParsed(null);
    setSheetIdx(0);
    setLines([]);
    setStatedTotal(null);
    setName('');
    setLocation('');
    setAreaSf('');
    setAddMarkup(false);
    setExact(true);
    setBidTotalText('');
    setTotalOnly(false);
  };

  /** Back to the file list (keeping the files already used) so files can be added or removed, then read again. */
  const editFiles = () => {
    setQueue(files);
    setFiles([]);
    setParsed(null);
    setLines([]);
    setStatedTotal(null);
    setTotalOnly(false);
  };

  /** Start from the bid total alone: one lump-sum line, broken down later on the estimate. */
  const startTotalOnly = () => {
    setTotalOnly(true);
    setParsed(null);
    setLines([]);
    setStatedTotal(null);
    setExact(true);
  };

  const save = async () => {
    if (exact && !hasBidTotal) return toast.error('Enter the bid total to match, or turn off "Match the bid total exactly".');
    const kept = finalLines.filter((l) => l.name.trim() && l.amount);
    if (!kept.length) return toast.error('There are no priced lines to save.');
    setSaving(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const sheetNote =
        parsed && parsed.sheets.length > 1
          ? `, ${sheetIdx === WHOLE_BID ? 'whole bid' : sheetIdx === ALL ? 'all sheets added together' : `sheet "${parsed.sheets[sheetIdx].name}"`}`
          : '';
      const readNote = parsed?.method === 'ai' ? ', read with AI' : '';
      const { data: est, error } = await supabase
        .from('estimates')
        .insert({
          company_id: companyId,
          name: name.trim() || fileName.replace(/\.[^.]+$/, '') || 'Uploaded bid',
          location: location.trim() || null,
          area_sf: Number(areaSf) || 0,
          scope_summary: totalOnly
            ? `Started from an existing bid total of ${currency2(bidTotal)}.`
            : `Uploaded from an existing bid (${fileName}${sheetNote}${readNote}).`,
          notes:
            [
              exact && hasBidTotal ? `Uploaded bid total: ${currency2(bidTotal)}.` : '',
              howRead.length ? `How the bid was read:\n- ${howRead.join('\n- ')}` : '',
              parsed?.notes.length ? `Noted while reading the bid:\n- ${parsed.notes.join('\n- ')}` : '',
            ]
              .filter(Boolean)
              .join('\n\n') || null,
          created_by: userData?.user?.id ?? null,
          ...settings,
        } as any)
        .select('id')
        .single();
      if (error) throw error;
      const { error: lineErr } = await supabase
        .from('estimate_lines')
        .insert(toEstimateLineRows(est.id, kept, fileName || 'bid total') as any);
      if (lineErr) {
        await supabase.from('estimates').delete().eq('id', est.id);
        throw lineErr;
      }
      toast.success(`Bid uploaded: ${kept.length} lines.`);
      reset();
      onSaved(est.id);
    } catch (e) {
      toast.error((e as Error).message || 'The bid could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const cell = 'h-8 px-2 text-sm';
  const busy = !!reading || saving;

  return (
    <Card ref={ref} className="scroll-mt-20 overflow-hidden">
      <div className="border-b bg-muted/30 px-4 py-4 sm:px-6">
        <h2 className="font-semibold">Upload an existing bid</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Already have a bid in Excel or PDF? Upload it instead of plans and its lines become an estimate here. You can check and change every line before it is saved.
        </p>
      </div>

      <div className="space-y-4 p-4 sm:p-6">
        <input
          ref={fileRef}
          type="file"
          multiple
          accept=".xlsx,.xls,.csv,.pdf,.png,.jpg,.jpeg,.webp"
          className="hidden"
          onChange={(e) => {
            addToQueue(e.target.files);
            e.target.value = '';
          }}
        />

        {!lines.length && !parsed && !totalOnly ? (
          <>
          <button
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addToQueue(e.dataTransfer.files);
            }}
            className={cn(
              'flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors',
              dragging ? 'border-orange-500 bg-orange-500/5' : 'border-muted-foreground/25 hover:border-orange-500/50 hover:bg-muted/40',
              busy && 'cursor-wait opacity-60'
            )}
          >
            {reading && <Loader2 className="mb-2 h-5 w-5 animate-spin text-orange-500" />}
            <span className="text-sm font-medium">
              {reading === 'ai'
                ? `Reading with AI… this can take a minute${progress ? ` (${progress})` : ''}`
                : reading
                  ? `Reading${progress ? ` ${progress}` : ''}…`
                  : dragging
                    ? 'Drop the bid files here'
                    : queue.length
                      ? 'Add more files: drag them here or click to browse'
                      : 'Drag bid files here, or click to browse'}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              Add as many files as the bid has (Excel, CSV, PDF or photos), then click Read. Scanned PDFs and photos are read with AI.
            </span>
          </button>
          {queue.length > 0 && (
            <div className="rounded-lg border">
              <ul className="divide-y text-sm">
                {queue.map((f, i) => (
                  <li key={`${f.name}-${f.size}`} className="flex items-center gap-2 px-3 py-2">
                    <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1 truncate">{f.name}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{f.size < 1024 * 1024 ? `${Math.max(1, Math.round(f.size / 1024))} KB` : `${(f.size / 1024 / 1024).toFixed(1)} MB`}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2"
                      aria-label={`Remove ${f.name}`}
                      disabled={busy}
                      onClick={() => setQueue((q) => q.filter((_, j) => j !== i))}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-2 border-t bg-muted/30 px-3 py-2">
                <Button onClick={() => readAll(queue)} disabled={busy} className="bg-orange-500 text-white hover:bg-orange-600">
                  {reading ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
                  {reading ? 'Reading…' : `Read ${queue.length} file${queue.length === 1 ? '' : 's'}`}
                </Button>
                <Button variant="ghost" onClick={() => setQueue([])} disabled={busy}>
                  Clear
                </Button>
              </div>
            </div>
          )}
          <p className="text-center text-sm text-muted-foreground">
            Only have the bid amount?{' '}
            <button type="button" className="font-medium text-orange-600 underline-offset-2 hover:underline" onClick={startTotalOnly} disabled={busy}>
              Start from the bid total only
            </button>
          </p>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">
                {totalOnly && !fileName ? 'Starting from the bid total' : `${files.length > 1 ? `${files.length} files` : fileName}: ${lines.length} line${lines.length === 1 ? '' : 's'}`}
                {parsed?.method === 'ai' && (
                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2 py-0.5 text-xs font-medium text-violet-700 dark:text-violet-300">
                    <Sparkles className="h-3 w-3" /> Read with AI
                  </span>
                )}
              </span>
              <div className="flex flex-wrap gap-1">
                {files.length > 0 && parsed?.method === 'file' && (
                  <Button variant="ghost" size="sm" onClick={() => readAll(files, true)} disabled={busy}>
                    {reading === 'ai' ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1 h-4 w-4" />}
                    {reading === 'ai' ? 'Reading with AI…' : 'Read with AI instead'}
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={editFiles} disabled={busy}>
                  Add or change files
                </Button>
              </div>
            </div>

            {parsed && parsed.sheets.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Label htmlFor="bid-import-sheet">{files.length > 1 ? 'Use' : 'Sheet'}</Label>
                <select
                  id="bid-import-sheet"
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                  value={sheetIdx}
                  onChange={(e) => pickSheet(parsed, Number(e.target.value))}
                >
                  {parsed.whole && <option value={WHOLE_BID}>Whole bid, nothing counted twice (recommended)</option>}
                  {parsed.sheets.map((s, i) => (
                    <option key={i} value={i}>
                      {s.name} ({s.lines.length} lines, {currency2(importedBidTotal(s.lines))})
                    </option>
                  ))}
                  <option value={ALL}>Every sheet added together, as is</option>
                </select>
                <span className="text-xs text-muted-foreground">
                  {sheetIdx === WHOLE_BID
                    ? 'Sheets that repeat other sheets are skipped, and items only on the summary (allowances, bond) are added. Pick one sheet to use only that part.'
                    : 'Using only part of the bid, or every sheet as is (sheets that repeat each other are counted twice).'}
                </span>
              </div>
            )}

            <div className="space-y-3 rounded-lg border border-orange-500/30 bg-orange-500/5 p-3 sm:p-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="w-full sm:w-56">
                  <Label htmlFor="bid-import-total">Bid total</Label>
                  <Input
                    id="bid-import-total"
                    inputMode="decimal"
                    value={bidTotalText}
                    onChange={(e) => setBidTotalText(e.target.value)}
                    placeholder="Total from the bid"
                    className="text-right font-semibold"
                  />
                </div>
                {!totalOnly && (
                  <label className="flex items-start gap-2 pb-2 text-sm">
                    <Checkbox className="mt-0.5" checked={exact} onCheckedChange={(v) => setExact(!!v)} />
                    <span>Match the bid total exactly</span>
                  </label>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {totalOnly
                  ? 'The estimate starts as one lump-sum line for this amount. Break it into lines on the estimate whenever you are ready.'
                  : exact
                    ? hasBidTotal
                      ? adjustment
                        ? `The estimate will total exactly ${currency2(bidTotal)}. The lines read from the file add up to ${currency2(lineTotal)}, so the ${currency2(Math.abs(adjustment))} difference is carried as one "${ADJUSTMENT_NAME}" line you can split up later. No markup is added.`
                        : `The lines add up to exactly ${currency2(bidTotal)}. No markup is added.`
                      : 'Type the total from the bid. The estimate will start at exactly that amount.'
                    : 'The estimate uses the lines exactly as read, so its total may differ from the bid.'}
              </p>
            </div>

            {check.state === 'match' && (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>The lines add up to the bid's own total of {currency2(statedTotal ?? 0)}.</span>
              </div>
            )}
            {check.state === 'mismatch' && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-sm">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  The bid's total is {currency2(statedTotal ?? 0)} but these lines add up to {currency2(lineTotal)} ({check.difference > 0 ? 'over' : 'short'} by{' '}
                  {currency2(Math.abs(check.difference))}). Check for missing or doubled lines
                  {parsed?.method === 'file' ? ', or use "Read with AI instead".' : '.'}
                </span>
              </div>
            )}
            {check.state === 'unknown' && lines.length > 0 && (
              <div className="flex items-start gap-2 rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>No total row was found on the bid, so compare the line total ({currency2(lineTotal)}) with your bid before saving.</span>
              </div>
            )}
            {howRead.length > 0 && (
              <div className="rounded-lg border bg-muted/30 p-3 text-sm">
                <p className="font-medium">How the bid was read</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted-foreground">
                  {howRead.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>
            )}
            {!!parsed?.notes.length && (
              <div className="rounded-lg border bg-muted/30 p-3 text-sm">
                <p className="font-medium">Left out or unclear on the bid</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted-foreground">
                  {parsed.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
                <p className="mt-1 text-xs text-muted-foreground">These are saved in the estimate notes. Add any you want priced with "Add a line".</p>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <Label htmlFor="bid-import-name">Estimate name</Label>
                <Input id="bid-import-name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="bid-import-location">Location</Label>
                <Input id="bid-import-location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, State" />
              </div>
              <div>
                <Label htmlFor="bid-import-area">Building area (SF)</Label>
                <Input id="bid-import-area" type="number" step="0.001" value={areaSf} onChange={(e) => setAreaSf(e.target.value)} placeholder="0" />
              </div>
            </div>

            {!totalOnly && (
            <>
            <div className="max-h-[32rem] overflow-auto rounded-lg border">
              <table className="w-full min-w-[1000px] table-fixed text-sm">
                <colgroup>
                  <col />
                  <col className="w-[180px]" />
                  <col className="w-[180px]" />
                  <col className="w-[96px]" />
                  <col className="w-[72px]" />
                  <col className="w-[112px]" />
                  <col className="w-[132px]" />
                  <col className="w-[84px]" />
                </colgroup>
                <thead className="sticky top-0 z-10 bg-muted text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="p-2">Scope</th>
                    <th className="p-2">Section</th>
                    <th className="p-2">Goes under</th>
                    <th className="p-2 text-right">Qty</th>
                    <th className="p-2">Unit</th>
                    <th className="p-2 text-right">Unit cost</th>
                    <th className="p-2 text-right">Amount</th>
                    <th className="p-2" />
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {lines.map((l, i) => (
                    <tr key={i}>
                      <td className="p-1">
                        <Input
                          aria-label="Scope"
                          className={cell}
                          value={l.name}
                          placeholder="Scope of work"
                          onChange={(e) => update(i, { name: e.target.value })}
                          onBlur={(e) => {
                            // A new line gets sorted once it has a name.
                            if (!l.amount && e.target.value.trim()) update(i, { group_key: guessGroup(l.section_name, e.target.value) });
                          }}
                        />
                      </td>
                      <td className="p-1">
                        <Input
                          aria-label="Section"
                          className={cell}
                          value={l.section_name}
                          onChange={(e) => update(i, { section_name: e.target.value })}
                        />
                      </td>
                      <td className="p-1">
                        <select
                          aria-label="Goes under"
                          className="h-8 w-full rounded-md border border-input bg-background px-2 text-sm"
                          value={l.group_key}
                          onChange={(e) => update(i, { group_key: e.target.value })}
                        >
                          {GROUP_ORDER.map((g) => (
                            <option key={g} value={g} title={GROUP_LABELS[g]}>{GROUP_SHORT[g]}</option>
                          ))}
                        </select>
                      </td>
                      <td className="p-1">
                        <Input
                          aria-label="Quantity"
                          className={cn(cell, 'text-right')}
                          type="number"
                          step="0.001"
                          value={l.quantity ?? ''}
                          onChange={(e) => {
                            const q = num(e.target.value);
                            update(i, { quantity: q, amount: q * Number(l.unit_cost ?? 0) });
                          }}
                        />
                      </td>
                      <td className="p-1">
                        <Input aria-label="Unit" className={cell} value={l.unit ?? ''} onChange={(e) => update(i, { unit: e.target.value })} />
                      </td>
                      <td className="p-1">
                        <Input
                          aria-label="Unit cost"
                          className={cn(cell, 'text-right')}
                          type="number"
                          step="0.001"
                          value={l.unit_cost ?? ''}
                          onChange={(e) => {
                            const uc = num(e.target.value);
                            update(i, { unit_cost: uc, amount: Number(l.quantity ?? 0) * uc });
                          }}
                        />
                      </td>
                      <td className="p-1">
                        <Input
                          aria-label="Amount"
                          className={cn(cell, 'text-right font-medium')}
                          type="number"
                          step="0.01"
                          value={l.amount}
                          onChange={(e) => {
                            // Typing the amount keeps the quantity and works the unit cost back out.
                            const a = num(e.target.value);
                            const q = Number(l.quantity) || 1;
                            update(i, { amount: a, quantity: q, unit: l.unit || 'LS', unit_cost: a / q });
                          }}
                        />
                      </td>
                      <td className="p-1 text-right">
                        <Button variant="ghost" size="sm" className="h-8 text-destructive" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}>
                          Remove
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Button variant="outline" size="sm" onClick={addLine} disabled={busy}>
              <Plus className="mr-1 h-4 w-4" /> Add a line
            </Button>
            </>
            )}

            {!exact && (
            <label className="flex items-start gap-2 text-sm">
              <Checkbox className="mt-0.5" checked={addMarkup} onCheckedChange={(v) => setAddMarkup(!!v)} />
              <span>
                Add standard markup on top of these lines
                <span className="block text-xs text-muted-foreground">
                  Leave this off when the uploaded prices are already your bid prices, so the estimate matches the bid. Turn it on when the lines are cost only: 5% contingency, 4% overhead, 6% profit and 1% bond are added. You can change these on the estimate later.
                </span>
              </span>
            </label>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={save} disabled={busy || (!lines.length && !(totalOnly && hasBidTotal))} className="bg-orange-500 text-white hover:bg-orange-600">
                {saving ? 'Saving…' : 'Save as estimate'}
              </Button>
              <Button variant="ghost" onClick={reset} disabled={saving}>Cancel</Button>
              <div className="ml-auto text-sm">
                {!totalOnly && <>Lines {currency2(lineTotal)}{adjustment ? ` · Adjustment ${currency2(adjustment)}` : ''} · </>}
                Estimate total <span className="font-semibold">{currency2(bid)}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </Card>
  );
});
ImportBidCard.displayName = 'ImportBidCard';
