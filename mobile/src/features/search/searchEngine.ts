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

function flattenCardBody(card: CardDto): string {
  const parts: string[] = [];
  for (const lang of ['body_ko', 'body_en'] as const) {
    const b = card[lang];
    if (!b?.sections) continue;
    for (const s of b.sections) {
      switch (s.type) {
        case 'criteria_list':
          if (s.heading) parts.push(s.heading);
          parts.push(...s.items);
          break;
        case 'note':
          if (s.heading) parts.push(s.heading);
          parts.push(s.text);
          break;
        case 'algorithm':
          for (const st of s.steps) {
            parts.push(`${st.label} ${st.detail}`);
          }
          break;
        case 'decision_tree':
          for (const br of s.branches) {
            parts.push(`${br.condition} ${br.action} ${br.note ?? ''}`);
          }
          break;
        case 'drug_list':
          for (const d of s.items) {
            parts.push([d.drug, d.duration, d.indication].filter(Boolean).join(' '));
          }
          break;
        case 'warning_list':
          parts.push(...s.items);
          break;
      }
    }
  }
  return parts.join(' ');
}

function flattenInsuranceBody(ic: InsuranceDto): string {
  const parts: string[] = [
    ic.coverage_class,
    ic.item_type,
    ic.notice_id ?? '',
    ...(ic.indications.approved ?? []),
    ...(ic.indications.exclusions ?? []),
    ...(ic.warnings ?? []),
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
