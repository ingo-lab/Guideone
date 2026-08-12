/**
 * ReasoningGate (RG01) — "정답을 미루는 도구" 몰큘.
 *
 * 도구 결과(children)를 열기 전, 트레이니가 먼저 자기 예측을 1탭 커밋해야 열린다.
 * never-skilling 방어: 도구 열람을 인출 연습으로 바꾼다(idea-collider 2026-07, 두 Nature 논문).
 *
 * 안전(사후검시관):
 *   - decideGate 가 당직/근무 중이면 자동 우회 → children 즉시 렌더(응급 조회 안 막음).
 *   - 학습 모드 opt-in 기본 꺼짐 → 마찰 0.
 *   - 커밋 = 자기 예측만(PHI 0). 결과 = 교육 시뮬레이션(SaMD 비접촉).
 *
 * 토큰 only(R116 anti-pattern 준수). 텍스트는 props 로 주입(호출부 도메인 언어).
 */

import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { decideGate, isCommitValid } from '@/features/reasoning/reasoningGate';
import type { ShiftState } from '@/features/shiftState/resolveShiftState';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

export interface ReasoningGateProps {
  /** SS01 근무 상태. oncall/working 이면 자동 우회. */
  glanceState: ShiftState | null;
  /** 학습 모드 opt-in. 기본 꺼짐이면 항상 우회. */
  learningMode: boolean;
  /** 결과 뒤에 감출 도구 UI. */
  children: ReactNode;
  /** 예측 질문. 기본 "결과를 보기 전, 먼저 예상해 보세요". */
  prompt?: string;
  /** 선택지 칩(감별·점수대 등). 없으면 단일 "예측했어요" 버튼. */
  options?: string[];
  /** 커밋 시 호출(logbook 기록 등). choice = 선택/입력값. */
  onCommit?: (choice: string) => void;
  testID?: string;
}

const DEFAULT_PROMPT = '결과를 보기 전, 먼저 예상해 보세요';
const FREEFORM_COMMIT = '예측했어요 · 결과 보기';

export function ReasoningGate({
  glanceState,
  learningMode,
  children,
  prompt = DEFAULT_PROMPT,
  options,
  onCommit,
  testID,
}: ReasoningGateProps) {
  const decision = decideGate(glanceState, learningMode);
  const [committed, setCommitted] = useState<string | null>(null);

  // 게이트 비활성(우회) → 마찰 없이 즉시 결과.
  if (!decision.active) {
    return <>{children}</>;
  }

  // 이미 커밋 → 예측 칩 + 결과 공개.
  if (isCommitValid(committed)) {
    return (
      <View testID={testID}>
        <View className="mb-2 flex-row items-center">
          <Text className="text-2xs font-semibold text-fg-tertiary dark:text-fg-d-tertiary">
            내 예측:{' '}
          </Text>
          <Text className="text-2xs font-bold text-accent-700 dark:text-accent-600">
            {committed}
          </Text>
        </View>
        {children}
      </View>
    );
  }

  const commit = (choice: string): void => {
    if (!isCommitValid(choice)) return;
    setCommitted(choice);
    onCommit?.(choice);
  };

  // 미커밋 → 예측 프롬프트.
  return (
    <View
      testID={testID}
      className="rounded-2xl border border-bg-tertiary bg-bg-secondary p-4 dark:border-bg-d-tertiary dark:bg-bg-d-secondary"
    >
      <Eyebrow>먼저 추론</Eyebrow>
      <Text className="mt-1 text-sm text-fg-secondary dark:text-fg-d-secondary">
        {prompt}
      </Text>

      {options && options.length > 0 ? (
        <View className="mt-3 flex-row flex-wrap">
          {options.map((opt) => (
            <Pressable
              key={opt}
              accessibilityRole="button"
              accessibilityLabel={`예측: ${opt}`}
              hitSlop={6}
              onPress={() => commit(opt)}
              className="mb-2 mr-2 rounded-full bg-accent-50 px-3 py-1"
            >
              <Text className="text-xs font-semibold text-accent-700">{opt}</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={FREEFORM_COMMIT}
          hitSlop={8}
          onPress={() => commit('예측 완료')}
          className="mt-3 self-start rounded-xl bg-accent-600 px-4 py-2"
        >
          <Text className="text-sm font-semibold text-white">{FREEFORM_COMMIT}</Text>
        </Pressable>
      )}
    </View>
  );
}
