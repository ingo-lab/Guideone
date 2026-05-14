/**
 * R169d — 회진 대시보드 설정 화면.
 * 프로필 → "회진 대시보드 설정" 진입.
 *
 * Layout (sectioned list by CATEGORY_ORDER):
 *   - Header: 뒤로가기 + "회진 대시보드 설정"
 *   - Affordance banner (조건부): "분과 변경 — 새로운 추천 블록 N개"
 *     [기본값으로 복원] 버튼
 *   - Section per category:
 *       - Eyebrow (CATEGORY_LABELS_KO)
 *       - Row per block:
 *           ┌────────────────────────────────────┐
 *           │ [icon] titleKo                [✓ ]│
 *           │        descriptionKo               │
 *           └────────────────────────────────────┘
 *       - dimmedBlocks 의 row 는 opacity 0.5 + "이 분과에서는 거의 사용 X" sub
 *       - togglableBlocks 만 보이고, dep 불충족 block 은 안 보임
 *   - Footer: [기본값으로 복원] 큰 버튼 + F120 disclaimer (lang="ko")
 *
 * F250: 모든 UI 문자열 명사형.
 *       절대 동사 "처방·투여·권고·시행·진단" 사용 X.
 *
 * Phase 1 = toggle only. 드래그 reorder 절대 추가 X.
 */

import { useRouter } from 'expo-router';
import { ArrowLeft, RotateCcw } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  CATEGORY_LABELS_KO,
  CATEGORY_ORDER,
  type BlockId,
} from '@/data/roundsDashboardTypes';
import { useAuthStore } from '@/stores/auth';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Lazy imports — Track A / Track B may not be complete yet during parallel dev.
// We use a safe try/require wrapper so this file compiles independently.
// Operations Lead integrates all tracks before final push.
// ---------------------------------------------------------------------------

type DepartmentCode = import('@/data/departmentPresets').DepartmentCode;
type Segment = import('@/stores/auth').Segment;
type EnabledMap = import('@/data/roundsDashboardTypes').EnabledMap;
type DashboardBlock = import('@/data/roundsDashboardTypes').DashboardBlock;
type BlockCategory = import('@/data/roundsDashboardTypes').BlockCategory;
type ResolvedDashboard = import('@/data/roundsDashboardTypes').ResolvedDashboard;

interface BlockCatalogModule {
  DASHBOARD_BLOCKS: DashboardBlock[];
  getBlocksByCategory?: (cat: BlockCategory) => DashboardBlock[];
}

interface ResolverModule {
  resolveDashboard: (opts: {
    segment: Segment | null;
    department: DepartmentCode | null;
    prefs: { enabled: EnabledMap };
  }) => ResolvedDashboard;
  computeSeedEnabled?: (opts: {
    segment: Segment | null;
    department: DepartmentCode | null;
  }) => EnabledMap;
}

interface RoundsDashboardPrefsStore {
  enabled: EnabledMap;
  setBlockEnabled: (id: BlockId, value: boolean) => void;
  resetToDefault: () => void;
  countNewlyRelevant?: (seedMap: EnabledMap) => number;
  lastSeededSegment: Segment | null;
  lastSeededDept: DepartmentCode | null;
}

interface PrefsModule {
  useRoundsDashboardPrefs: () => RoundsDashboardPrefsStore;
}

function tryRequire<T>(modulePath: string): T | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require(modulePath) as T;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Fallbacks used when parallel-track modules are absent
// ---------------------------------------------------------------------------

const FALLBACK_RESOLVED: ResolvedDashboard = {
  visibleBlocks: [],
  togglableBlocks: [],
  dimmedBlocks: [],
};

const FALLBACK_PREFS: RoundsDashboardPrefsStore = {
  enabled: {},
  setBlockEnabled: (_id: BlockId, _v: boolean) => undefined,
  resetToDefault: () => undefined,
  countNewlyRelevant: undefined,
  lastSeededSegment: null,
  lastSeededDept: null,
};

// ---------------------------------------------------------------------------
// BlockRow sub-component
// ---------------------------------------------------------------------------

interface BlockRowProps {
  id: BlockId;
  titleKo: string;
  descriptionKo: string;
  isOn: boolean;
  isDimmed: boolean;
  isLast: boolean;
  onToggle: (id: BlockId, value: boolean) => void;
}

function BlockRow({ id, titleKo, descriptionKo, isOn, isDimmed, isLast, onToggle }: BlockRowProps) {
  const handleToggle = useCallback(
    (val: boolean) => {
      onToggle(id, val);
    },
    [id, onToggle],
  );

  return (
    <View
      style={{ opacity: isDimmed ? 0.5 : 1 }}
      className={`px-4 py-3 flex-row items-center${isLast ? '' : ' border-b border-bg-tertiary dark:border-bg-d-tertiary'}`}
    >
      <View className="flex-1 mr-3">
        <Text
          className="text-base font-semibold text-fg-primary dark:text-fg-d-primary"
          accessibilityRole="text"
        >
          {titleKo}
        </Text>
        <Text
          className="text-xs text-fg-tertiary dark:text-fg-d-tertiary mt-0.5"
          accessibilityRole="text"
        >
          {isDimmed ? '이 분과에서는 거의 사용하지 않음' : descriptionKo}
        </Text>
      </View>
      <Switch
        value={isOn}
        onValueChange={handleToggle}
        accessibilityLabel={`${titleKo} 표시 여부`}
        accessibilityRole="switch"
      />
    </View>
  );
}

// ---------------------------------------------------------------------------
// NewlyRelevantBanner sub-component
// ---------------------------------------------------------------------------

interface NewlyRelevantBannerProps {
  count: number;
  onDismiss: () => void;
}

function NewlyRelevantBanner({ count, onDismiss }: NewlyRelevantBannerProps) {
  if (count <= 0) return null;
  return (
    <View
      className="mx-5 mb-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl px-4 py-3 flex-row items-center"
      accessibilityRole="none"
      accessibilityLabel={`분과 변경으로 새로운 추천 블록 ${count}개`}
    >
      <View className="flex-1">
        <Text className="text-amber-800 dark:text-amber-200 text-sm font-semibold">
          {`분과 변경 — 새로운 추천 블록 ${count}개`}
        </Text>
        <Text className="text-amber-700 dark:text-amber-300 text-xs mt-0.5">
          분과에 맞는 블록을 확인하세요
        </Text>
      </View>
      <Pressable
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel="배너 닫기"
        className="ml-3 active:opacity-60"
      >
        <Text className="text-amber-700 dark:text-amber-300 text-xs font-bold">닫기</Text>
      </Pressable>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main screen
// ---------------------------------------------------------------------------

export default function RoundsDashboardSettingsScreen() {
  const router = useRouter();

  const segment = useAuthStore((s) =>
    s.user && 'segment' in s.user ? (s.user as { segment: Segment }).segment : null,
  );
  const department = useAuthStore((s) =>
    s.user && 'department' in s.user
      ? ((s.user as { department?: DepartmentCode | null }).department ?? null)
      : null,
  );

  // Lazy-load Track A + Track B modules (may be absent during parallel dev)
  const catalogMod = useMemo(() => tryRequire<BlockCatalogModule>('@/data/roundsDashboardBlocks'), []);
  const resolverMod = useMemo(() => tryRequire<ResolverModule>('@/lib/roundsDashboardResolver'), []);
  const prefsMod = useMemo(() => tryRequire<PrefsModule>('@/stores/roundsDashboardPrefs'), []);

  // Prefs — real store or fallback
  const prefsHook = prefsMod?.useRoundsDashboardPrefs;
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const prefsFromStore: RoundsDashboardPrefsStore | null = prefsHook ? prefsHook() : null;
  const prefs = prefsFromStore ?? FALLBACK_PREFS;

  // Resolve dashboard
  const resolved = useMemo(() => {
    if (!resolverMod?.resolveDashboard) return FALLBACK_RESOLVED;
    return resolverMod.resolveDashboard({
      segment,
      department,
      prefs: { enabled: prefs.enabled },
    });
  // prefs.enabled reference changes when toggles fire — use enabled as dep
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolverMod, segment, department, prefs.enabled]);

  // Newly-relevant banner
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const newlyRelevantCount = useMemo(() => {
    if (bannerDismissed) return 0;
    if (!resolverMod?.computeSeedEnabled) return 0;
    if (!prefs.countNewlyRelevant) return 0;
    const seedMap = resolverMod.computeSeedEnabled({ segment, department });
    return prefs.countNewlyRelevant(seedMap);
  }, [bannerDismissed, resolverMod, segment, department, prefs]);

  // Group all interactable blocks by category
  const sectionedBlocks = useMemo(() => {
    const visibleSet = new Set(resolved.visibleBlocks);
    const togglableSet = new Set(resolved.togglableBlocks);
    const dimmedSet = new Set(resolved.dimmedBlocks);
    const relevantIds = new Set([...visibleSet, ...togglableSet]);

    const allBlocks: DashboardBlock[] = catalogMod?.DASHBOARD_BLOCKS ?? [];

    return CATEGORY_ORDER.map((cat) => {
      let catBlocks: DashboardBlock[];
      if (catalogMod?.getBlocksByCategory) {
        catBlocks = catalogMod.getBlocksByCategory(cat);
      } else {
        catBlocks = allBlocks.filter((b) => b.category === cat);
      }

      const rows = catBlocks
        .filter((b) => relevantIds.has(b.id))
        .map((b, idx, arr) => ({
          id: b.id,
          titleKo: b.titleKo,
          descriptionKo: b.descriptionKo,
          iconName: b.iconName,
          isOn: visibleSet.has(b.id),
          isDimmed: dimmedSet.has(b.id),
          isLast: idx === arr.length - 1,
        }));

      return { category: cat, rows };
    }).filter((s) => s.rows.length > 0);
  }, [resolved, catalogMod]);

  const handleToggle = useCallback(
    (id: BlockId, value: boolean) => {
      prefs.setBlockEnabled(id, value);
    },
    [prefs],
  );

  const handleReset = useCallback(() => {
    Alert.alert(
      '기본값으로 복원',
      '모든 사용자 설정이 해제됩니다.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '복원',
          style: 'destructive',
          onPress: () => {
            prefs.resetToDefault();
          },
        },
      ],
    );
  }, [prefs]);

  const handleDismissBanner = useCallback(() => {
    setBannerDismissed(true);
  }, []);

  // Unauthenticated — no segment
  if (segment === null) {
    return (
      <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary items-center justify-center">
        <SafeAreaView edges={['top']} />
        <Text
          className="text-fg-tertiary dark:text-fg-d-tertiary text-sm"
          accessibilityRole="text"
        >
          로그인 후 이용할 수 있습니다
        </Text>
      </View>
    );
  }

  const hasCatalog = catalogMod !== null;

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary">
        {/* Header */}
        <View className="flex-row items-center px-4 py-3 border-b border-bg-tertiary dark:border-bg-d-tertiary">
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="뒤로가기"
            className="mr-3 active:opacity-60"
            hitSlop={8}
          >
            <ArrowLeft size={22} color="#4E5968" strokeWidth={2} />
          </Pressable>
          <Text
            className="text-fg-primary dark:text-fg-d-primary text-lg font-bold flex-1"
            accessibilityRole="header"
          >
            회진 대시보드 설정
          </Text>
          <Pressable
            onPress={handleReset}
            accessibilityRole="button"
            accessibilityLabel="기본값으로 복원"
            className="active:opacity-60"
            hitSlop={8}
          >
            <RotateCcw size={18} color="#8B95A1" strokeWidth={2} />
          </Pressable>
        </View>
      </SafeAreaView>

      <ScrollView
        contentContainerStyle={{ paddingTop: 16, paddingBottom: 144 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Newly-relevant banner */}
        <NewlyRelevantBanner
          count={newlyRelevantCount}
          onDismiss={handleDismissBanner}
        />

        {/* Block sections */}
        {hasCatalog ? (
          sectionedBlocks.length > 0 ? (
            sectionedBlocks.map(({ category, rows }) => (
              <View key={category} className="px-5 mb-6">
                <View className="px-1">
                  <Eyebrow>{CATEGORY_LABELS_KO[category]}</Eyebrow>
                </View>
                <View className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm">
                  {rows.map((row) => (
                    <BlockRow
                      key={row.id}
                      id={row.id}
                      titleKo={row.titleKo}
                      descriptionKo={row.descriptionKo}
                      isOn={row.isOn}
                      isDimmed={row.isDimmed}
                      isLast={row.isLast}
                      onToggle={handleToggle}
                    />
                  ))}
                </View>
              </View>
            ))
          ) : (
            <View className="px-5 py-8 items-center">
              <Text
                className="text-fg-tertiary dark:text-fg-d-tertiary text-sm text-center"
                accessibilityRole="text"
              >
                현재 분과에 해당하는 블록이 없습니다
              </Text>
            </View>
          )
        ) : (
          /* Track A not yet deployed — loading placeholder */
          <View className="px-5 py-8 items-center">
            <Text
              className="text-fg-tertiary dark:text-fg-d-tertiary text-sm text-center"
              accessibilityRole="text"
            >
              블록 목록을 불러오는 중입니다
            </Text>
          </View>
        )}

        {/* Footer reset button */}
        <View className="px-5 mt-2">
          <Pressable
            onPress={handleReset}
            accessibilityRole="button"
            accessibilityLabel="기본값으로 복원"
            className="bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl py-4 items-center active:opacity-70"
          >
            <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-semibold">
              기본값으로 복원
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* F120 sticky disclaimer */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
