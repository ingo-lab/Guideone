import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { RosterPasteSheet } from '../RosterPasteSheet';

/**
 * 두 미래 ISO 날짜(고정) — now 모킹 없이 항상 미래라 결정적.
 * 칩/라벨 어디에도 이름·PHI 토큰이 새지 않는 점도 함께 검증한다.
 */
const TWO_FUTURE = '2099-06-15 당직\n2099-06-22 당직';

const TID = 'home-roster-paste-sheet';

function lang() {
  return useSettingsStore.getState().lang;
}

/** 컴포넌트와 동일 규칙으로 기대 카운트 문자열 생성(키 부재/존재 모두 견딤). */
function foundLabel(count: number): string {
  return t(lang(), 'rosterpaste.found').replace('{count}', String(count));
}
function confirmLabel(count: number): string {
  return t(lang(), 'rosterpaste.confirm').replace('{count}', String(count));
}

describe('RosterPasteSheet', () => {
  it('visible=false → null 렌더', () => {
    render(
      <RosterPasteSheet
        visible={false}
        onConfirm={jest.fn()}
        onClose={jest.fn()}
      />,
    );
    expect(screen.queryByTestId(TID)).toBeNull();
  });

  it('미래 ISO 날짜 2개 붙여넣기 → 미리보기 "찾은 당직 2개"', () => {
    render(
      <RosterPasteSheet visible onConfirm={jest.fn()} onClose={jest.fn()} />,
    );
    fireEvent.changeText(screen.getByTestId(`${TID}-input`), TWO_FUTURE);

    // 칩 2개(=날짜별 testID)와 카운트 라벨이 함께 보인다.
    expect(screen.getByTestId(`${TID}-chip-2099-06-15`)).toBeTruthy();
    expect(screen.getByTestId(`${TID}-chip-2099-06-22`)).toBeTruthy();
    expect(screen.getByText(foundLabel(2))).toBeTruthy();
    // 칩 표시는 MM/DD 만 — dateYmd 외 PHI 노출 0.
    expect(screen.getByText('06/15')).toBeTruthy();
    expect(screen.getByText('06/22')).toBeTruthy();
  });

  it('확정 버튼: 빈 입력=비활성, 유효 붙여넣기 후 활성', () => {
    render(
      <RosterPasteSheet visible onConfirm={jest.fn()} onClose={jest.fn()} />,
    );
    const confirm = screen.getByTestId(`${TID}-confirm`);
    // 빈 입력 → selected 0 → disabled
    expect(confirm.props.accessibilityState?.disabled).toBe(true);

    fireEvent.changeText(screen.getByTestId(`${TID}-input`), TWO_FUTURE);
    expect(
      screen.getByTestId(`${TID}-confirm`).props.accessibilityState?.disabled,
    ).toBe(false);
  });

  it('날짜 칩 탭 → 제외되어 확정 카운트 감소', () => {
    render(
      <RosterPasteSheet visible onConfirm={jest.fn()} onClose={jest.fn()} />,
    );
    fireEvent.changeText(screen.getByTestId(`${TID}-input`), TWO_FUTURE);
    expect(screen.getByText(confirmLabel(2))).toBeTruthy();

    fireEvent.press(screen.getByTestId(`${TID}-chip-2099-06-15`));
    expect(screen.getByText(confirmLabel(1))).toBeTruthy();
    // 재탭하면 다시 포함 → 2
    fireEvent.press(screen.getByTestId(`${TID}-chip-2099-06-15`));
    expect(screen.getByText(confirmLabel(2))).toBeTruthy();
  });

  it('확정 → onConfirm(선택된 ParsedDuty[]) · 취소 → onClose', () => {
    const onConfirm = jest.fn();
    const onClose = jest.fn();
    render(
      <RosterPasteSheet visible onConfirm={onConfirm} onClose={onClose} />,
    );
    fireEvent.changeText(screen.getByTestId(`${TID}-input`), TWO_FUTURE);

    // 한 칩 제외 후 확정 → 남은 1건만 전달
    fireEvent.press(screen.getByTestId(`${TID}-chip-2099-06-15`));
    fireEvent.press(screen.getByTestId(`${TID}-confirm`));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onConfirm).toHaveBeenCalledWith([
      { dateYmd: '2099-06-22', label: '당직' },
    ]);

    fireEvent.press(screen.getByTestId(`${TID}-cancel`));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('프라이버시 안심 1줄은 visible 일 때 항상 노출', () => {
    render(
      <RosterPasteSheet visible onConfirm={jest.fn()} onClose={jest.fn()} />,
    );
    // 입력 전에도 보인다(채택 레버).
    expect(screen.getByTestId(`${TID}-privacy`)).toBeTruthy();
    expect(screen.getByText(t(lang(), 'rosterpaste.privacy'))).toBeTruthy();
  });
});
