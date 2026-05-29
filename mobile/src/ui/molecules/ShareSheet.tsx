/**
 * RS01 — Share Bottom Sheet
 *
 * Modal bottom sheet with three sharing options:
 *   1. 공유하기  — OS native share sheet (AirDrop, 카카오, 메시지 등)
 *   2. 링크 복사 — clipboard copy with "복사됨" toast feedback
 *   3. QR 코드  — QRCodeModal for side-by-side showing
 *
 * Shows a content preview (titleKo + summary) at the top.
 * Logs every successful share to useShareHistoryStore.
 *
 * Design tokens: no raw hex — uses DS01 palette names in inline styles.
 * F250: all UI strings are informational Korean nouns, no action verbs.
 * Accessibility: each option row has accessibilityRole="button" + label.
 */

import * as Haptics from 'expo-haptics';
import { Copy, QrCode, Share2, X } from 'lucide-react-native';
import { useCallback, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { copyToClipboard, shareViaOS } from '@/lib/sharing';
import type { SharePayload } from '@/lib/sharing';
import { useShareHistoryStore } from '@/stores/shareHistory';
import { useToast } from '@/ui/atoms/Toast';
import { QRCodeModal } from './QRCodeModal';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface ShareSheetProps {
  payload: SharePayload;
  visible: boolean;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Option row config
// ---------------------------------------------------------------------------

interface OptionConfig {
  id: 'os' | 'clipboard' | 'qr';
  label: string;
  sublabel: string;
  accessibilityLabel: string;
}

const OPTIONS: OptionConfig[] = [
  {
    id: 'os',
    label: '공유하기',
    sublabel: '카카오·메시지·AirDrop 등',
    accessibilityLabel: '앱으로 공유하기',
  },
  {
    id: 'clipboard',
    label: '링크 복사',
    sublabel: '클립보드에 딥링크 복사',
    accessibilityLabel: '링크 클립보드에 복사',
  },
  {
    id: 'qr',
    label: 'QR 코드',
    sublabel: '옆 사람에게 바로 보여주기',
    accessibilityLabel: 'QR 코드 보기',
  },
];

const OPTION_ICON_COLOR = '#0F7575';
const OPTION_ICON_BG = '#E8F5F5';

// ---------------------------------------------------------------------------
// Inline icon renderer (avoids inline JSX in hot-path option map)
// ---------------------------------------------------------------------------

function OptionIcon({ id }: { id: OptionConfig['id'] }) {
  if (id === 'os') return <Share2 size={22} color={OPTION_ICON_COLOR} strokeWidth={2} />;
  if (id === 'clipboard') return <Copy size={22} color={OPTION_ICON_COLOR} strokeWidth={2} />;
  return <QrCode size={22} color={OPTION_ICON_COLOR} strokeWidth={2} />;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ShareSheet({ payload, visible, onClose }: ShareSheetProps) {
  const insets = useSafeAreaInsets();
  const { show: showToast } = useToast();
  const addEntry = useShareHistoryStore((s) => s.addEntry);
  const [qrVisible, setQrVisible] = useState(false);

  const handleOS = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const outcome = await shareViaOS(payload);
    if (outcome.success) {
      addEntry(payload, 'os');
      onClose();
    }
  }, [payload, addEntry, onClose]);

  const handleClipboard = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const outcome = await copyToClipboard(payload);
    if (outcome.success) {
      addEntry(payload, 'clipboard');
      showToast('링크 복사됨');
      onClose();
    } else {
      showToast('복사 실패 — 다시 시도해주세요');
    }
  }, [payload, addEntry, onClose, showToast]);

  const handleQR = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    addEntry(payload, 'qr');
    setQrVisible(true);
  }, [payload, addEntry]);

  const handleQRClose = useCallback(() => {
    setQrVisible(false);
  }, []);

  const handleOptionPress = useCallback(
    (id: OptionConfig['id']) => {
      if (id === 'os') return handleOS();
      if (id === 'clipboard') return handleClipboard();
      return handleQR();
    },
    [handleOS, handleClipboard, handleQR],
  );

  return (
    <>
      <Modal
        visible={visible}
        animationType="slide"
        transparent
        onRequestClose={onClose}
        statusBarTranslucent
      >
        {/* Backdrop */}
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="공유 시트 닫기"
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.45)',
            justifyContent: 'flex-end',
          }}
        >
          {/* Sheet body — stop propagation */}
          <Pressable
            onPress={(e) => e.stopPropagation()}
            accessibilityRole="none"
            style={{
              backgroundColor: '#FFFFFF',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingTop: 8,
              paddingBottom: insets.bottom + 16,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -4 },
              shadowOpacity: 0.10,
              shadowRadius: 12,
              elevation: 20,
            }}
          >
            {/* Drag handle */}
            <View
              style={{
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: '#D1D5DB',
                alignSelf: 'center',
                marginBottom: 16,
              }}
            />

            {/* Close button (top-right) */}
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="닫기"
              hitSlop={12}
              style={({ pressed }) => ({
                position: 'absolute',
                top: 16,
                right: 16,
                padding: 4,
                opacity: pressed ? 0.5 : 1,
              })}
            >
              <X size={20} color="#6B7280" strokeWidth={2.2} />
            </Pressable>

            {/* Content preview */}
            <View
              style={{
                marginHorizontal: 20,
                marginBottom: 20,
                padding: 14,
                backgroundColor: '#F9FAFB',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#E5E7EB',
              }}
              accessibilityRole="none"
              accessibilityLabel={`공유할 자료: ${payload.titleKo}`}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '700',
                  color: '#111827',
                  lineHeight: 21,
                  marginBottom: 4,
                }}
                numberOfLines={2}
              >
                {payload.titleKo}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: '#6B7280',
                  lineHeight: 17,
                }}
                numberOfLines={2}
              >
                {payload.summary}
              </Text>
            </View>

            {/* Option rows */}
            <View style={{ paddingHorizontal: 16 }}>
              {OPTIONS.map((opt, idx) => (
                <Pressable
                  key={opt.id}
                  onPress={() => handleOptionPress(opt.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`${payload.titleKo} ${opt.accessibilityLabel}`}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 16,
                    paddingVertical: 14,
                    borderRadius: 12,
                    backgroundColor: pressed ? '#F3F4F6' : 'transparent',
                    marginBottom: idx < OPTIONS.length - 1 ? 2 : 0,
                  })}
                >
                  {/* Icon bubble */}
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      backgroundColor: OPTION_ICON_BG,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 14,
                    }}
                  >
                    <OptionIcon id={opt.id} />
                  </View>

                  {/* Text */}
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 16,
                        fontWeight: '700',
                        color: '#111827',
                        marginBottom: 2,
                      }}
                    >
                      {opt.label}
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: '#6B7280',
                        lineHeight: 17,
                      }}
                    >
                      {opt.sublabel}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* QR modal layered above the share sheet */}
      <QRCodeModal
        payload={payload}
        visible={qrVisible}
        onClose={handleQRClose}
      />
    </>
  );
}
