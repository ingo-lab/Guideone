/**
 * PubMed paper detail fetch — abstract + metadata.
 *
 * Two NCBI calls:
 *   - esummary (json) → metadata (title/authors/journal/year/doi)
 *   - efetch (xml)    → abstract + publication types + keywords
 *
 * NCBI doesn't return abstract in JSON esummary at all. The XML response
 * is small enough that a regex parse is acceptable for Phase 0; if we
 * move to a backend proxy we can swap to a proper XML lib.
 */

import { JOURNAL_IF } from './journal-if';
import type { PubMedPaper } from './pubmed';

const ESUMMARY = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi';
const EFETCH = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi';

export interface PubMedPaperDetail extends PubMedPaper {
  authorsFull: string[];
  abstract: string;
  publicationTypes: string[];
  keywords: string[];
}

interface ESummaryAuthor {
  name: string;
}
interface ESummaryArticleId {
  idtype: string;
  value: string;
}
interface ESummaryEntry {
  pubdate?: string;
  epubdate?: string;
  source?: string;
  authors?: ESummaryAuthor[];
  title?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  articleids?: ESummaryArticleId[];
}
interface ESummaryResp {
  result: { [pmid: string]: ESummaryEntry };
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`NCBI ${res.status}`);
  return (await res.json()) as T;
}

async function getText(url: string, signal?: AbortSignal): Promise<string> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`NCBI ${res.status}`);
  return res.text();
}

function parseYear(d: string | undefined): number | null {
  if (!d) return null;
  const m = d.match(/^(\d{4})/);
  return m ? Number(m[1]) : null;
}

function buildSource(s: ESummaryEntry): string {
  const out: string[] = [];
  if (s.source) out.push(s.source);
  if (s.pubdate) out.push(`. ${s.pubdate}`);
  const tail: string[] = [];
  if (s.volume) tail.push(`;${s.volume}`);
  if (s.issue) tail.push(`(${s.issue})`);
  if (s.pages) tail.push(`:${s.pages}`);
  if (tail.length) out.push(tail.join(''));
  return out.join('');
}

function lookupIf(journal: string | undefined): number | null {
  if (!journal) return null;
  return JOURNAL_IF[journal.toLowerCase().trim()] ?? null;
}

function stripTags(s: string): string {
  return s.replace(/<[^>]+>/g, '');
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

function pickAbstract(xml: string): string {
  const re =
    /<AbstractText(?:\s[^>]*?Label\s*=\s*"([^"]+)"[^>]*)?[^>]*>([\s\S]*?)<\/AbstractText>/g;
  const parts: string[] = [];
  for (const m of xml.matchAll(re)) {
    const label = m[1]?.trim();
    const body = decodeEntities(stripTags(m[2]).trim());
    if (!body) continue;
    parts.push(label ? `${label.toUpperCase()}: ${body}` : body);
  }
  return parts.join('\n\n');
}

function pickPubTypes(xml: string): string[] {
  const out = new Set<string>();
  const re = /<PublicationType[^>]*>([^<]+)<\/PublicationType>/g;
  for (const m of xml.matchAll(re)) out.add(m[1].trim());
  return [...out];
}

function pickKeywords(xml: string): string[] {
  const out: string[] = [];
  const re = /<Keyword[^>]*>([^<]+)<\/Keyword>/g;
  for (const m of xml.matchAll(re)) {
    if (out.length >= 12) break;
    out.push(m[1].trim());
  }
  return out;
}

export async function fetchPaperDetail(
  pmid: string,
  signal?: AbortSignal,
): Promise<PubMedPaperDetail> {
  const sumUrl = `${ESUMMARY}?db=pubmed&retmode=json&id=${pmid}`;
  const sumResp = await getJson<ESummaryResp>(sumUrl, signal);
  const s = sumResp.result?.[pmid];
  if (!s) throw new Error('Paper not found');

  const authorsFull = (s.authors ?? []).map((a) => a.name);
  const authorsJoined =
    authorsFull.length === 0
      ? '—'
      : authorsFull.length > 6
        ? `${authorsFull.slice(0, 6).join(', ')}, et al.`
        : authorsFull.join(', ');

  const doiId = s.articleids?.find((a) => a.idtype === 'doi');

  const fetchUrl = `${EFETCH}?db=pubmed&id=${pmid}&retmode=xml`;
  let abstract = '';
  let publicationTypes: string[] = [];
  let keywords: string[] = [];
  try {
    const xml = await getText(fetchUrl, signal);
    abstract = pickAbstract(xml);
    publicationTypes = pickPubTypes(xml);
    keywords = pickKeywords(xml);
  } catch {
    // efetch failure shouldn't block the page
  }

  return {
    pmid,
    title: s.title?.replace(/\.$/, '') ?? '(제목 없음)',
    authors: authorsJoined,
    authorsFull,
    journal: s.source ?? '',
    year: parseYear(s.pubdate ?? s.epubdate),
    source: buildSource(s),
    doi: doiId?.value ?? null,
    impactFactor: lookupIf(s.source),
    pubmedUrl: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
    abstract,
    publicationTypes,
    keywords,
  };
}
