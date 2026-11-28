/**
 * RestorabilityBadge — "조각노트(Shard Note)" 복원력 배지.
 *
 * idea-collider(Simtomi Care 템플릿 메커니즘 × 오류정정부호) → Via Negativa
 * 렌즈 굴절 산물. 슬롯 순서를 강제하지 않고, 저장 시점에 "이 노트, 나중에
 * 알아볼 수 있나"만 사후 표시한다. caseType 이 clinicalNoteTemplates 4종과
 * 무관하면(수동 "새 메모") null 렌더 — 기존 자유 메모 사용자 영향 0.
 *
 * F250: "복원력 N/M" 은 명사형 상태 표시일 뿐 권고·지시 아님. PHI 0(본문
 * 텍스트를 저장·전송하지 않고 헤더 존재 여부만 로컬 스캔). 토큰 only.
 */
import { Text, View } from 'react-native';

import {
  canonicalHeadersFor,
  computeRestorability,
  stripHeaderMarkdown,
} from '@/features/caseNotes/restorability';

export interface RestorabilityBadgeProps {
  body: string;
  caseType?: string;
  testID?: string;
}

export function RestorabilityBadge({ body, caseType, testID }: RestorabilityBadgeProps) {
  const headers = canonicalHeadersFor(caseType);
  if (!headers || headers.length === 0) return null;

  const { filled, ratio, nextHint } = computeRestorability(body, headers);
  const pct = Math.round(ratio * 100);

  return (
    <View
      testID={testID}
      className="mt-2 flex-row items-center flex-wrap bg-bg-secondary rounded-full px-3 py-1.5 self-start"
    >
      <View className="w-1.5 h-1.5 rounded-full bg-accent-500 mr-1.5" />
      <Text className="text-fg-tertiary text-2xs font-bold">
        복원력 {filled.length}/{headers.length} ({pct}%)
      </Text>
      {nextHint ? (
        <Text className="text-fg-tertiary text-2xs ml-1.5">
          · 다음: {stripHeaderMarkdown(nextHint)}
        </Text>
      ) : null}
    </View>
  );
}
