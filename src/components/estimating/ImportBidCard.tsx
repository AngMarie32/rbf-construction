import { forwardRef, useMemo, useRef, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { GROUP_LABELS, GROUP_ORDER, currency2, rollup, type EstimateLine } from '@/utils/estimateMath';
import { ImportedBidLine, importedBidTotal, parseBidFile, toEstimateLineRows } from '@/utils/bidEstimateImport';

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

/** Upload an existing bid (Excel, CSV or PDF), review the lines and save it as an estimate. */
export const ImportBidCard = forwardRef<HTMLDivElement, Props>(({ companyId, onSaved }, ref) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState('');
  const [lines, setLines] = useState<ImportedBidLine[]>([]);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [areaSf, setAreaSf] = useState('');
  const [addMarkup, setAddMarkup] = useState(false);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (f?: File) => {
    if (!f) return;
    setReading(true);
    try {
      const parsed = await parseBidFile(f);
      setLines(parsed);
      setFileName(f.name);
      if (!name) setName(f.name.replace(/\.[^.]+$/, ''));
    } catch (e) {
      toast.error((e as Error).message || 'This file could not be read.');
    } finally {
      setReading(false);
    }
  };

  const update = (i: number, patch: Partial<ImportedBidLine>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  const num = (v: string) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : 0;
  };

  const lineTotal = importedBidTotal(lines);
  const settings = addMarkup ? STANDARD : NONE;
  const bid = useMemo(
    () =>
      rollup(
        lines.map((l) => ({ group_key: l.group_key, baseline_amount: l.amount, override_amount: null })) as unknown as EstimateLine[],
        settings,
        Number(areaSf) || 0
      ).recommendedBid,
    [lines, settings, areaSf]
  );

  const reset = () => {
    setLines([]);
    setFileName('');
    setName('');
    setLocation('');
    setAreaSf('');
    setAddMarkup(false);
  };

  const save = async () => {
    const kept = lines.filter((l) => l.name.trim() && l.amount);
    if (!kept.length) return toast.error('There are no priced lines to save.');
    setSaving(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: est, error } = await supabase
        .from('estimates')
        .insert({
          company_id: companyId,
          name: name.trim() || fileName.replace(/\.[^.]+$/, '') || 'Uploaded bid',
          location: location.trim() || null,
          area_sf: Number(areaSf) || 0,
          scope_summary: `Uploaded from an existing bid (${fileName}).`,
          notes: null,
          created_by: userData?.user?.id ?? null,
          ...settings,
        } as any)
        .select('id')
        .single();
      if (error) throw error;
      const { error: lineErr } = await supabase.from('estimate_lines').insert(toEstimateLineRows(est.id, kept, fileName) as any);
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

  return (
    <Card ref={ref} className="scroll-mt-20 overflow-hidden">
      <div className="border-b bg-muted/30 px-6 py-4">
        <h2 className="font-semibold">Upload an existing bid</h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Already have a bid in Excel or PDF? Upload it and its lines become an estimate here. You can check and change every line before it is saved.
        </p>
      </div>

      <div className="space-y-4 p-6">
        <input
          ref={fileRef}
          type="file"
          accept=".xlsx,.xls,.csv,.pdf"
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        {!lines.length ? (
          <button
            type="button"
            disabled={reading}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              handleFile(e.dataTransfer.files?.[0]);
            }}
            className={cn(
              'flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors',
              dragging ? 'border-orange-500 bg-orange-500/5' : 'border-muted-foreground/25 hover:border-orange-500/50 hover:bg-muted/40',
              reading && 'cursor-wait opacity-60'
            )}
          >
            <span className="text-sm font-medium">
              {reading ? 'Reading the bid…' : dragging ? 'Drop the bid file here' : 'Drag a bid file here, or click to browse'}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">Excel (.xlsx, .xls), CSV or PDF</span>
          </button>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">
                {fileName}: {lines.length} line{lines.length === 1 ? '' : 's'} found
              </span>
              <Button variant="ghost" size="sm" onClick={() => fileRef.current?.click()} disabled={saving || reading}>
                Choose a different file
              </Button>
            </div>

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

            <div className="max-h-[32rem] overflow-auto rounded-lg border">
              <table className="w-full min-w-[980px] table-fixed text-sm">
                <colgroup>
                  <col />
                  <col className="w-[190px]" />
                  <col className="w-[190px]" />
                  <col className="w-[96px]" />
                  <col className="w-[72px]" />
                  <col className="w-[112px]" />
                  <col className="w-[128px]" />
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
                        <Input aria-label="Scope" className={cell} value={l.name} onChange={(e) => update(i, { name: e.target.value })} />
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
                      <td className="p-2 text-right font-medium tabular-nums">{currency2(l.amount)}</td>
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

            <label className="flex items-start gap-2 text-sm">
              <Checkbox className="mt-0.5" checked={addMarkup} onCheckedChange={(v) => setAddMarkup(!!v)} />
              <span>
                Add standard markup on top of these lines
                <span className="block text-xs text-muted-foreground">
                  Leave this off when the uploaded prices are already your bid prices, so the estimate matches the bid. Turn it on when the lines are cost only: 5% contingency, 4% overhead, 6% profit and 1% bond are added. You can change these on the estimate later.
                </span>
              </span>
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={save} disabled={saving || !lines.length} className="bg-orange-500 text-white hover:bg-orange-600">
                {saving ? 'Saving…' : 'Save as estimate'}
              </Button>
              <Button variant="ghost" onClick={reset} disabled={saving}>Cancel</Button>
              <div className="ml-auto text-sm">
                Lines {currency2(lineTotal)} · Estimate total <span className="font-semibold">{currency2(bid)}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </Card>
  );
});
ImportBidCard.displayName = 'ImportBidCard';
