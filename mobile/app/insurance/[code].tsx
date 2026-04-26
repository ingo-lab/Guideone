import { useQuery } from '@tanstack/react-query';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Receipt,
  ShieldAlert,
  XCircle,
} from 'lucide-react-native';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchInsurance, type InsuranceDto } from '@/lib/api';

const COVERAGE_TONES: Record<string, { bg: string; text: string; label: string; dot: string }> = {
  급여: { bg: 'bg-ins-covered/10', text: 'text-ins-covered', label: '급여', dot: 'bg-ins-covered' },
  선별급여: { bg: 'bg-ins-selective/10', text: 'text-ins-selective', label: '선별급여', dot: 'bg-ins-selective' },
  비급여: { bg: 'bg-ins-nonCovered/10', text: 'text-ins-nonCovered', label: '비급여', dot: 'bg-ins-nonCovered' },
  '100/100': { bg: 'bg-ins-full100/10', text: 'text-ins-full100', label: '100/100', dot: 'bg-ins-full100' },
};

const ITEM_TYPE_LABEL: Record<string, string> = {
  procedure: '시술',
  drug: '약',
  test: '검사',
  device: '재료',
};

function daysSince(isoDate: string): number {
  const then = new Date(isoDate).getTime();
  if (Number.isNaN(then)) return 0;
  return Math.floor((Date.now() - then) / (1000 * 60 * 60 * 24));
}

function RenewalBadge({ noticeDate }: { noticeDate: string }) {
  const days = daysSince(noticeDate);
  if (days < 90) return null;
  const isRed = days >= 180;
  return (
    <View
      className={`flex-row items-center px-2.5 py-1 rounded-full ${
        isRed ? 'bg-rec-classIII/10' : 'bg-warning/10'
      }`}
    >
      <View className={`w-1.5 h-1.5 rounded-full ${isRed ? 'bg-rec-classIII' : 'bg-warning'} mr-1.5`} />
      <Text
        className={`text-2xs font-extrabold tracking-wide ${
          isRed ? 'text-rec-classIII' : 'text-warning'
        }`}
      >
        {isRed ? `${days}일 미갱신 — 검토 중` : `${days}일 미갱신`}
      </Text>
    </View>
  );
}

export default function InsuranceDetailScreen() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();
  const q = useQuery({
    queryKey: ['insurance', code],
    queryFn: () => fetchInsurance(code!),
    enabled: Boolean(code),
  });

  if (q.isLoading) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center">
        <ActivityIndicator color="#10B981" />
        <Text className="text-fg-tertiary text-sm mt-3">불러오는 중…</Text>
      </View>
    );
  }

  if (q.isError || !q.data) {
    return (
      <View className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
          </View>
          <View className="px-5 pt-12 items-center">
            <View className="w-16 h-16 rounded-full bg-warning/10 items-center justify-center mb-5">
              <AlertTriangle size={28} color="#F59E0B" strokeWidth={2} />
            </View>
            <Text className="text-fg-primary text-xl font-extrabold tracking-tight text-center">
              보험 카드를 찾을 수 없어요
            </Text>
            <Text className="text-fg-secondary text-sm mt-2 text-center px-6 leading-5">
              코드 '{code}' 매칭 실패. {'\n'}'Backend OK' 상태인지 확인해 주세요.
            </Text>
            <Pressable
              onPress={() => q.refetch()}
              className="bg-accent-500 rounded-full px-5 py-3 mt-6 active:opacity-90"
            >
              <Text className="text-white text-sm font-extrabold">다시 시도</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const ins: InsuranceDto = q.data.insurance_card;
  const tone = COVERAGE_TONES[ins.coverage_class] ?? COVERAGE_TONES['비급여'];
  const codeLabel = ins.edi_code
    ? `EDI · ${ins.edi_code}`
    : ins.kdc_code
    ? `KDC · ${ins.kdc_code}`
    : '코드 없음';

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_right' }} />
      <SafeAreaView edges={['top']} className="bg-bg-primary flex-1">
        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="flex-row items-center justify-between px-2 pt-1 pb-2">
            <Pressable onPress={() => router.back()} className="p-3 active:opacity-60">
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Pressable className="p-3 active:opacity-60">
              <Bookmark size={22} color="#4E5968" strokeWidth={2} />
            </Pressable>
          </View>

          {/* Provenance line */}
          <View className="px-5">
            <View className="flex-row items-center justify-between mb-3 flex-wrap gap-2">
              <View className="bg-brand-50 px-2 py-0.5 rounded-md">
                <Text className="text-brand-700 text-2xs font-extrabold tracking-wide font-mono">
                  {codeLabel}
                </Text>
              </View>
              <RenewalBadge noticeDate={ins.notice_date} />
            </View>

            <Text className="text-fg-primary text-3xl font-extrabold tracking-tight leading-9">
              {ins.name_ko}
            </Text>
            {ins.name_en ? (
              <Text className="text-fg-tertiary text-sm mt-1">{ins.name_en}</Text>
            ) : null}
            <View className="flex-row items-center mt-2">
              <Receipt size={12} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-tertiary text-xs ml-1.5">
                {ITEM_TYPE_LABEL[ins.item_type] ?? ins.item_type}
              </Text>
              <Text className="text-fg-tertiary text-xs mx-1.5">·</Text>
              <Clock size={12} color="#8B95A1" strokeWidth={2} />
              <Text className="text-fg-tertiary text-xs ml-1.5">
                고시 {ins.notice_date.slice(0, 10)}
              </Text>
            </View>
          </View>

          {/* Coverage class hero */}
          <View className="mt-5 px-5">
            <View className={`${tone.bg} rounded-2xl p-5`}>
              <View className="flex-row items-center mb-2">
                <View className={`w-1.5 h-1.5 rounded-full ${tone.dot} mr-1.5`} />
                <Text className={`${tone.text} text-2xs font-extrabold tracking-widest uppercase`}>
                  급여 분류
                </Text>
              </View>
              <Text className={`${tone.text} text-3xl font-extrabold tracking-tight`}>
                {tone.label}
              </Text>
            </View>
          </View>

          {/* Copay table */}
          {Object.keys(ins.patient_share_pct).length > 0 ? (
            <View className="mt-5 px-5">
              <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
                자기부담률
              </Text>
              <View className="bg-white border border-bg-tertiary rounded-2xl shadow-sm">
                <View className="flex-row">
                  {Object.entries(ins.patient_share_pct).map(([key, pct], i, arr) => (
                    <View
                      key={key}
                      className={`flex-1 py-4 items-center ${
                        i < arr.length - 1 ? 'border-r border-bg-tertiary' : ''
                      }`}
                    >
                      <Text className="text-fg-primary text-2xl font-extrabold tabular-nums">
                        {pct}%
                      </Text>
                      <Text className="text-fg-tertiary text-2xs mt-1 font-semibold">
                        {key.replace(/_/g, ' ')}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          ) : null}

          {/* Indications */}
          <View className="mt-6 px-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-3">
              인정 기준
            </Text>
            <View className="bg-white border border-bg-tertiary rounded-2xl p-5 shadow-sm">
              <View className="flex-row items-center mb-3">
                <CheckCircle2 size={14} color="#16A34A" strokeWidth={2.4} />
                <Text className="text-rec-classI text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                  인정
                </Text>
              </View>
              <View className="gap-2.5">
                {ins.indications.approved.map((s, i) => (
                  <View key={i} className="flex-row">
                    <View className="w-5 mt-1">
                      <View className="w-1.5 h-1.5 rounded-full bg-rec-classI" />
                    </View>
                    <Text className="text-fg-primary text-sm leading-6 flex-1">{s}</Text>
                  </View>
                ))}
              </View>

              {ins.indications.exclusions && ins.indications.exclusions.length > 0 ? (
                <>
                  <View className="h-px bg-bg-tertiary my-4" />
                  <View className="flex-row items-center mb-3">
                    <XCircle size={14} color="#DC2626" strokeWidth={2.4} />
                    <Text className="text-rec-classIII text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                      제외
                    </Text>
                  </View>
                  <View className="gap-2.5">
                    {ins.indications.exclusions.map((s, i) => (
                      <View key={i} className="flex-row">
                        <View className="w-5 mt-1">
                          <View className="w-1.5 h-1.5 rounded-full bg-rec-classIII" />
                        </View>
                        <Text className="text-fg-primary text-sm leading-6 flex-1">{s}</Text>
                      </View>
                    ))}
                  </View>
                </>
              ) : null}
            </View>
          </View>

          {/* DUR / warnings */}
          {ins.warnings && ins.warnings.length > 0 ? (
            <View className="mt-6 px-5">
              <View className="bg-warning/5 border border-warning/30 rounded-2xl p-5">
                <View className="flex-row items-center mb-3">
                  <ShieldAlert size={14} color="#F59E0B" strokeWidth={2.4} />
                  <Text className="text-warning text-2xs font-extrabold tracking-widest uppercase ml-1.5">
                    주의 (DUR)
                  </Text>
                </View>
                <View className="gap-2.5">
                  {ins.warnings.map((w, i) => (
                    <View key={i} className="flex-row">
                      <Text className="text-warning text-sm font-extrabold mr-2">!</Text>
                      <Text className="text-fg-primary text-sm leading-6 flex-1">{w}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          ) : null}

          {/* Notice provenance */}
          <View className="mt-7 mx-5 bg-bg-secondary rounded-2xl p-5">
            <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
              출처 · 고시
            </Text>
            <Text className="text-fg-primary text-sm leading-6">{ins.notice_id}</Text>
            <Text className="text-fg-tertiary text-xs mt-1">
              마지막 갱신 {ins.notice_date.slice(0, 10)}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Sticky disclaimer (insurance variant — F120) */}
      <View className="absolute bottom-0 left-0 right-0 bg-white/95 border-t border-bg-tertiary px-5 pt-2.5 pb-3">
        <Text className="text-fg-tertiary text-2xs text-center leading-4">
          참고용 · 정확한 보험 처리는 원무과 또는 건강보험심사평가원 확인 필요
        </Text>
      </View>
    </View>
  );
}
