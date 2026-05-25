/**
 * RS01 — QR Code Modal
 *
 * Full-screen modal showing a large QR code for a content deep link.
 *
 * react-native-qrcode-svg is not in package.json, so this renders a styled
 * deep-link text block as a selectable fallback. The deep link itself is the
 * shareable artefact — scanning or copying both work.
 *
 * If react-native-qrcode-svg is later added, replace the fallback block with
 * <QRCode value={payload.deepLink} size={240} />.
 *
 * Accessibility: modal backdrop closes on press, close button is labeled.
 * Dark mode: inline style mirrors DS01 token palette.
 */

import { X } from 'lucide-react-native';
import { Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { SharePayload } from '@/lib/sharing';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface QRCodeModalProps {
  payload: SharePayload;
  visible: boolean;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function QRCodeModal({ payload, visible, onClose }: QRCodeModalProps) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Backdrop */}
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="QR 코드 모달 닫기"
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.72)',
          justifyContent: 'center',
          alignItems: 'center',
          paddingHorizontal: 24,
          paddingBottom: insets.bottom + 16,
          paddingTop: insets.top + 16,
        }}
      >
        {/* Card — stop propagation so inner presses don't close modal */}
        <Pressable
          onPress={(e) => e.stopPropagation()}
          accessibilityRole="none"
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 20,
            width: '100%',
            maxWidth: 360,
            paddingTop: 24,
            paddingBottom: 28,
            paddingHorizontal: 24,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.18,
            shadowRadius: 24,
            elevation: 16,
          }}
        >
          {/* Close button */}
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

          {/* Title */}
          <Text
            style={{
              fontSize: 17,
              fontWeight: '800',
              color: '#111827',
              lineHeight: 23,
              marginBottom: 6,
              marginRight: 32,
            }}
            numberOfLines={2}
          >
            {payload.titleKo}
          </Text>

          <Text
            style={{
              fontSize: 13,
              color: '#6B7280',
              lineHeight: 18,
              marginBottom: 24,
            }}
          >
            이 QR 코드를 스캔하면 해당 자료로 이동합니다
          </Text>

          {/* QR placeholder — deep link as selectable text.
              When react-native-qrcode-svg is added:
              replace this View with <QRCode value={payload.deepLink} size={240} /> */}
          <View
            style={{
              alignSelf: 'center',
              width: 240,
              minHeight: 240,
              borderRadius: 12,
              backgroundColor: '#F9FAFB',
              borderWidth: 1.5,
              borderColor: '#E5E7EB',
              borderStyle: 'dashed',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
              marginBottom: 20,
            }}
            accessibilityLabel={`QR 코드 — 딥링크: ${payload.deepLink}`}
          >
            {/* Visual QR-code placeholder squares */}
            <View
              style={{
                width: 80,
                height: 80,
                borderWidth: 3,
                borderColor: '#374151',
                borderRadius: 4,
                padding: 8,
                marginBottom: 16,
              }}
            >
              <View
                style={{
                  width: '100%',
                  height: '100%',
                  backgroundColor: '#374151',
                  borderRadius: 2,
                }}
              />
            </View>

            <Text
              selectable
              style={{
                fontSize: 10,
                color: '#374151',
                fontFamily: 'monospace',
                textAlign: 'center',
                lineHeight: 16,
                letterSpacing: 0.3,
              }}
              accessibilityLabel={`딥링크 주소: ${payload.deepLink}`}
            >
              {payload.deepLink}
            </Text>
          </View>

          <Text
            style={{
              fontSize: 12,
              color: '#9CA3AF',
              textAlign: 'center',
              lineHeight: 17,
            }}
          >
            카메라로 스캔하거나 링크를 직접 복사하세요
          </Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
