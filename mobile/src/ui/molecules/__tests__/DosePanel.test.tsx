/**
 * DosePanel molecule tests — Round 167 Track C.
 *
 * Tests:
 *   1. weight/eGFR 미입력 시 안내 배너 + "입력" 버튼 표시
 *   2. 약물 검색 필터 — nameKo/nameEn 매칭
 *   3. 검색 결과 없음 상태
 *   4. calcResult 출력 — metformin + eGFR 입력 시 추정치 표시
 *   5. eGFR < 15 + 금기 → contraindicated 안전 분류 표시
 *   6. eGFR 15-30 → caution 안전 분류
 *   7. 분과 chip 선택 → 필터 전환
 *   8. 닫기 버튼 → onClose 호출
 *   9. disclaimer banner 항상 표시
 *  10. 카드 accessibilityRole="text" + accessibilityLabel
 *  11. department chip accessibilityState.selected 반영
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

// ---------------------------------------------------------------------------
// Mocks — declared before imports that use them
// ---------------------------------------------------------------------------

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

jest.mock('react-native/Libraries/Linking/Linking', () => ({
  openURL: jest.fn(() => Promise.resolve()),
}));

// Minimal synthetic registry — two drugs covering IM + ER dept keywords
jest.mock('@/features/dosing/registry', () => ({
  DOSING_REGISTRY: [
    {
      id: 'metformin',
      nameKo: '메트포르민',
      nameEn: 'Metformin',
      drugClass: '바이구아나이드계 혈당강하제',
      indications: ['제2형 당뇨병'],
      doses: [
        { indication: '제2형 당뇨병', route: '경구', doseRange: '500 mg BID' },
      ],
      renalAdjustment: 'eGFR < 30: 사용 금기.',
      warnings: ['젖산산증'],
      references: ['ADA 2024'],
    },
    {
      id: 'vancomycin',
      nameKo: '반코마이신',
      nameEn: 'Vancomycin',
      drugClass: '글라이코펩타이드계 항생제',
      indications: ['MRSA 감염'],
      doses: [
        { indication: 'MRSA', route: '정맥', doseRange: '15-20 mg/kg q8-12h' },
      ],
      renalAdjustment: 'eGFR < 30: 투여 간격 연장 필수.',
      warnings: ['신독성'],
      references: ['IDSA 2020'],
    },
  ],
}));

// Minimal synthetic CalcDef — metformin_renal only (eGFR-only input)
jest.mock('@/features/calc/drugDose', () => ({
  DRUG_DOSE_DEFS: [
    {
      code: 'metformin_renal',
      nameKo: 'Metformin 신기능별 용량',
      nameEn: 'Metformin Dose by Renal Function',
      category: 'drug_dosing',
      categoryKo: '약물·공식',
      description: 'eGFR 기반',
      formulaKo: '≥45: 표준 / <30: 사용 보류',
      source: 'FDA',
      reviewedAt: null,
      references: [],
      inputs: [{ kind: 'number', key: 'egfr', labelKo: 'eGFR', unit: 'mL/min', min: 5, max: 200 }],
      compute: (inputs: Record<string, string | number>) => {
        const egfr = Number(inputs['egfr']);
        if (!Number.isFinite(egfr)) return null;
        if (egfr < 30) {
          return {
            value: 0,
            formatted: '—',
            unit: 'mg/일',
            tierLabelKo: '사용 보류',
            tierSubtitle: `eGFR ${egfr}`,
            tierSeverity: 'high',
          };
        }
        return {
          value: 2000,
          formatted: '2000',
          unit: 'mg/일',
          tierLabelKo: '정상 신기능',
          tierSubtitle: `eGFR ${egfr}`,
          tierSeverity: 'normal',
        };
      },
    },
  ],
}));

// Eyebrow atom stub
jest.mock('@/ui/atoms/Eyebrow', () => ({
  Eyebrow: ({ children }: { children: React.ReactNode }) => {
    const { Text } = require('react-native');
    return <Text testID="eyebrow">{children}</Text>;
  },
}));

// ---------------------------------------------------------------------------
// Import component after mocks
// ---------------------------------------------------------------------------

import { DosePanel } from '../DosePanel';

// ---------------------------------------------------------------------------
// Shared base props
// ---------------------------------------------------------------------------

const BASE_PROPS = {
  visible: true,
  onClose: jest.fn(),
};

beforeEach(() => {
  jest.clearAllMocks();
});

// ---------------------------------------------------------------------------
// 1. weight/eGFR 미입력 시 안내 + 입력 버튼
// ---------------------------------------------------------------------------

describe('DosePanel — missing params state', () => {
  it('shows missing-params banner when neither weightKg nor eGFR is provided', () => {
    render(<DosePanel {...BASE_PROPS} />);
    expect(
      screen.getByText(/체중·eGFR 미입력 — 가이드라인 기준 범위만 출력됩니다/),
    ).toBeTruthy();
  });

  it('shows "입력" button when onRequestPatientEdit is provided', () => {
    render(<DosePanel {...BASE_PROPS} onRequestPatientEdit={jest.fn()} />);
    expect(screen.getByLabelText('환자 정보 입력하기')).toBeTruthy();
  });

  it('does NOT show missing-params banner when eGFR is provided', () => {
    render(<DosePanel {...BASE_PROPS} eGFR={65} />);
    expect(screen.queryByText(/체중·eGFR 미입력/)).toBeNull();
  });

  it('does NOT show missing-params banner when weightKg is provided', () => {
    render(<DosePanel {...BASE_PROPS} weightKg={70} />);
    expect(screen.queryByText(/체중·eGFR 미입력/)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 2. 약물 검색 필터 — nameKo/nameEn 매칭
// ---------------------------------------------------------------------------

describe('DosePanel — search filter', () => {
  it('shows all drugs when query is empty', () => {
    render(<DosePanel {...BASE_PROPS} />);
    expect(screen.getByText('메트포르민')).toBeTruthy();
    expect(screen.getByText('반코마이신')).toBeTruthy();
  });

  it('filters to matching drug by Korean name', () => {
    render(<DosePanel {...BASE_PROPS} />);
    fireEvent.changeText(screen.getByLabelText('약물 검색 입력'), '메트포르민');
    expect(screen.getByText('메트포르민')).toBeTruthy();
    expect(screen.queryByText('반코마이신')).toBeNull();
  });

  it('filters to matching drug by English name (case-insensitive)', () => {
    render(<DosePanel {...BASE_PROPS} />);
    fireEvent.changeText(screen.getByLabelText('약물 검색 입력'), 'vancomycin');
    expect(screen.getByText('반코마이신')).toBeTruthy();
    expect(screen.queryByText('메트포르민')).toBeNull();
  });

  it('filters by drugClass keyword', () => {
    render(<DosePanel {...BASE_PROPS} />);
    fireEvent.changeText(screen.getByLabelText('약물 검색 입력'), '항생제');
    expect(screen.getByText('반코마이신')).toBeTruthy();
    expect(screen.queryByText('메트포르민')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 3. 검색 결과 없음
// ---------------------------------------------------------------------------

describe('DosePanel — empty search results', () => {
  it('shows empty-state guidance text when no drug matches the query', () => {
    render(<DosePanel {...BASE_PROPS} />);
    fireEvent.changeText(screen.getByLabelText('약물 검색 입력'), '존재하지않는약물xyz');
    // Eyebrow shows "검색 결과 없음" and empty-state body shows guidance
    expect(screen.getByText(/다른 약물 이름 또는 분류어로 검색하세요/)).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 4. calcResult 출력 — metformin + eGFR 입력 시 추정치 표시
// ---------------------------------------------------------------------------

describe('DosePanel — calcResult display', () => {
  it('shows computed dose estimate for metformin when eGFR ≥ 30', () => {
    render(<DosePanel {...BASE_PROPS} eGFR={65} />);
    expect(screen.getByText('2000')).toBeTruthy();
    expect(screen.getByText('정상 신기능')).toBeTruthy();
  });

  it('shows "사용 보류" tier when eGFR < 30 for metformin', () => {
    render(<DosePanel {...BASE_PROPS} eGFR={20} />);
    expect(screen.getByText('사용 보류')).toBeTruthy();
  });

  it('shows "참고용 추정치" disclaimer under calc result', () => {
    render(<DosePanel {...BASE_PROPS} eGFR={65} />);
    expect(screen.getByText(/참고용 추정치/)).toBeTruthy();
  });

  it('does NOT show calc result when no eGFR or weightKg are provided', () => {
    render(<DosePanel {...BASE_PROPS} />);
    expect(screen.queryByText('2000')).toBeNull();
    expect(screen.queryByText('정상 신기능')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 5. eGFR < 15 + 금기 → contraindicated safety pill
// ---------------------------------------------------------------------------

describe('DosePanel — contraindicated safety level', () => {
  it('renders "금기 가능" safety label when eGFR < 15 and drug has 금기 in renalAdjustment', () => {
    render(<DosePanel {...BASE_PROPS} eGFR={10} />);
    // getSafetyLevel: '금기' in renalAdjustment AND eGFR < 15 → 'contraindicated'
    // metformin.renalAdjustment = 'eGFR < 30: 사용 금기.'
    const pills = screen.getAllByLabelText(/안전 분류/);
    const labels = pills.map((el) => el.props.accessibilityLabel as string);
    expect(labels.some((l) => l.includes('금기 가능'))).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 6. eGFR 15-30 → caution safety pill
// ---------------------------------------------------------------------------

describe('DosePanel — caution safety level', () => {
  it('renders "주의" safety label for eGFR between 15 and 30', () => {
    render(<DosePanel {...BASE_PROPS} eGFR={25} />);
    const pills = screen.getAllByLabelText(/안전 분류/);
    const labels = pills.map((el) => el.props.accessibilityLabel as string);
    expect(labels.some((l) => l.includes('주의'))).toBe(true);
  });

  it('renders "참고" safety label when eGFR is normal (≥ 30)', () => {
    render(<DosePanel {...BASE_PROPS} eGFR={80} />);
    const pills = screen.getAllByLabelText(/안전 분류/);
    const labels = pills.map((el) => el.props.accessibilityLabel as string);
    expect(labels.every((l) => l.includes('참고'))).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// 7. 분과 chip 선택 → 필터 전환
// ---------------------------------------------------------------------------

describe('DosePanel — department chip filter', () => {
  it('shows only ER drugs when 응급 chip is selected', () => {
    render(<DosePanel {...BASE_PROPS} />);
    fireEvent.press(screen.getByLabelText('응급 분과 필터'));
    // vancomycin drugClass '글라이코펩타이드' matches ER keyword list
    expect(screen.getByText('반코마이신')).toBeTruthy();
    // metformin does not match ER keywords
    expect(screen.queryByText('메트포르민')).toBeNull();
  });

  it('shows all drugs again when 전체 chip is re-selected', () => {
    render(<DosePanel {...BASE_PROPS} />);
    fireEvent.press(screen.getByLabelText('응급 분과 필터'));
    fireEvent.press(screen.getByLabelText('전체 분과 필터'));
    expect(screen.getByText('메트포르민')).toBeTruthy();
    expect(screen.getByText('반코마이신')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 8. 닫기 버튼 → onClose 호출
// ---------------------------------------------------------------------------

describe('DosePanel — close interactions', () => {
  it('calls onClose when the X close button is pressed', () => {
    const onClose = jest.fn();
    render(<DosePanel {...BASE_PROPS} onClose={onClose} />);
    const closeButtons = screen.getAllByLabelText('약물 dose 패널 닫기');
    // First match is the X button (backdrop is second)
    fireEvent.press(closeButtons[0]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

// ---------------------------------------------------------------------------
// 9. Disclaimer banner 항상 표시
// ---------------------------------------------------------------------------

describe('DosePanel — disclaimer banner', () => {
  it('always shows disclaimer text regardless of patient params', () => {
    render(<DosePanel {...BASE_PROPS} />);
    expect(screen.getByText(/임상 판단은 의료진의 책임/)).toBeTruthy();
  });

  it('shows "dose 는 참고용 출력" in disclaimer', () => {
    render(<DosePanel {...BASE_PROPS} />);
    expect(screen.getByText(/dose 는 참고용 출력/)).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 10. accessibilityRole="text" + accessibilityLabel on drug cards
// ---------------------------------------------------------------------------

describe('DosePanel — card accessibility', () => {
  it('drug card has descriptive accessibilityLabel', () => {
    render(<DosePanel {...BASE_PROPS} />);
    expect(
      screen.getByLabelText('메트포르민 약물 dose 참고 정보'),
    ).toBeTruthy();
    expect(
      screen.getByLabelText('반코마이신 약물 dose 참고 정보'),
    ).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 11. department chip accessibilityState.selected
// ---------------------------------------------------------------------------

describe('DosePanel — chip accessibilityState', () => {
  it('전체 chip has selected=true by default', () => {
    render(<DosePanel {...BASE_PROPS} />);
    const allChip = screen.getByLabelText('전체 분과 필터');
    expect(allChip.props.accessibilityState?.selected).toBe(true);
  });

  it('selected chip updates when a different chip is pressed', () => {
    render(<DosePanel {...BASE_PROPS} />);
    fireEvent.press(screen.getByLabelText('내과 분과 필터'));
    const imChip = screen.getByLabelText('내과 분과 필터');
    expect(imChip.props.accessibilityState?.selected).toBe(true);
    const allChip = screen.getByLabelText('전체 분과 필터');
    expect(allChip.props.accessibilityState?.selected).toBe(false);
  });
});
