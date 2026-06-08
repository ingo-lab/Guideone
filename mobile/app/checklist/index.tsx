/**
 * F230 — 재진 Follow-up 체크리스트 목록
 *
 * 의사용 만성질환 재진 reminder 목록 (PHI 입력 없음).
 * F120 DisclaimerFooter 필수.
 */

import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, ClipboardList, ListChecks } from 'lucide-react-native';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSafeBack } from '@/lib/useSafeBack';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Static disease list (mirrors follow-up-checklists.json)
// ---------------------------------------------------------------------------

interface DiseaseCard {
  id: string;
  disease_ko: string;
  disease_en: string;
  icd10_codes: string[];
  society_name_ko: string;
  society_year: number;
  source_url: string;
  category_count: number;
  item_count: number;
}

const DISEASES: DiseaseCard[] = [
  {
    id: 'htn-followup',
    disease_ko: '고혈압',
    disease_en: 'Hypertension',
    icd10_codes: ['I10', 'I11', 'I12', 'I13', 'I15'],
    society_name_ko: '대한고혈압학회 KSH',
    society_year: 2022,
    source_url: 'https://www.koreanhypertension.org/reference/guide?mode=read&idno=10081',
    category_count: 5,
    item_count: 20,
  },
  {
    id: 'dm2-followup',
    disease_ko: '2형 당뇨병',
    disease_en: 'Type 2 Diabetes Mellitus',
    icd10_codes: ['E11'],
    society_name_ko: '대한당뇨병학회 KDA',
    society_year: 2023,
    source_url: 'https://www.diabetes.or.kr/pro/publish/guide.php',
    category_count: 6,
    item_count: 23,
  },
  {
    id: 'dyslipidemia-followup',
    disease_ko: '이상지질혈증',
    disease_en: 'Dyslipidemia',
    icd10_codes: ['E78'],
    society_name_ko: '한국지질·동맥경화학회 KSoLA',
    society_year: 2022,
    source_url: 'https://www.lipid.or.kr/reference/guideline.php',
    category_count: 4,
    item_count: 13,
  },
  {
    id: 'copd-followup',
    disease_ko: '만성폐쇄성폐질환 (COPD)',
    disease_en: 'COPD',
    icd10_codes: ['J44'],
    society_name_ko: '대한결핵및호흡기학회 KATRD',
    society_year: 2023,
    source_url: 'https://www.lungkorea.org/bbs/index.html?code=guide&number=13250&mode=view',
    category_count: 5,
    item_count: 20,
  },
  {
    id: 'ckd-followup',
    disease_ko: '만성콩팥병 (CKD)',
    disease_en: 'Chronic Kidney Disease',
    icd10_codes: ['N18'],
    society_name_ko: '대한신장학회 KSN',
    society_year: 2024,
    source_url: 'https://ksn.or.kr/bbs/?code=guideline_k',
    category_count: 5,
    item_count: 20,
  },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function ChecklistIndexScreen() {
  const router = useRouter();
  const onBack = useSafeBack();

  async function openSource(url: string) {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${url}`);
    }
  }

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ScrollView contentContainerClassName="pb-32" showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View className="flex-row items-center px-2 pt-1 pb-3">
            <Pressable
              onPress={onBack}
              className="p-3 active:opacity-60"
              accessibilityRole="button"
              accessibilityLabel="뒤로"
            >
              <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
            </Pressable>
            <Text className="text-fg-primary dark:text-fg-d-primary text-lg font-extrabold ml-1 flex-1">
              재진 체크리스트
            </Text>
          </View>

          {/* Subtitle */}
          <View className="px-5 mb-5">
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm leading-5">
              만성질환 재진 시 의사 확인 항목 (PHI 입력 없음 · 교육·참고용)
            </Text>
          </View>

          {/* 내 체크리스트 — 사용자 제작 체크리스트 빌더 진입점 */}
          <View className="px-5 mb-5">
            <Pressable
              onPress={() => router.push('/checklist/builder')}
              className="bg-brand-500 rounded-2xl p-4 active:opacity-90 shadow-sm"
              accessibilityRole="button"
              accessibilityLabel="내 체크리스트 만들기"
            >
              <View className="flex-row items-center">
                <View className="w-9 h-9 rounded-xl bg-white/20 items-center justify-center mr-3">
                  <ListChecks size={18} color="#FFFFFF" strokeWidth={2.2} />
                </View>
                <View className="flex-1 mr-2">
                  <Text className="text-white text-base font-extrabold tracking-tight">
                    내 체크리스트
                  </Text>
                  <Text className="text-brand-100 text-2xs mt-0.5 leading-4">
                    시술 준비·인수인계·병동 루틴을 직접 단계로 만들고 집중 리더로 실행
                  </Text>
                </View>
                <ChevronRight size={18} color="#FFFFFF" strokeWidth={2.4} />
              </View>
            </Pressable>
          </View>

          {/* Disease cards */}
          <View className="px-5 gap-3">
            {DISEASES.map((d) => (
              <Pressable
                key={d.id}
                onPress={() =>
                  router.push({
                    pathname: '/checklist/[disease]',
                    params: { disease: d.id },
                  })
                }
                className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl p-4 active:bg-bg-secondary dark:active:bg-bg-d-tertiary shadow-sm"
                accessibilityRole="button"
                accessibilityLabel={`${d.disease_ko} 체크리스트 열기`}
              >
                {/* Disease name row */}
                <View className="flex-row items-center justify-between mb-2">
                  <View className="flex-row items-center flex-1 mr-2">
                    <View className="w-8 h-8 rounded-full bg-accent-50 dark:bg-accent-900/30 items-center justify-center mr-2.5">
                      <ClipboardList size={16} color="#059669" strokeWidth={2} />
                    </View>
                    <View className="flex-1">
                      <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold tracking-tight">
                        {d.disease_ko}
                      </Text>
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mt-0.5">
                        {d.disease_en}
                      </Text>
                    </View>
                  </View>
                  <ChevronRight size={18} color="#8B95A1" strokeWidth={2.2} />
                </View>

                {/* ICD codes */}
                <View className="flex-row flex-wrap gap-1.5 mb-2.5">
                  {d.icd10_codes.slice(0, 3).map((code) => (
                    <View key={code} className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md">
                      <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold font-mono">
                        {code}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Society + stats row */}
                <View className="flex-row items-center justify-between">
                  <Pressable
                    onPress={() => openSource(d.source_url)}
                    className="flex-row items-center active:opacity-60"
                    accessibilityRole="link"
                    accessibilityLabel={`${d.society_name_ko} 가이드라인 원문`}
                  >
                    <Text className="text-accent-600 text-2xs font-bold">
                      {d.society_name_ko} {d.society_year}
                    </Text>
                  </Pressable>
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
                    {d.category_count}개 영역 · {d.item_count}개 항목
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>

          {/* Source note */}
          <View className="mx-5 mt-6 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
              출처 안내
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs leading-5">
              각 체크리스트는 해당 학회 공식 진료지침 follow-up 섹션을 의사 확인 항목 형태로 구성하였습니다.
              진료지침 본문은 각 항목의 학회 링크에서 확인하세요.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* F120: sticky disclaimer footer */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
