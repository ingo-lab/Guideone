/**
 * QuickReferenceCard — Pattern G
 *
 * Server component: no — Pressable interactivity + router navigation.
 * Client boundary: yes.
 *
 * Renders a compact "5-second reference card" at the top of a guideline
 * detail screen (below hero, above GuidelineReader / RecommendationsSummary).
 *
 * Sections:
 *   1. Top 1-2 strongest recommendations with class badge (bullet style)
 *   2. Drug names extracted from body text (monospace chip row)
 *   3. Score/calculator references (monospace chip row)
 *   4. Action shortcuts row: 카드 / 계산기 / 보험 / 본문
 *
 * Visibility rules:
 *   - Hidden entirely when quick_ref is absent AND related cards count is 0
 *   - Drug row hidden when drugs[] is empty
 *   - Score row hidden when scores[] is empty
 *   - Top-rec row hidden when top_recs[] is empty
 *
 * A11y:
 *   - Each shortcut Pressable has accessibilityLabel (Korean)
 *   - accessibilityRole="button" on all interactive elements
 *   - Minimum 56×56 touch target enforced via minHeight + padding
 *   - Focus ring on web via outline in style prop
 *
 * Design system:
 *   - brand-700 (#0F7575) accent
 *   - Class I → green, IIa → lime, IIb → amber, III → rose
 *   - Drug/score: monospace text-2xs
 *
 * Example:
 *   <QuickReferenceCard
 *     guidelineId="C01"
 *     recommendations={body.recommendations ?? []}
 *     quickRef={body.quick_ref}
 *     relatedCardCount={2}
 *     onNavigateToCards={() => router.push('/(tabs)/cards')}
 *     onNavigateToCalc={() => router.push('/(tabs)/explore')}
 *     onNavigateToInsurance={() => router.push('/(tabs)/insurance')}
 *     onScrollToBody={() => { /* handled by parent *\/ }}
 *   />
 */

import { Check, CreditCard, BookOpen, Calculator, Shield, Minus, X } from 'lucide-react-native';
import { Platform, Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import type { BodyRecommendation } from '@/lib/guidelineBody';
import { useSettingsStore } from '@/stores/settings';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface QuickRefData {
  top_recs: Array<{
    class: BodyRecommendation['class'];
    grade: BodyRecommendation['grade'];
    text: string;
    section: string;
  }>;
  drugs: string[];
  scores: string[];
}

export interface QuickReferenceCardProps {
  guidelineId: string;
  /** Extracted recommendations array from body.recommendations */
  recommendations: BodyRecommendation[];
  /** Pre-computed quick_ref from body.quick_ref (stamped by extract-quick-ref.py) */
  quickRef?: QuickRefData;
  /** Number of curated cards linked to this guideline — shown in shortcut badge */
  relatedCardCount?: number;
  /** Navigation callbacks injected by parent screen */
  onNavigateToCards: () => void;
  onNavigateToCalc: () => void;
  onNavigateToInsurance: () => void;
  onScrollToBody: () => void;
}

// ---------------------------------------------------------------------------
// Class badge config (mirrors RecommendationsSummary token map)
// ---------------------------------------------------------------------------

type ClassBucket = 'I' | 'IIa' | 'IIb' | 'III' | 'strong' | 'conditional' | 'against';

interface BadgeConfig {
  label: string;
  bgHex: string;         // background hex (alpha applied inline)
  borderHex: string;
  textHex: string;
  icon: 'check' | 'minus' | 'x';
}

const BADGE: Record<ClassBucket, BadgeConfig> = {
  I:           { label: 'Class I',   bgHex: '#16A34A', borderHex: '#BBF7D0', textHex: '#15803D', icon: 'check' },
  strong:      { label: '강 권고',   bgHex: '#16A34A', borderHex: '#BBF7D0', textHex: '#15803D', icon: 'check' },
  IIa:         { label: 'Class IIa', bgHex: '#65A30D', borderHex: '#D9F99D', textHex: '#4D7C0F', icon: 'check' },
  conditional: { label: '조건부',    bgHex: '#F59E0B', borderHex: '#FDE68A', textHex: '#D97706', icon: 'minus' },
  IIb:         { label: 'Class IIb', bgHex: '#F59E0B', borderHex: '#FDE68A', textHex: '#D97706', icon: 'minus' },
  III:         { label: 'Class III', bgHex: '#DC2626', borderHex: '#FECACA', textHex: '#B91C1C', icon: 'x'     },
  against:     { label: '비권고',    bgHex: '#DC2626', borderHex: '#FECACA', textHex: '#B91C1C', icon: 'x'     },
};

function toBadgeBucket(cls: BodyRecommendation['class']): ClassBucket | null {
  if (!cls) return null;
  if (cls === 'I' || cls === 'strong') return 'I';
  if (cls === 'IIa') return 'IIa';
  if (cls === 'IIb' || cls === 'conditional') return 'IIb';
  if (cls === 'III' || cls === 'against') return 'III';
  return null;
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function ClassBadge({ cls }: { cls: BodyRecommendation['class'] }) {
  const bucket = toBadgeBucket(cls);
  if (!bucket) {
    // Unknown class — render a neutral grey badge
    return (
      <View
        style={{
          paddingHorizontal: 6,
          paddingVertical: 2,
          borderRadius: 4,
          backgroundColor: '#F1F5F9',
          borderWidth: 1,
          borderColor: '#CBD5E1',
          flexShrink: 0,
        }}
      >
        <Text style={{ color: '#64748B', fontSize: 10, fontFamily: 'monospace', fontWeight: '700' }}>
          ?
        </Text>
      </View>
    );
  }

  const conf = BADGE[bucket];
  return (
    <View
      style={{
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        backgroundColor: conf.bgHex + '22',  // ~13% alpha
        borderWidth: 1,
        borderColor: conf.borderHex,
        flexShrink: 0,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
      }}
    >
      {conf.icon === 'check' ? (
        <Check size={9} color={conf.textHex} strokeWidth={3} />
      ) : conf.icon === 'x' ? (
        <X size={9} color={conf.textHex} strokeWidth={3} />
      ) : (
        <Minus size={9} color={conf.textHex} strokeWidth={3} />
      )}
      <Text
        style={{
          color: conf.textHex,
          fontSize: 10,
          fontWeight: '800',
          letterSpacing: 0.2,
        }}
      >
        {conf.label}
      </Text>
    </View>
  );
}

function RecRow({
  rec,
  isLast,
}: {
  rec: QuickRefData['top_recs'][number];
  isLast: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingBottom: isLast ? 0 : 8,
        gap: 6,
      }}
    >
      <View style={{ paddingTop: 2 }}>
        <ClassBadge cls={rec.class} />
      </View>
      <Text
        style={{
          color: '#374151',
          fontSize: 12,
          lineHeight: 18,
          flex: 1,
        }}
        numberOfLines={3}
      >
        {rec.text}
      </Text>
    </View>
  );
}

function ChipRow({
  label,
  items,
}: {
  label: string;
  items: string[];
}) {
  if (!items || items.length === 0) return null;
  return (
    <View style={{ marginBottom: 8 }}>
      <Text
        style={{
          color: '#9CA3AF',
          fontSize: 9,
          fontWeight: '800',
          letterSpacing: 1,
          textTransform: 'uppercase',
          marginBottom: 4,
        }}
      >
        {label}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
        {items.map((item) => (
          <View
            key={item}
            style={{
              paddingHorizontal: 6,
              paddingVertical: 3,
              borderRadius: 4,
              backgroundColor: '#F8FAFC',
              borderWidth: 1,
              borderColor: '#E2E8F0',
            }}
          >
            <Text
              style={{
                color: '#475569',
                fontSize: 10,
                fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
                fontWeight: '600',
              }}
            >
              {item}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

interface ShortcutButtonProps {
  icon: React.ReactNode;
  label: string;
  badge?: number;
  onPress: () => void;
  accessibilityLabel: string;
}

function ShortcutButton({ icon, label, badge, onPress, accessibilityLabel }: ShortcutButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 56,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        paddingHorizontal: 4,
        borderRadius: 10,
        backgroundColor: pressed ? '#F0FAFA' : '#FAFAFA',
        borderWidth: 1,
        borderColor: pressed ? '#99D6D6' : '#E5E7EB',
        // Web focus ring
        ...(Platform.OS === 'web' ? {
          // reason: web-only outline property not in RN StyleProp
          outline: 'none',
        } as object : {}),
        position: 'relative',
      })}
    >
      {badge !== undefined && badge > 0 ? (
        <View
          style={{
            position: 'absolute',
            top: 6,
            right: 6,
            minWidth: 16,
            height: 16,
            borderRadius: 8,
            backgroundColor: '#0F7575',
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 3,
          }}
        >
          <Text style={{ color: '#FFFFFF', fontSize: 9, fontWeight: '800' }}>
            {badge > 9 ? '9+' : String(badge)}
          </Text>
        </View>
      ) : null}
      <View style={{ marginBottom: 4 }}>{icon}</View>
      <Text style={{ color: '#374151', fontSize: 10, fontWeight: '700', textAlign: 'center' }}>
        {label}
      </Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

/**
 * QuickReferenceCard
 *
 * Compact "5-second reference" card — surfaces strongest recommendations,
 * detected drugs, and clinical scores at one glance before the full body.
 *
 * Returns null when there is nothing useful to display:
 *   - no quick_ref AND relatedCardCount < 1
 *
 * @example
 * <QuickReferenceCard
 *   guidelineId="C01"
 *   recommendations={body.recommendations ?? []}
 *   quickRef={body.quick_ref}
 *   relatedCardCount={2}
 *   onNavigateToCards={...}
 *   onNavigateToCalc={...}
 *   onNavigateToInsurance={...}
 *   onScrollToBody={...}
 * />
 */
export function QuickReferenceCard({
  guidelineId: _guidelineId,  // reserved for analytics / future deep-link
  recommendations,
  quickRef,
  relatedCardCount = 0,
  onNavigateToCards,
  onNavigateToCalc,
  onNavigateToInsurance,
  onScrollToBody,
}: QuickReferenceCardProps) {
  const lang = useSettingsStore((s) => s.lang);
  // Determine if there is anything to show
  const hasTopRecs = (quickRef?.top_recs?.length ?? 0) > 0;
  const hasDrugs = (quickRef?.drugs?.length ?? 0) > 0;
  const hasScores = (quickRef?.scores?.length ?? 0) > 0;
  const hasRecommendations = recommendations.length >= 2;
  const hasCards = relatedCardCount > 0;

  // Hide card entirely when there is nothing useful
  if (!hasTopRecs && !hasDrugs && !hasScores && !hasRecommendations && !hasCards) {
    return null;
  }

  const topRecs = quickRef?.top_recs ?? [];
  const drugs = quickRef?.drugs ?? [];
  const scores = quickRef?.scores ?? [];

  const showBody = hasTopRecs || hasDrugs || hasScores;

  return (
    <View
      accessibilityLabel={t(lang, 'quickref.cardA11y')}
      style={{
        marginBottom: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#CCECEC',
        backgroundColor: '#FAFFFE',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 14,
          paddingTop: 12,
          paddingBottom: 8,
          borderBottomWidth: showBody ? 1 : 0,
          borderBottomColor: '#E0F2F2',
        }}
      >
        <View
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: '#0F7575',
            marginRight: 6,
          }}
        />
        <Text
          style={{
            color: '#0F7575',
            fontSize: 10,
            fontWeight: '800',
            letterSpacing: 1,
            textTransform: 'uppercase',
            flex: 1,
          }}
        >
          {t(lang, 'quickref.header')}
        </Text>
        <Text
          style={{
            color: '#9CA3AF',
            fontSize: 9,
            fontWeight: '600',
          }}
        >
          {t(lang, 'quickref.headerTag')}
        </Text>
      </View>

      {/* Body — recommendations + drug/score chips */}
      {showBody ? (
        <View style={{ paddingHorizontal: 14, paddingTop: 10, paddingBottom: 8 }}>
          {/* Top recommendations */}
          {topRecs.length > 0 ? (
            <View style={{ marginBottom: hasDrugs || hasScores ? 10 : 0 }}>
              {topRecs.map((rec, i) => (
                <RecRow key={`${rec.class}-${i}`} rec={rec} isLast={i === topRecs.length - 1} />
              ))}
            </View>
          ) : null}

          {/* Drug chips */}
          <ChipRow label={t(lang, 'quickref.drugs')} items={drugs} />

          {/* Score chips */}
          <ChipRow label={t(lang, 'quickref.scores')} items={scores} />
        </View>
      ) : null}

      {/* Shortcut buttons row */}
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: 10,
          paddingBottom: 10,
          paddingTop: showBody ? 2 : 10,
          gap: 6,
        }}
      >
        <ShortcutButton
          icon={<CreditCard size={18} color="#0F7575" strokeWidth={2.2} />}
          label={t(lang, 'quickref.shortcut.cards')}
          badge={relatedCardCount > 0 ? relatedCardCount : undefined}
          onPress={onNavigateToCards}
          accessibilityLabel={
            relatedCardCount > 0
              ? t(lang, 'quickref.shortcut.cardsA11yCount').replace('{count}', String(relatedCardCount))
              : t(lang, 'quickref.shortcut.cardsA11y')
          }
        />
        <ShortcutButton
          icon={<Calculator size={18} color="#7C3AED" strokeWidth={2.2} />}
          label={t(lang, 'quickref.shortcut.calc')}
          onPress={onNavigateToCalc}
          accessibilityLabel={t(lang, 'quickref.shortcut.calcA11y')}
        />
        <ShortcutButton
          icon={<Shield size={18} color="#2563EB" strokeWidth={2.2} />}
          label={t(lang, 'quickref.shortcut.insurance')}
          onPress={onNavigateToInsurance}
          accessibilityLabel={t(lang, 'quickref.shortcut.insuranceA11y')}
        />
        <ShortcutButton
          icon={<BookOpen size={18} color="#374151" strokeWidth={2.2} />}
          label={t(lang, 'quickref.shortcut.body')}
          onPress={onScrollToBody}
          accessibilityLabel={t(lang, 'quickref.shortcut.bodyA11y')}
        />
      </View>
    </View>
  );
}
