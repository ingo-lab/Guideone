/**
 * OpdQuickCard — R195 Phase B (F081)
 *
 * "외래 5분 Quick-Card" organism. Condenses guideline + drug + ICD-10 + memo
 * into one scrollable card, targeting <1 second first-paint via skeleton + cached
 * data from useGuidelinesIndex (staleTime 1h).
 *
 * Layout (single ScrollView, portrait-first):
 *   1. 가이드라인 section — 1-line summary, society, year, RecentlyChangedBadge
 *   2. 관련 약물 section — matched from DOSING_REGISTRY, dose range
 *   3. ICD-10 section    — codes from GuidelineIndexEntry.icd10_codes, Copy CTA
 *   4. 환자 메모 section  — aliasGuard-gated free text, persisted in useOpdNotesStore
 *   5. 원본 가이드라인     — Linking.openURL → official_url
 *   6. (optional) 내 PDF  — PersonalLibraryLinkRow if R191 entry exists
 *
 * F250 guard:
 *   - Drug doses labeled "참고 용량 범위" — no 처방/투여/권고
 *   - ICD-10: code + name only, no clinical instructions
 *   - All CTA text is navigational / informational only
 *
 * F120: DisclaimerFooter is the parent screen's responsibility (opd/[id].tsx).
 *
 * Accessibility:
 *   - All sections have accessibilityRole="header" on eyebrows
 *   - Copy button: accessibilityLabel includes the ICD-10 code
 *   - TextInput: accessibilityLabel + placeholder text
 *   - Activity indicator: accessibilityLabel="가이드라인 불러오는 중"
 *
 * Performance: data comes from the in-memory TanStack Query cache (no extra
 * fetch per-card). Drug matching is a lightweight array filter over 10 entries.
 *
 * Called by: mobile/app/opd/[id].tsx
 */

import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import * as Linking from 'expo-linking';
import {
  BookOpen,
  Copy,
  ExternalLink,
  Pill,
  StickyNote,
} from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { searchDrugs } from '@/features/dosing/registry';
import { looksLikePhi } from '@/stores/caseNotes';
import { isRecentlyChanged, daysSinceRevision } from '@/lib/guidelineRevision';
import { useGuidelinesIndex } from '@/lib/queries/useGuidelinesIndex';
import { useOpdNotesStore } from '@/stores/opdNotes';
import { useSettingsStore } from '@/stores/settings';
import { t } from '@/i18n/strings';
import { brand, fg, bg, semantic } from '@/theme/tokens';
import { Eyebrow } from '@/ui/atoms/Eyebrow';
import { RecentlyChangedBadge } from '@/ui/atoms/RecentlyChangedBadge';
import { useToast } from '@/ui/atoms/Toast';
import { PersonalLibraryLinkRow } from '@/ui/molecules/PersonalLibraryLinkRow';

// ---------------------------------------------------------------------------
// Design tokens (all from tokens.ts — no raw hex)
// ---------------------------------------------------------------------------

const SECTION_BG = bg.secondary;
const CARD_BG    = bg.primary;
const BORDER     = bg.tertiary;
const TEXT_PRI   = fg.primary;
const TEXT_SEC   = fg.secondary;
const TEXT_TER   = fg.tertiary;
const BRAND_50   = brand[50];
const BRAND_700  = brand[700];
const BRAND_500  = brand[500];
const SUCCESS    = semantic.success;

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface OpdQuickCardProps {
  guidelineId: string;
  /** Optional pre-populated note (e.g. from navigation params). */
  prefilledNote?: string;
  /**
   * R195 Phase B.5 — fullscreen presentation mode.
   * When true the base body font size is bumped from 16 → 18sp for readability
   * (노년 60대+ 교수 페르소나 preference).
   */
  fullscreen?: boolean;
}

// ---------------------------------------------------------------------------
// Section card wrapper
// ---------------------------------------------------------------------------

function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        backgroundColor: CARD_BG,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: BORDER,
        marginBottom: 12,
        overflow: 'hidden',
      }}
    >
      {children}
    </View>
  );
}

function SectionHeader({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 8,
        borderBottomWidth: 1,
        borderBottomColor: BORDER,
      }}
    >
      {icon}
      <Eyebrow color={BRAND_700}>{label}</Eyebrow>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main organism
// ---------------------------------------------------------------------------

export function OpdQuickCard({ guidelineId, prefilledNote, fullscreen = false }: OpdQuickCardProps) {
  const lang = useSettingsStore((s) => s.lang);
  const toast = useToast();
  // fullscreen mode bumps body text 16 → 18sp (β9 노년 교수 페르소나 readability)
  const bodyFontSize = fullscreen ? 18 : 16;
  const guidelinesQ = useGuidelinesIndex();

  const storedNote = useOpdNotesStore((s) => s.get(guidelineId));
  const upsertNote = useOpdNotesStore((s) => s.upsert);

  const [noteText, setNoteText] = useState<string>(
    storedNote?.text ?? prefilledNote ?? '',
  );
  const [noteSaved, setNoteSaved] = useState(false);
  const [icd10Copied, setIcd10Copied] = useState(false);
  const [phiWarning, setPhiWarning] = useState(false);

  // ── Resolve guideline entry ──────────────────────────────────────────────

  const entry = useMemo(() => {
    if (!guidelinesQ.data?.guidelines) return undefined;
    return guidelinesQ.data.guidelines.find((g) => g.id === guidelineId);
  }, [guidelinesQ.data, guidelineId]);

  // ── Drug matching ────────────────────────────────────────────────────────

  const relatedDrugs = useMemo(() => {
    if (!entry) return [];
    const keywords = [
      entry.specialty_ko,
      ...(entry.keywords_ko ?? []),
    ].filter(Boolean);

    const seen = new Set<string>();
    const results = keywords.flatMap((kw) => searchDrugs(kw)).filter((d) => {
      if (seen.has(d.id)) return false;
      seen.add(d.id);
      return true;
    });
    return results.slice(0, 4);
  }, [entry]);

  // ── Recently changed ─────────────────────────────────────────────────────

  const recentlyChanged = entry ? isRecentlyChanged(entry) : false;
  const daysSince = entry ? daysSinceRevision(entry) : null;

  // ── ICD-10 copy ──────────────────────────────────────────────────────────

  const handleCopyIcd10 = useCallback(async () => {
    if (!entry?.icd10_codes?.length) return;
    const text = entry.icd10_codes.join(', ');
    try {
      await Clipboard.setStringAsync(text);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      toast.show(t(lang, 'opd.copied.icd10'));
      setIcd10Copied(true);
      setTimeout(() => setIcd10Copied(false), 2000);
    } catch {
      // Clipboard may be unavailable in certain test / web environments — ignore
    }
  }, [entry?.icd10_codes, lang, toast]);

  // ── Note save ────────────────────────────────────────────────────────────

  const handleNoteSave = useCallback(() => {
    if (looksLikePhi(noteText)) {
      setPhiWarning(true);
      Alert.alert(
        '입력 확인',
        t(lang, 'opd.note.phiWarning'),
        [{ text: '확인', style: 'cancel' }],
      );
      return;
    }
    setPhiWarning(false);
    upsertNote(guidelineId, noteText);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 2000);
  }, [guidelineId, lang, noteText, upsertNote]);

  // ── Open official URL ────────────────────────────────────────────────────

  const handleOpenOfficial = useCallback(async () => {
    const url = entry?.official_url;
    if (!url) {
      Alert.alert('링크 없음', '학회 공식 페이지 URL 이 등록되지 않았어요.');
      return;
    }
    if (await Linking.canOpenURL(url)) {
      await Linking.openURL(url);
    } else {
      Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${url}`);
    }
  }, [entry?.official_url]);

  // ── Loading state ────────────────────────────────────────────────────────

  if (guidelinesQ.isLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 48,
        }}
        accessibilityLabel="가이드라인 불러오는 중"
        accessibilityRole="progressbar"
      >
        <ActivityIndicator size="large" color={BRAND_500} />
        <Text style={{ marginTop: 12, fontSize: 13, color: TEXT_SEC }}>
          가이드라인 불러오는 중…
        </Text>
      </View>
    );
  }

  // ── Empty / error state ───────────────────────────────────────────────────

  if (!entry) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 32,
        }}
      >
        <BookOpen size={32} color={TEXT_TER} strokeWidth={1.5} />
        <Text
          style={{
            marginTop: 12,
            fontSize: 15,
            fontWeight: '600',
            color: TEXT_SEC,
            textAlign: 'center',
          }}
        >
          {t(lang, 'opd.empty.guideline')}
        </Text>
      </View>
    );
  }

  // ── Main render ───────────────────────────────────────────────────────────

  const societyName = entry.society.name_ko;
  const year = entry.publication_year;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: SECTION_BG }}
      contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      {/* ── 1. 가이드라인 ──────────────────────────────────────── */}
      <SectionCard>
        <SectionHeader
          icon={<BookOpen size={14} color={BRAND_700} strokeWidth={2.2} />}
          label={t(lang, 'opd.section.guideline')}
        />
        <View style={{ padding: 16, gap: 6 }}>
          <Text
            style={{
              fontSize: fullscreen ? 17 : 15,
              fontWeight: '700',
              color: TEXT_PRI,
              lineHeight: fullscreen ? 26 : 22,
            }}
            numberOfLines={3}
            accessibilityRole="header"
          >
            {entry.title_ko}
          </Text>

          <View
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
          >
            <View
              style={{
                width: 4,
                height: 4,
                borderRadius: 2,
                backgroundColor: BRAND_500,
              }}
            />
            <Text
              style={{ fontSize: 12, fontWeight: '600', color: BRAND_700 }}
            >
              {societyName}
            </Text>
            <Text style={{ fontSize: 12, color: TEXT_TER }}>· {year}</Text>
          </View>

          {recentlyChanged && daysSince !== null ? (
            <RecentlyChangedBadge daysSince={daysSince} lang={lang} />
          ) : null}
        </View>
      </SectionCard>

      {/* ── 2. 관련 약물 ───────────────────────────────────────── */}
      {relatedDrugs.length > 0 ? (
        <SectionCard>
          <SectionHeader
            icon={<Pill size={14} color={BRAND_700} strokeWidth={2.2} />}
            label={t(lang, 'opd.section.drugs')}
          />
          <View style={{ padding: 16, gap: 10 }}>
            <View
              style={{
                backgroundColor: BRAND_50,
                borderRadius: 8,
                paddingHorizontal: 10,
                paddingVertical: 4,
                alignSelf: 'flex-start',
              }}
            >
              <Text
                style={{
                  fontSize: 10,
                  fontWeight: '700',
                  color: BRAND_700,
                  letterSpacing: 0.3,
                }}
              >
                {t(lang, 'opd.drugs.referenceLabel').toUpperCase()}
              </Text>
            </View>

            {relatedDrugs.map((drug) => {
              const firstDose = drug.doses[0];
              return (
                <View
                  key={drug.id}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'flex-start',
                    gap: 8,
                  }}
                  accessibilityRole="text"
                  accessibilityLabel={`${drug.nameKo} ${firstDose?.doseRange ?? ''}`}
                >
                  <View
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: 2.5,
                      backgroundColor: BRAND_500,
                      marginTop: 7,
                      flexShrink: 0,
                    }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: '700',
                        color: TEXT_PRI,
                      }}
                    >
                      {drug.nameKo}
                    </Text>
                    {firstDose ? (
                      <Text
                        style={{
                          fontSize: 12,
                          color: TEXT_SEC,
                          marginTop: 2,
                          lineHeight: 18,
                        }}
                      >
                        {firstDose.doseRange}
                        {firstDose.maxDose
                          ? ` (최대 ${firstDose.maxDose})`
                          : ''}
                      </Text>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        </SectionCard>
      ) : null}

      {/* ── 3. ICD-10 ──────────────────────────────────────────── */}
      {(entry.icd10_codes?.length ?? 0) > 0 ? (
        <SectionCard>
          <SectionHeader
            icon={
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '800',
                  color: BRAND_700,
                }}
              >
                ICD
              </Text>
            }
            label={t(lang, 'opd.section.icd10')}
          />
          <View style={{ padding: 16 }}>
            <View style={{ gap: 6, marginBottom: 12 }}>
              {entry.icd10_codes!.map((code) => (
                <View
                  key={code}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                  }}
                  accessibilityRole="text"
                  accessibilityLabel={`ICD-10 ${code}`}
                >
                  <View
                    style={{
                      backgroundColor: BRAND_50,
                      borderRadius: 6,
                      paddingHorizontal: 8,
                      paddingVertical: 3,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: '700',
                        color: BRAND_700,
                        letterSpacing: 0.5,
                      }}
                    >
                      {code}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <Pressable
              onPress={handleCopyIcd10}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                alignSelf: 'flex-start',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: icd10Copied ? SUCCESS : BORDER,
                backgroundColor: icd10Copied ? '#F0FDF4' : CARD_BG,
              }}
              accessibilityRole="button"
              accessibilityLabel={`${t(lang, 'opd.cta.copyIcd10')} ${entry.icd10_codes?.join(', ')}`}
            >
              <Copy
                size={13}
                color={icd10Copied ? SUCCESS : TEXT_SEC}
                strokeWidth={2.2}
              />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: icd10Copied ? SUCCESS : TEXT_SEC,
                }}
              >
                {icd10Copied
                  ? t(lang, 'opd.icd10.copied')
                  : t(lang, 'opd.cta.copyIcd10')}
              </Text>
            </Pressable>
          </View>
        </SectionCard>
      ) : null}

      {/* ── 4. 환자 메모 ───────────────────────────────────────── */}
      <SectionCard>
        <SectionHeader
          icon={<StickyNote size={14} color={BRAND_700} strokeWidth={2.2} />}
          label={t(lang, 'opd.section.note')}
        />
        <View style={{ padding: 16, gap: 10 }}>
          <TextInput
            value={noteText}
            onChangeText={(v) => {
              setNoteText(v);
              if (phiWarning) setPhiWarning(false);
            }}
            placeholder={t(lang, 'opd.note.placeholder')}
            placeholderTextColor={TEXT_TER}
            multiline
            numberOfLines={4}
            maxLength={1000}
            style={{
              minHeight: 80,
              borderWidth: 1,
              borderColor: phiWarning ? semantic.danger : BORDER,
              borderRadius: 10,
              padding: 12,
              fontSize: fullscreen ? 16 : 14,
              color: TEXT_PRI,
              backgroundColor: phiWarning ? '#FEF2F2' : bg.secondary,
              lineHeight: fullscreen ? 24 : 20,
              textAlignVertical: 'top',
            }}
            accessibilityLabel={t(lang, 'opd.section.note')}
            accessibilityHint={t(lang, 'opd.note.placeholder')}
            allowFontScaling
          />

          {phiWarning ? (
            <Text
              style={{
                fontSize: 11,
                color: semantic.danger,
                lineHeight: 16,
              }}
              accessibilityRole="alert"
            >
              {t(lang, 'opd.note.phiWarning')}
            </Text>
          ) : null}

          <Pressable
            onPress={handleNoteSave}
            style={{
              height: 42,
              borderRadius: 10,
              backgroundColor: noteSaved ? SUCCESS : BRAND_700,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            accessibilityRole="button"
            accessibilityLabel={
              noteSaved
                ? t(lang, 'opd.note.saved')
                : t(lang, 'opd.note.save')
            }
          >
            <Text
              style={{ fontSize: 14, fontWeight: '800', color: '#FFFFFF' }}
            >
              {noteSaved
                ? t(lang, 'opd.note.saved')
                : t(lang, 'opd.note.save')}
            </Text>
          </Pressable>
        </View>
      </SectionCard>

      {/* ── 5. 원본 가이드라인 보기 ─────────────────────────────── */}
      <SectionCard>
        <Pressable
          onPress={handleOpenOfficial}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: 16,
          }}
          accessibilityRole="link"
          accessibilityLabel={`${t(lang, 'opd.section.openOfficial')}, ${societyName}`}
          accessibilityHint="외부 브라우저에서 학회 공식 페이지가 열립니다"
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <ExternalLink size={18} color={BRAND_700} strokeWidth={2.2} />
            <View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '700',
                  color: BRAND_700,
                }}
              >
                {t(lang, 'opd.section.openOfficial')}
              </Text>
              <Text style={{ fontSize: 11, color: TEXT_TER, marginTop: 1 }}>
                {societyName}
              </Text>
            </View>
          </View>
          <ExternalLink size={14} color={TEXT_TER} strokeWidth={2} />
        </Pressable>
      </SectionCard>

      {/* ── 6. 내 PDF (R191 personal library — optional) ─────── */}
      <PersonalLibraryLinkRow guidelineId={guidelineId} />
    </ScrollView>
  );
}
