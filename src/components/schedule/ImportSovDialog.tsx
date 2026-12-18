import { useEffect, useMemo, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { AlertTriangle, CheckCircle2, FileText, Info, Loader2, Plus, Sparkles, X } from 'lucide-react';
import { currency2 } from '@/utils/estimateMath';
import {
  BidSheet,
  ImportedBidLine,
  ParsedBid,
  WHOLE_BID,
  combineSheets,
  importedBidTotal,
  toSovRows,
  totalCheck,
} from '@/utils/bidEstimateImport';
import { readBidFiles } from '@/utils/readBidFiles';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  projectName?: string;
  /** The project's contract value today, to offer updating it to the uploaded total. */
  contractValue?: number | null;
  onDone: () => void;
}

const ALL = -1;
const hasProgress = (r: { previous_applications?: number | null; this_period?: number | null; materials_stored?: number | null }) =>
  (Number(r.previous_applications) || 0) + (Number(r.this_period) || 0) + (Number(r.materials_stored) || 0) > 0;

/** Upload a schedule of values (Excel, CSV, PDF or photo) straight into a project's Schedule of Values. */
export function ImportSovDialog({ open, onOpenChange, projectId, projectName, contractValue, onDone }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [queue, setQueue] = useState<File[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [parsed, setParsed] = useState<ParsedBid | null>(null);
  const [sheetIdx, setSheetIdx] = useState(0);
  const [lines, setLines] = useState<ImportedBidLine[]>([]);
  const [statedTotal, setStatedTotal] = useState<number | null>(null);
  const [howRead, setHowRead] = useState<string[]>([]);
  const [reading, setReading] = useState<'' | 'file' | 'ai'>('');
  const [progress, setProgress] = useState('');
  const [dragging, setDragging] = useState(false);
  const [saving, setSaving] = useState(false);
  const [retainage, setRetainage] = useState('10');
  const [includeBilled, setIncludeBilled] = useState(true);
  const [replace, setReplace] = useState(true);
  const [updateContract, setUpdateContract] = useState(false);
  const [existing, setExisting] = useState<{ total: number; billed: number }>({ total: 0, billed: 0 });
  const [payApps, setPayApps] = useState(0);

  const reset = () => {
    setQueue([]);
    setFiles([]);
    setParsed(null);
    setSheetIdx(0);
    setLines([]);
    setStatedTotal(null);
    setHowRead([]);
    setRetainage('10');
    setReplace(true);
  };

  // What the project already has: SOV lines (billed or not) and payment applications.
  useEffect(() => {
    if (!open || !projectId) return;
    (async () => {
      const [{ data: rows }, { count }] = await Promise.all([
        supabase.from('sov_items').select('id, previous_applications, this_period, materials_stored').eq('project_id', projectId),
        supabase.from('payment_applications').select('id', { count: 'exact', head: true }).eq('project_id', projectId),
      ]);
      const r = rows || [];
      setExisting({ total: r.length, billed: r.filter(hasProgress).length });
      setPayApps(count || 0);
      // Billing already entered as payment applications here would be counted twice.
      setIncludeBilled(!count);
      setUpdateContract(!Number(contractValue));
    })();
  }, [open, projectId, contractValue]);

  const pickSheet = (p: ParsedBid, idx: number) => {
    const sheet: BidSheet = idx === WHOLE_BID && p.whole ? p.whole : idx === ALL || idx === WHOLE_BID ? combineSheets(p.sheets) : p.sheets[idx];
    setSheetIdx(idx);
    setLines(sheet.lines.map((l) => ({ ...l })));
    setStatedTotal(sheet.statedTotal);
    setHowRead(sheet.notes ?? []);
  };

  const addToQueue = (list?: FileList | File[] | null) => {
    const picked = Array.from(list ?? []);
    if (!picked.length) return;
    setQueue((q) => {
      const seen = new Set(q.map((f) => `${f.name}|${f.size}`));
      return [...q, ...picked.filter((f) => !seen.has(`${f.name}|${f.size}`))];
    });
  };

  const readAll = async (fs: File[], forceAi = false) => {
    if (!fs.length) return;
    const { parsed: p, files: read, failed } = await readBidFiles(fs, {
      forceAi,
      onStage: (kind, label) => {
        setReading(kind);
        setProgress(label);
      },
      onNotice: (msg) => toast.message(msg),
    });
    setReading('');
    setProgress('');
    if (failed.length) toast.error(`Not read: ${failed.join('; ')}`);
    if (!p) return;
    setFiles(read);
    setQueue([]);
    setParsed(p);
    pickSheet(p, p.best);
  };

  const editFiles = () => {
    setQueue(files);
    setFiles([]);
    setParsed(null);
    setLines([]);
    setHowRead([]);
  };

  const update = (i: number, patch: Partial<ImportedBidLine>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const num = (v: string) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : 0;
  };

  const scheduledTotal = importedBidTotal(lines);
  const billedTotal = lines.reduce((s, l) => s + (Number(l.billed) || 0), 0);
  const hasBilled = billedTotal > 0;
  const check = totalCheck(scheduledTotal, statedTotal);
  const ret = Math.min(100, Math.max(0, Number(retainage) || 0));

  const sheetLabel = useMemo(
    () => (sheetIdx === WHOLE_BID ? 'whole file' : sheetIdx === ALL ? 'every sheet' : parsed?.sheets[sheetIdx]?.name ?? ''),
    [sheetIdx, parsed]
  );

  const save = async () => {
    const kept = lines.filter((l) => l.name.trim() && l.amount);
    if (!kept.length) return toast.error('There are no lines with a scheduled value to save.');
    setSaving(true);
    try {
      const { data: current, error: curErr } = await supabase
        .from('sov_items')
        .select('id, item_number, previous_applications, this_period, materials_stored')
        .eq('project_id', projectId);
      if (curErr) throw curErr;
      let keep = current || [];
      if (replace) {
        const removable = keep.filter((r) => !hasProgress(r)).map((r) => r.id);
        for (let i = 0; i < removable.length; i += 200) {
          const { error } = await supabase.from('sov_items').delete().in('id', removable.slice(i, i + 200));
          if (error) throw error;
        }
        keep = keep.filter(hasProgress);
      }
      const start = Math.max(0, ...keep.map((r) => parseInt(r.item_number, 10) || 0)) + 1;
      const rows = toSovRows(projectId, kept, { startNumber: start, retainage: ret, includeBilled: includeBilled && hasBilled });
      for (let i = 0; i < rows.length; i += 500) {
        const { error } = await supabase.from('sov_items').insert(rows.slice(i, i + 500) as any);
        if (error) throw error;
      }
      if (updateContract) {
        const total = Math.round(importedBidTotal(kept) * 100) / 100;
        const { error } = await supabase.from('projects').update({ contract_value: total }).eq('id', projectId);
        if (error) toast.error(`Lines saved, but the contract value couldn't be updated: ${error.message}`);
      }
      toast.success(`Schedule of Values uploaded: ${rows.length} lines, ${currency2(importedBidTotal(kept))}${keep.length ? ` · kept ${keep.length} billed line${keep.length === 1 ? '' : 's'}` : ''}.`);
      reset();
      onOpenChange(false);
      onDone();
    } catch (e) {
      toast.error((e as Error).message || 'The Schedule of Values could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const busy = !!reading || saving;
  const cell = 'h-8 px-2 text-sm';

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (busy) return;
        if (!o) reset();
        onOpenChange(o);
      }}
    >
      <DialogContent className="max-h-[92vh] max-w-6xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload a schedule of values</DialogTitle>
          <DialogDescription>
            {projectName ? `${projectName}: ` : ''}upload the schedule of values (or the bid it came from) in Excel, CSV or PDF. Every line becomes a billable line here, and you can check
            them before saving.
          </DialogDescription>
        </DialogHeader>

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

        {!parsed ? (
          <div className="space-y-3">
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
                      ? 'Drop the files here'
                      : queue.length
                        ? 'Add more files: drag them here or click to browse'
                        : 'Drag schedule of values files here, or click to browse'}
              </span>
              <span className="mt-1 text-xs text-muted-foreground">Excel, CSV, PDF or photos. Add every file first, then click Read.</span>
            </button>
            {queue.length > 0 && (
              <div className="rounded-lg border">
                <ul className="divide-y text-sm">
                  {queue.map((f, i) => (
                    <li key={`${f.name}-${f.size}`} className="flex items-center gap-2 px-3 py-2">
                      <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1 truncate">{f.name}</span>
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
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">
                {files.length > 1 ? `${files.length} files` : files[0]?.name}: {lines.length} line{lines.length === 1 ? '' : 's'}
                {parsed.method === 'ai' && (
                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2 py-0.5 text-xs font-medium text-violet-700 dark:text-violet-300">
                    <Sparkles className="h-3 w-3" /> Read with AI
                  </span>
                )}
              </span>
              <div className="flex flex-wrap gap-1">
                {parsed.method === 'file' && (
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

            {parsed.sheets.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Label htmlFor="sov-import-sheet">Use</Label>
                <select
                  id="sov-import-sheet"
                  className="h-9 max-w-full rounded-md border border-input bg-background px-2 text-sm"
                  value={sheetIdx}
                  onChange={(e) => pickSheet(parsed, Number(e.target.value))}
                >
                  {parsed.whole && <option value={WHOLE_BID}>Whole file, nothing counted twice (recommended)</option>}
                  {parsed.sheets.map((s, i) => (
                    <option key={i} value={i}>
                      {s.name} ({s.lines.length} lines, {currency2(importedBidTotal(s.lines))})
                    </option>
                  ))}
                  <option value={ALL}>Every sheet added together, as is</option>
                </select>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Scheduled value</p>
                <p className="text-lg font-semibold tabular-nums">{currency2(scheduledTotal)}</p>
              </div>
              <div className="rounded-lg border p-3">
                <p className="text-xs text-muted-foreground">Billed to date on the file</p>
                <p className="text-lg font-semibold tabular-nums">{currency2(billedTotal)}</p>
              </div>
              <div className="rounded-lg border p-3">
                <Label htmlFor="sov-import-retainage" className="text-xs text-muted-foreground">
                  Retainage %
                </Label>
                <Input id="sov-import-retainage" type="number" step="0.5" min="0" max="100" value={retainage} onChange={(e) => setRetainage(e.target.value)} className="mt-1 h-8" />
              </div>
            </div>

            {check.state === 'match' && (
              <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>The lines add up to the file's own total of {currency2(statedTotal ?? 0)}.</span>
              </div>
            )}
            {check.state === 'mismatch' && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/5 p-3 text-sm">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>
                  The file's total is {currency2(statedTotal ?? 0)} but these lines add up to {currency2(scheduledTotal)} ({check.difference > 0 ? 'over' : 'short'} by{' '}
                  {currency2(Math.abs(check.difference))}). Check the lines, pick a different sheet above, or add a line for the difference.
                </span>
              </div>
            )}
            {howRead.length > 0 && (
              <div className="rounded-lg border bg-muted/30 p-3 text-sm">
                <p className="font-medium">How the file was read</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted-foreground">
                  {howRead.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>
            )}
            {!!parsed.notes.length && (
              <div className="rounded-lg border bg-muted/30 p-3 text-sm">
                <p className="font-medium">Left out or unclear on the file</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-muted-foreground">
                  {parsed.notes.map((n, i) => (
                    <li key={i}>{n}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="max-h-[26rem] overflow-auto rounded-lg border">
              <table className="w-full min-w-[820px] table-fixed text-sm">
                <colgroup>
                  <col className="w-[56px]" />
                  <col className="w-[200px]" />
                  <col />
                  <col className="w-[140px]" />
                  <col className="w-[140px]" />
                  <col className="w-[84px]" />
                </colgroup>
                <thead className="sticky top-0 z-10 bg-muted text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="p-2">#</th>
                    <th className="p-2">Category</th>
                    <th className="p-2">Description of work</th>
                    <th className="p-2 text-right">Scheduled value</th>
                    <th className="p-2 text-right">Billed to date</th>
                    <th className="p-2" />
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {lines.map((l, i) => (
                    <tr key={i}>
                      <td className="p-2 font-mono text-xs text-muted-foreground">{String(i + 1).padStart(3, '0')}</td>
                      <td className="p-1">
                        <Input aria-label="Category" className={cell} value={l.section_name} onChange={(e) => update(i, { section_name: e.target.value })} />
                      </td>
                      <td className="p-1">
                        <Input aria-label="Description" className={cell} value={l.name} title={l.name} onChange={(e) => update(i, { name: e.target.value })} />
                      </td>
                      <td className="p-1">
                        <Input
                          aria-label="Scheduled value"
                          className={cn(cell, 'text-right')}
                          type="number"
                          step="0.01"
                          value={l.amount}
                          onChange={(e) => update(i, { amount: num(e.target.value) })}
                        />
                      </td>
                      <td className="p-1">
                        <Input
                          aria-label="Billed to date"
                          className={cn(cell, 'text-right')}
                          type="number"
                          step="0.01"
                          value={l.billed ?? ''}
                          placeholder="0"
                          onChange={(e) => update(i, { billed: num(e.target.value) })}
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
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() =>
                setLines((ls) => [
                  ...ls,
                  { group_key: 'other', section_name: ls[ls.length - 1]?.section_name || 'General', name: '', quantity: 1, unit: 'LS', unit_cost: 0, amount: 0 },
                ])
              }
            >
              <Plus className="mr-1 h-4 w-4" /> Add a line
            </Button>

            <div className="space-y-3 rounded-lg border p-3 text-sm">
              {hasBilled && (
                <label className="flex items-start gap-2">
                  <Checkbox className="mt-0.5" checked={includeBilled} onCheckedChange={(v) => setIncludeBilled(!!v)} />
                  <span>
                    Bring in the {currency2(billedTotal)} billed to date as "previous applications"
                    <span className="block text-xs text-muted-foreground">
                      {payApps
                        ? `This project already has ${payApps} payment application${payApps === 1 ? '' : 's'} here. Leave this off if those already include this billing, or it will be counted twice.`
                        : 'Your first payment application here will start from these amounts.'}
                    </span>
                  </span>
                </label>
              )}
              {existing.total > 0 && (
                <div className="space-y-1.5">
                  <p className="font-medium">This project already has {existing.total} Schedule of Values line{existing.total === 1 ? '' : 's'}.</p>
                  <label className="flex items-start gap-2">
                    <input type="radio" className="mt-1" checked={replace} onChange={() => setReplace(true)} />
                    <span>
                      Replace them
                      <span className="block text-xs text-muted-foreground">
                        {existing.billed
                          ? `${existing.billed} line${existing.billed === 1 ? ' has' : 's have'} billing on it and ${existing.billed === 1 ? 'is' : 'are'} kept; the rest are removed.`
                          : 'The existing lines are removed.'}
                      </span>
                    </span>
                  </label>
                  <label className="flex items-start gap-2">
                    <input type="radio" className="mt-1" checked={!replace} onChange={() => setReplace(false)} />
                    <span>Add these after the existing lines</span>
                  </label>
                </div>
              )}
              <label className="flex items-start gap-2">
                <Checkbox className="mt-0.5" checked={updateContract} onCheckedChange={(v) => setUpdateContract(!!v)} />
                <span>
                  Set the project's contract value to {currency2(scheduledTotal)}
                  <span className="block text-xs text-muted-foreground">Now {currency2(Number(contractValue) || 0)}.</span>
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={save} disabled={busy || !lines.length} className="bg-orange-500 text-white hover:bg-orange-600">
                {saving ? 'Saving…' : `Save ${lines.length} line${lines.length === 1 ? '' : 's'} to the Schedule of Values`}
              </Button>
              <Button variant="ghost" onClick={reset} disabled={busy}>
                Start over
              </Button>
              <span className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
                <Info className="h-3.5 w-3.5" /> Using: {sheetLabel}
              </span>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
