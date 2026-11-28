import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Text } from 'react-native';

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
    // 칩 표시는 MM/DD(요일) 만 — dateYmd 파생값 외 PHI 노출 0.
    expect(screen.getByText('06/15(월)')).toBeTruthy();
    expect(screen.getByText('06/22(월)')).toBeTruthy();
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

  it('칩 라벨은 요일을 포함한다(MM/DD(요일))', () => {
    render(
      <RosterPasteSheet visible onConfirm={jest.fn()} onClose={jest.fn()} />,
    );
    fireEvent.changeText(screen.getByTestId(`${TID}-input`), TWO_FUTURE);

    // 칩 노드의 텍스트가 'MM/DD(' + 한 글자 요일 + ')' 구조인지 검증.
    const chip = screen.getByTestId(`${TID}-chip-2099-06-15`);
    const label = chip.findByType(Text).props.children as string;
    expect(typeof label).toBe('string');
    expect(label).toMatch(/^06\/15\([일월화수목금토]\)$/);
  });

  it('칩은 시간순(dateYmd 오름차순)으로 렌더된다', () => {
    render(
      <RosterPasteSheet visible onConfirm={jest.fn()} onClose={jest.fn()} />,
    );
    // 역순으로 붙여넣어도 06-15 칩이 06-22 칩보다 먼저 나타나야 한다.
    fireEvent.changeText(
      screen.getByTestId(`${TID}-input`),
      '2099-06-22 당직\n2099-06-15 당직',
    );

    const chips = screen
      .getAllByTestId(/-chip-2099-06-/)
      .map((node) => node.props.testID as string);
    const idx15 = chips.indexOf(`${TID}-chip-2099-06-15`);
    const idx22 = chips.indexOf(`${TID}-chip-2099-06-22`);
    expect(idx15).toBeGreaterThanOrEqual(0);
    expect(idx22).toBeGreaterThanOrEqual(0);
    expect(idx15).toBeLessThan(idx22);
  });

  it('전체 토글: 전체 해제 → 확정 비활성, 다시 전체 선택 → 재활성', () => {
    render(
      <RosterPasteSheet visible onConfirm={jest.fn()} onClose={jest.fn()} />,
    );
    fireEvent.changeText(screen.getByTestId(`${TID}-input`), TWO_FUTURE);

    const toggle = screen.getByTestId(`${TID}-bulk-toggle`);
    // 초기엔 전부 선택 → "전체 해제" 노출.
    expect(screen.getByText(t(lang(), 'rosterpaste.deselectall'))).toBeTruthy();

    // 전체 해제 → 모두 제외 → 확정 disabled.
    fireEvent.press(toggle);
    expect(
      screen.getByTestId(`${TID}-confirm`).props.accessibilityState?.disabled,
    ).toBe(true);
    // 이제 "전체 선택" 으로 라벨 전환.
    expect(screen.getByText(t(lang(), 'rosterpaste.selectall'))).toBeTruthy();

    // 전체 선택 → 제외 비움 → 확정 재활성 + 전체 카운트 복귀.
    fireEvent.press(screen.getByTestId(`${TID}-bulk-toggle`));
    expect(
      screen.getByTestId(`${TID}-confirm`).props.accessibilityState?.disabled,
    ).toBe(false);
    expect(screen.getByText(confirmLabel(2))).toBeTruthy();
  });

  it('전체 토글은 칩이 1개 이하면 렌더되지 않는다', () => {
    render(
      <RosterPasteSheet visible onConfirm={jest.fn()} onClose={jest.fn()} />,
    );
    // 날짜 1개만 → 토글 없음.
    fireEvent.changeText(screen.getByTestId(`${TID}-input`), '2099-06-15 당직');
    expect(screen.getByTestId(`${TID}-chip-2099-06-15`)).toBeTruthy();
    expect(screen.queryByTestId(`${TID}-bulk-toggle`)).toBeNull();
  });
});
