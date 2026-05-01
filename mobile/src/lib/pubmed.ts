/**
 * PubMed (NCBI E-utilities) client — easyPubMedicine-style in-app search.
 *
 * Why E-utilities directly from the client?
 *   - No server-side proxy needed (NCBI permits 3 req/sec without API key,
 *     10 req/sec with one). For a 1-user demo this is fine.
 *   - Avoids backend storage of paper data (always fresh).
 *
 * If we ever need higher rate limits or full-text via Europe PMC, swap
 * `request()` for our own backend route.
 *
 * Impact-factor source: a small embedded snapshot (`journal-if.ts`) for
 * ~120 high-circulation clinical journals. Real Journal Citation Reports
 * is paywalled, so we use publicly-available 2024 IF approximations.
 * Refresh annually.
 */

import { JOURNAL_IF } from './journal-if';

const ESEARCH = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi';
const ESUMMARY = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi';
const EFETCH = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi';

export interface PubMedSearchParams {
  /** Full search expression — e.g. "atrial fibrillation 2024[dp]" */
  term: string;
  /** Limit results — default 20 */
  retmax?: number;
  /** Filter to last N years (mutually exclusive with `from`/`to`) */
  recentYears?: number;
  /** Year range filter — start year inclusive */
  from?: number;
  /** Year range filter — end year inclusive */
  to?: number;
  /** Sort by — "pub_date" (default), "relevance", "Author" */
  sort?: 'pub_date' | 'relevance' | 'Author';
}

export interface PubMedPaper {
  pmid: string;
  title: string;
  /** Joined author names. e.g. "Kim DY, Park JH, Lee SK" */
  authors: string;
  /** Journal abbreviation as PubMed reports it */
  journal: string;
  /** Full year — extracted from pubdate */
  year: number | null;
  /** Source citation (vol, issue, pages) — combined */
  source: string;
  /** doi if present */
  doi: string | null;
  /** Approximate JCR-style impact factor — null if journal not in our snapshot */
  impactFactor: number | null;
  /** Full PubMed URL for the article */
  pubmedUrl: string;
}

interface ESearchResponse {
  esearchresult: {
    idlist: string[];
    count: string;
    retmax: string;
  };
}

interface ESummaryEntry {
  uid?: string;
  pubdate?: string;
  epubdate?: string;
  source?: string;
  authors?: { name: string }[];
  title?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  articleids?: { idtype: string; value: string }[];
}

// Separate the index-signature dict from the meta `uids` to keep TS strict happy
interface ESummaryResult {
  result: { [pmid: string]: ESummaryEntry } & { uids?: string[] };
}

async function request<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`NCBI ${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

async function requestText(url: string, signal?: AbortSignal): Promise<string> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`NCBI ${res.status} ${res.statusText}`);
  return res.text();
}

/** Apply date filter via PubMed `[dp]` field tag for portability with E-utilities. */
function buildTerm(p: PubMedSearchParams): string {
  let t = p.term.trim();
  // Explicit range takes precedence over `recentYears`
  if (typeof p.from === 'number' || typeof p.to === 'number') {
    const now = new Date().getFullYear();
    const from = p.from ?? 1900;
    const to = p.to ?? now;
    if (from <= to) {
      t = `(${t}) AND (${from}:${to}[dp])`;
    }
  } else if (p.recentYears && p.recentYears > 0) {
    const now = new Date().getFullYear();
    const start = now - p.recentYears + 1;
    t = `(${t}) AND (${start}:${now}[dp])`;
  }
  return t;
}

function parseYear(pubdate: string | undefined): number | null {
  if (!pubdate) return null;
  const m = /^(\d{4})/.exec(pubdate);
  return m ? Number(m[1]) : null;
}

function buildSource(s: ESummaryResult['result'][string]): string {
  const parts: string[] = [];
  if (s.source) parts.push(s.source);
  if (s.pubdate) parts.push(`. ${s.pubdate}`);
  const tail: string[] = [];
  if (s.volume) tail.push(`;${s.volume}`);
  if (s.issue) tail.push(`(${s.issue})`);
  if (s.pages) tail.push(`:${s.pages}`);
  if (tail.length) parts.push(tail.join(''));
  return parts.join('');
}

function lookupIf(journal: string | undefined): number | null {
  if (!journal) return null;
  const key = journal.toLowerCase().trim();
  return JOURNAL_IF[key] ?? null;
}

/**
 * Search PubMed → enriched paper records.
 * Two HTTP calls: esearch (PMIDs) → esummary (metadata for those PMIDs).
 */
export async function searchPubMed(
  p: PubMedSearchParams,
  signal?: AbortSignal,
): Promise<PubMedPaper[]> {
  const term = buildTerm(p);
  const retmax = p.retmax ?? 20;
  const sort = p.sort ?? 'pub_date';
  const idsUrl = `${ESEARCH}?db=pubmed&retmode=json&retmax=${retmax}&sort=${sort}&term=${encodeURIComponent(term)}`;
  const idsResp = await request<ESearchResponse>(idsUrl, signal);
  const ids = idsResp.esearchresult?.idlist ?? [];
  if (ids.length === 0) return [];

  const sumUrl = `${ESUMMARY}?db=pubmed&retmode=json&id=${ids.join(',')}`;
  const sumResp = await request<ESummaryResult>(sumUrl, signal);

  const papers: PubMedPaper[] = [];
  for (const pmid of ids) {
    const s = sumResp.result?.[pmid];
    if (!s) continue;
    const authorsList = s.authors?.slice(0, 6).map((a) => a.name) ?? [];
    const authors =
      authorsList.length === 0
        ? '—'
        : s.authors && s.authors.length > 6
          ? `${authorsList.join(', ')}, et al.`
          : authorsList.join(', ');
    const doiId = s.articleids?.find((a) => a.idtype === 'doi');
    papers.push({
      pmid,
      title: s.title?.replace(/\.$/, '') ?? '(제목 없음)',
      authors,
      journal: s.source ?? '',
      year: parseYear(s.pubdate ?? s.epubdate),
      source: buildSource(s),
      doi: doiId?.value ?? null,
      impactFactor: lookupIf(s.source),
      pubmedUrl: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
    });
  }
  return papers;
}
