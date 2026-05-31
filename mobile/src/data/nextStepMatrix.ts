/**
 * nextStepMatrix.ts — segment × 맥락 → 다음 한 걸음[].
 *
 * 제약(spec §8):
 *   - 본문 0byte: 라벨은 짧은 명사구만(가이드라인 본문/문장 X).
 *   - F250: 행위동사(처방/투여/권고/시행/처치) 0.
 *   - 라우트 키는 기존 expo-router path 재사용(routeLabels 와 정합).
 *
 * 데이터 품질이 안내판 성패(spec §9-1). 종이테스트 결과로 재큐레이션 가능 —
 * 구조/셀렉터는 데이터가 바뀌어도 유효.
 */
import type { Segment } from '@/stores/auth';
import type { ContextMode } from '@/lib/clinicalContext';

export interface NextStep {
  key: string;   // expo-router route (예: '/cards/antibiotics')
  label: string; // 명사형 한국어, ≤20자, 행위동사 0
  hint?: string; // 보조 한 줄(명사형)
}

type ModeMap = Record<ContextMode, NextStep[]>;

/** segment 미정의 맥락의 안전한 기본값 — 모든 mode 커버 필수. */
export const DEFAULT_NEXT_STEPS: ModeMap = {
  oncall: [
    { key: '/cards/night-mode', label: '당직 모드' },
    { key: '/cards/antibiotics', label: '경험적 항생제 참고' },
    { key: '/cards/handoff', label: '인계 체크리스트' },
    { key: '/scores', label: '점수 계산' },
  ],
  rounds: [
    { key: '/cards/round-prep', label: '회진 프렙' },
    { key: '/guidelines', label: '가이드라인' },
    { key: '/cards/lab-values', label: '검사 수치 해석' },
    { key: '/notes', label: '노트' },
  ],
  opd: [
    { key: '/guidelines', label: '가이드라인' },
    { key: '/cards/drug-interactions', label: '약물 상호작용' },
    { key: '/scores', label: '점수 계산' },
    { key: '/cards/patient-explain', label: '환자 설명 카드' },
  ],
  study: [
    { key: '/cards/physical-exam', label: '신체 진찰 가이드' },
    { key: '/cards/osce', label: 'OSCE/CPX 준비' },
    { key: '/guidelines', label: '가이드라인' },
    { key: '/notes', label: '학습 노트' },
  ],
  research: [
    { key: '/research', label: '연구' },
    { key: '/cards/papers', label: '이번 주 논문' },
    { key: '/cards/journal-club', label: '저널클럽' },
    { key: '/guidelines', label: '가이드라인' },
  ],
};

/**
 * segment 별 override. 비어있는 mode 는 DEFAULT 로 fallback(셀렉터에서 병합).
 * 초기 큐레이션은 핵심 3직군만 — 나머지는 DEFAULT 사용, 종이테스트 후 확장.
 */
export const NEXT_STEP_MATRIX: Partial<Record<Segment, Partial<ModeMap>>> = {
  r2: {
    oncall: [
      { key: '/cards/night-mode', label: '당직 모드' },
      { key: '/cards/antibiotics', label: '경험적 항생제 참고' },
      { key: '/cards/handoff', label: '인계 체크리스트' },
      { key: '/scores', label: '점수 계산', hint: '자주 쓰는 점수' },
    ],
  },
  intern: {
    oncall: [
      { key: '/cards/handoff', label: '인계 체크리스트' },
      { key: '/cards/night-mode', label: '당직 모드' },
      { key: '/cards/lab-values', label: '검사 수치 해석' },
      { key: '/cards/antibiotics', label: '경험적 항생제 참고' },
    ],
  },
  student: {
    study: [
      { key: '/cards/osce', label: 'OSCE/CPX 준비' },
      { key: '/cards/physical-exam', label: '신체 진찰 가이드' },
      { key: '/cards/medical-records', label: '의무기록 작성 가이드' },
      { key: '/guidelines', label: '가이드라인' },
    ],
  },
};
