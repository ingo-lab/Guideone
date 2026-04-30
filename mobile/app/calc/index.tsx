import { useRouter } from 'expo-router';
import {
  Activity,
  Beaker,
  Brain,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Droplet,
  HeartPulse,
  PillBottle,
  Wind,
} from 'lucide-react-native';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  CALC_GROUPS,
  type CalcCategoryGroup,
  getCalc,
} from '@/features/calc/registry';

const GROUP_ICON: Record<string, React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>> = {
  drug_dosing: PillBottle,
  nephrology: Droplet,
  electrolytes: Beaker,
  pulmonary: Wind,
  hepatology: Activity,
  neurology: Brain,
  pediatrics: HeartPulse,
};

/**
 * Index of all clinical calculators, grouped by category.
 * Lives at /calc — entry from home tile + scores tab side button.
 */
export default function CalcIndexScreen() {
  const router = useRouter();
  const total = CALC_GROUPS.reduce((acc, g) => acc + g.codes.length, 0);

  return (
    <View className="flex-1 bg-bg-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-12" showsVerticalScrollIndicator={false}>
          {/* Back */}
          <View className="flex-row items-center px-2 pt-1 pb-2">
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="돌아가기"
              className="p-3 active:opacity-60"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>

          {/* Hero */}
          <View className="px-5 pt-2 pb-2">
            <View className="bg-brand-50 self-start px-2.5 py-1 rounded-full mb-3 flex-row items-center">
              <Calculator size={11} color="#0F7575" strokeWidth={2.6} />
              <Text className="text-brand-700 text-2xs font-extrabold tracking-widest uppercase ml-1">
                임상 계산기
              </Text>
            </View>
            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight leading-9">
              임상 계산기 <Text className="text-accent-600 tabular-nums">{total}</Text>개
            </Text>
            <Text className="text-fg-secondary text-sm mt-2 leading-5">
              결과 = 숫자만. 권고/지시 문구는 표시하지 않습니다 (의료기기 회피 · spec §2.2).
            </Text>
          </View>

          {/* Groups */}
          {CALC_GROUPS.map((group) => (
            <CalcGroup key={group.key} group={group} router={router} />
          ))}

          {/* Disclaimer */}
          <View className="mt-6 mx-5 bg-bg-secondary rounded-2xl p-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              사용 안내
            </Text>
            <Text className="text-fg-secondary text-sm leading-6">
              모든 계산기는 교육·참고용. 실제 진료 판단은 임상의의 책임이며, 약물 처방·용량
              조정 시 환자 상태(간기능·심부전·고령 등) 와 동시 복용 약을 반드시 고려해야
              합니다. 점수형 위험도 평가(Wells, qSOFA, CURB-65 등)는 점수 탭(/scores)에서.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function CalcGroup({
  group,
  router,
}: {
  group: CalcCategoryGroup;
  router: ReturnType<typeof useRouter>;
}) {
  const Icon = GROUP_ICON[group.key] ?? Calculator;
  const items = group.codes.map((c) => ({ code: c, def: getCalc(c) })).filter((x) => x.def);

  if (items.length === 0) return null;

  return (
    <View className="mt-6 px-5">
      <View className="flex-row items-center mb-3">
        <Icon size={14} color="#8B95A1" strokeWidth={2.2} />
        <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase ml-1.5">
          {group.labelKo}
        </Text>
        <Text className="text-fg-tertiary text-2xs ml-2 tabular-nums">· {items.length}개</Text>
      </View>
      <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden shadow-sm">
        {items.map(({ code, def }, i) => (
          <Pressable
            key={code}
            onPress={() => router.push(`/calc/${code}`)}
            accessibilityRole="button"
            accessibilityLabel={`${def!.nameKo}, ${def!.description}`}
            className={`px-4 py-3.5 flex-row items-start active:bg-bg-secondary ${
              i !== items.length - 1 ? 'border-b border-bg-tertiary' : ''
            }`}
          >
            <View className="flex-1 mr-2">
              <Text className="text-fg-primary text-base font-bold mb-0.5" numberOfLines={1}>
                {def!.nameKo}
              </Text>
              <Text className="text-fg-tertiary text-2xs" numberOfLines={1}>
                {def!.description}
              </Text>
            </View>
            <ChevronRight size={16} color="#8B95A1" strokeWidth={2.2} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
