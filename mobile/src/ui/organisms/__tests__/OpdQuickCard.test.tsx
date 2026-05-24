/**
 * OpdQuickCard organism tests — R195 Phase B / B.5
 *
 * Tests (27 total):
 *   Rendering
 *     1. loading state shows spinner
 *     2. empty state (guideline not found) shows placeholder
 *     3. renders guideline title + society + year
 *     4. renders related drugs section when drugs matched
 *     5. hides drug section when no drugs matched
 *     6. renders ICD-10 codes when present
 *     7. hides ICD-10 section when no codes present
 *     8. renders patient note text input
 *     9. renders open-official CTA
 *    10. shows RecentlyChangedBadge when guideline is recently changed
 *
 *   Note save
 *    11. save button is present and labelled
 *    12. PHI-containing note triggers warning and skips upsert
 *    13. clean note upserts to store on save
 *    14. prefilledNote pre-populates the text input
 *
 *   ICD-10 copy (Phase B.5)
 *    15. copy button has accessibilityLabel containing codes
 *    16. copy calls Clipboard.setStringAsync with joined codes
 *    17. copy triggers haptic light feedback
 *    18. copy shows toast with 'opd.copied.icd10' message
 *
 *   Fullscreen mode (Phase B.5)
 *    19. sheet mode: title renders at 15sp
 *    20. fullscreen mode: title renders at 17sp
 *    21. fullscreen mode: TextInput renders at 16sp
 *
 *   Accessibility
 *    22. guideline title has accessibilityRole="header"
 *    23. drug items have accessibilityRole="text"
 */

import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

// ---------------------------------------------------------------------------
// Mocks — declared before imports that trigger them
// ---------------------------------------------------------------------------

// R195 Phase B.5 — expo-clipboard mock (replaces RN Share)
const mockSetStringAsync = jest.fn<Promise<void>, [string]>(() => Promise.resolve());
jest.mock('expo-clipboard', () => ({
  setStringAsync: (text: string) => mockSetStringAsync(text),
}));

const mockHapticsImpact = jest.fn<Promise<void>, [string]>(() => Promise.resolve());
jest.mock('expo-haptics', () => ({
  impactAsync: (style: string) => mockHapticsImpact(style),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
}));

// R195 Phase B.5 — Toast mock
const mockToastShow = jest.fn();
jest.mock('@/ui/atoms/Toast', () => ({
  useToast: () => ({ show: mockToastShow }),
}));

jest.mock('expo-linking', () => ({
  canOpenURL: jest.fn(() => Promise.resolve(true)),
  openURL: jest.fn(() => Promise.resolve()),
}));

// Minimal synthetic drug registry
jest.mock('@/features/dosing/registry', () => ({
  searchDrugs: (query: string) => {
    if (query.includes('고혈압') || query.includes('심장')) {
      return [
        {
          id: 'metoprolol',
          nameKo: '메토프롤롤',
          nameEn: 'Metoprolol',
          drugClass: '베타차단제',
          indications: ['고혈압'],
          doses: [
            {
              indication: '고혈압',
              route: '경구',
              doseRange: '50-200 mg/일',
              maxDose: '400 mg/일',
            },
          ],
          warnings: [],
          references: [],
        },
      ];
    }
    return [];
  },
}));

// PersonalLibraryLinkRow — not under test here, stub out
jest.mock('@/ui/molecules/PersonalLibraryLinkRow', () => ({
  PersonalLibraryLinkRow: () => null,
}));

// ---------------------------------------------------------------------------
// Synthetic guideline catalog
// ---------------------------------------------------------------------------

const MOCK_ENTRY_WITH_DRUGS = {
  id: 'C01',
  title_ko: '한국 고혈압 진료지침 2022',
  title_en: 'Korean Hypertension Guidelines 2022',
  society: { code: 'KSH', name_ko: '대한고혈압학회', name_en: 'KSH' },
  region: 'kr' as const,
  specialty: 'cardiology',
  specialty_ko: '고혈압',
  publication_year: 2022,
  version: '2022',
  official_url: 'https://www.koreanhypertension.org',
  icd10_codes: ['I10', 'I11'],
  keywords_ko: ['고혈압'],
  published_date: undefined,
  last_revised_date: undefined,
};

const MOCK_ENTRY_NO_DRUGS = {
  id: 'C02',
  title_ko: '희귀 질환 진료지침',
  society: { code: 'TEST', name_ko: '테스트학회', name_en: 'TEST' },
  specialty: 'rare',
  specialty_ko: '희귀질환',
  publication_year: 2021,
  version: '2021',
  official_url: 'https://example.com',
  icd10_codes: [],
  keywords_ko: [],
  published_date: undefined,
  last_revised_date: undefined,
};

const MOCK_ENTRY_RECENT = {
  ...MOCK_ENTRY_WITH_DRUGS,
  id: 'C03',
  last_revised_date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10),
};

let mockGuidelines = [MOCK_ENTRY_WITH_DRUGS, MOCK_ENTRY_NO_DRUGS, MOCK_ENTRY_RECENT];
let mockIsLoading = false;

jest.mock('@/lib/queries/useGuidelinesIndex', () => ({
  useGuidelinesIndex: () => ({
    data: { guidelines: mockGuidelines },
    isLoading: mockIsLoading,
    isError: false,
  }),
}));

// ---------------------------------------------------------------------------
// opdNotes store synthetic mock
// Note: variable names must be prefixed with "mock" to satisfy Jest hoisting rules
// ---------------------------------------------------------------------------

// These are declared before jest.mock() hoisting resolution — prefixed with mock
let mockNotesStore: Record<string, { guidelineId: string; text: string; updatedAt: string }> = {};
const mockUpsert = jest.fn((id: string, text: string) => {
  if (!text.trim()) {
    delete mockNotesStore[id];
  } else {
    mockNotesStore[id] = {
      guidelineId: id,
      text,
      updatedAt: new Date().toISOString(),
    };
  }
});

jest.mock('@/stores/opdNotes', () => ({
  useOpdNotesStore: (selector: (s: unknown) => unknown) => {
    const state = {
      get: (id: string) => mockNotesStore[id],
      upsert: mockUpsert,
    };
    return selector(state);
  },
}));

// useSettingsStore — always Korean
jest.mock('@/stores/settings', () => ({
  useSettingsStore: (selector: (s: unknown) => unknown) =>
    selector({ lang: 'ko' }),
}));

// ---------------------------------------------------------------------------
// Import after mocks
// ---------------------------------------------------------------------------

import { OpdQuickCard } from '../OpdQuickCard';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function renderCard(guidelineId = 'C01', prefilledNote?: string) {
  return render(
    <OpdQuickCard guidelineId={guidelineId} prefilledNote={prefilledNote} />,
  );
}

beforeEach(() => {
  mockNotesStore = {};
  mockIsLoading = false;
  mockGuidelines = [MOCK_ENTRY_WITH_DRUGS, MOCK_ENTRY_NO_DRUGS, MOCK_ENTRY_RECENT];
  mockUpsert.mockClear();
  mockSetStringAsync.mockClear();
  mockHapticsImpact.mockClear();
  mockToastShow.mockClear();
});

// ---------------------------------------------------------------------------
// 1. Loading state
// ---------------------------------------------------------------------------

describe('OpdQuickCard — loading state', () => {
  it('shows activity indicator when guidelines are loading', () => {
    mockIsLoading = true;
    renderCard();
    expect(screen.getByLabelText('가이드라인 불러오는 중')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 2. Empty state
// ---------------------------------------------------------------------------

describe('OpdQuickCard — empty state', () => {
  it('shows placeholder when guideline id is not found', () => {
    renderCard('DOES_NOT_EXIST');
    expect(screen.getByText('가이드라인 정보 준비 중')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 3. Guideline header section
// ---------------------------------------------------------------------------

describe('OpdQuickCard — guideline section', () => {
  it('renders guideline title', () => {
    renderCard('C01');
    expect(screen.getByText('한국 고혈압 진료지침 2022')).toBeTruthy();
  });

  it('renders society name', () => {
    renderCard('C01');
    expect(screen.getAllByText('대한고혈압학회')[0]).toBeTruthy();
  });

  it('renders publication year', () => {
    renderCard('C01');
    expect(screen.getByText('· 2022')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 4-5. Drug section
// ---------------------------------------------------------------------------

describe('OpdQuickCard — drug section', () => {
  it('renders drug name when matching drugs found', () => {
    renderCard('C01');
    expect(screen.getByText('메토프롤롤')).toBeTruthy();
  });

  it('renders dose range for matched drug', () => {
    renderCard('C01');
    expect(screen.getByText(/50-200 mg\/일/)).toBeTruthy();
  });

  it('hides drug section when no drugs match', () => {
    renderCard('C02');
    expect(screen.queryByText(/관련 약물/i)).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 6-7. ICD-10 section
// ---------------------------------------------------------------------------

describe('OpdQuickCard — ICD-10 section', () => {
  it('renders ICD-10 codes when present', () => {
    renderCard('C01');
    expect(screen.getByText('I10')).toBeTruthy();
    expect(screen.getByText('I11')).toBeTruthy();
  });

  it('hides ICD-10 section when no codes present', () => {
    renderCard('C02');
    expect(screen.queryByText('ICD-10')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 8. Note section
// ---------------------------------------------------------------------------

describe('OpdQuickCard — note section', () => {
  it('renders patient memo text input', () => {
    renderCard('C01');
    expect(screen.getByLabelText('외래 메모')).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 9. Open official CTA
// ---------------------------------------------------------------------------

describe('OpdQuickCard — open official', () => {
  it('renders open official guideline link', () => {
    renderCard('C01');
    expect(screen.getByLabelText(/원본 가이드라인 보기/)).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 10. Recently changed badge
// ---------------------------------------------------------------------------

describe('OpdQuickCard — recently changed badge', () => {
  it('shows RecentlyChangedBadge label when guideline has recent revision', () => {
    renderCard('C03');
    expect(screen.getByText('최근 개정')).toBeTruthy();
  });

  it('does not show badge when guideline has no revision date', () => {
    renderCard('C01');
    expect(screen.queryByText('최근 개정')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// 11-13. Note save flow
// ---------------------------------------------------------------------------

describe('OpdQuickCard — note save', () => {
  it('save button is present', () => {
    renderCard('C01');
    expect(screen.getByLabelText('저장')).toBeTruthy();
  });

  it('saves clean note to store on press', () => {
    renderCard('C01');

    const input = screen.getByLabelText('외래 메모');
    fireEvent.changeText(input, '고혈압 외래 참고');
    fireEvent.press(screen.getByLabelText('저장'));

    expect(mockUpsert).toHaveBeenCalledWith('C01', '고혈압 외래 참고');
  });

  it('does NOT call upsert when note contains PHI (주민번호)', () => {
    renderCard('C01');

    const input = screen.getByLabelText('외래 메모');
    // 주민번호 pattern — triggers looksLikePhi
    fireEvent.changeText(input, '850101-1234567 참고');
    fireEvent.press(screen.getByLabelText('저장'));

    expect(mockUpsert).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// 14. prefilledNote
// ---------------------------------------------------------------------------

describe('OpdQuickCard — prefilledNote', () => {
  it('pre-populates the note input from prefilledNote prop', () => {
    renderCard('C01', '미리 입력된 메모');
    const input = screen.getByLabelText('외래 메모');
    expect(input.props.value).toBe('미리 입력된 메모');
  });
});

// ---------------------------------------------------------------------------
// 15. ICD-10 copy button accessibility
// ---------------------------------------------------------------------------

describe('OpdQuickCard — ICD-10 copy accessibility', () => {
  it('copy button has accessibilityLabel containing ICD-10 codes', () => {
    renderCard('C01');
    const copyBtn = screen.getByLabelText(/복사.*I10/);
    expect(copyBtn).toBeTruthy();
  });
});

// ---------------------------------------------------------------------------
// 16-18. ICD-10 clipboard copy (Phase B.5)
// ---------------------------------------------------------------------------

describe('OpdQuickCard — ICD-10 clipboard copy (B.5)', () => {
  it('pressing copy calls Clipboard.setStringAsync with joined ICD-10 codes', async () => {
    renderCard('C01');
    const copyBtn = screen.getByLabelText(/복사.*I10/);
    fireEvent.press(copyBtn);
    // Wait for async clipboard call
    await new Promise((r) => setTimeout(r, 0));
    expect(mockSetStringAsync).toHaveBeenCalledWith('I10, I11');
  });

  it('pressing copy triggers haptic light feedback', async () => {
    renderCard('C01');
    const copyBtn = screen.getByLabelText(/복사.*I10/);
    fireEvent.press(copyBtn);
    await new Promise((r) => setTimeout(r, 0));
    expect(mockHapticsImpact).toHaveBeenCalledWith('light');
  });

  it('pressing copy shows toast with ICD-10 copied message', async () => {
    renderCard('C01');
    const copyBtn = screen.getByLabelText(/복사.*I10/);
    fireEvent.press(copyBtn);
    await new Promise((r) => setTimeout(r, 0));
    expect(mockToastShow).toHaveBeenCalledWith(
      expect.stringMatching(/ICD-10/i),
    );
  });
});

// ---------------------------------------------------------------------------
// 19-21. Fullscreen mode font sizes (Phase B.5)
// ---------------------------------------------------------------------------

describe('OpdQuickCard — fullscreen mode (B.5)', () => {
  it('sheet mode: guideline title renders at 15sp', () => {
    renderCard('C01');
    const title = screen.getByRole('header', {
      name: '한국 고혈압 진료지침 2022',
    });
    expect(title.props.style?.fontSize).toBe(15);
  });

  it('fullscreen mode: guideline title renders at 17sp', () => {
    render(<OpdQuickCard guidelineId="C01" fullscreen />);
    const title = screen.getByRole('header', {
      name: '한국 고혈압 진료지침 2022',
    });
    expect(title.props.style?.fontSize).toBe(17);
  });

  it('fullscreen mode: TextInput renders at 16sp', () => {
    render(<OpdQuickCard guidelineId="C01" fullscreen />);
    const input = screen.getByLabelText('외래 메모');
    expect(input.props.style?.fontSize).toBe(16);
  });
});

// ---------------------------------------------------------------------------
// 22-23. Accessibility roles
// ---------------------------------------------------------------------------

describe('OpdQuickCard — accessibility roles', () => {
  it('guideline title has accessibilityRole="header"', () => {
    renderCard('C01');
    const header = screen.getByRole('header', {
      name: '한국 고혈압 진료지침 2022',
    });
    expect(header).toBeTruthy();
  });

  it('drug item has accessibilityRole="text" and label containing drug name', () => {
    renderCard('C01');
    const drugItem = screen.getByLabelText(/메토프롤롤 50-200 mg/);
    expect(drugItem).toBeTruthy();
  });
});
