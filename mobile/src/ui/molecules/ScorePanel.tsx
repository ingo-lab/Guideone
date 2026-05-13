/**
 * Round 165 — ScorePanel 모달
 *
 * displayStatus chip 옆 점수 아이콘 → 해당 분류 옵션에 매핑된
 * 임상 점수 참고 정보를 카드 목록으로 출력하는 bottom-sheet 모달.
 *
 * F250: 모든 UI 문구 명사형/정보형 — "처방"/"투여"/"시행"/"권고" 절대 X.
 * F120: 이 모달은 transient overlay — DisclaimerFooter 는 부모 화면 담당.
 *
 * Accessibility:
 *   - accessibilityViewIsModal on inner sheet
 *   - 닫기 버튼 accessibilityRole="button" + accessibilityLabel
 *   - 점수 카드 accessibilityRole="text" (정보 열람 전용)
 *   - 계산기 버튼 disabled 상태 accessibilityState 반영
 */

import { ExternalLink } from 'lucide-react-native';
import { Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native';

import { Fonts } from '@/constants/theme';
import { getClinicalScores } from '@/data/clinicalScores';
import { getPreset, type DisplayStatusPresetId } from '@/data/displayStatusPresets';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ScorePanelProps {
  visible: boolean;
  /** 점수 panel 을 열게 된 분류 옵션 라벨 (예: 'ESI 2', 'pre-op') */
  presetOption: string;
  /** 활성 preset ID */
  presetId: DisplayStatusPresetId;
  onClose: () => void;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const BRAND_700 = '#084848';
const SCORE_CARD_BG = '#F9FAFB';
const BORDER_COLOR = '#E5E7EB';

// ---------------------------------------------------------------------------
// ScoreCard — 개별 점수 정보 카드 (내부 전용)
// ---------------------------------------------------------------------------

interface ScoreCardProps {
  id: string;
  nameKo: string;
  nameEn: string;
  description: string;
  range: string;
  sourceUrl: string;
  whenToUse: string;
  calcRoute: string | null;
}

function ScoreCard({
  nameKo,
  nameEn,
  description,
  range,
  sourceUrl,
  whenToUse,
  calcRoute,
}: ScoreCardProps) {
  function handleSourcePress() {
    void Linking.openURL(sourceUrl);
  }

  return (
    <View
      accessibilityRole="text"
      style={{
        backgroundColor: SCORE_CARD_BG,
        borderRadius: 14,
        padding: 14,
        borderWidth: 1,
        borderColor: BORDER_COLOR,
        gap: 8,
      }}
    >
      {/* 이름 행 + 범위 pill */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1, gap: 1 }}>
          <Text
            style={{
              fontFamily: Fonts.displayExtraBold,
              fontSize: 15,
              color: '#191F28',
            }}
          >
            {nameKo}
          </Text>
          <Text
            style={{
              fontFamily: Fonts.sansRegular,
              fontSize: 11,
              color: '#6B7280',
            }}
          >
            {nameEn}
          </Text>
        </View>
        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 9999,
            backgroundColor: `${BRAND_700}18`,
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.monoSemiBold,
              fontSize: 11,
              color: BRAND_700,
            }}
          >
            {range}
          </Text>
        </View>
      </View>

      {/* 설명 */}
      <Text
        style={{
          fontFamily: Fonts.sansRegular,
          fontSize: 13,
          color: '#374151',
          lineHeight: 19,
        }}
      >
        {description}
      </Text>

      {/* 참고 시기 */}
      <View
        style={{
          backgroundColor: '#EEF2FF',
          borderRadius: 8,
          paddingHorizontal: 10,
          paddingVertical: 7,
        }}
      >
        <Text
          style={{
            fontFamily: Fonts.sansMedium,
            fontSize: 11,
            color: '#4338CA',
            marginBottom: 2,
          }}
        >
          참고 시기
        </Text>
        <Text
          style={{
            fontFamily: Fonts.sansRegular,
            fontSize: 12,
            color: '#3730A3',
            lineHeight: 17,
          }}
        >
          {whenToUse}
        </Text>
      </View>

      {/* 하단 버튼 행: 학회 자료 + 계산기 */}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pressable
          onPress={handleSourcePress}
          accessibilityRole="button"
          accessibilityLabel={`${nameKo} 학회 참고 자료 열기`}
          style={({ pressed }) => ({
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
            paddingVertical: 8,
            borderRadius: 9,
            backgroundColor: pressed ? '#E5E7EB' : '#F3F4F6',
            borderWidth: 1,
            borderColor: BORDER_COLOR,
          })}
        >
          <ExternalLink size={13} color="#6B7280" strokeWidth={2} />
          <Text
            style={{
              fontFamily: Fonts.sansMedium,
              fontSize: 12,
              color: '#6B7280',
            }}
          >
            학회 자료
          </Text>
        </Pressable>

        <Pressable
          disabled={calcRoute === null}
          accessibilityRole="button"
          accessibilityLabel={
            calcRoute ? `${nameKo} 점수 계산기` : `${nameKo} 계산기 — 추후 추가 예정`
          }
          accessibilityState={{ disabled: calcRoute === null }}
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: 8,
            borderRadius: 9,
            backgroundColor: calcRoute ? BRAND_700 : '#E5E7EB',
            borderWidth: 1,
            borderColor: calcRoute ? BRAND_700 : BORDER_COLOR,
          }}
        >
          <Text
            style={{
              fontFamily: Fonts.sansMedium,
              fontSize: 12,
              color: calcRoute ? '#FFFFFF' : '#9CA3AF',
            }}
          >
            {calcRoute ? '점수 참고' : '추후 추가'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// ScorePanel
// ---------------------------------------------------------------------------

export function ScorePanel({ visible, presetOption, presetId, onClose }: ScorePanelProps) {
  const preset = getPreset(presetId);
  const scoreRefs = preset.scoresByOption?.[presetOption] ?? [];
  const scores = getClinicalScores(scoreRefs.map((r) => r.id));

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      {/* Backdrop — tap to dismiss */}
      <Pressable
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          backgroundColor: 'rgba(0,0,0,0.40)',
        }}
        onPress={onClose}
        accessibilityLabel="점수 panel 닫기"
      >
        {/* Inner sheet — stops tap-through */}
        <Pressable
          onPress={(e) => e.stopPropagation()}
          accessible
          accessibilityViewIsModal
          style={{
            backgroundColor: '#FFFFFF',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingTop: 20,
            paddingBottom: 36,
            maxHeight: '80%',
          }}
        >
          {/* 드래그 핸들 */}
          <View style={{ alignItems: 'center', marginBottom: 16 }}>
            <View
              style={{
                width: 36,
                height: 4,
                borderRadius: 9999,
                backgroundColor: '#E5E7EB',
              }}
            />
          </View>

          {/* 헤더 */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingHorizontal: 20,
              marginBottom: 16,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: Fonts.displayExtraBold,
                  fontSize: 17,
                  color: '#191F28',
                }}
              >
                점수 참고 정보
              </Text>
              <Text
                style={{
                  fontFamily: Fonts.sansMedium,
                  fontSize: 12,
                  color: '#6B7280',
                  marginTop: 2,
                }}
              >
                {preset.label} · {presetOption}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="점수 panel 닫기"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={({ pressed }) => ({
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 9999,
                backgroundColor: pressed ? '#F3F4F6' : 'transparent',
              })}
            >
              <Text
                style={{
                  fontFamily: Fonts.sansMedium,
                  fontSize: 14,
                  color: '#6B7280',
                }}
              >
                닫기
              </Text>
            </Pressable>
          </View>

          {/* 점수 목록 */}
          {scores.length === 0 ? (
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 32,
                paddingHorizontal: 20,
              }}
            >
              <Text
                style={{
                  fontFamily: Fonts.sansMedium,
                  fontSize: 14,
                  color: '#9CA3AF',
                  textAlign: 'center',
                }}
              >
                이 분류에 매핑된 참고 점수가 없습니다
              </Text>
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 20,
                paddingBottom: 8,
                gap: 10,
              }}
            >
              {scores.map((score) => (
                <ScoreCard
                  key={score.id}
                  id={score.id}
                  nameKo={score.nameKo}
                  nameEn={score.nameEn}
                  description={score.description}
                  range={score.range}
                  sourceUrl={score.sourceUrl}
                  whenToUse={score.whenToUse}
                  calcRoute={score.calcRoute}
                />
              ))}

              <Text
                style={{
                  fontFamily: Fonts.sansRegular,
                  fontSize: 11,
                  color: '#9CA3AF',
                  textAlign: 'center',
                  marginTop: 4,
                  lineHeight: 16,
                }}
              >
                본 정보는 참고용 학습 자료입니다. 임상 판단은 담당 의료진 소관입니다.
              </Text>
            </ScrollView>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
