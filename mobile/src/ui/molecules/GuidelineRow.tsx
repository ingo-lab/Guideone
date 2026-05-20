/**
 * GuidelineRow — Redesigned in Round 116.
 *
 * Layout matches card-guideline-row.html design spec:
 *   [40×40 society icon square] [content flex-1] [chevron-right 20px]
 *
 * Society icon square: rounded-lg (10px radius), specialty-aware color
 * via getSocietyVariant(), shows abbreviation text (KSC, KSID, AHA …).
 *
 * Meta row: 600-weight 11px fg-tertiary · letter-spacing 0.04em
 *   <em brand-600>{society}</em> · {year} · <class/LOE pill>
 *
 * Chevron replaces the previous ExternalLink icon — matches design handoff.
 *
 * Backward-compatible props: `regionMeta` is still accepted (used by parent
 * for the breadcrumb display) but no longer rendered inside the row since
 * the society icon square communicates origin visually.
 *
 * Round 116: full redesign. Previous impl: BookOpen/Globe icon + tag chips.
 */

import { ChevronRight } from 'lucide-react-native';
import { memo, useMemo } from 'react';
import { Text, View } from 'react-native';

import type { GuidelineIndexEntry } from '@/lib/api';
import { isRecentlyChanged, daysSinceRevision } from '@/lib/guidelineRevision';
import { rec } from '@/theme/tokens';
import { RecentlyChangedBadge } from '@/ui/atoms/RecentlyChangedBadge';
import { CardLongPressPreview } from './CardLongPressPreview';
import { getSocietyVariant } from './societyVariant';

interface RegionMeta {
  key: string;
  labelKo: string;
  labelEn: string;
  emoji: string;
}

export interface GuidelineRowProps {
  guideline: GuidelineIndexEntry;
  /** true when this row is the last in its group — omits bottom border */
  isLast: boolean;
  isEn: boolean;
  /** Kept for API compat — not rendered inside the row (Round 116). */
  regionMeta: RegionMeta | undefined;
  title: string;
  society: string;
  onPress: (g: GuidelineIndexEntry) => void;
}

// ── Recommendation class / LOE pill ──────────────────────────────────────────

interface RecPill {
  label: string;
  color: string;
}

/**
 * Derives the recommendation class/LOE pill from a guideline entry.
 *
 * Data: `g.keywords_ko` sometimes carries "Class I", "LOE A" strings; the
 * backend also populates `recommendation` on individual cards (not index).
 * For the index row we do keyword-scan only — no card fetch needed.
 */
function deriveRecPill(g: GuidelineIndexEntry): RecPill | null {
  const haystack = [
    ...(g.keywords_ko ?? []),
    g.title_ko,
    g.title_en ?? '',
  ].join(' ');

  if (/class\s*i(?!ia|iib|ii)/i.test(haystack)) return { label: 'Class I', color: rec.classI };
  if (/class\s*iia/i.test(haystack))             return { label: 'Class IIa', color: rec.classIIa };
  if (/class\s*iib/i.test(haystack))             return { label: 'Class IIb', color: rec.classIIb };
  if (/class\s*iii/i.test(haystack))             return { label: 'Class III', color: rec.classIII };
  if (/loe\s*a|level.*a/i.test(haystack))        return { label: 'LOE A', color: rec.levelA };
  if (/loe\s*b|level.*b/i.test(haystack))        return { label: 'LOE B', color: rec.levelB };
  if (/loe\s*c|level.*c/i.test(haystack))        return { label: 'LOE C', color: rec.levelC };
  return null;
}

// ── Row component ─────────────────────────────────────────────────────────────

function GuidelineRowImpl({
  guideline: g,
  isLast,
  isEn,
  title,
  society,
  onPress,
}: GuidelineRowProps) {
  // Memoize variant lookup (stable as long as society ref is stable)
  const variant = useMemo(() => getSocietyVariant(g.society), [g.society]);
  const pill = useMemo(() => deriveRecPill(g), [g]);

  // R195 — F080: recently-changed badge
  const recentlyChanged = useMemo(() => isRecentlyChanged(g), [g]);
  const revisionDays = useMemo(
    () => (recentlyChanged ? (daysSinceRevision(g) ?? 0) : null),
    [g, recentlyChanged],
  );

  // Subtitle: prefer keywords_ko joined, else title_en as cross-lang subtitle
  const subtitle = useMemo(() => {
    if (g.keywords_ko && g.keywords_ko.length > 0) {
      return g.keywords_ko.slice(0, 3).join(' · ');
    }
    if (!isEn && g.title_en) return g.title_en;
    if (isEn && g.title_ko) return g.title_ko;
    return null;
  }, [g.keywords_ko, g.title_en, g.title_ko, isEn]);

  // Build preview data for the long-press bottom sheet.
  // metaRows: license_type, region, up to 3 ICD-10 codes.
  const previewMetaRows = useMemo(() => {
    const rows: Array<{ label: string; value: string }> = [];
    if (g.license_type) rows.push({ label: '허가 유형', value: g.license_type });
    if (g.region_label_ko ?? g.region) {
      rows.push({ label: '지역', value: g.region_label_ko ?? g.region ?? '' });
    }
    if (g.icd10_codes && g.icd10_codes.length > 0) {
      rows.push({ label: 'ICD-10', value: g.icd10_codes.slice(0, 3).join(', ') });
    }
    return rows;
  }, [g.license_type, g.region_label_ko, g.region, g.icd10_codes]);

  const previewBody = useMemo(() => {
    const parts: string[] = [];
    if (subtitle) parts.push(subtitle);
    if (g.specialty_ko) parts.push(g.specialty_ko);
    return parts.length > 0 ? parts.join(' · ') : undefined;
  }, [subtitle, g.specialty_ko]);

  return (
    <CardLongPressPreview
      preview={{
        eyebrow: `${society} · ${g.publication_year}`,
        title,
        body: previewBody,
        metaRows: previewMetaRows,
      }}
      onTap={() => onPress(g)}
    >
      {/* ── Row inner content (displayed as the list surface) ── */}
      <View
        accessibilityRole="link"
        accessibilityLabel={`${title}, ${society} ${g.publication_year}`}
        className={`flex-row items-start px-4 py-3.5 gap-3 active:bg-bg-secondary ${
          !isLast ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
        }`}
      >
        {/* ── Society icon square ── */}
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: variant.bg,
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            marginTop: 1,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: '800',
              color: variant.fg,
              letterSpacing: -0.3,
            }}
            numberOfLines={1}
            adjustsFontSizeToFit
            accessibilityLabel={society}
          >
            {variant.abbrev}
          </Text>
        </View>

        {/* ── Content ── */}
        <View className="flex-1 min-w-0 mr-1">
          {/* Meta row: Society · Year · [Class/LOE pill] */}
          <View className="flex-row items-center flex-wrap mb-1" style={{ gap: 4 }}>
            <Text
              style={{
                fontSize: 11,
                fontWeight: '600',
                color: variant.fg,
                letterSpacing: 0.04 * 11,
              }}
              numberOfLines={1}
            >
              {society}
            </Text>
            <Text
              style={{ fontSize: 11, fontWeight: '600', color: '#8B95A1', letterSpacing: 0.04 * 11 }}
            >
              ·
            </Text>
            <Text
              style={{
                fontSize: 11,
                fontWeight: '600',
                color: '#8B95A1',
                letterSpacing: 0.04 * 11,
              }}
              className="tabular-nums"
            >
              {g.publication_year}
            </Text>
            {pill ? (
              <>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: '600',
                    color: '#8B95A1',
                    letterSpacing: 0.04 * 11,
                  }}
                >
                  ·
                </Text>
                <View
                  style={{
                    paddingHorizontal: 6,
                    paddingVertical: 1,
                    borderRadius: 9999,
                    backgroundColor: '#ECFDF5',
                    borderWidth: 1,
                    borderColor: `${pill.color}30`,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: '700',
                      color: pill.color,
                      letterSpacing: 0.04 * 10,
                    }}
                  >
                    {pill.label}
                  </Text>
                </View>
              </>
            ) : null}
          </View>

          {/* Title */}
          <Text
            style={{
              fontSize: 15,
              fontWeight: '700',
              color: '#191F28',
              letterSpacing: -0.01 * 15,
              marginBottom: recentlyChanged || subtitle ? 3 : 0,
            }}
            className="dark:text-fg-d-primary"
            numberOfLines={2}
          >
            {title}
          </Text>

          {/* R195 — Recently changed badge (compact) */}
          {recentlyChanged && revisionDays !== null ? (
            <View className="mb-1.5">
              <RecentlyChangedBadge
                daysSince={revisionDays}
                compact
                lang={isEn ? 'en' : 'ko'}
              />
            </View>
          ) : null}

          {/* Subtitle */}
          {subtitle ? (
            <Text
              style={{
                fontSize: 13,
                fontWeight: '500',
                color: '#4E5968',
              }}
              className="dark:text-fg-d-secondary"
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>

        {/* ── Chevron ── */}
        <View className="self-center">
          <ChevronRight size={20} color="#8B95A1" strokeWidth={2} />
        </View>
      </View>
    </CardLongPressPreview>
  );
}

export const GuidelineRow = memo(GuidelineRowImpl);
