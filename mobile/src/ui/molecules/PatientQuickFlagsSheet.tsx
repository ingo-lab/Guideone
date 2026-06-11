/**
 * Round 183 — Feature 1: PatientQuickFlagsSheet molecule
 *
 * Bottom sheet modal showing all 5 flag toggles for a patient.
 * Opened via long-press on a patient card (from rounds/index.tsx).
 *
 * F250: all labels are informational nouns only.
 * A11Y: each row has accessibilityRole="switch".
 * PHI: receives alias (already PHI-safe) for display only.
 */

import { Modal, Pressable, Text, View } from 'react-native';

import { Fonts } from '@/../constants/theme';
import type { RoundsPatient } from '@/features/rounds/types';
import { t } from '@/i18n/strings';
import { useSettingsStore } from '@/stores/settings';
import { FLAG_CONFIGS, type PatientFlagKey } from './PatientQuickFlags';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export interface PatientQuickFlagsSheetProps {
  visible: boolean;
  patient: RoundsPatient | null;
  onToggleFlag: (flag: PatientFlagKey) => void;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function PatientQuickFlagsSheet({
  visible,
  patient,
  onToggleFlag,
  onClose,
}: PatientQuickFlagsSheetProps) {
  const lang = useSettingsStore((s) => s.lang);
  if (!patient) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <Pressable
        style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' }}
        onPress={onClose}
        accessibilityLabel={t(lang, 'patientflags.sheet.close')}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: '#FFFFFF',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: 40,
          }}
        >
          {/* Drag handle */}
          <View
            style={{
              width: 36,
              height: 4,
              borderRadius: 9999,
              backgroundColor: '#E5E7EB',
              alignSelf: 'center',
              marginBottom: 16,
            }}
          />

          {/* Header */}
          <Text
            style={{
              fontFamily: Fonts.displayExtraBold,
              fontSize: 16,
              color: '#191F28',
              marginBottom: 4,
            }}
            accessibilityRole="header"
          >
            {t(lang, 'patientflags.sheet.title')}
          </Text>
          <Text
            style={{
              fontFamily: Fonts.sansMedium,
              fontSize: 13,
              color: '#6B7280',
              marginBottom: 20,
            }}
          >
            {patient.alias} · {patient.diagnosis}
          </Text>

          {/* Flag rows */}
          {FLAG_CONFIGS.map(({ key, labelKey, Icon, color, bg }) => {
            const isActive = patient.flags?.[key] ?? false;
            const label = t(lang, labelKey);
            return (
              <Pressable
                key={key}
                onPress={() => onToggleFlag(key)}
                accessibilityRole="switch"
                accessibilityLabel={t(lang, 'patientflags.a11y.pill').replace('{label}', label)}
                accessibilityState={{ checked: isActive }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: 14,
                  borderBottomWidth: 1,
                  borderBottomColor: '#F3F4F6',
                  gap: 14,
                }}
              >
                {/* Icon tile */}
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    backgroundColor: isActive ? bg : '#F9FAFB',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={18} color={isActive ? color : '#9CA3AF'} strokeWidth={2.2} />
                </View>

                {/* Label */}
                <Text
                  style={{
                    flex: 1,
                    fontFamily: Fonts.sansSemiBold,
                    fontSize: 15,
                    color: isActive ? '#191F28' : '#6B7280',
                  }}
                >
                  {label}
                </Text>

                {/* Toggle pill */}
                <View
                  style={{
                    width: 48,
                    height: 26,
                    borderRadius: 9999,
                    backgroundColor: isActive ? color : '#E5E7EB',
                    justifyContent: 'center',
                    paddingHorizontal: 2,
                  }}
                >
                  <View
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 11,
                      backgroundColor: '#FFFFFF',
                      shadowColor: '#000',
                      shadowOpacity: 0.15,
                      shadowRadius: 2,
                      shadowOffset: { width: 0, height: 1 },
                      elevation: 2,
                      alignSelf: isActive ? 'flex-end' : 'flex-start',
                    }}
                  />
                </View>
              </Pressable>
            );
          })}

          {/* Close button */}
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={t(lang, 'patientflags.sheet.close')}
            style={{
              marginTop: 20,
              alignItems: 'center',
              paddingVertical: 12,
            }}
          >
            <Text
              style={{
                fontFamily: Fonts.sansSemiBold,
                fontSize: 14,
                color: '#6B7280',
              }}
            >
              {t(lang, 'patientflags.sheet.close')}
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
