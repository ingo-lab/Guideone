/**
 * Note prefill helpers — build a pre-populated CaseNote from a calc or score
 * result so "메모에 저장" navigates directly to a ready-to-edit note.
 *
 * Format (calculator):
 *   🧮 [nameKo] = [formatted] [unit]
 *   - 입력: key1=val1, key2=val2
 *   - 해석: [tierLabelKo · tierSubtitle]
 *
 * Format (score):
 *   📊 [nameKo] = [score]점  ([probabilityPct]%)
 *   - 해석: [labelKo]
 *
 * Per ingo_clinical spec §2.2: no action verbs, no "권고/시행/처방" text.
 */

import type { CalcDef, CalcInputs, CalcResult } from '@/features/calc/types';
import type { ScoreDef, ScoreResult } from '@/features/score/types';
import {
  newCaseNoteId,
  type CaseLink,
  type CaseNote,
} from '@/stores/caseNotes';

// ---------------------------------------------------------------------------
// Calc prefill
// ---------------------------------------------------------------------------

export interface CalcPrefillData {
  id: string;
  title: string;
  body: string;
  links: CaseLink[];
  prefilledFrom: {
    kind: 'calc';
    code: string;
    resultText: string;
  };
}

/**
 * Build a new CaseNote payload pre-filled from a calculator result.
 * Returns null if result is null (no valid inputs yet).
 */
export function buildCalcMemoPrefill(
  def: CalcDef,
  inputs: CalcInputs,
  result: CalcResult,
): CalcPrefillData {
  // Input summary — skip empty/default-empty values
  const inputPairs = Object.entries(inputs)
    .filter(([, v]) => v !== '' && v !== undefined && v !== null)
    .map(([k, v]) => {
      const inputDef = def.inputs.find((i) => i.key === k);
      const label = inputDef?.labelKo ?? k;
      const unit = inputDef?.kind === 'number' ? (inputDef.unit ? ` ${inputDef.unit}` : '') : '';
      return `${label}=${v}${unit}`;
    })
    .join(', ');

  // Tier / interpretation line
  const tierParts = [result.tierLabelKo, result.tierSubtitle].filter(Boolean);
  const tierLine = tierParts.length > 0 ? `\n- 해석: ${tierParts.join(' · ')}` : '';

  const resultText = `${result.formatted} ${result.unit}`.trim();

  const body =
    `🧮 ${def.nameKo} = ${resultText}` +
    (inputPairs ? `\n- 입력: ${inputPairs}` : '') +
    tierLine +
    '\n\n';

  const id = newCaseNoteId();

  return {
    id,
    title: `${def.nameKo} 결과`,
    body,
    links: [
      {
        kind: 'calc',
        id: def.code,
        label: def.nameKo,
      },
    ],
    prefilledFrom: {
      kind: 'calc',
      code: def.code,
      resultText,
    },
  };
}

// ---------------------------------------------------------------------------
// Score prefill
// ---------------------------------------------------------------------------

export interface ScorePrefillData {
  id: string;
  title: string;
  body: string;
  links: CaseLink[];
  prefilledFrom: {
    kind: 'score';
    code: string;
    resultText: string;
  };
}

/**
 * Build a new CaseNote payload pre-filled from a score result.
 */
export function buildScoreMemoPrefill(
  def: ScoreDef,
  result: ScoreResult,
): ScorePrefillData {
  const probLine =
    typeof result.probabilityPct === 'number' ? ` (${result.probabilityPct}%)` : '';
  const resultText = `${result.score}점${probLine}`;

  const body =
    `📊 ${def.nameKo} = ${resultText}\n` +
    `- 해석: ${result.labelKo}\n\n`;

  const id = newCaseNoteId();

  return {
    id,
    title: `${def.nameKo} 결과`,
    body,
    links: [
      {
        kind: 'score',
        id: def.code,
        label: def.nameKo,
      },
    ],
    prefilledFrom: {
      kind: 'score',
      code: def.code,
      resultText,
    },
  };
}

// ---------------------------------------------------------------------------
// Shared upsert helper
// ---------------------------------------------------------------------------

/**
 * Converts CalcPrefillData | ScorePrefillData into a partial CaseNote shape
 * suitable for useCaseNotesStore.upsert().
 */
export function prefillToNote(
  data: CalcPrefillData | ScorePrefillData,
): Omit<CaseNote, 'createdAt' | 'updatedAt'> {
  return {
    id: data.id,
    title: data.title,
    body: data.body,
    links: data.links,
    prefilledFrom: data.prefilledFrom,
    caseAlias: undefined,
    specialty: undefined,
  };
}
