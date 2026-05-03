/**
 * sectionMatch - section-level guideline matching from free-form symptom / vital input.
 *
 * Pure function: no I/O, no network. Same input -> same output (deterministic).
 *
 * Strategy:
 *   1. Extract symptom tokens (Korean + English, ~50 curated mappings).
 *   2. Extract vital-sign numerics (BP, HR, Temp, SpO2, HbA1c, eGFR, WBC, Hb, Na, K, etc.).
 *   3. Detect abnormal vitals -> map to topic tokens (e.g. BP >140/90 -> "고혈압" topic).
 *   4. Combine symptom + topic tokens -> score each section of each Tier-1 body.
 *   5. Return top-10 SectionMatch entries across all guidelines.
 *
 * DISCLAIMER: 참고용 - 실제 진단·처방은 의료진의 판단에 따라야 합니다.
 */

import type { GuidelineIndexEntry } from '@/lib/api';
import type { GuidelineBodyDoc } from '@/lib/guidelineBody';

// Types

export interface SectionMatch {
  guidelineId: string;
  guidelineTitle: string;
  guidelineRegion?: string;
  sectionIdx: number;
  heading: string;
  /** First ~160-char snippet from the matching paragraph(s). */
  snippet: string;
  score: number;
  matchedTerms: string[];
  /** PDF page for this section if section_anchors is present. */
  page?: number;
}

export interface ExtractedVital {
  name: string;
  value: number;
  unit: string;
  /** true when value is outside the normal reference range */
  abnormal: boolean;
  /** human-readable label of the abnormality, e.g. "빈맥" */
  abnormalLabel?: string;
}

export interface ParsedQuery {
  /** Deduped raw tokens from the input text. */
  rawTokens: Set<string>;
  /** Extracted vital signs. */
  vitals: ExtractedVital[];
  /** High-level clinical topics inferred from symptom+vital combination. */
  topics: string[];
  /** Symptom tokens matched against SYMPTOM_MAP. */
  symptomTokens: string[];
}

// Manually curated symptom -> topic mappings (~50 entries)
// Each entry: [input alias, canonical topic token(s)]

const SYMPTOM_MAP: Array<[pattern: string, topics: string[]]> = [
  // Chest pain
  ['흉통', ['흉통', '급성관상동맥증후군', '협심증']],
  ['chest pain', ['흉통', '급성관상동맥증후군']],
  ['흉부압박', ['흉통', '협심증']],
  ['흉부불편감', ['흉통', '협심증']],

  // Dyspnea
  ['호흡곤란', ['호흡곤란', '심부전', '폐렴']],
  ['dyspnea', ['호흡곤란', '심부전']],
  ['숨가쁨', ['호흡곤란', '심부전']],
  ['shortness of breath', ['호흡곤란', '심부전']],
  ['sob', ['호흡곤란', '심부전']],

  // Fever
  ['발열', ['발열', '감염', '패혈증']],
  ['fever', ['발열', '감염', '패혈증']],
  ['고열', ['발열', '패혈증']],

  // Headache
  ['두통', ['두통', '뇌졸중', '고혈압']],
  ['headache', ['두통', '뇌졸중']],

  // Abdominal pain
  ['복통', ['복통', '소화기', '충수염']],
  ['abdominal pain', ['복통', '소화기']],
  ['복부통증', ['복통', '소화기']],
  ['상복부통증', ['복통', '소화기']],

  // Altered mental status
  ['의식저하', ['의식저하', '뇌졸중', '패혈증']],
  ['altered mental status', ['의식저하', '뇌졸중']],
  ['의식변화', ['의식저하', '뇌졸중']],
  ['혼돈', ['의식저하', '섬망']],
  ['의식불명', ['의식저하', '뇌졸중']],
  ['confusion', ['의식저하', '섬망']],
  ['ams', ['의식저하', '뇌졸중']],

  // Dizziness / syncope
  ['어지럼증', ['어지럼증', '부정맥', '뇌졸중']],
  ['dizziness', ['어지럼증', '부정맥']],
  ['어지러움', ['어지럼증', '부정맥']],
  ['현기증', ['어지럼증', '부정맥']],
  ['syncope', ['실신', '부정맥']],
  ['실신', ['실신', '부정맥']],

  // Palpitation
  ['두근거림', ['부정맥', '심계항진']],
  ['palpitation', ['부정맥', '심계항진']],
  ['심계항진', ['부정맥', '심계항진']],

  // Cough / respiratory
  ['기침', ['기침', '폐렴', '천식']],
  ['cough', ['기침', '폐렴']],
  ['가래', ['폐렴', '기관지염']],

  // Edema
  ['부종', ['부종', '심부전', '신장']],
  ['edema', ['부종', '심부전']],
  ['하지부종', ['부종', '심부전', 'DVT']],

  // ECG findings
  ['st elevation', ['ST상승', 'STEMI', '재관류']],
  ['st상승', ['ST상승', 'STEMI', '재관류']],
  ['st 상승', ['ST상승', 'STEMI', '재관류']],
  ['st상승형', ['ST상승', 'STEMI', '재관류']],
  ['ecg', ['심전도', '부정맥']],
  ['심전도', ['심전도', '부정맥', '급성관상동맥증후군']],
  ['ekg', ['심전도', '부정맥']],
  ['st depression', ['ST하강', 'NSTEMI', '불안정협심증']],
  ['st하강', ['ST하강', 'NSTEMI']],
  ['좌각차단', ['좌각차단', 'STEMI']],
  ['lbbb', ['좌각차단', 'STEMI']],

  // Troponin
  ['troponin', ['트로포닌', '급성관상동맥증후군', 'ACS']],
  ['트로포닌', ['트로포닌', '급성관상동맥증후군', 'ACS']],

  // BNP / heart failure
  ['bnp', ['BNP', '심부전']],
  ['nt-probnp', ['BNP', '심부전']],
  ['ntprobnp', ['BNP', '심부전']],
  ['심부전', ['심부전']],
  ['heart failure', ['심부전']],

  // Sepsis
  ['패혈증', ['패혈증', '감염', '항생제']],
  ['sepsis', ['패혈증', '감염']],
  ['qsofa', ['qSOFA', '패혈증', '초기평가']],
  ['sofa', ['SOFA', '패혈증', '초기평가']],

  // Stroke
  ['뇌졸중', ['뇌졸중', '뇌경색', '항혈전']],
  ['stroke', ['뇌졸중', '뇌경색']],
  ['뇌경색', ['뇌경색', '뇌졸중', '항혈전']],
  ['tia', ['TIA', '뇌졸중']],
  ['편마비', ['뇌졸중', '편마비']],

  // Diabetes
  ['당뇨', ['당뇨병', '혈당']],
  ['diabetes', ['당뇨병', '혈당']],
  ['dka', ['당뇨병케톤산증', 'DKA']],
  ['고혈당', ['고혈당', '당뇨병']],
  ['저혈당', ['저혈당', '당뇨병']],
  ['hypoglycemia', ['저혈당', '당뇨병']],

  // Hypertension
  ['고혈압', ['고혈압', '혈압']],
  ['hypertension', ['고혈압', '혈압']],
  ['고혈압위기', ['고혈압위기', '고혈압']],

  // Renal
  ['신부전', ['신부전', '신장', '투석']],
  ['ckd', ['만성콩팥병', 'CKD', 'eGFR']],
  ['만성콩팥병', ['만성콩팥병', 'CKD', 'eGFR']],
  ['급성신손상', ['급성신손상', 'AKI']],
  ['aki', ['급성신손상', 'AKI']],

  // DVT / PE
  ['dvt', ['DVT', '심부정맥혈전증', '항응고']],
  ['폐색전증', ['폐색전증', 'PE', '항응고']],
  ['pulmonary embolism', ['폐색전증', '항응고']],
];

// Vital-sign pattern extraction

interface VitalDef {
  name: string;
  pattern: RegExp;
  unit: string;
  normalMax?: number;
  normalMin?: number;
  highLabel?: string;
  lowLabel?: string;
  isBP?: boolean;
}

const VITAL_DEFS: VitalDef[] = [
  {
    name: 'BP',
    pattern: /(?:bp|혈압)\s*[:]?\s*(\d{2,3})\s*\/\s*(\d{2,3})\s*(?:mmhg)?/gi,
    unit: 'mmHg',
    isBP: true,
    normalMax: 140,
    normalMin: 90,
    highLabel: '고혈압',
    lowLabel: '저혈압',
  },
  {
    name: 'HR',
    pattern: /(?:hr|심박수|맥박)\s*[:]?\s*(\d{2,3})\s*(?:bpm)?/gi,
    unit: 'bpm',
    normalMin: 60,
    normalMax: 100,
    highLabel: '빈맥',
    lowLabel: '서맥',
  },
  {
    name: 'RR',
    pattern: /(?:rr|호흡수)\s*[:]?\s*(\d{1,2})\s*(?:\/min)?/gi,
    unit: '/min',
    normalMin: 12,
    normalMax: 20,
    highLabel: '빈호흡',
  },
  {
    name: 'Temp',
    pattern: /(?:temp|체온|bt)\s*[:]?\s*(\d{2}(?:\.\d)?)\s*(?:c|도)?/gi,
    unit: 'C',
    normalMin: 36.1,
    normalMax: 37.2,
    highLabel: '발열',
    lowLabel: '저체온',
  },
  {
    name: 'SpO2',
    pattern: /(?:spo2|산소포화도|o2sat)\s*[:]?\s*(\d{2,3})\s*%?/gi,
    unit: '%',
    normalMin: 95,
    lowLabel: '저산소혈증',
  },
  {
    name: 'HbA1c',
    pattern: /(?:hba1c|당화혈색소|a1c)\s*[:]?\s*(\d{1,2}(?:\.\d)?)\s*%?/gi,
    unit: '%',
    normalMax: 5.7,
    highLabel: '혈당조절불량',
  },
  {
    name: 'eGFR',
    pattern: /(?:egfr|사구체여과율)\s*[:]?\s*(\d{1,3}(?:\.\d)?)/gi,
    unit: 'mL/min',
    normalMin: 60,
    lowLabel: '신기능저하',
  },
  {
    name: 'WBC',
    pattern: /(?:wbc|백혈구)\s*[:]?\s*(\d{1,3}(?:\.\d)?)\s*(?:k|천)?/gi,
    unit: 'k/uL',
    normalMin: 4.0,
    normalMax: 11.0,
    highLabel: '백혈구증가증',
    lowLabel: '백혈구감소증',
  },
  {
    name: 'Hb',
    pattern: /(?:hb|hgb|혈색소)\s*[:]?\s*(\d{1,2}(?:\.\d)?)/gi,
    unit: 'g/dL',
    normalMin: 12.0,
    lowLabel: '빈혈',
  },
  {
    name: 'Na',
    pattern: /(?:na\b|나트륨|sodium)\s*[:]?\s*(\d{2,3}(?:\.\d)?)/gi,
    unit: 'mmol/L',
    normalMin: 136,
    normalMax: 145,
    highLabel: '고나트륨혈증',
    lowLabel: '저나트륨혈증',
  },
  {
    name: 'K',
    pattern: /(?:k\+|potassium|칼륨)\s*[:]?\s*(\d{1}(?:\.\d)?)/gi,
    unit: 'mmol/L',
    normalMin: 3.5,
    normalMax: 5.0,
    highLabel: '고칼륨혈증',
    lowLabel: '저칼륨혈증',
  },
  {
    name: 'Glucose',
    pattern: /(?:glucose|혈당|fbs)\s*[:]?\s*(\d{2,3}(?:\.\d)?)/gi,
    unit: 'mg/dL',
    normalMin: 70,
    normalMax: 140,
    highLabel: '고혈당',
    lowLabel: '저혈당',
  },
  {
    name: 'Troponin',
    pattern: /(?:tni|troponin\s*i?)\s*[:]?\s*(\d+(?:\.\d+)?)/gi,
    unit: 'ng/mL',
    normalMax: 0.04,
    highLabel: '트로포닌상승',
  },
  {
    name: 'CRP',
    pattern: /(?:crp)\s*[:]?\s*(\d+(?:\.\d+)?)/gi,
    unit: 'mg/dL',
    normalMax: 0.5,
    highLabel: '염증',
  },
  {
    name: 'Lactate',
    pattern: /(?:lactate|젖산)\s*[:]?\s*(\d+(?:\.\d+)?)/gi,
    unit: 'mmol/L',
    normalMax: 2.0,
    highLabel: '젖산산증',
  },
];

// Abnormal vital -> clinical topic mappings

const VITAL_TOPIC_MAP: Record<string, string[]> = {
  '고혈압': ['고혈압', '혈압', '치료'],
  '저혈압': ['쇼크', '패혈증', '심부전'],
  '빈맥': ['부정맥', '빈맥', '심계항진'],
  '서맥': ['부정맥', '서맥'],
  '빈호흡': ['호흡곤란', '패혈증', '폐렴'],
  '발열': ['발열', '감염', '패혈증'],
  '저체온': ['저체온증', '패혈증'],
  '저산소혈증': ['호흡곤란', '폐렴', '폐색전증'],
  '혈당조절불량': ['당뇨병', '혈당조절', 'HbA1c'],
  '신기능저하': ['만성콩팥병', 'CKD', 'eGFR'],
  '백혈구증가증': ['감염', '패혈증', '염증'],
  '백혈구감소증': ['면역저하'],
  '빈혈': ['빈혈', '출혈'],
  '고나트륨혈증': ['전해질', '탈수'],
  '저나트륨혈증': ['전해질', '저나트륨'],
  '고칼륨혈증': ['전해질', '신부전', '고칼륨'],
  '저칼륨혈증': ['전해질', '저칼륨'],
  '고혈당': ['당뇨병', '고혈당'],
  '저혈당': ['저혈당', '당뇨병'],
  '트로포닌상승': ['트로포닌', '급성관상동맥증후군', 'STEMI', 'NSTEMI'],
  '염증': ['염증', '감염', '패혈증'],
  '젖산산증': ['패혈증', '쇼크', '산증'],
};

// Topic combination -> composite clinical syndrome injection

const COMPOSITE_TOPICS: Array<{ needs: string[]; injects: string[] }> = [
  {
    needs: ['흉통', 'ST상승'],
    injects: ['STEMI', '재관류', '심도자술', '응급'],
  },
  {
    needs: ['흉통', '트로포닌상승'],
    injects: ['NSTEMI', '급성관상동맥증후군', 'ACS', '항혈소판'],
  },
  {
    needs: ['흉통', '트로포닌상승', 'ST상승'],
    injects: ['STEMI', '재관류', '응급', 'PCI'],
  },
  {
    needs: ['발열', '백혈구증가증'],
    injects: ['감염', '패혈증', '항생제'],
  },
  {
    needs: ['발열', '패혈증'],
    injects: ['패혈증', '초기평가', '항생제', '수액'],
  },
  {
    needs: ['발열', '젖산산증'],
    injects: ['패혈증쇼크', '패혈증', '항생제', '수액'],
  },
  {
    needs: ['호흡곤란', '부종'],
    injects: ['심부전', 'BNP', '이뇨제'],
  },
  {
    needs: ['고혈압', '두통'],
    injects: ['고혈압위기', '뇌졸중', '목표혈압'],
  },
  {
    needs: ['의식저하', '편마비'],
    injects: ['뇌졸중', '뇌경색', '재관류', 'tPA'],
  },
  {
    needs: ['고혈당', '혈당조절불량'],
    injects: ['당뇨병', 'HbA1c', '혈당조절', 'SGLT2', 'GLP-1'],
  },
  {
    needs: ['신기능저하', '고칼륨'],
    injects: ['만성콩팥병', 'CKD', '고칼륨혈증', '투석'],
  },
];

// Core parsing logic

/** Tokenise a free-form query into lowercase ASCII / Korean tokens (no PHI). */
function tokenise(text: string): Set<string> {
  if (!text) return new Set();
  return new Set(
    text
      .replace(
        /\[(?:RRN|PHONE|EMAIL|PATIENT_ID|NAME|ADDRESS|WARD|RX_ID|INST_CODE|PHYSICIAN|DATETIME)\]/g,
        ' ',
      )
      .split(/[\s,.;:/()\[\]{}<>"'`~!?@#$%^&*+=|\\]+/u)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2)
      .map((t) => (/^[\x00-\x7F]+$/.test(t) ? t.toLowerCase() : t)),
  );
}

/** Extract vitals from free-form query text. */
export function extractVitals(text: string): ExtractedVital[] {
  const out: ExtractedVital[] = [];
  const lower = text.toLowerCase();

  for (const def of VITAL_DEFS) {
    def.pattern.lastIndex = 0;
    let m: RegExpExecArray | null;

    while ((m = def.pattern.exec(lower)) !== null) {
      if (def.isBP) {
        const sys = parseFloat(m[1] ?? '');
        const dia = parseFloat(m[2] ?? '0');
        if (isNaN(sys)) continue;
        const hiSys = def.normalMax !== undefined && sys >= def.normalMax;
        const loSys = def.normalMin !== undefined && sys < def.normalMin;
        const hiDia = dia >= 90;
        const abnormal = hiSys || hiDia || loSys;
        out.push({
          name: 'BP',
          value: sys,
          unit: def.unit,
          abnormal,
          abnormalLabel: loSys ? def.lowLabel : hiSys || hiDia ? def.highLabel : undefined,
        });
      } else {
        const val = parseFloat(m[1] ?? '');
        if (isNaN(val)) continue;
        const high = def.normalMax !== undefined && val > def.normalMax;
        const low = def.normalMin !== undefined && val < def.normalMin;
        out.push({
          name: def.name,
          value: val,
          unit: def.unit,
          abnormal: high || low,
          abnormalLabel: high ? def.highLabel : low ? def.lowLabel : undefined,
        });
      }
    }
  }
  return out;
}

/**
 * Main query parser: tokens + vitals + symptom topics + composites.
 * Deterministic - same input -> same output.
 */
export function parseQuery(text: string): ParsedQuery {
  const rawTokens = tokenise(text);
  const vitals = extractVitals(text);
  const lower = text.toLowerCase();

  const symptomTopicsSet = new Set<string>();
  const matchedSymptoms: string[] = [];

  for (const [pattern, topics] of SYMPTOM_MAP) {
    if (lower.includes(pattern.toLowerCase())) {
      matchedSymptoms.push(pattern);
      for (const t of topics) symptomTopicsSet.add(t);
    }
  }

  // Abnormal vital topics
  for (const v of vitals) {
    if (v.abnormal && v.abnormalLabel) {
      const extra = VITAL_TOPIC_MAP[v.abnormalLabel];
      if (extra) for (const t of extra) symptomTopicsSet.add(t);
      symptomTopicsSet.add(v.abnormalLabel);
    }
  }

  // Composite syndrome injection
  const topicArr = Array.from(symptomTopicsSet);
  for (const rule of COMPOSITE_TOPICS) {
    if (rule.needs.every((n) => topicArr.some((t) => t.includes(n) || n.includes(t)))) {
      for (const inj of rule.injects) symptomTopicsSet.add(inj);
    }
  }

  return {
    rawTokens,
    vitals,
    topics: Array.from(symptomTopicsSet),
    symptomTokens: matchedSymptoms,
  };
}

// Section scoring

/**
 * Score a single section against the parsed query.
 * Returns 0 when there is no match signal.
 */
function scoreSection(
  heading: string,
  paragraphs: string[],
  parsed: ParsedQuery,
): { score: number; matchedTerms: string[] } {
  const allText = `${heading} ${paragraphs.join(' ')}`.toLowerCase();
  const matched = new Set<string>();
  let score = 0;

  // Topic tokens: +3 each
  for (const topic of parsed.topics) {
    if (allText.includes(topic.toLowerCase())) {
      score += 3;
      matched.add(topic);
    }
  }

  // Raw tokens: +1 each
  for (const tok of parsed.rawTokens) {
    if (tok.length < 2) continue;
    if (allText.includes(tok)) {
      score += 1;
      matched.add(tok);
    }
  }

  // Heading bonus: topic appears in heading -> +3 extra
  for (const topic of parsed.topics) {
    if (heading.toLowerCase().includes(topic.toLowerCase())) {
      score += 3;
      matched.add(`heading:${topic}`);
    }
  }

  return { score, matchedTerms: Array.from(matched) };
}

/** Grab the first non-empty snippet from paragraphs, up to maxLen chars. */
function snippetFrom(paragraphs: string[], maxLen = 160): string {
  for (const p of paragraphs) {
    const trimmed = p.trim();
    if (trimmed.length >= 10) {
      return trimmed.length <= maxLen ? trimmed : trimmed.slice(0, maxLen) + '…';
    }
  }
  return '';
}

// Public API

/**
 * Match a free-form symptom/vital query against section-level content of
 * Tier-1 guideline bodies.
 *
 * @param query    Free-form text (Korean or English). PHI MUST be stripped by caller.
 * @param catalog  GuidelineIndexEntry[] from useGuidelinesIndex.
 * @param bodies   Map of guidelineId -> GuidelineBodyDoc (only Tier-1 bodies needed).
 * @param topK     Cap of results returned (default 10).
 */
export function matchSections(
  query: string,
  catalog: GuidelineIndexEntry[],
  bodies: Map<string, GuidelineBodyDoc>,
  topK = 10,
): SectionMatch[] {
  if (!query.trim() || catalog.length === 0) return [];

  const parsed = parseQuery(query);

  if (parsed.topics.length === 0 && parsed.rawTokens.size < 2) return [];

  const results: SectionMatch[] = [];

  for (const entry of catalog) {
    const body = bodies.get(entry.id);
    if (!body || !body.sections || body.sections.length === 0) continue;
    // Only score Tier-1 bodies with actual paragraph content
    if (body.tier === 3 || body.is_embed) continue;

    for (let idx = 0; idx < body.sections.length; idx++) {
      const sec = body.sections[idx];
      if (!sec.heading || sec.paragraphs.length === 0) continue;
      // Skip generic cover-page artifacts
      if (sec.heading === '본문' && idx < 3) continue;

      const { score, matchedTerms } = scoreSection(sec.heading, sec.paragraphs, parsed);
      if (score < 3) continue;

      let page: number | undefined;
      if (body.section_anchors) {
        const anchor = body.section_anchors.find((a) => a.heading === sec.heading);
        page = anchor?.page;
      }

      results.push({
        guidelineId: entry.id,
        guidelineTitle: entry.title_ko,
        guidelineRegion: entry.region,
        sectionIdx: idx,
        heading: sec.heading,
        snippet: snippetFrom(sec.paragraphs),
        score,
        matchedTerms,
        page,
      });
    }
  }

  // Sort: score DESC, kr region preferred, newer year
  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const regionRank = (r?: string) => (r === 'kr' ? 0 : 1);
    return regionRank(a.guidelineRegion) - regionRank(b.guidelineRegion);
  });

  return results.slice(0, topK);
}

/**
 * Build human-readable chip labels for the UI from a ParsedQuery.
 * Returns short tags like "흉통", "ACS 의심", "BP 150/95", "빈맥".
 */
export function buildChips(parsed: ParsedQuery, originalText: string): string[] {
  const chips: string[] = [];
  const seen = new Set<string>();

  function add(c: string) {
    if (!seen.has(c)) {
      seen.add(c);
      chips.push(c);
    }
  }

  // Vital chips
  for (const v of parsed.vitals) {
    if (v.name === 'BP') {
      const bpMatch = originalText.match(/(?:bp|혈압)\s*[:]?\s*(\d{2,3})\s*\/\s*(\d{2,3})/i);
      if (bpMatch) add(`BP ${bpMatch[1]}/${bpMatch[2]}`);
    } else if (v.abnormal && v.abnormalLabel) {
      add(`${v.name} ${v.value}${v.unit} (${v.abnormalLabel})`);
    }
  }

  // Symptom/topic chips (top 6, short labels only)
  for (const topic of parsed.topics.slice(0, 6)) {
    if (topic.length <= 10 && !topic.startsWith('heading:')) add(topic);
  }

  return chips;
}
