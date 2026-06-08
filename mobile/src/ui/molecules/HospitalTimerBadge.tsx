/**
 * HM02 — HospitalTimerBadge
 *
 * Displays hospital-specific protocol timer targets on clinical cards.
 * Reads the currently selected hospital config and shows relevant thresholds
 * for a given card type (stemi_reperfusion | sepsis | ami_aspirin | stroke | trauma).
 *
 * The badge is purely informational — no action verbs, no clinical decisions.
 * Reads from useHospitalConfig() which is backed by useHospitalConfigStore.
 *
 * DS01 migration: hard-coded hex → token-aligned classes.
 *   bg-brand-50 border-brand-100 → bg-token-surface-elevated border-token-border
 *   text-brand-700 → text-token-text-primary
 *   text-brand-500 → text-token-text-secondary
 *   text-brand-800 → text-token-text-primary
 *   Lucide icon color: #0F766E kept (lucide color prop not a Tailwind class);
 *   maps semantically to success token (clinical green).
 *
 * Usage:
 *   <HospitalTimerBadge cardId="card_stemi_reperfusion" />
 */

import { useRouter } from 'expo-router';
import { Building2, Clock } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { t } from '@/i18n/strings';
import { useHospitalConfig } from '@/lib/useHospitalConfig';
import { useHospitalConfigStore } from '@/stores/hospitalConfig';
import { useSettingsStore } from '@/stores/settings';

// Cards that trigger a specific timer display
const TIMER_CARD_IDS: Record<string, 'stemi' | 'sepsis' | 'stroke' | 'ami' | 'trauma'> = {
  card_stemi_reperfusion: 'stemi',
  card_stemi_initial_tx: 'ami',
  card_sepsis_bundle: 'sepsis',
  card_sepsis_tx: 'sepsis',
  card_stroke_tpa: 'stroke',
  card_trauma_activation: 'trauma',
};

// Partial title-based matching for cards without exact id match
function inferCardKind(cardId: string, titleKo?: string): 'stemi' | 'sepsis' | 'stroke' | 'ami' | 'trauma' | null {
  const id = cardId.toLowerCase();
  const title = (titleKo ?? '').toLowerCase();

  if (TIMER_CARD_IDS[cardId]) return TIMER_CARD_IDS[cardId];
  if (id.includes('stemi') && (id.includes('reperfusion') || id.includes('재관류'))) return 'stemi';
  if (id.includes('stemi') && (id.includes('initial') || id.includes('응급'))) return 'ami';
  if (id.includes('sepsis') || title.includes('패혈증')) return 'sepsis';
  if (id.includes('stroke') || title.includes('뇌졸중') || title.includes('tpa')) return 'stroke';
  if (id.includes('trauma') || title.includes('외상')) return 'trauma';
  if (id.includes('stemi')) return 'stemi';
  return null;
}

interface HospitalTimerBadgeProps {
  cardId: string;
  titleKo?: string;
}

// DS01: icon color string — lucide-react-native does not accept Tailwind classes.
// Maps to the clinical success green (same hue as --color-success token).
const ICON_COLOR = '#0F766E';

export function HospitalTimerBadge({ cardId, titleKo }: HospitalTimerBadgeProps) {
  const router = useRouter();
  const config = useHospitalConfig();
  const selectedCode = useHospitalConfigStore((s) => s.selected);
  const lang = useSettingsStore((s) => s.lang);

  const kind = inferCardKind(cardId, titleKo);
  if (!kind) return null;

  // Hospital name is DATA; only the "default" fallback is chrome.
  const hospitalLabel =
    selectedCode === 'default' ? t(lang, 'hospitaltimer.nationalStandard') : config.name_ko;

  const mins = (value: number): string =>
    t(lang, 'hospitaltimer.minutes').replace('{value}', String(value));
  const hours = (value: number): string =>
    value === 1
      ? t(lang, 'hospitaltimer.oneHour')
      : t(lang, 'hospitaltimer.hours').replace('{value}', String(value));

  type TimerRow = { label: string; value: string };
  let timers: TimerRow[] = [];

  switch (kind) {
    case 'stemi':
      timers = [
        { label: 'Door-to-Balloon', value: mins(config.stemi_d2b_target_min) },
      ];
      break;
    case 'ami':
      timers = [
        { label: 'Door-to-Drug', value: mins(config.ami_door_to_drug_min) },
        { label: 'Aspirin', value: mins(config.ami_aspirin_target_min) },
      ];
      break;
    case 'sepsis':
      timers = [
        { label: '1h-Bundle', value: hours(config.sepsis_bundle_target_h) },
      ];
      break;
    case 'stroke':
      timers = [
        { label: 'Door-to-Needle', value: mins(config.stroke_door_to_needle_min) },
      ];
      break;
    case 'trauma':
      timers = [
        { label: t(lang, 'hospitaltimer.traumaActivation'), value: mins(config.trauma_activation_target_min) },
      ];
      break;
  }

  return (
    <Pressable
      onPress={() => router.push('/profile/hospital')}
      className="mx-5 mt-5 bg-token-surface-elevated dark:bg-bg-d-secondary border border-token-border dark:border-bg-d-tertiary rounded-2xl px-4 py-3 active:opacity-80"
      accessibilityRole="button"
      accessibilityLabel={t(lang, 'hospitaltimer.a11y').replace('{hospital}', hospitalLabel)}
    >
      <View className="flex-row items-center mb-2">
        <Building2 size={13} color={ICON_COLOR} strokeWidth={2.2} />
        <Text className="text-token-text-primary dark:text-fg-d-primary text-2xs font-extrabold tracking-wide ml-1.5 uppercase">
          {hospitalLabel} · {t(lang, 'hospitaltimer.protocolBasis')}
        </Text>
      </View>
      <View className="flex-row flex-wrap gap-3">
        {timers.map((t) => (
          <View key={t.label} className="flex-row items-center">
            <Clock size={11} color={ICON_COLOR} strokeWidth={2.2} />
            <Text className="text-token-text-primary dark:text-fg-d-primary text-xs font-bold ml-1">
              {t.label}
            </Text>
            <Text className="text-token-text-secondary dark:text-fg-d-secondary text-xs font-extrabold ml-1">
              {t.value}
            </Text>
          </View>
        ))}
      </View>
      <Text className="text-token-text-secondary dark:text-fg-d-tertiary text-2xs mt-1.5">
        {t(lang, 'hospitaltimer.estimateHint')}
      </Text>
    </Pressable>
  );
}
