/**
 * ComparisonView — Pattern B side-by-side component.
 *
 * Server component: no — Pressable interactivity + tab state.
 * Client boundary: yes.
 *
 * Props:
 *   guidelines   Up to 3 GuidelineIndexEntry items (must share specialty).
 *   bodies       Corresponding GuidelineBodyDoc[] (same index order, may be null
 *                when body is not yet ingested — component renders graceful stub).
 *
 * Layout:
 *   - Wide (>=768px): N-column grid, each column = one guideline.
 *   - Narrow (mobile): Tab strip + single-column scroll.
 *
 * Diff highlighting:
 *   - Recommendation rows are compared by keywords_ko / drug-name intersection.
 *   - "differ" (amber bg) when same-row text has ≥1 keyword mismatch.
 *   - "new" (green bg) when a rec exists in col B/C but not A.
 *   - Computed purely via set intersection — no heavy diff library.
 *
 * Synchronized scrolling (web only):
 *   - Each column <ScrollView> shares a single onScroll handler that writes
 *     scrollY to a ref. On web the other columns are driven via ref.scrollTo.
 *   - On native ScrollView, scrollTo is a no-op so this is silently skipped.
 *
 * A11y:
 *   - Tab strip buttons have accessibilityRole="tab" + accessibilityState.selected.
 *   - Each column header has accessibilityRole="columnheader".
 *   - Diff cells have accessibilityLabel describing the diff type.
 *
 * Performance note (2 bodies × 50 sections × 10 paragraphs):
 *   - 1000 paragraph cells rendered as plain <Text> — no FlashList needed.
 *   - Total estimated ~1000 RN nodes. Budget: <80ms initial render on mid-range.
 *   - We render MAX_SECTIONS_DISPLAY=30 per column; "show more" CTA below that.
 *
 * Example:
 *   <ComparisonView
 *     guidelines={[c01Entry, int_acc01Entry]}
 *     bodies={[c01Body, int_acc01Body]}
 *   />
 */

import { useState, useRef, useCallback } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from 'react-native';
import { GitCompareArrows, Minus, Check, X } from 'lucide-react-native';

import { t } from '@/i18n/strings';
import type { GuidelineIndexEntry } from '@/lib/api';
import type { GuidelineBodyDoc, BodyRecommendation } from '@/lib/guidelineBody';
import { useResponsive } from '@/lib/useResponsive';
import type { Lang } from '@/stores/settings';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MAX_SECTIONS_DISPLAY = 30;

const REGION_EMOJI: Record<string, string> = {
  kr: '🇰🇷',
  us: '🇺🇸',
  eu: '🇪🇺',
  jp: '🇯🇵',
  global: '🌍',
};

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ComparisonViewProps {
  guidelines: GuidelineIndexEntry[];
  /** Parallel array to guidelines. null entry = body not yet ingested. */
  bodies: Array<GuidelineBodyDoc | null>;
}

// ---------------------------------------------------------------------------
// Helpers: recommendation comparison
// ---------------------------------------------------------------------------

/** Normalise a recommendation text to a set of lowercase word tokens. */
function tokenise(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^가-힣a-z0-9\s]/gi, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 1),
  );
}

/**
 * Given a list of recs across columns, compute a cross-column diff label for
 * each (colIdx, recIdx) cell.
 *   'match'  — same token bucket as col-0 equivalent row
 *   'differ' — has a counterpart in col-0 but ≥30% token divergence
 *   'new'    — no counterpart in col-0
 */
type DiffLabel = 'match' | 'differ' | 'new' | 'none';

function computeDiffs(
  allRecs: Array<BodyRecommendation[]>,
): Array<DiffLabel[]> {
  if (allRecs.length < 2) return allRecs.map((r) => r.map(() => 'none' as DiffLabel));

  const baseRecs = allRecs[0];

  return allRecs.map((recs, colIdx) => {
    if (colIdx === 0) return recs.map(() => 'none' as DiffLabel);

    return recs.map((rec) => {
      // find closest base rec by token overlap
      const tRec = tokenise(rec.text);
      let bestOverlap = 0;
      let bestBase: BodyRecommendation | null = null;
      for (const base of baseRecs) {
        const tBase = tokenise(base.text);
        let shared = 0;
        for (const t of tRec) {
          if (tBase.has(t)) shared++;
        }
        const union = new Set([...tRec, ...tBase]).size;
        const jaccard = union > 0 ? shared / union : 0;
        if (jaccard > bestOverlap) {
          bestOverlap = jaccard;
          bestBase = base;
        }
      }
      if (!bestBase || bestOverlap < 0.1) return 'new';
      if (bestOverlap >= 0.5) return 'match';
      return 'differ';
    });
  });
}

/** Build per-column recommendation counts summary. */
function buildSummary(bodies: Array<GuidelineBodyDoc | null>, guidelines: GuidelineIndexEntry[]) {
  const counts = bodies.map((b) => b?.recommendations?.length ?? 0);

  // common recs: token overlap across all columns
  if (bodies.length < 2) return { counts, common: 0 };

  const allRecs = bodies.map((b) => b?.recommendations ?? []);
  if (allRecs[0].length === 0) return { counts, common: 0 };

  let common = 0;
  for (const baseRec of allRecs[0]) {
    const tBase = tokenise(baseRec.text);
    let foundInAll = true;
    for (let ci = 1; ci < allRecs.length; ci++) {
      const found = allRecs[ci].some((r) => {
        const tR = tokenise(r.text);
        let shared = 0;
        for (const t of tBase) if (tR.has(t)) shared++;
        const union = new Set([...tBase, ...tR]).size;
        return union > 0 && shared / union >= 0.5;
      });
      if (!found) { foundInAll = false; break; }
    }
    if (foundInAll) common++;
  }

  return { counts, common };
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function RecBadge({ cls }: { cls: BodyRecommendation['class'] }) {
  if (!cls) return null;
  const isI = cls === 'I' || cls === 'strong';
  const isIIa = cls === 'IIa';
  const isIII = cls === 'III' || cls === 'against';

  const bg = isI ? '#F0FDF4' : isIIa ? '#F7FEE7' : isIII ? '#FEF2F2' : '#FFFBEB';
  const border = isI ? '#BBF7D0' : isIIa ? '#D9F99D' : isIII ? '#FECACA' : '#FDE68A';
  const text = isI ? '#15803D' : isIIa ? '#4D7C0F' : isIII ? '#B91C1C' : '#D97706';
  const label = isI ? 'I' : isIIa ? 'IIa' : isIII ? 'III' : 'IIb';

  return (
    <View
      style={{
        paddingHorizontal: 5,
        paddingVertical: 2,
        borderRadius: 4,
        backgroundColor: bg,
        borderWidth: 1,
        borderColor: border,
        flexShrink: 0,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
      }}
    >
      {isI ? <Check size={8} color={text} strokeWidth={3} /> :
       isIII ? <X size={8} color={text} strokeWidth={3} /> :
       <Minus size={8} color={text} strokeWidth={3} />}
      <Text style={{ color: text, fontSize: 9, fontWeight: '800' }}>{label}</Text>
    </View>
  );
}

function DiffCell({
  rec,
  diff,
  lang,
}: {
  rec: BodyRecommendation;
  diff: DiffLabel;
  lang: Lang;
}) {
  const diffBg =
    diff === 'differ' ? '#FEFCE8' :
    diff === 'new'    ? '#F0FDF4' :
    undefined;
  const diffBorder =
    diff === 'differ' ? '#FDE047' :
    diff === 'new'    ? '#86EFAC' :
    undefined;

  const a11yKey =
    diff === 'new' ? 'comparison.a11y.recNew' :
    diff === 'differ' ? 'comparison.a11y.recDiffer' :
    'comparison.a11y.rec';

  return (
    <View
      style={{
        backgroundColor: diffBg,
        borderWidth: diffBorder ? 1 : 0,
        borderColor: diffBorder,
        borderRadius: 6,
        padding: diffBg ? 6 : 0,
        marginBottom: 6,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 5,
      }}
      accessibilityLabel={t(lang, a11yKey).replace('{text}', rec.text)}
    >
      <View style={{ paddingTop: 2 }}>
        <RecBadge cls={rec.class} />
      </View>
      <Text style={{ flex: 1, color: '#1F2937', fontSize: 11, lineHeight: 16 }}>
        {rec.text}
      </Text>
    </View>
  );
}

function EmptyColumn({ title }: { title: string }) {
  return (
    <View style={{ padding: 12, alignItems: 'center', justifyContent: 'center', flex: 1 }}>
      <Text style={{ color: '#9CA3AF', fontSize: 11, textAlign: 'center', lineHeight: 16 }}>
        {title}
      </Text>
    </View>
  );
}

// ─── Diff legend ────────────────────────────────────────────────────────────

function DiffLegend({ lang }: { lang: Lang }) {
  const items: { bg: string; border: string; label: string }[] = [
    { bg: '#F5F5F5', border: '#E5E7EB', label: t(lang, 'comparison.legend.same') },
    { bg: '#FEFCE8', border: '#FDE047', label: t(lang, 'comparison.legend.differ') },
    { bg: '#F0FDF4', border: '#86EFAC', label: t(lang, 'comparison.legend.new') },
  ];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingVertical: 10, paddingHorizontal: 16 }}>
      {items.map((it) => (
        <View key={it.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 3,
              backgroundColor: it.bg,
              borderWidth: 1,
              borderColor: it.border,
            }}
          />
          <Text style={{ color: '#6B7280', fontSize: 10 }}>{it.label}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── Summary strip ──────────────────────────────────────────────────────────

function SummaryStrip({
  guidelines,
  counts,
  common,
  lang,
}: {
  guidelines: GuidelineIndexEntry[];
  counts: number[];
  common: number;
  lang: Lang;
}) {
  const hasCounts = counts.some((c) => c > 0);
  if (!hasCounts) return null;

  const recLabel = guidelines
    .map((g, i) => `${g.society.code.toUpperCase()} ${counts[i]}`)
    .join(' / ');

  return (
    <View
      style={{
        marginHorizontal: 16,
        marginBottom: 12,
        padding: 12,
        backgroundColor: '#F0FAFA',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#CCECEC',
      }}
    >
      <Text style={{ color: '#0F7575', fontSize: 11, fontWeight: '800', marginBottom: 3 }}>
        {t(lang, 'comparison.summary.recCount')}
      </Text>
      <Text style={{ color: '#374151', fontSize: 12, lineHeight: 18 }}>
        {recLabel}
      </Text>
      {common > 0 ? (
        <Text style={{ color: '#6B7280', fontSize: 11, marginTop: 3 }}>
          {t(lang, 'comparison.summary.common').replace('{n}', String(common))}
        </Text>
      ) : null}
      <Text style={{ color: '#9CA3AF', fontSize: 9, marginTop: 6 }}>
        {t(lang, 'comparison.summary.note')}
      </Text>
    </View>
  );
}

// ─── Column header ──────────────────────────────────────────────────────────

function ColumnHeader({ guideline }: { guideline: GuidelineIndexEntry }) {
  const emoji = REGION_EMOJI[guideline.region ?? 'global'] ?? '🌍';
  const isKr = guideline.region === 'kr';

  return (
    <View
      accessibilityRole="header"
      style={{
        padding: 10,
        backgroundColor: isKr ? '#E6F4F4' : '#F5F3FF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
      }}
    >
      <Text style={{ fontSize: 16, marginBottom: 2 }}>{emoji}</Text>
      <Text
        style={{ fontSize: 10, fontWeight: '800', color: isKr ? '#0F7575' : '#6D28D9', lineHeight: 14 }}
        numberOfLines={2}
      >
        {guideline.society.name_ko}
      </Text>
      <Text style={{ fontSize: 9, color: '#6B7280', marginTop: 1 }}>
        {guideline.version}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Wide layout: N columns side-by-side
// ---------------------------------------------------------------------------

function WideLayout({
  guidelines,
  bodies,
  allRecs,
  diffs,
  lang,
}: {
  guidelines: GuidelineIndexEntry[];
  bodies: Array<GuidelineBodyDoc | null>;
  allRecs: BodyRecommendation[][];
  diffs: DiffLabel[][];
  lang: Lang;
}) {
  const scrollRefs = useRef<Array<ScrollView | null>>([]);
  const isProgrammaticScroll = useRef(false);

  const handleScroll = useCallback(
    (sourceIdx: number, e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (isProgrammaticScroll.current) return;
      if (Platform.OS !== 'web') return;
      const y = e.nativeEvent.contentOffset.y;
      isProgrammaticScroll.current = true;
      scrollRefs.current.forEach((ref, i) => {
        if (i !== sourceIdx && ref) {
          ref.scrollTo({ y, animated: false });
        }
      });
      // reset on next tick
      setTimeout(() => { isProgrammaticScroll.current = false; }, 0);
    },
    [],
  );

  const colCount = guidelines.length;
  const colFlex = 1 / colCount;

  return (
    <View style={{ flexDirection: 'row', flex: 1 }}>
      {guidelines.map((gl, ci) => {
        const body = bodies[ci];
        const recs = allRecs[ci];
        const colDiffs = diffs[ci];

        return (
          <ScrollView
            key={gl.id}
            ref={(r) => { scrollRefs.current[ci] = r; }}
            style={{ flex: colFlex, borderRightWidth: ci < colCount - 1 ? 1 : 0, borderRightColor: '#E5E7EB' }}
            showsVerticalScrollIndicator={false}
            onScroll={(e) => handleScroll(ci, e)}
            scrollEventThrottle={16}
          >
            <ColumnHeader guideline={gl} />

            {!body ? (
              <EmptyColumn title={t(lang, 'comparison.empty.short')} />
            ) : (
              <View style={{ padding: 10 }}>
                {/* Recommendations section */}
                {recs.length > 0 ? (
                  <View style={{ marginBottom: 8 }}>
                    <Text style={{ color: '#6B7280', fontSize: 9, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 }}>
                      {t(lang, 'comparison.col.recommendations')}
                    </Text>
                    {recs.slice(0, 12).map((rec, ri) => (
                      <DiffCell key={`${ci}-rec-${ri}`} rec={rec} diff={colDiffs[ri] ?? 'none'} lang={lang} />
                    ))}
                    {recs.length > 12 ? (
                      <Text style={{ color: '#9CA3AF', fontSize: 10, marginTop: 4 }}>
                        {t(lang, 'comparison.col.moreRecs').replace('{n}', String(recs.length - 12))}
                      </Text>
                    ) : null}
                  </View>
                ) : null}

                {/* Sections */}
                {body.sections.slice(0, MAX_SECTIONS_DISPLAY).map((sec, si) => (
                  <View key={`${ci}-sec-${si}`} style={{ marginBottom: 10 }}>
                    <Text style={{ color: '#374151', fontSize: 11, fontWeight: '700', marginBottom: 4, lineHeight: 16 }}>
                      {sec.heading}
                    </Text>
                    {sec.paragraphs.slice(0, 3).map((p, pi) => (
                      <Text key={`${ci}-sec-${si}-p-${pi}`} style={{ color: '#6B7280', fontSize: 10, lineHeight: 15, marginBottom: 3 }} numberOfLines={5}>
                        {p}
                      </Text>
                    ))}
                    {sec.paragraphs.length > 3 ? (
                      <Text style={{ color: '#9CA3AF', fontSize: 9 }}>
                        {t(lang, 'comparison.col.moreParas').replace('{n}', String(sec.paragraphs.length - 3))}
                      </Text>
                    ) : null}
                  </View>
                ))}

                {body.sections.length > MAX_SECTIONS_DISPLAY ? (
                  <Text style={{ color: '#9CA3AF', fontSize: 10, textAlign: 'center', marginTop: 6 }}>
                    {t(lang, 'comparison.col.allSections').replace('{n}', String(body.sections.length))}
                  </Text>
                ) : null}
              </View>
            )}
          </ScrollView>
        );
      })}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Mobile tab layout
// ---------------------------------------------------------------------------

function TabLayout({
  guidelines,
  bodies,
  allRecs,
  diffs,
  activeTab,
  onTabChange,
  lang,
}: {
  guidelines: GuidelineIndexEntry[];
  bodies: Array<GuidelineBodyDoc | null>;
  allRecs: BodyRecommendation[][];
  diffs: DiffLabel[][];
  activeTab: number;
  onTabChange: (idx: number) => void;
  lang: Lang;
}) {
  const gl = guidelines[activeTab];
  const body = bodies[activeTab];
  const recs = allRecs[activeTab];
  const colDiffs = diffs[activeTab];

  return (
    <View style={{ flex: 1 }}>
      {/* Tab strip */}
      <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#E5E7EB', backgroundColor: '#F9FAFB' }}>
        {guidelines.map((g, i) => {
          const isActive = i === activeTab;
          const emoji = REGION_EMOJI[g.region ?? 'global'] ?? '🌍';
          return (
            <Pressable
              key={g.id}
              onPress={() => onTabChange(i)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={t(lang, 'comparison.a11y.tab')
                .replace('{name}', g.society.name_ko)
                .replace('{version}', g.version)}
              style={{
                flex: 1,
                paddingVertical: 10,
                paddingHorizontal: 4,
                alignItems: 'center',
                borderBottomWidth: isActive ? 2 : 0,
                borderBottomColor: '#0F7575',
              }}
            >
              <Text style={{ fontSize: 14 }}>{emoji}</Text>
              <Text
                style={{ fontSize: 9, fontWeight: isActive ? '800' : '600', color: isActive ? '#0F7575' : '#6B7280', textAlign: 'center', marginTop: 2 }}
                numberOfLines={1}
              >
                {g.society.code.toUpperCase()} {g.version}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Active column body */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <ColumnHeader guideline={gl} />

        {!body ? (
          <EmptyColumn title={t(lang, 'comparison.empty.long')} />
        ) : (
          <View style={{ padding: 14 }}>
            {recs.length > 0 ? (
              <View style={{ marginBottom: 12 }}>
                <Text style={{ color: '#6B7280', fontSize: 9, fontWeight: '800', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 8 }}>
                  {t(lang, 'comparison.col.recommendations')}
                </Text>
                {recs.slice(0, 12).map((rec, ri) => (
                  <DiffCell key={`tab-rec-${ri}`} rec={rec} diff={colDiffs[ri] ?? 'none'} lang={lang} />
                ))}
                {recs.length > 12 ? (
                  <Text style={{ color: '#9CA3AF', fontSize: 10, marginTop: 4 }}>
                    {t(lang, 'comparison.col.moreRecs').replace('{n}', String(recs.length - 12))}
                  </Text>
                ) : null}
              </View>
            ) : null}

            {body.sections.slice(0, MAX_SECTIONS_DISPLAY).map((sec, si) => (
              <View key={`tab-sec-${si}`} style={{ marginBottom: 12 }}>
                <Text style={{ color: '#1F2937', fontSize: 13, fontWeight: '700', marginBottom: 5, lineHeight: 18 }}>
                  {sec.heading}
                </Text>
                {sec.paragraphs.slice(0, 5).map((p, pi) => (
                  <Text key={`tab-p-${pi}`} style={{ color: '#4B5563', fontSize: 13, lineHeight: 20, marginBottom: 4 }} numberOfLines={8}>
                    {p}
                  </Text>
                ))}
                {sec.paragraphs.length > 5 ? (
                  <Text style={{ color: '#9CA3AF', fontSize: 11 }}>
                    {t(lang, 'comparison.col.moreParas').replace('{n}', String(sec.paragraphs.length - 5))}
                  </Text>
                ) : null}
              </View>
            ))}

            {body.sections.length > MAX_SECTIONS_DISPLAY ? (
              <Text style={{ color: '#9CA3AF', fontSize: 11, textAlign: 'center', marginTop: 8 }}>
                {t(lang, 'comparison.col.allSections').replace('{n}', String(body.sections.length))}
              </Text>
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------

/**
 * ComparisonView
 *
 * Side-by-side guideline comparison panel (Pattern B).
 * On wide screens renders N equal-width columns with synchronised scrolling.
 * On narrow screens renders a tab strip + single-column view.
 *
 * @example
 * <ComparisonView
 *   guidelines={[c01, int_acc01]}
 *   bodies={[c01Body, int_acc01Body]}
 * />
 */
export function ComparisonView({ guidelines, bodies }: ComparisonViewProps) {
  const lang = useSettingsStore((s) => s.lang);
  const { isWide } = useResponsive();
  const [activeTab, setActiveTab] = useState(0);

  if (guidelines.length === 0) return null;

  // Build rec lists per column
  const allRecs: BodyRecommendation[][] = bodies.map((b) => b?.recommendations ?? []);

  // Compute diffs
  const diffs = computeDiffs(allRecs);

  // Summary
  const { counts, common } = buildSummary(bodies, guidelines);

  return (
    <View style={{ flex: 1 }}>
      {/* Header bar */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderBottomWidth: 1,
          borderBottomColor: '#E5E7EB',
          backgroundColor: '#FFFFFF',
        }}
      >
        <GitCompareArrows size={14} color="#0F7575" strokeWidth={2.4} />
        <Text style={{ color: '#0F7575', fontSize: 12, fontWeight: '800', marginLeft: 6, flex: 1 }}>
          {t(lang, 'comparison.header').replace('{n}', String(guidelines.length))}
        </Text>
        <Text style={{ color: '#9CA3AF', fontSize: 9, fontWeight: '600' }}>
          {t(lang, 'comparison.eduTag')}
        </Text>
      </View>

      {/* Summary strip */}
      <SummaryStrip
        guidelines={guidelines}
        counts={counts}
        common={common}
        lang={lang}
      />

      {/* Diff legend */}
      <DiffLegend lang={lang} />

      {/* Main content: wide vs. mobile */}
      {isWide ? (
        <WideLayout
          guidelines={guidelines}
          bodies={bodies}
          allRecs={allRecs}
          diffs={diffs}
          lang={lang}
        />
      ) : (
        <TabLayout
          guidelines={guidelines}
          bodies={bodies}
          allRecs={allRecs}
          diffs={diffs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          lang={lang}
        />
      )}

      {/* Disclaimer footer */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          backgroundColor: '#F9FAFB',
        }}
      >
        <Text style={{ color: '#9CA3AF', fontSize: 9, textAlign: 'center', lineHeight: 14 }}>
          {t(lang, 'comparison.footer')}
        </Text>
      </View>
    </View>
  );
}
