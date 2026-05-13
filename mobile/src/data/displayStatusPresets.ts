/**
 * Round 160 — displayStatus preset 카테고리 시스템
 * Round 165 — scoresByOption 매핑 추가 (분과별 임상 점수 panel)
 *
 * 페르소나 검증 결과 (ER 인턴 / R2 신장 / R4 외과):
 *   - ER: ESI triage tier (1-5) 이 일상 분류 기준.
 *   - 외과: pre-op / OR / post-op 단계 추적이 핵심.
 *   - 신장: 투석 day 사이클이 환자 분류 기준.
 *   일반 4-chip (신환/TODO/중환자/퇴원) 이 맞지 않는다는 일관된 보고.
 *
 * 설계 원칙:
 *   - RoundsPatient.displayStatus: string 은 그대로 유지 (flexible string).
 *   - preset 은 UI 레이어 설정 — 저장된 값에 영향 없음.
 *   - 기존 값 ('신환', 'TODO', '중환자', '퇴원') 은 general preset 에서 그대로 사용.
 *   - 다른 preset 으로 전환 시 기존 환자의 status string 은 보존, sort priority 만 변경.
 *
 * F250: 옵션 라벨에 액션 동사 금지.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type DisplayStatusPresetId = 'general' | 'er' | 'surgery' | 'dialysis';

/**
 * Round 165 — 분과별 옵션에 매핑되는 임상 점수 참조 (표시용 슬림 구조).
 * 상세 정보는 clinicalScores.ts 의 getClinicalScore(id) 로 런타임 조회.
 */
export interface ScoreReference {
  /** clinicalScores.ts ClinicalScoreId 와 동일한 값 */
  id: string;
  /** 한국어 점수 이름 — 빠른 렌더링용 캐시 */
  nameKo: string;
}

export interface DisplayStatusPreset {
  /** Unique identifier — stored in settings. */
  id: DisplayStatusPresetId;
  /** 사용자에게 표시되는 이름 (한국어). */
  label: string;
  /** 선택 화면에서 표시되는 설명. */
  description: string;
  /** 필터 chip 및 분류 picker 에 표시되는 옵션 목록 (순서 = 표시 순서). */
  options: string[];
  /**
   * 각 옵션 → sort 우선순위 (낮을수록 리스트 상단).
   * 모든 options 키가 포함되어야 함.
   * preset 에 없는 legacy 값은 fallback priority (999) 를 받아 리스트 하단 배치.
   */
  priority: Record<string, number>;
  /**
   * Round 165 — 옵션 별 매핑된 임상 점수 참조 목록 (info-only, F250).
   * 없는 옵션 key 는 빈 배열로 처리. scoresByOption 자체가 undefined 이면
   * ScorePanel 이 "이 분류에 매핑된 점수가 없습니다" 표시.
   */
  scoresByOption?: Record<string, ScoreReference[]>;
}

// ---------------------------------------------------------------------------
// Preset definitions
// ---------------------------------------------------------------------------

export const PRESETS: Record<DisplayStatusPresetId, DisplayStatusPreset> = {
  /**
   * 일반 내과 병동 — R157 에서 이미 사용된 분류 체계 그대로.
   * 중환자(0) → 신환(1) → TODO(2) → 퇴원(3)
   */
  general: {
    id: 'general',
    label: '일반 병동',
    description: '신환 / TODO / 중환자 / 퇴원 — 내과 일반 병동 기본 분류',
    options: ['신환', 'TODO', '중환자', '퇴원'],
    priority: {
      '중환자': 0,
      '신환':   1,
      'TODO':   2,
      '퇴원':   3,
    },
    scoresByOption: {
      '신환':  [],
      'TODO':  [],
      '중환자': [
        { id: 'qsofa',  nameKo: 'qSOFA' },
        { id: 'news2',  nameKo: 'NEWS2' },
      ],
      '퇴원':  [],
    },
  },

  /**
   * 응급실 — ESI (Emergency Severity Index) 1-5 tier 기반.
   * ESI 1 (최중증) 이 최우선 정렬.
   */
  er: {
    id: 'er',
    label: '응급실 (ESI)',
    description: 'ESI 1~5 분류 — 응급실 triage tier 기반',
    options: ['ESI 1', 'ESI 2', 'ESI 3', 'ESI 4', 'ESI 5'],
    priority: {
      'ESI 1': 0,
      'ESI 2': 1,
      'ESI 3': 2,
      'ESI 4': 3,
      'ESI 5': 4,
    },
    scoresByOption: {
      'ESI 1': [],
      'ESI 2': [
        { id: 'qsofa',  nameKo: 'qSOFA' },
        { id: 'nihss',  nameKo: 'NIHSS' },
      ],
      'ESI 3': [
        { id: 'wells-dvt', nameKo: 'Wells DVT/PE 점수' },
        { id: 'curb-65',   nameKo: 'CURB-65' },
      ],
      'ESI 4': [],
      'ESI 5': [],
    },
  },

  /**
   * 외과 병동 — 수술 전/중/후 단계 추적.
   * pre-op(0) → OR(1) → POD 1~3(2-4) → 퇴원 준비(5)
   */
  surgery: {
    id: 'surgery',
    label: '외과 병동',
    description: 'pre-op / OR / POD 단계 — 외과 수술 전후 관리',
    options: ['pre-op', 'OR', 'POD 1', 'POD 2', 'POD 3', '퇴원 준비'],
    priority: {
      'pre-op':   0,
      'OR':       1,
      'POD 1':    2,
      'POD 2':    3,
      'POD 3':    4,
      '퇴원 준비': 5,
    },
    scoresByOption: {
      'pre-op': [
        { id: 'asa-ps',    nameKo: 'ASA 신체등급' },
        { id: 'stop-bang', nameKo: 'STOP-BANG' },
        { id: 'rcri',      nameKo: 'RCRI' },
      ],
      'OR':      [],
      'POD 1':   [
        { id: 'ponv-risk', nameKo: 'PONV 위험도 (Apfel)' },
      ],
      'POD 2':      [],
      'POD 3':      [],
      '퇴원 준비':  [],
    },
  },

  /**
   * 신장 내과 — 투석 스케줄 (MWF/TTS) 기반.
   * HD day 1(0) → HD day 2(1) → HD day 3(2) → MWF(3) → TTS(4) → 비투석(5)
   */
  dialysis: {
    id: 'dialysis',
    label: '신장·투석',
    description: 'HD day 1/2/3 · MWF · TTS — 투석 스케줄 기반 분류',
    options: ['HD day 1', 'HD day 2', 'HD day 3', 'MWF', 'TTS', '비투석'],
    priority: {
      'HD day 1': 0,
      'HD day 2': 1,
      'HD day 3': 2,
      'MWF':      3,
      'TTS':      4,
      '비투석':   5,
    },
    scoresByOption: {
      'HD day 1': [
        { id: 'kdigo-aki', nameKo: 'KDIGO AKI 병기' },
      ],
      'HD day 2': [
        { id: 'ktv', nameKo: 'Kt/V (투석 충분도)' },
      ],
      'HD day 3': [],
      'MWF':      [],
      'TTS':      [],
      '비투석':   [],
    },
  },
};

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const DEFAULT_PRESET: DisplayStatusPresetId = 'general';

/**
 * Fallback sort priority for status values not present in the active preset.
 * Legacy values (e.g. '신환' when using er preset) sort to the bottom.
 */
export const FALLBACK_PRIORITY = 999;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * 활성 preset 에서 status 의 sort priority 를 반환.
 * preset 에 없는 legacy 값 → FALLBACK_PRIORITY (리스트 하단).
 */
export function getStatusPriority(
  status: string | undefined,
  preset: DisplayStatusPreset,
): number {
  if (!status) return FALLBACK_PRIORITY;
  return preset.priority[status] ?? FALLBACK_PRIORITY;
}

/**
 * 현재 preset 에 status 값이 포함되어 있는지 확인.
 * 없으면 graceful degradation — 그대로 표시하되 sort 만 하단.
 */
export function isStatusInPreset(
  status: string | undefined,
  preset: DisplayStatusPreset,
): boolean {
  if (!status) return false;
  return preset.options.includes(status);
}

/**
 * preset ID → DisplayStatusPreset. 알 수 없는 ID 는 general fallback.
 */
export function getPreset(id: DisplayStatusPresetId | string): DisplayStatusPreset {
  return PRESETS[id as DisplayStatusPresetId] ?? PRESETS.general;
}
