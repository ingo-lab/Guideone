/**
 * CaddieCard — 캐디 카드 (Anticipatory tool pre-stage).
 *
 * Like a golf caddie handing you the right club before you ask: given the
 * diagnosis the clinician is currently viewing, surface the 1-2 tools they most
 * commonly OPEN next as small tappable tiles. Zero search, zero config.
 * Tapping navigates to that tool with EMPTY inputs (navigation convenience only).
 *
 * ─── Legal / compliance boundary ─────────────────────────────────────────────
 * NAVIGATION, not clinical advice. The card surfaces *which tool clinicians
 * commonly open for this diagnosis* — never a diagnosis, drug, dose, or action.
 * 의료기기법(SaMD) 비접촉. F250: strings are 명사형 only
 * ("이 진단에서 자주 여는 도구" / "바로 열기"). No 권고/처방/투여/시행.
 * PHI 0: keyed only on the diagnosis label string (non-PHI clinical term).
 *
 * Loop-safe: suggestions memoized on the diagnosis string; renders null when empty.
 */

import { useRouter } from 'expo-router';
import { ChevronRight, Sigma } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';

import {
  suggestToolsForDiagnosis,
  type ToolSuggestion,
} from '@/features/caddie/diagnosisToolMap';
import { Eyebrow } from '@/ui/atoms/Eyebrow';

export interface CaddieCardProps {
  /** Non-PHI clinical diagnosis label (e.g. '폐렴', 'STEMI'). */
  diagnosis: string;
  /**
   * Optional precomputed suggestions. When provided, takes precedence over
   * `diagnosis` (lets callers reuse a single computation). Defaults to deriving
   * from `diagnosis`.
   */
  suggestions?: ToolSuggestion[];
  /** Max tiles to show. Default 2. */
  limit?: number;
  testID?: string;
}

// F250: 명사형 informational copy only — no action verbs.
const EYEBROW_LABEL = '이 진단에서 자주 여는 도구';
const OPEN_HINT = '바로 열기';

/** Korean kind label for the tile sublabel (명사형). */
const KIND_LABEL: Record<ToolSuggestion['kind'], string> = {
  score: '점수',
  calc: '계산기',
  dosing: '용량 참조',
};

function ToolTile({
  tool,
  isLast,
  onOpen,
}: {
  tool: ToolSuggestion;
  isLast: boolean;
  onOpen: (tool: ToolSuggestion) => void;
}) {
  const sub = tool.categoryKo
    ? `${KIND_LABEL[tool.kind]} · ${tool.categoryKo}`
    : KIND_LABEL[tool.kind];

  return (
    <Pressable
      onPress={() => onOpen(tool)}
      accessibilityRole="button"
      accessibilityLabel={`${tool.labelKo}, ${KIND_LABEL[tool.kind]}. ${OPEN_HINT}`}
      accessibilityHint={OPEN_HINT}
      className={`flex-row items-center px-4 py-3 active:bg-bg-secondary dark:active:bg-bg-d-tertiary ${
        !isLast ? 'border-b border-token-border dark:border-bg-d-tertiary' : ''
      }`}
    >
      <View className="w-8 h-8 rounded-lg bg-brand-50 dark:bg-brand-900/30 items-center justify-center mr-3 shrink-0">
        <Sigma size={15} color="#0F7575" strokeWidth={2.2} />
      </View>
      <View className="flex-1 mr-2">
        <Text
          className="text-sm font-semibold text-fg-primary dark:text-fg-d-primary leading-5"
          numberOfLines={1}
        >
          {tool.labelKo}
        </Text>
        <Text
          className="text-2xs text-fg-tertiary dark:text-fg-d-tertiary mt-0.5"
          numberOfLines={1}
        >
          {sub}
        </Text>
      </View>
      <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
    </Pressable>
  );
}

export function CaddieCard({
  diagnosis,
  suggestions,
  limit = 2,
  testID,
}: CaddieCardProps) {
  const router = useRouter();

  // Loop-safe: derive once per diagnosis (or use precomputed). Pure function.
  const tools = useMemo<ToolSuggestion[]>(() => {
    if (suggestions) return suggestions.slice(0, limit);
    return suggestToolsForDiagnosis(diagnosis, limit);
  }, [diagnosis, suggestions, limit]);

  if (tools.length === 0) return null;

  return (
    <View testID={testID} className="px-4">
      <Eyebrow color="#0F7575">{EYEBROW_LABEL}</Eyebrow>
      <View className="bg-token-surface-elevated dark:bg-bg-d-secondary border border-token-border dark:border-bg-d-tertiary rounded-xl overflow-hidden">
        {tools.map((tool, i) => (
          <ToolTile
            key={`${tool.kind}:${tool.code}`}
            tool={tool}
            isLast={i === tools.length - 1}
            onOpen={(t) => router.push(t.route as never)}
          />
        ))}
      </View>
    </View>
  );
}
