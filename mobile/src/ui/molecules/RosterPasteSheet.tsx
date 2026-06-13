/**
 * RosterPasteSheet — "근무표 붙여넣기" 바텀시트 (PG02 도달률 wedge).
 *
 * 사용자가 당직표 자유 텍스트를 붙여넣으면 → parseRosterPaste(순수 파서)가 추출한
 * 당직 날짜를 칩으로 미리보기 → 솎아낸 뒤 확정하면 onConfirm 으로 넘긴다.
 * 파서는 별도 모듈(parseRosterPaste.ts) 소유 — 여기서는 import 해서 live preview 만.
 *
 * 바텀시트 구조(Modal + backdrop Pressable + rounded-t 시트)는 CardLongPressPreview(R129)
 * 패턴을 미러. 토큰 클래스/다크모드는 ShiftSetupHint(SS01) 컨벤션을 따른다.
 *
 * 가드:
 * - PHI 0: 화면에 노출하는 건 dateYmd 와 고정 라벨('당직')뿐. 붙여넣은 이름·차트·전화
 *   토큰은 절대 렌더하지 않는다(파서가 이미 폐기, 컴포넌트는 dateYmd 만 다룸).
 * - SaMD/F250: 명사형 only. 액션 동사(처방/권고/시행/투여/처치) 0.
 * - 디자인 토큰 only(raw hex 0) + 모든 표면 다크모드 페어.
 * - 불변 상태(new Set/spread). 부수효과는 onConfirm/onClose 로만.
 */
import { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  parseRosterPaste,
  weekdayLabelKo,
  type ParsedDuty,
} from '@/features/shiftState/parseRosterPaste';
import { useReduceMotion } from '@/hooks/useReduceMotion';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

export interface RosterPasteSheetProps {
  visible: boolean;
  /** 사용자가 솎아내고 남긴(=제외하지 않은) 당직만 전달. */
  onConfirm: (duties: readonly ParsedDuty[]) => void;
  onClose: () => void;
  /** parseRosterPaste 의 이름-스코프 매칭에 그대로 전달. */
  myName?: string | null;
  testID?: string;
}

/** dateYmd('YYYY-MM-DD') → 칩 표시용 'MM/DD'. */
function toChipLabel(dateYmd: string): string {
  return dateYmd.slice(5).replace('-', '/');
}

/**
 * dateYmd → 칩 전체 라벨 'MM/DD(요일)'(예: '6/15(월)'). 요일이 빈 문자열이면
 * 'MM/DD' 만 — 야간조 오인·오탐을 사용자가 빠르게 식별하도록 돕는다(R292). PHI 0.
 */
function toChipFullLabel(dateYmd: string): string {
  const weekday = weekdayLabelKo(dateYmd);
  const base = toChipLabel(dateYmd);
  return weekday ? `${base}(${weekday})` : base;
}

export function RosterPasteSheet({
  visible,
  onConfirm,
  onClose,
  myName,
  testID = 'home-roster-paste-sheet',
}: RosterPasteSheetProps) {
  const lang = useSettingsStore((s) => s.lang);
  const reduceMotion = useReduceMotion();
  const [text, setText] = useState('');
  const [excluded, setExcluded] = useState<ReadonlySet<string>>(new Set());

  const parsed = parseRosterPaste({ text, myName });

  // iOS 패리티: 찾은 당직 개수가 바뀔 때 스크린리더로 한 번 알림(live region 보강).
  useEffect(() => {
    if (!visible) return;
    if (parsed.length > 0) {
      AccessibilityInfo.announceForAccessibility(
        t(lang, 'rosterpaste.found').replace('{count}', String(parsed.length)),
      );
    }
  }, [parsed.length, visible, lang]);

  if (!visible) return null;

  // 표시용 정렬 사본 — ISO 문자열 lexical = 시간순. parsed 원본은 불변 유지.
  const sorted = [...parsed].sort((a, b) => a.dateYmd.localeCompare(b.dateYmd));
  const selected = sorted.filter((p) => !excluded.has(p.dateYmd));

  const trimmedName = myName?.trim() ?? '';
  const hasText = text.trim().length > 0;
  const isEmpty = hasText && parsed.length === 0;
  const canConfirm = selected.length > 0;
  // 칩 1개뿐이면 전체 토글은 무의미 → 2개 이상에서만 노출.
  const showBulkToggle = parsed.length > 1;
  // 현재 렌더된 칩이 전부 선택됨 → "전체 해제" 제공, 아니면 "전체 선택".
  // live 집합(selected===sorted) 기준 — excluded 에 남은 stale dateYmd(파싱에서 사라진 날짜)
  // 가 라벨을 오도하지 않음(R292 code-review nice-to-have). sorted.length===0 은 토글 미렌더.
  const isAllSelected = selected.length === sorted.length;

  function toggleExcluded(dateYmd: string): void {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(dateYmd)) {
        next.delete(dateYmd);
      } else {
        next.add(dateYmd);
      }
      return next;
    });
  }

  function toggleBulk(): void {
    // 전부 선택 상태 → 전체 제외(전체 해제). 아니면 → 제외 비움(전체 선택). 불변.
    setExcluded(
      isAllSelected ? new Set(parsed.map((p) => p.dateYmd)) : new Set(),
    );
  }

  function handleConfirm(): void {
    if (!canConfirm) return;
    onConfirm(selected);
  }

  const foundText = t(lang, 'rosterpaste.found').replace(
    '{count}',
    String(parsed.length),
  );
  const confirmText = t(lang, 'rosterpaste.confirm').replace(
    '{count}',
    String(selected.length),
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'fade' : 'slide'}
      onRequestClose={onClose}
      accessible
      accessibilityViewIsModal
    >
      {/* Backdrop — 탭하면 닫힘. 스크린리더에는 침묵(가시 '취소' 버튼이 닫기 어포던스). */}
      <Pressable
        testID={`${testID}-backdrop`}
        className="flex-1 justify-end bg-black/40"
        onPress={onClose}
      >
        {/* Sheet — 전파 차단(backdrop 만 닫기) */}
        <Pressable
          testID={testID}
          className="rounded-t-3xl bg-white px-5 pb-10 pt-4 dark:bg-bg-d-secondary"
          onPress={() => {
            /* no-op: stops propagation */
          }}
        >
          {/* Drag handle */}
          <View
            className="mb-4 h-1 w-9 self-center rounded-full bg-bg-tertiary dark:bg-bg-d-tertiary"
            accessibilityElementsHidden
          />

          {/* H2: 시트 제목에 header 시맨틱 — Eyebrow 시각 스타일 유지 + 헤더 role 부여 */}
          <View accessibilityRole="header">
            <Eyebrow color="#0B5C5C">{t(lang, 'rosterpaste.eyebrow')}</Eyebrow>
          </View>

          <TextInput
            testID={`${testID}-input`}
            value={text}
            onChangeText={setText}
            placeholder={t(lang, 'rosterpaste.placeholder')}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
            accessibilityLabel={t(lang, 'rosterpaste.placeholder')}
            className="min-h-[96px] rounded-2xl border border-bg-tertiary bg-white px-3.5 py-3 text-base text-fg-primary dark:border-bg-d-tertiary dark:bg-bg-d-tertiary dark:text-fg-d-primary"
          />

          {/* 미리보기 카운트 + 이름 기준 캡션 + 전체 선택/해제 토글 */}
          <View
            className="mt-3 flex-row items-center"
            accessibilityLiveRegion="polite"
          >
            <Text className="text-sm font-bold text-fg-primary dark:text-fg-d-primary">
              {foundText}
            </Text>
            {trimmedName ? (
              <Text
                testID={`${testID}-byname`}
                className="ml-2 text-2xs font-semibold text-accent-700 dark:text-accent-300"
              >
                {t(lang, 'rosterpaste.byname')}
              </Text>
            ) : null}
            {showBulkToggle ? (
              <Pressable
                testID={`${testID}-bulk-toggle`}
                onPress={toggleBulk}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={
                  isAllSelected
                    ? t(lang, 'rosterpaste.deselectall')
                    : t(lang, 'rosterpaste.selectall')
                }
                className="ml-auto rounded-full px-2 py-1"
              >
                <Text className="text-2xs font-bold text-accent-700 dark:text-accent-300">
                  {isAllSelected
                    ? t(lang, 'rosterpaste.deselectall')
                    : t(lang, 'rosterpaste.selectall')}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* 빈 결과 캡션 */}
          {isEmpty ? (
            <Text
              testID={`${testID}-empty`}
              accessibilityLiveRegion="polite"
              className="mt-1.5 text-2xs font-semibold text-fg-secondary dark:text-fg-d-secondary"
            >
              {t(lang, 'rosterpaste.empty')}
            </Text>
          ) : null}

          {/* 날짜 칩 — 시간순 정렬, 탭하면 제외/재포함 토글 */}
          {sorted.length > 0 ? (
            <View className="mt-3 flex-row flex-wrap">
              {sorted.map((duty) => {
                const isExcluded = excluded.has(duty.dateYmd);
                return (
                  <Pressable
                    key={duty.dateYmd}
                    testID={`${testID}-chip-${duty.dateYmd}`}
                    onPress={() => toggleExcluded(duty.dateYmd)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityState={{ selected: !isExcluded }}
                    className={[
                      'mb-2 mr-2 rounded-full border px-3 py-1.5',
                      isExcluded
                        ? 'border-bg-tertiary bg-bg-secondary dark:border-bg-d-tertiary dark:bg-bg-d-tertiary'
                        : 'border-accent-200 bg-accent-50 dark:border-accent-700 dark:bg-bg-d-tertiary',
                    ].join(' ')}
                  >
                    <Text
                      className={[
                        'text-xs font-bold',
                        isExcluded
                          ? 'text-fg-tertiary line-through dark:text-fg-d-tertiary'
                          : 'text-accent-800 dark:text-accent-300',
                      ].join(' ')}
                    >
                      {toChipFullLabel(duty.dateYmd)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {/* 프라이버시 안심 1줄 — 항상 노출(채택 레버) */}
          <Text
            testID={`${testID}-privacy`}
            className="mt-3 text-2xs font-medium text-fg-secondary dark:text-fg-d-secondary"
          >
            {t(lang, 'rosterpaste.privacy')}
          </Text>

          {/* 확정 / 취소 */}
          <View className="mt-4 flex-row">
            <Pressable
              testID={`${testID}-cancel`}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={t(lang, 'rosterpaste.cancel')}
              className="mr-2 h-11 flex-1 items-center justify-center rounded-2xl border border-bg-tertiary bg-white dark:border-bg-d-tertiary dark:bg-bg-d-tertiary"
            >
              <Text className="text-sm font-bold text-fg-secondary dark:text-fg-d-secondary">
                {t(lang, 'rosterpaste.cancel')}
              </Text>
            </Pressable>
            <Pressable
              testID={`${testID}-confirm`}
              onPress={handleConfirm}
              disabled={!canConfirm}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canConfirm }}
              accessibilityLabel={confirmText}
              className={[
                'h-11 flex-1 items-center justify-center rounded-2xl',
                canConfirm
                  ? 'bg-accent-500'
                  : 'bg-bg-tertiary dark:bg-bg-d-tertiary',
              ].join(' ')}
            >
              <Text
                className={[
                  'text-sm font-bold',
                  canConfirm
                    ? 'text-white'
                    : 'text-fg-tertiary dark:text-fg-d-tertiary',
                ].join(' ')}
              >
                {confirmText}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
