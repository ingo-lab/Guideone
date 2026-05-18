/**
 * InsuranceRenewalBadge — shared molecule (Round 180, F042).
 *
 * 보험 고시 날짜 기준 미갱신 일수를 배지로 표시합니다.
 *
 * 규칙:
 *   - 90일 미만: 배지 없음 (null 반환)
 *   - 90–179일:  노란색 배지 "N일 미갱신"
 *   - 180일 이상: 빨간색 배지 "N일 미갱신 — 검토 중"
 *
 * 사용처:
 *   - app/(tabs)/insurance/[code].tsx (상세 화면)
 *   - app/(tabs)/insurance/index.tsx  (목록 화면 각 행)
 */

import { View, Text } from 'react-native';

/** notice_date ISO 문자열 → 경과 일수 (0 반환 시 날짜 파싱 실패) */
function daysSince(isoDate: string): number {
  const then = new Date(isoDate).getTime();
  if (Number.isNaN(then)) return 0;
  return Math.floor((Date.now() - then) / (1000 * 60 * 60 * 24));
}

export interface InsuranceRenewalBadgeProps {
  /** ISO date string — 고시 날짜 (notice_date) */
  noticeDate: string;
}

/**
 * 미갱신 경고 배지.
 *
 * 90일 미만이면 null을 반환하므로 부모 컴포넌트가 조건부 렌더링을
 * 추가로 처리할 필요가 없습니다.
 */
export function InsuranceRenewalBadge({ noticeDate }: InsuranceRenewalBadgeProps) {
  const days = daysSince(noticeDate);
  if (days < 90) return null;

  const isRed = days >= 180;

  return (
    <View
      className={`flex-row items-center px-2.5 py-1 rounded-full ${
        isRed ? 'bg-rec-classIII/10' : 'bg-warning/10'
      }`}
    >
      <View
        className={`w-1.5 h-1.5 rounded-full ${
          isRed ? 'bg-rec-classIII' : 'bg-warning'
        } mr-1.5`}
      />
      <Text
        className={`text-2xs font-extrabold tracking-wide ${
          isRed ? 'text-rec-classIII' : 'text-warning'
        }`}
        accessibilityRole="text"
        accessibilityLabel={
          isRed ? `${days}일 미갱신 — 검토 중` : `${days}일 미갱신`
        }
      >
        {isRed ? `${days}일 미갱신 — 검토 중` : `${days}일 미갱신`}
      </Text>
    </View>
  );
}
