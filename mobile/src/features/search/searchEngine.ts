import MiniSearch from 'minisearch';

import type { CardDto, GuidelineDto, InsuranceDto } from '@/lib/api';

import { synonymExpand } from './synonyms';

interface IndexedDoc {
  id: string;
  docType: 'card' | 'insurance';
  titleKo: string;
  titleEn: string;
  body: string;
  recommendation?: string | null;
  guidelineTitleKo?: string;
  societyCode?: string;
  cardType?: string;
  coverageClass?: string;
  reviewedAt?: string | null;
}

export interface SearchResult {
  id: string;
  docType: 'card' | 'insurance';
  titleKo: string;
  subtitle: string;
  score: number;
  recommendation?: string | null;
  cardType?: string;
  coverageClass?: string;
}

let mini: MiniSearch<IndexedDoc> | null = null;
let docCount = 0;
let signature = '';

/**
 * Build the searchable string for a card from METADATA only.
 * Body content is intentionally NOT indexed per ingo_clinical spec §1.1
 * (proprietary guideline body must not be stored or processed).
 *
 * Searchable surface:
 *   - card_type label ('진단' / '치료' / etc)
 *   - linked drug ids (factual codes)
 *   - linked insurance codes (factual)
 *   - linked score ids
 */
function flattenCardBody(card: CardDto): string {
  const parts: string[] = [];
  parts.push(card.card_type);
  if (card.linked_drugs) parts.push(...card.linked_drugs);
  if (card.linked_insurance_codes) parts.push(...card.linked_insurance_codes);
  if (card.linked_scores) parts.push(...card.linked_scores);
  return parts.join(' ');
}

/**
 * Build the searchable string for an insurance card from METADATA only.
 * Indication / DUR body content is NOT indexed (paraphrased from HIRA
 * notice text; users follow source_url for the full text).
 */
function flattenInsuranceBody(ic: InsuranceDto): string {
  const parts: string[] = [
    ic.coverage_class,
    ic.item_type,
    ic.notice_id ?? '',
  ];
  if (ic.edi_code) parts.push(ic.edi_code);
  if (ic.kdc_code) parts.push(ic.kdc_code);
  return parts.join(' ');
}

export function buildSearchIndex(input: {
  cards: CardDto[];
  guideline: GuidelineDto;
  insurance: InsuranceDto[];
}) {
  const sig = `${input.cards.length}:${input.insurance.length}:${input.guideline.id}`;
  if (sig === signature && mini) return;

  const docs: IndexedDoc[] = [];

  for (const c of input.cards) {
    docs.push({
      id: c.id,
      docType: 'card',
      titleKo: c.title_ko,
      titleEn: c.title_en ?? '',
      body: flattenCardBody(c),
      recommendation: c.recommendation,
      guidelineTitleKo: input.guideline.title_ko,
      societyCode: input.guideline.society.code,
      cardType: c.card_type,
    });
  }
  for (const ic of input.insurance) {
    docs.push({
      id: ic.id,
      docType: 'insurance',
      titleKo: ic.name_ko,
      titleEn: ic.name_en ?? '',
      body: flattenInsuranceBody(ic),
      coverageClass: ic.coverage_class,
    });
  }

  mini = new MiniSearch<IndexedDoc>({
    fields: ['titleKo', 'titleEn', 'body'],
    storeFields: [
      'titleKo', 'titleEn', 'docType', 'recommendation',
      'guidelineTitleKo', 'societyCode', 'cardType', 'coverageClass',
    ],
    searchOptions: {
      boost: { titleKo: 3, titleEn: 3, body: 1 },
      prefix: true,
    },
  });
  mini.addAll(docs);

  docCount = docs.length;
  signature = sig;
}

export function searchAll(
  q: string,
  opts: { docType?: 'card' | 'insurance' } = {},
): SearchResult[] {
  if (!mini) return [];
  const trimmed = q.trim();
  if (!trimmed) return [];

  // synonym-expand tokens then search OR-combined
  const tokens = trimmed.split(/\s+/);
  const expandedTerms = Array.from(new Set(tokens.flatMap(synonymExpand)));
  const expandedQuery = expandedTerms.join(' ');

  const fuzzy = trimmed.length >= 3 ? 0.2 : 0;
  const hits = mini.search(expandedQuery, {
    fuzzy,
    prefix: true,
    combineWith: 'OR',
  });

  const out: SearchResult[] = hits.map((h) => ({
    id: h.id as string,
    docType: h.docType as 'card' | 'insurance',
    titleKo: h.titleKo as string,
    subtitle:
      h.docType === 'card'
        ? `${h.guidelineTitleKo ?? ''}${h.cardType ? ' · ' + h.cardType : ''}`
        : `${h.coverageClass ?? ''} · ${h.id}`,
    score: h.score,
    recommendation: (h.recommendation as string) ?? null,
    cardType: h.cardType as string | undefined,
    coverageClass: h.coverageClass as string | undefined,
  }));

  return opts.docType ? out.filter((r) => r.docType === opts.docType) : out;
}

export function searchEngineStats() {
  return { ready: mini !== null, docCount };
}
