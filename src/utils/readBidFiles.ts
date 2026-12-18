import { supabase } from '@/integrations/supabase/client';
import {
  BidSheet,
  ParsedBid,
  WHOLE_BID,
  combineSheets,
  isImageFile,
  isPdfFile,
  linesFromAi,
  parseBidFile,
  workbookText,
} from '@/utils/bidEstimateImport';

/** Sends the bid to the estimator function, which reads it with AI (scans, photos and odd layouts). */
export async function readBidWithAi(file: File): Promise<ParsedBid> {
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


interface ReadOptions {
  /** Read every file with AI, even ones the browser can read. */
  forceAi?: boolean;
  /** Called before each file: whether it is read in the browser or with AI, and a short label. */
  onStage?: (kind: 'file' | 'ai', label: string) => void;
  /** Messages worth showing, such as a file falling back to AI. */
  onNotice?: (message: string) => void;
}

/**
 * Reads one or more bid / schedule-of-values files and puts them together.
 * Scans, photos and layouts the browser can't read fall back to the AI reader.
 */
export async function readBidFiles(fs: File[], { forceAi = false, onStage, onNotice }: ReadOptions = {}) {
  const results: { file: File; bid: ParsedBid }[] = [];
  const failed: string[] = [];
  for (let i = 0; i < fs.length; i++) {
    const f = fs[i];
    const label = fs.length > 1 ? `file ${i + 1} of ${fs.length}: ${f.name}` : f.name;
    try {
      if (forceAi || isImageFile(f)) {
        onStage?.('ai', label);
        results.push({ file: f, bid: await readBidWithAi(f) });
        continue;
      }
      try {
        onStage?.('file', label);
        results.push({ file: f, bid: await parseBidFile(f) });
      } catch (e) {
        onNotice?.(`${f.name}: ${(e as Error).message || 'could not be read directly.'} Reading it with AI instead…`);
        onStage?.('ai', label);
        results.push({ file: f, bid: await readBidWithAi(f) });
      }
    } catch (e) {
      failed.push(`${f.name}: ${(e as Error).message || 'could not be read'}`);
    }
  }
  if (!results.length) return { parsed: null, files: [] as File[], failed };
  const multi = results.length > 1;
  const sheets = results.flatMap(({ file, bid }) =>
    bid.sheets.map((sh) => ({ ...sh, name: !multi ? sh.name : bid.sheets.length > 1 ? `${file.name} · ${sh.name}` : file.name }))
  );
  // Each file's own whole bid (duplicates removed), then the files added together.
  const perFile = results.map(({ file, bid }) => {
    const sh = bid.whole ?? (bid.best >= 0 ? bid.sheets[bid.best] : combineSheets(bid.sheets));
    return { ...sh, name: file.name, notes: (sh.notes ?? []).map((n) => (multi ? `${file.name}: ${n}` : n)) };
  });
  const whole: BidSheet | undefined = multi
    ? { ...combineSheets(perFile), name: 'Whole bid', notes: perFile.flatMap((f) => f.notes ?? []) }
    : results[0].bid.whole;
  const parsed: ParsedBid = {
    sheets,
    whole,
    best: multi ? WHOLE_BID : results[0].bid.best,
    notes: results.flatMap(({ file, bid }) => bid.notes.map((n) => (multi ? `${file.name}: ${n}` : n))),
    method: results.some((r) => r.bid.method === 'ai') ? 'ai' : 'file',
  };
  return { parsed, files: results.map((r) => r.file), failed };
}
