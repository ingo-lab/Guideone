import type { GuidelineIndexEntry } from '@/lib/api';
import { matchGuidelines, tokenizeMemo, extractICD10 } from '../matchGuidelines';

const CATALOG: GuidelineIndexEntry[] = [
  {
    id: 'C01',
    title_ko: '한국 고혈압 진료지침',
    society: { code: 'ksh', name_ko: '대한고혈압학회', name_en: 'KSH' },
    region: 'kr',
    specialty: 'cardiology',
    specialty_ko: '순환기',
    publication_year: 2022,
    version: '2022',
    official_url: 'https://example.com/htn',
    icd10_codes: ['I10', 'I11', 'I12', 'I13', 'I15'],
    keywords_ko: ['고혈압', '혈압', 'ARB', 'ACEi', '베타차단제'],
  },
  {
    id: 'E01',
    title_ko: '한국 당뇨병 진료지침',
    society: { code: 'kda', name_ko: '대한당뇨병학회', name_en: 'KDA' },
    region: 'kr',
    specialty: 'endocrinology',
    specialty_ko: '내분비',
    publication_year: 2023,
    version: '2023',
    official_url: 'https://example.com/dm',
    icd10_codes: ['E10', 'E11', 'E13', 'E14'],
    keywords_ko: ['당뇨', '당뇨병', 'metformin', 'HbA1c', 'SGLT2', 'GLP-1'],
  },
  {
    id: 'N01',
    title_ko: 'KDIGO 만성 콩팥병 진료지침',
    society: { code: 'kdigo', name_ko: 'KDIGO', name_en: 'KDIGO' },
    region: 'global',
    specialty: 'nephrology',
    specialty_ko: '신장',
    publication_year: 2024,
    version: '2024',
    official_url: 'https://example.com/ckd',
    icd10_codes: ['N18', 'N19'],
    keywords_ko: ['CKD', '만성콩팥병', 'eGFR', '크레아티닌', 'Cr'],
  },
  {
    id: 'P01',
    title_ko: '지역사회폐렴 진료지침',
    society: { code: 'kstid', name_ko: '대한감염학회', name_en: 'KSTID' },
    region: 'kr',
    specialty: 'infectious_disease',
    specialty_ko: '감염',
    publication_year: 2023,
    version: '2023',
    official_url: 'https://example.com/cap',
    icd10_codes: ['J18', 'J15'],
    keywords_ko: ['폐렴', 'CAP', 'amoxicillin', 'levofloxacin'],
  },
];

describe('tokenizeMemo', () => {
  it('strips mask placeholders and stopwords, lowercases ASCII', () => {
    const t = tokenizeMemo('환자: [PHONE] BP 142/91 metformin 500mg bid 처방');
    expect(t.has('bp')).toBe(true);
    expect(t.has('metformin')).toBe(true);
    expect(t.has('환자')).toBe(false); // stopword
    expect(t.has('처방')).toBe(false); // stopword
    expect(t.has('[phone]')).toBe(false);
  });
});

describe('extractICD10', () => {
  it('extracts I10 / E11.9 style codes', () => {
    const codes = extractICD10('Dx HTN I10, DM E11.9 추정');
    expect(codes).toContain('I10');
    expect(codes).toContain('E11.9');
  });
});

describe('matchGuidelines', () => {
  it('matches a hypertension memo to the HTN guideline first', () => {
    const memo = '[V/S] BP 158/96 (H)\n[Dx] HTN I10\n고혈압 의심, ARB 추가 고려';
    const r = matchGuidelines(memo, CATALOG);
    expect(r.length).toBeGreaterThan(0);
    expect(r[0].guideline.id).toBe('C01');
    expect(r[0].matchedTerms.some((t) => t === 'I10' || t === '고혈압' || t === 'ARB')).toBe(true);
  });

  it('matches a diabetes memo to the DM guideline first', () => {
    const memo = '[Labs] HbA1c 8.4 (H)\n[Meds] metformin 500mg bid\n[Dx] DM E11.9';
    const r = matchGuidelines(memo, CATALOG);
    expect(r.length).toBeGreaterThan(0);
    expect(r[0].guideline.id).toBe('E01');
  });

  it('handles a mixed HTN+DM+CKD memo and surfaces all three in top-5', () => {
    const memo = [
      '[V/S] BP 150/92 (H)',
      '[Labs] HbA1c 7.8, Cr 1.6 (H), eGFR 48 (L)',
      '[Meds] metformin 500mg bid',
      '[Dx] HTN I10, DM E11.9, CKD N18.3',
    ].join('\n');
    const r = matchGuidelines(memo, CATALOG, { topK: 5 });
    const ids = r.map((m) => m.guideline.id);
    expect(ids).toEqual(expect.arrayContaining(['C01', 'E01', 'N01']));
    expect(r[0].score).toBeGreaterThan(0);
  });

  it('returns empty when the memo has no overlapping signal', () => {
    const memo = '[기타] 단순 안과 외래, 시력 검사 정상, 결막 이상 X';
    const r = matchGuidelines(memo, CATALOG);
    // None of the catalog entries are ophthalmology — expect 0 or only
    // vanishingly small scores. Our threshold is score > 0; ophthalmology
    // tokens shouldn't hit cardiology / endo / nephro / ID at all.
    expect(r.length).toBe(0);
  });
});
