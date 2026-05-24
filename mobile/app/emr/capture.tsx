/**
 * EMR Vision — capture screen (enhanced flow).
 *
 * Flow:
 *  1. Privacy disclaimer (강제 표시, 2초 후 or 동의 버튼으로 진행)
 *  2. 촬영 (mock or expo-camera)
 *  3. OCR + PHI mask (anonymizeAndExtract)
 *  4. 마스킹 결과 검토 — 사용자가 직접 마스킹 오류 수정 (강제 단계)
 *  5. 메모 생성 + 가이드라인 매칭 동시 실행
 *  6. "저장하시겠습니까?" 확인 → notes/from-emr/[id] 이동
 *
 * Privacy guards:
 *  - Image bytes are NEVER written to disk or state after extraction.
 *  - The full-screen disclaimer is non-dismissable for 1.5s.
 *  - Masking review is a MANDATORY step before any save action.
 *
 * @client-component
 */

'use client';

import { Stack, useRouter } from 'expo-router';
import {
  AlertTriangle,
  BookOpen,
  Camera,
  CheckCircle,
  Eye,
  NotebookPen,
  ScanEye,
  ShieldCheck,
  X,
} from 'lucide-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  anonymizeAndExtract,
  matchGuidelines,
  saveAsMemo,
  useEmrCapture,
  type AnonymizedMemo,
  type MatchResult,
} from '@/features/emr-vision';
import { fetchGuidelinesIndex } from '@/lib/api';
import { newCaseNoteId, useCaseNotesStore } from '@/stores/caseNotes';
import { useSettingsStore } from '@/stores/settings';
import { useTimeout } from '@/lib/hooks/useTimeout';
import { TimeoutOverlay } from '@/ui/molecules/TimeoutOverlay';
import { buildMemoTemplate } from '@/features/emr-vision/memoTemplate';

// ---------------------------------------------------------------------------
// Flow state machine
// ---------------------------------------------------------------------------

type FlowStep =
  | 'disclaimer'   // Step 1: mandatory privacy notice
  | 'capture'      // Step 2: viewfinder + shutter
  | 'extracting'   // Step 3: OCR in progress
  | 'review'       // Step 4: user reviews + edits masked text
  | 'processing'   // Step 5: guideline matching
  | 'confirm';     // Step 6: confirm save

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function EmrCaptureScreen() {
  const router = useRouter();
  const enabled = useSettingsStore((s) => s.emrVisionEnabled);
  const { capture, isCapturing, permission, error: captureError } = useEmrCapture();
  const upsert = useCaseNotesStore((s) => s.upsert);

  const [step, setStep] = useState<FlowStep>('disclaimer');
  const [disclaimerReady, setDisclaimerReady] = useState(false);

  // R188 Tier 1 #5 — 5s timeout watches for OCR and processing steps
  const ocrTimedOut = useTimeout(step === 'extracting', 5000);
  const processingTimedOut = useTimeout(step === 'processing', 5000);
  const [memo, setMemo] = useState<AnonymizedMemo | null>(null);
  const [reviewedText, setReviewedText] = useState('');
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [extractError, setExtractError] = useState<string | null>(null);
  const pendingNoteId = useRef<string | null>(null);

  // Disclaimer becomes dismissable after 1.5s.
  useEffect(() => {
    if (step === 'disclaimer') {
      const t = setTimeout(() => setDisclaimerReady(true), 1500);
      return () => clearTimeout(t);
    }
  }, [step]);

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const onDisclaimerAccept = useCallback(() => {
    if (!disclaimerReady) return;
    setStep('capture');
  }, [disclaimerReady]);

  const onShutter = useCallback(async () => {
    setExtractError(null);
    const img = await capture();
    if (!img) {
      if (captureError) Alert.alert('촬영 오류', captureError);
      return;
    }
    setStep('extracting');
    try {
      const result = await anonymizeAndExtract(img);
      setMemo(result);
      setReviewedText(result.maskedText);
      setStep('review');
    } catch (e) {
      const msg = e instanceof Error ? e.message : '분석 중 오류가 발생했습니다.';
      setExtractError(msg);
      setStep('capture');
    }
  }, [capture, captureError]);

  const onReviewConfirm = useCallback(async () => {
    if (!memo) return;
    setStep('processing');
    try {
      // Rebuild the anonymized memo with the user-reviewed text.
      const finalMemo: AnonymizedMemo = {
        ...memo,
        maskedText: reviewedText,
      };

      // Guideline matching runs in parallel with catalog fetch.
      let guidelineMatches: MatchResult[] = [];
      try {
        const catalog = await fetchGuidelinesIndex();
        const { body, specialtyHint, icd10Hints } = saveAsMemo({
          maskedText: reviewedText,
          fields: memo.fields,
          redactedFields: memo.redactedFields,
          durationMs: memo.durationMs,
          source: memo.source,
        });
        guidelineMatches = matchGuidelines(body, catalog.guidelines ?? [], {
          topK: 5,
          specialtyHint,
          icd10Hints,
        });
      } catch {
        // Non-fatal: matching failure should not block memo save.
        guidelineMatches = [];
      }

      setMatches(guidelineMatches);

      // Pre-save the note so /notes/from-emr/[id] can read it immediately.
      const { markdown, title } = buildMemoTemplate(finalMemo, guidelineMatches);
      const noteId = newCaseNoteId();
      pendingNoteId.current = noteId;
      upsert({
        id: noteId,
        title,
        body: markdown,
        specialty: derivedSpecialty(finalMemo),
        links: guidelineMatches.slice(0, 5).map((m) => ({
          kind: 'guideline' as const,
          id: m.guideline.id,
          label: m.guideline.title_ko,
        })),
        prefilledFrom: {
          kind: 'score' as const, // closest enum value; 'emr' phase 2
          code: finalMemo.hashId,
          resultText: `EMR — ${finalMemo.redactedFields.length}건 마스킹`,
        },
      });

      setStep('confirm');
    } catch (e) {
      const msg = e instanceof Error ? e.message : '처리 중 오류가 발생했습니다.';
      setExtractError(msg);
      setStep('review');
    }
  }, [memo, reviewedText, upsert]);

  const onSave = useCallback(() => {
    const noteId = pendingNoteId.current;
    if (!noteId) return;
    router.push(`/notes/from-emr/${noteId}`);
  }, [router]);

  const onDiscard = useCallback(() => {
    setMemo(null);
    setReviewedText('');
    setMatches([]);
    setExtractError(null);
    pendingNoteId.current = null;
    setStep('capture');
  }, []);

  // ---------------------------------------------------------------------------
  // Feature gate
  // ---------------------------------------------------------------------------

  if (!enabled) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-bg-primary">
        <Stack.Screen options={{ title: 'EMR Vision' }} />
        <View className="flex-1 items-center justify-center px-8">
          <ScanEye size={48} color="#8B95A1" strokeWidth={1.6} />
          <Text className="text-fg-primary text-lg font-extrabold mt-4 text-center">
            EMR Vision (베타)
          </Text>
          <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
            설정에서 활성화 후 다시 시도해 주세요.
          </Text>
          <Pressable
            onPress={() => router.back()}
            className="mt-6 bg-bg-secondary px-5 py-3 rounded-xl"
          >
            <Text className="text-fg-primary font-bold">뒤로</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ---------------------------------------------------------------------------
  // Render steps
  // ---------------------------------------------------------------------------

  return (
    <View className="flex-1 bg-bg-primary">
      <Stack.Screen options={{ title: 'EMR 촬영' }} />
      <SafeAreaView edges={['top']} className="flex-1">
        {step === 'disclaimer' && (
          <DisclaimerView ready={disclaimerReady} onAccept={onDisclaimerAccept} />
        )}
        {step === 'capture' && (
          <CaptureView
            permission={permission}
            isCapturing={isCapturing}
            error={extractError}
            onShutter={onShutter}
            onBack={() => router.back()}
          />
        )}
        {step === 'extracting' && (
          <View style={{ flex: 1 }}>
            <FullScreenStatus icon="extracting" label="OCR 및 PHI 마스킹 중…" />
            {/* R188 Tier 1 #5 — explicit cancel for OCR stall */}
            <TimeoutOverlay
              visible={ocrTimedOut}
              onRetry={() => {
                setStep('capture');
                setExtractError(null);
              }}
              onCancel={() => {
                setStep('capture');
                setExtractError(null);
              }}
              message={'OCR 처리 중 응답이 없어요.\n다시 촬영하거나 취소해 주세요.'}
            />
          </View>
        )}
        {step === 'review' && memo && (
          <ReviewView
            memo={memo}
            reviewedText={reviewedText}
            onTextChange={setReviewedText}
            onConfirm={onReviewConfirm}
            onDiscard={onDiscard}
          />
        )}
        {step === 'processing' && (
          <View style={{ flex: 1 }}>
            <FullScreenStatus icon="processing" label="가이드라인 매칭 중…" />
            {/* R188 Tier 1 #5 — explicit cancel for processing stall */}
            <TimeoutOverlay
              visible={processingTimedOut}
              onRetry={onReviewConfirm}
              onCancel={() => {
                setStep('review');
                setExtractError(null);
              }}
              message={'가이드라인 매칭 중 응답이 없어요.\n검토 화면으로 돌아가거나 다시 시도해 주세요.'}
            />
          </View>
        )}
        {step === 'confirm' && (
          <ConfirmView
            matches={matches}
            memo={memo}
            onSave={onSave}
            onDiscard={onDiscard}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Step sub-components
// ---------------------------------------------------------------------------

/** Step 1 — mandatory privacy disclaimer. */
function DisclaimerView({
  ready,
  onAccept,
}: {
  ready: boolean;
  onAccept: () => void;
}) {
  return (
    <ScrollView contentContainerClassName="flex-1 justify-center px-6 py-10">
      <View className="items-center mb-8">
        <ShieldCheck size={56} color="#0B7285" strokeWidth={1.6} />
      </View>

      <Text className="text-fg-primary text-xl font-extrabold text-center mb-3">
        EMR 촬영 전 반드시 확인하세요
      </Text>

      <View className="bg-accent-50 border border-accent-100 rounded-2xl p-5 mb-5">
        <DisclaimerRow
          bold="처리 위치"
          text="이 화면은 디바이스에서만 처리되며 외부 서버로 전송되지 않습니다."
        />
        <DisclaimerRow
          bold="이미지 저장 없음"
          text="촬영된 사진은 OCR 직후 즉시 폐기됩니다. 디스크에 저장되지 않습니다."
        />
        <DisclaimerRow
          bold="PHI 자동 마스킹"
          text="주민번호, 전화번호, 환자번호 등 개인정보는 자동 마스킹됩니다."
        />
        <DisclaimerRow
          bold="사용자 검토 필수"
          text="자동 마스킹 후 사용자가 직접 결과를 검토하고 누락된 PHI를 확인합니다."
        />
        <DisclaimerRow
          bold="교육 전용"
          text="이 기능은 의학 학습/메모 목적입니다. 실제 진료 판단에 사용하지 마세요."
          isLast
        />
      </View>

      <View className="bg-rose-50 border border-rose-200 rounded-xl p-4 mb-6 flex-row">
        <AlertTriangle size={16} color="#E11D48" strokeWidth={2} className="mt-0.5" />
        <Text className="text-rose-900 text-xs leading-5 ml-2 flex-1">
          실제 환자 정보가 포함된 화면을 촬영할 경우 의료기관 내부 정보보호 정책을
          준수하세요. GuideOne은 어떠한 환자 데이터도 수집하지 않습니다.
        </Text>
      </View>

      <Pressable
        onPress={onAccept}
        disabled={!ready}
        className={`rounded-2xl py-4 items-center ${
          ready ? 'bg-accent-500 active:bg-accent-600' : 'bg-bg-secondary'
        }`}
        accessibilityRole="button"
        accessibilityLabel="동의하고 계속"
      >
        <Text
          className={`text-base font-extrabold ${
            ready ? 'text-white' : 'text-fg-tertiary'
          }`}
        >
          {ready ? '동의하고 촬영 시작' : '잠시 후 진행 가능…'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

function DisclaimerRow({
  bold,
  text,
  isLast,
}: {
  bold: string;
  text: string;
  isLast?: boolean;
}) {
  return (
    <View className={`${isLast ? '' : 'mb-3'}`}>
      <Text className="text-accent-700 text-xs font-extrabold">{bold}</Text>
      <Text className="text-fg-primary text-xs leading-4 mt-0.5">{text}</Text>
    </View>
  );
}

/** Step 2 — viewfinder + shutter. */
function CaptureView({
  permission,
  isCapturing,
  error,
  onShutter,
  onBack,
}: {
  permission: string;
  isCapturing: boolean;
  error: string | null;
  onShutter: () => void;
  onBack: () => void;
}) {
  return (
    <ScrollView contentContainerClassName="pb-24">
      {/* Small privacy reminder */}
      <View className="mx-5 my-4 p-3 bg-accent-50 border border-accent-100 rounded-2xl flex-row">
        <ShieldCheck size={16} color="#0B7285" strokeWidth={2} />
        <Text className="text-accent-700 text-xs font-semibold ml-2 flex-1">
          사진은 디바이스에서 마스킹 후 즉시 폐기됩니다. 외부 전송 없음.
        </Text>
      </View>

      {/* Viewfinder mock */}
      <View className="mx-5 aspect-[3/4] bg-fg-primary/90 rounded-3xl items-center justify-center overflow-hidden">
        <Camera size={56} color="#FFFFFF" strokeWidth={1.4} />
        {/* R194 UX audit: dropped "Phase 0 mock" — "베타" is the user-facing
            beta indicator throughout the rest of the app. */}
        <Text className="text-white text-xs mt-3 opacity-80">
          {permission === 'granted' ? '미리보기 (베타)' : '카메라 권한 필요'}
        </Text>
      </View>

      {/* Error */}
      {error ? (
        <View className="mx-5 mt-3 bg-rose-50 border border-rose-200 rounded-xl p-3">
          <Text className="text-rose-900 text-xs">{error}</Text>
        </View>
      ) : null}

      {/* Shutter */}
      <View className="px-5 mt-5">
        <Pressable
          onPress={onShutter}
          disabled={isCapturing}
          className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 items-center disabled:opacity-50"
          accessibilityRole="button"
          accessibilityLabel="촬영"
        >
          <Text className="text-white text-base font-extrabold tracking-tight">
            {isCapturing ? '촬영 중…' : '촬영'}
          </Text>
        </Pressable>
      </View>

      <Pressable onPress={onBack} className="mt-3 items-center py-2">
        <Text className="text-fg-tertiary text-sm">뒤로</Text>
      </Pressable>
    </ScrollView>
  );
}

/** Step 3/5 — processing indicator. */
function FullScreenStatus({
  icon,
  label,
}: {
  icon: 'extracting' | 'processing';
  label: string;
}) {
  return (
    <View className="flex-1 items-center justify-center px-8">
      {icon === 'extracting' ? (
        <ScanEye size={48} color="#0B7285" strokeWidth={1.4} />
      ) : (
        <BookOpen size={48} color="#0B7285" strokeWidth={1.4} />
      )}
      <Text className="text-fg-primary text-base font-bold mt-5 text-center">{label}</Text>
      <Text className="text-fg-tertiary text-xs mt-2 text-center">
        이미지는 처리 즉시 폐기됩니다
      </Text>
    </View>
  );
}

/** Step 4 — mandatory review: user inspects masked text, corrects errors. */
function ReviewView({
  memo,
  reviewedText,
  onTextChange,
  onConfirm,
  onDiscard,
}: {
  memo: AnonymizedMemo;
  reviewedText: string;
  onTextChange: (t: string) => void;
  onConfirm: () => void;
  onDiscard: () => void;
}) {
  return (
    <ScrollView contentContainerClassName="pb-36">
      {/* Header */}
      <View className="mx-5 my-4">
        <Text className="text-fg-primary text-lg font-extrabold">마스킹 결과 검토</Text>
        <Text className="text-fg-secondary text-sm mt-1 leading-5">
          자동 마스킹 결과를 확인하세요. PHI 누락이 있으면 직접 수정 후 계속하세요.
        </Text>
      </View>

      {/* Stats */}
      <View className="mx-5 mb-4 flex-row gap-3">
        <StatChip
          label={`${memo.redactedFields.length}건 마스킹`}
          color="accent"
        />
        {memo.redactedFields.length > 0 && (
          <StatChip
            label={[...new Set(memo.redactedFields.map((f) => f.kind))].join(', ')}
            color="neutral"
          />
        )}
        <StatChip label={`${memo.source}`} color="neutral" />
      </View>

      {/* Mandatory review notice */}
      <View className="mx-5 mb-3 p-3 bg-amber-50 border border-amber-200 rounded-xl flex-row">
        <Eye size={14} color="#92400E" strokeWidth={2} />
        <Text className="text-amber-900 text-xs leading-4 ml-2 flex-1">
          아래 텍스트에 이름·번호 등 PHI 가 남아 있으면 직접 삭제 후 진행하세요.
          자동 마스킹은 완벽하지 않을 수 있습니다.
        </Text>
      </View>

      {/* Editable masked text */}
      <View className="mx-5 mb-4">
        <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
          마스킹된 텍스트 (수정 가능)
        </Text>
        <TextInput
          value={reviewedText}
          onChangeText={onTextChange}
          multiline
          textAlignVertical="top"
          className="bg-white border border-bg-tertiary rounded-2xl px-4 py-3 text-fg-primary text-sm leading-6 min-h-[180px]"
        />
      </View>

      {/* Fields preview */}
      {memo.fields.length > 0 ? (
        <View className="mx-5 mb-4">
          <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
            추출된 필드 ({memo.fields.length})
          </Text>
          <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
            {memo.fields.slice(0, 8).map((f, i) => (
              <View
                key={i}
                className={`flex-row px-4 py-2.5 ${
                  i < Math.min(memo.fields.length - 1, 7) ? 'border-b border-bg-tertiary' : ''
                }`}
              >
                <Text className="text-fg-tertiary text-xs uppercase w-20">{f.kind}</Text>
                <Text className="text-fg-primary text-sm font-semibold w-20">{f.key}</Text>
                <Text className="text-fg-secondary text-sm flex-1">
                  {f.value}{f.unit ? ` ${f.unit}` : ''}
                  {f.flag ? ` (${f.flag})` : ''}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* CTA */}
      <View className="px-5 gap-3">
        <Pressable
          onPress={onConfirm}
          className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 flex-row items-center justify-center"
          accessibilityRole="button"
          accessibilityLabel="검토 완료 후 저장"
        >
          <CheckCircle size={16} color="#FFFFFF" strokeWidth={2.4} />
          <Text className="text-white text-sm font-extrabold ml-2">
            검토 완료 — 가이드라인 매칭 및 메모 생성
          </Text>
        </Pressable>
        <Pressable
          onPress={onDiscard}
          className="items-center py-3"
          accessibilityRole="button"
          accessibilityLabel="버리고 다시 촬영"
        >
          <Text className="text-fg-tertiary text-sm">
            버리고 다시 촬영
          </Text>
        </Pressable>
      </View>

      <Text className="text-fg-tertiary text-2xs text-center mt-5 px-8 leading-4">
        교육·참고용 · 진료 판단은 의료진의 책임
      </Text>
    </ScrollView>
  );
}

/** Step 6 — confirm save. */
function ConfirmView({
  matches,
  memo,
  onSave,
  onDiscard,
}: {
  matches: MatchResult[];
  memo: AnonymizedMemo | null;
  onSave: () => void;
  onDiscard: () => void;
}) {
  return (
    <ScrollView contentContainerClassName="pb-36">
      {/* Success header */}
      <View className="items-center py-8 px-6">
        <CheckCircle size={48} color="#0B7285" strokeWidth={1.6} />
        <Text className="text-fg-primary text-xl font-extrabold mt-4 text-center">
          메모 준비 완료
        </Text>
        <Text className="text-fg-secondary text-sm mt-2 text-center leading-5">
          {matches.length > 0
            ? `${matches.length}개의 관련 가이드라인이 매칭됐습니다.`
            : '가이드라인 매칭 결과가 없습니다.'}
        </Text>
      </View>

      {/* Summary */}
      {memo ? (
        <View className="mx-5 mb-5 p-4 bg-bg-secondary rounded-2xl">
          <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
            요약
          </Text>
          <Row label="Case ID" value={memo.hashId} />
          <Row label="마스킹 항목" value={`${memo.redactedFields.length}건`} />
          <Row label="추출 필드" value={`${memo.fields.length}건`} />
          <Row label="매칭 가이드라인" value={`${matches.length}건`} />
        </View>
      ) : null}

      {/* Matches preview */}
      {matches.length > 0 ? (
        <View className="mx-5 mb-4">
          <Text className="text-fg-tertiary text-2xs font-extrabold tracking-widest uppercase mb-2">
            매칭된 가이드라인
          </Text>
          <View className="bg-white border border-bg-tertiary rounded-2xl overflow-hidden">
            {matches.slice(0, 3).map((m, i) => (
              <View
                key={m.guideline.id}
                className={`px-4 py-3 ${
                  i < Math.min(matches.length - 1, 2) ? 'border-b border-bg-tertiary' : ''
                }`}
              >
                <Text className="text-fg-primary text-sm font-bold" numberOfLines={2}>
                  {m.guideline.title_ko}
                </Text>
                <Text className="text-fg-tertiary text-2xs mt-0.5">
                  {m.guideline.society.name_ko} · score {m.score}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* CTA */}
      <View className="px-5 gap-3">
        <Pressable
          onPress={onSave}
          className="bg-accent-500 active:bg-accent-600 rounded-2xl py-4 flex-row items-center justify-center"
          accessibilityRole="button"
          accessibilityLabel="메모 저장"
        >
          <NotebookPen size={16} color="#FFFFFF" strokeWidth={2.4} />
          <Text className="text-white text-sm font-extrabold ml-2">
            메모 저장 및 확인
          </Text>
        </Pressable>
        <Pressable
          onPress={onDiscard}
          className="items-center py-3"
          accessibilityRole="button"
          accessibilityLabel="저장하지 않고 버리기"
        >
          <Text className="text-fg-tertiary text-sm">저장하지 않고 버리기</Text>
        </Pressable>
      </View>

      <Text className="text-fg-tertiary text-2xs text-center mt-5 px-8 leading-4">
        참고 목적 / 교육 전용 · 진료 판단은 의료진의 책임입니다
      </Text>
    </ScrollView>
  );
}

// ---------------------------------------------------------------------------
// Small shared atoms
// ---------------------------------------------------------------------------

function StatChip({ label, color }: { label: string; color: 'accent' | 'neutral' }) {
  return (
    <View
      className={`px-2.5 py-1 rounded-full ${
        color === 'accent' ? 'bg-accent-50 border border-accent-100' : 'bg-bg-secondary'
      }`}
    >
      <Text
        className={`text-2xs font-bold ${
          color === 'accent' ? 'text-accent-700' : 'text-fg-secondary'
        }`}
      >
        {label}
      </Text>
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between py-1">
      <Text className="text-fg-secondary text-xs">{label}</Text>
      <Text className="text-fg-primary text-xs font-semibold">{value}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Utility
// ---------------------------------------------------------------------------

function derivedSpecialty(memo: AnonymizedMemo): string | undefined {
  const dxField = memo.fields.find((f) => f.kind === 'diagnosis');
  if (!dxField) return undefined;
  const code = (dxField.value || '').toUpperCase()[0];
  const MAP: Record<string, string> = {
    I: '순환기', E: '내분비', J: '호흡기', N: '신장', K: '소화기',
    C: '혈액종양', G: '신경과', F: '정신건강', M: '근골격',
  };
  return code ? MAP[code] : undefined;
}
