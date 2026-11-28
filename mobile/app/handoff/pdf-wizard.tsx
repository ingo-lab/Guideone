/**
 * HO01 — 별지 제4호 PDF 작성 마법사 (5단계)
 *
 * Steps:
 *   1. 환자 정보 (PHI 마스킹 토글)
 *   2. 의뢰의 정보
 *   3. 수신 기관
 *   4. 의뢰 사유 (textarea + AI 보조)
 *   5. 미리보기 + 출력
 *
 * PHI 정책:
 *   - 서버 전송 0건 — 생성된 HTML 은 기기에서만 처리
 *   - 이름 익명화 토글: "홍길동" → "홍ㄱㄷ"
 *   - phi 필드에 🔒 아이콘 + "익명화 권장" 힌트 표시
 *   - 하단 PHI 글자 수 audit 카운터
 *
 * PDF 출력: expo-print 미설치 → expo-web-browser 로 HTML 열기 (브라우저 인쇄)
 * F120 DisclaimerFooter 필수 (F350 lint).
 * ACTION VERB FREE: "권고/처방/시행" 단어 사용 금지.
 */

import * as WebBrowser from 'expo-web-browser';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Lock,
  Sparkles,
} from 'lucide-react-native';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fg } from '@/theme/tokens';
import { SafeAreaView } from 'react-native-safe-area-context';

import { refineReferralReason } from '@/features/handoff/aiAssist';
import { anonymizeName, countPhiChars } from '@/features/handoff/anonymize';
import { buildReferralHtml } from '@/features/handoff/pdfTemplate';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type FormValues = Record<string, string>;
type AttachValues = Record<string, boolean>;

const STEP_TITLES = ['환자 정보', '의뢰의 정보', '수신 기관', '의뢰 사유', '미리보기'];
const TOTAL_STEPS = 5;

// PHI field ids (mirrors referral-form-template.json phi:true fields)
const PHI_FIELD_IDS = new Set(['name', 'birth_date', 'rrn_partial', 'address', 'contact']);

// ---------------------------------------------------------------------------
// Field component
// ---------------------------------------------------------------------------

interface FieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  phi?: boolean;
  placeholder?: string;
  multiline?: boolean;
  maxLength?: number;
  keyboardType?: 'default' | 'numeric' | 'phone-pad';
}

function FormField({
  label,
  value,
  onChange,
  required,
  phi,
  placeholder,
  multiline,
  maxLength,
  keyboardType = 'default',
}: FieldProps) {
  return (
    <View className="mb-4">
      <View className="flex-row items-center mb-1 gap-1">
        <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
          {label}
          {required ? <Text className="text-red-500"> *</Text> : null}
        </Text>
        {phi ? (
          <View className="flex-row items-center gap-1 ml-1">
            <Lock size={11} color="#8B95A1" strokeWidth={2.2} />
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">익명화 권장</Text>
          </View>
        ) : null}
      </View>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={fg.tertiary}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        maxLength={maxLength}
        keyboardType={keyboardType}
        className={`bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-3.5 py-3 text-fg-primary dark:text-fg-d-primary text-sm ${multiline ? 'min-h-[100px] text-top' : ''}`}
        style={multiline ? { textAlignVertical: 'top' } : undefined}
        accessibilityLabel={label}
      />
    </View>
  );
}

// ---------------------------------------------------------------------------
// Select field
// ---------------------------------------------------------------------------

interface SelectOption { value: string; label: string }

function SelectField({
  label,
  value,
  options,
  onChange,
  required,
}: {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (v: string) => void;
  required?: boolean;
}) {
  return (
    <View className="mb-4">
      <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold mb-1">
        {label}
        {required ? <Text className="text-red-500"> *</Text> : null}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map((opt) => (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            className={`px-3.5 py-2 rounded-xl border ${
              value === opt.value
                ? 'bg-accent-500 border-accent-500'
                : 'bg-bg-secondary dark:bg-bg-d-secondary border-bg-tertiary dark:border-bg-d-tertiary'
            } active:opacity-80`}
            accessibilityRole="radio"
            accessibilityState={{ selected: value === opt.value }}
            accessibilityLabel={opt.label}
          >
            <Text
              className={`text-xs font-bold ${
                value === opt.value ? 'text-white' : 'text-fg-primary dark:text-fg-d-primary'
              }`}
            >
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Checkbox field
// ---------------------------------------------------------------------------

function CheckboxField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      className="flex-row items-center gap-3 py-2 active:opacity-70"
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
    >
      <View
        className={`w-5 h-5 rounded-md border items-center justify-center ${
          value ? 'bg-accent-500 border-accent-500' : 'bg-white dark:bg-bg-d-primary border-bg-tertiary dark:border-bg-d-tertiary'
        }`}
      >
        {value ? <Text className="text-white text-xs font-extrabold">✓</Text> : null}
      </View>
      <Text className="text-fg-primary dark:text-fg-d-primary text-sm">{label}</Text>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function PdfWizardScreen() {
  // Detect emergency mode from URL (expo-router v3+ useLocalSearchParams not reliable for
  // query params in some build targets — parse via global directly as fallback)
  // We get params from expo-router useLocalSearchParams
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { useLocalSearchParams } = require('expo-router') as typeof import('expo-router');
  const params = useLocalSearchParams<{ emergency?: string }>();
  const isEmergency = params.emergency === '1';

  const router = (() => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { useRouter } = require('expo-router') as typeof import('expo-router');
    return useRouter();
  })();

  const [step, setStep] = useState(1);
  const [anonymizeToggle, setAnonymizeToggle] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // Form state
  const [form, setForm] = useState<FormValues>({
    name: '',
    birth_date: '',
    sex: 'M',
    rrn_partial: '',
    address: '',
    contact: '',
    dr_name: '',
    dr_license_no: '',
    referring_hospital: '',
    referring_hospital_code: '',
    referring_dept: '',
    referring_date: new Date().toISOString().slice(0, 10),
    referring_contact: '',
    receiving_hospital: '',
    receiving_hospital_code: '',
    receiving_dept: '',
    receiving_dr: '',
    urgency: isEmergency ? 'emergency' : 'routine',
    primary_diagnosis: '',
    icd10_code: '',
    referral_reason: '',
    current_medications: '',
    allergy: '',
    vital_signs: '',
    attach_other: '',
  });

  const [attachments, setAttachments] = useState<AttachValues>({
    attach_ecg: false,
    attach_cxr: false,
    attach_lab: false,
    attach_imaging: false,
    attach_pathology: false,
  });

  const setField = useCallback((id: string, value: string) => {
    setForm((prev) => ({ ...prev, [id]: value }));
  }, []);

  const setAttach = useCallback((id: string, value: boolean) => {
    setAttachments((prev) => ({ ...prev, [id]: value }));
  }, []);

  // PHI audit count (only when anonymize is OFF)
  const phiCharCount = anonymizeToggle
    ? 0
    : countPhiChars(form, PHI_FIELD_IDS);

  // Compute effective form values (with anonymization applied if toggled)
  function getEffectiveFormValues(): FormValues {
    if (!anonymizeToggle) return form;
    const result = { ...form };
    if (result.name) result.name = anonymizeName(result.name);
    if (result.birth_date) {
      const year = result.birth_date.split('-')[0];
      result.birth_date = year ? `${year}-**-**` : result.birth_date;
    }
    result.rrn_partial = result.rrn_partial ? '******' : '';
    result.address = '';
    result.contact = '';
    return result;
  }

  // AI assist
  async function handleAiAssist() {
    const raw = form.referral_reason;
    if (!raw.trim()) {
      Alert.alert('입력 필요', '먼저 의뢰 사유를 입력해 주세요.');
      return;
    }
    setAiLoading(true);
    try {
      const result = await refineReferralReason(raw);
      setField('referral_reason', result.refined);
      if (result.warning) {
        Alert.alert('AI 보조 안내', result.warning);
      }
    } finally {
      setAiLoading(false);
    }
  }

  // Preview + export (step 5)
  async function handlePreview() {
    const effective = getEffectiveFormValues();
    const html = buildReferralHtml(
      {
        name: effective.name,
        birth_date: effective.birth_date,
        sex: effective.sex,
        rrn_partial: effective.rrn_partial,
        address: effective.address,
        contact: effective.contact,
        dr_name: effective.dr_name,
        dr_license_no: effective.dr_license_no,
        referring_hospital: effective.referring_hospital,
        referring_hospital_code: effective.referring_hospital_code,
        referring_dept: effective.referring_dept,
        referring_date: effective.referring_date,
        referring_contact: effective.referring_contact,
        receiving_hospital: effective.receiving_hospital,
        receiving_hospital_code: effective.receiving_hospital_code,
        receiving_dept: effective.receiving_dept,
        receiving_dr: effective.receiving_dr,
        urgency: (effective.urgency as 'emergency' | 'urgent' | 'routine') || 'routine',
        primary_diagnosis: effective.primary_diagnosis,
        icd10_code: effective.icd10_code,
        referral_reason: effective.referral_reason,
        current_medications: effective.current_medications,
        allergy: effective.allergy,
        vital_signs: effective.vital_signs,
        attach_ecg: attachments.attach_ecg,
        attach_cxr: attachments.attach_cxr,
        attach_lab: attachments.attach_lab,
        attach_imaging: attachments.attach_imaging,
        attach_pathology: attachments.attach_pathology,
        attach_other: effective.attach_other,
      },
      isEmergency,
    );

    // expo-print not installed — open as data URI in WebBrowser
    const dataUri = `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
    try {
      await WebBrowser.openBrowserAsync(dataUri);
    } catch {
      Alert.alert(
        '미리보기 열기 실패',
        '브라우저를 열 수 없습니다. 기기에서 WebBrowser 권한을 확인해 주세요.',
      );
    }
  }

  // Navigation guards
  function canProceed(): boolean {
    if (step === 1) {
      return Boolean(form.name && form.birth_date && form.sex);
    }
    if (step === 2) {
      return Boolean(form.dr_name && form.dr_license_no && form.referring_hospital && form.referring_dept && form.referring_date);
    }
    if (step === 3) {
      return Boolean(form.receiving_hospital && form.receiving_dept && form.urgency);
    }
    if (step === 4) {
      return Boolean(form.primary_diagnosis && form.referral_reason);
    }
    return true;
  }

  function handleNext() {
    if (!canProceed()) {
      Alert.alert('필수 항목', '필수 항목 (*)을 모두 입력해 주세요.');
      return;
    }
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  }

  function handlePrev() {
    if (step === 1) {
      router.back();
      return;
    }
    setStep((s) => Math.max(s - 1, 1));
  }

  // Progress %
  const progressPct = Math.round(((step - 1) / (TOTAL_STEPS - 1)) * 100);

  // ---------------------------------------------------------------------------
  // Step renderers
  // ---------------------------------------------------------------------------

  function renderStep1() {
    return (
      <View>
        {/* Anonymize toggle */}
        <View className="flex-row items-center justify-between bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl px-4 py-3 mb-5">
          <View className="flex-1 mr-3">
            <Text className="text-amber-800 dark:text-amber-300 text-xs font-extrabold">
              이름 익명화
            </Text>
            <Text className="text-amber-700 dark:text-amber-400 text-2xs mt-0.5">
              활성화 시 성명 → 초성 (예: 홍길동 → 홍ㄱㄷ)
            </Text>
          </View>
          <Switch
            value={anonymizeToggle}
            onValueChange={setAnonymizeToggle}
            accessibilityLabel="이름 익명화 토글"
          />
        </View>

        <FormField label="성명" value={form.name} onChange={(v) => setField('name', v)}
          required phi placeholder="홍길동" />
        <FormField label="생년월일" value={form.birth_date} onChange={(v) => setField('birth_date', v)}
          required phi placeholder="1980-01-01" />
        <SelectField
          label="성별"
          value={form.sex}
          options={[{ value: 'M', label: '남' }, { value: 'F', label: '여' }]}
          onChange={(v) => setField('sex', v)}
          required
        />
        <FormField label="주민번호 앞 6자리" value={form.rrn_partial} onChange={(v) => setField('rrn_partial', v)}
          phi placeholder="800101" maxLength={6} keyboardType="numeric" />
        <FormField label="주소" value={form.address} onChange={(v) => setField('address', v)}
          phi placeholder="서울특별시 종로구" />
        <FormField label="연락처" value={form.contact} onChange={(v) => setField('contact', v)}
          phi placeholder="010-0000-0000" keyboardType="phone-pad" />

        {/* PHI audit count */}
        <View className="mt-1 flex-row items-center gap-1.5">
          <Lock size={11} color="#8B95A1" strokeWidth={2} />
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
            PHI 글자 수: {phiCharCount}자 {anonymizeToggle ? '(익명화 적용)' : '(익명화 해제)'}
          </Text>
        </View>
      </View>
    );
  }

  function renderStep2() {
    return (
      <View>
        <FormField label="의사 성명" value={form.dr_name} onChange={(v) => setField('dr_name', v)}
          required placeholder="홍길동" />
        <FormField label="면허번호" value={form.dr_license_no} onChange={(v) => setField('dr_license_no', v)}
          required placeholder="제 000000 호" />
        <FormField label="의뢰 기관명" value={form.referring_hospital} onChange={(v) => setField('referring_hospital', v)}
          required placeholder="○○병원" />
        <FormField label="요양기관 기호" value={form.referring_hospital_code} onChange={(v) => setField('referring_hospital_code', v)}
          placeholder="12345678" />
        <FormField label="진료과" value={form.referring_dept} onChange={(v) => setField('referring_dept', v)}
          required placeholder="내과" />
        <FormField label="의뢰일" value={form.referring_date} onChange={(v) => setField('referring_date', v)}
          required placeholder="2026-05-08" />
        <FormField label="연락처" value={form.referring_contact} onChange={(v) => setField('referring_contact', v)}
          placeholder="02-0000-0000" keyboardType="phone-pad" />
      </View>
    );
  }

  function renderStep3() {
    return (
      <View>
        <FormField label="수신 기관명" value={form.receiving_hospital} onChange={(v) => setField('receiving_hospital', v)}
          required placeholder="○○대학교병원" />
        <FormField label="수신 기관 기호" value={form.receiving_hospital_code} onChange={(v) => setField('receiving_hospital_code', v)}
          placeholder="87654321" />
        <FormField label="진료 희망과" value={form.receiving_dept} onChange={(v) => setField('receiving_dept', v)}
          required placeholder="순환기내과" />
        <FormField label="수신 의사 성명" value={form.receiving_dr} onChange={(v) => setField('receiving_dr', v)}
          placeholder="김의사 선생님 (선택)" />
        <SelectField
          label="긴급도"
          value={form.urgency}
          options={[
            { value: 'emergency', label: '응급 (즉시 송부)' },
            { value: 'urgent', label: '급성 (당일)' },
            { value: 'routine', label: '일반' },
          ]}
          onChange={(v) => setField('urgency', v)}
          required
        />
      </View>
    );
  }

  function renderStep4() {
    return (
      <View>
        <FormField label="주 진단명 (상병명)" value={form.primary_diagnosis} onChange={(v) => setField('primary_diagnosis', v)}
          required placeholder="급성 심근경색 의증" />
        <FormField label="상병기호 (ICD-10)" value={form.icd10_code} onChange={(v) => setField('icd10_code', v)}
          placeholder="I21" />

        {/* Referral reason with AI assist button */}
        <View className="mb-4">
          <View className="flex-row items-center justify-between mb-1">
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-bold">
              의뢰 사유 (임상 소견)<Text className="text-red-500"> *</Text>
            </Text>
            <Pressable
              onPress={handleAiAssist}
              disabled={aiLoading}
              className="flex-row items-center gap-1 bg-accent-50 dark:bg-accent-900/20 border border-accent-200 dark:border-accent-700 rounded-full px-3 py-1 active:opacity-70"
              accessibilityRole="button"
              accessibilityLabel="AI 보조 — 의뢰 사유 정리"
            >
              {aiLoading ? (
                <ActivityIndicator size="small" color="#2563EB" />
              ) : (
                <Sparkles size={12} color="#2563EB" strokeWidth={2.2} />
              )}
              <Text className="text-accent-600 dark:text-accent-400 text-2xs font-extrabold">
                {aiLoading ? '정리 중...' : 'AI 보조'}
              </Text>
            </Pressable>
          </View>
          <TextInput
            value={form.referral_reason}
            onChangeText={(v) => setField('referral_reason', v)}
            placeholder="상기 환자는 ○○ 소견으로 전문적인 검사 및 처치를 위하여 귀원에 의뢰하오니 진료하여 주시면 감사하겠습니다."
            placeholderTextColor={fg.tertiary}
            multiline
            numberOfLines={5}
            maxLength={1000}
            className="bg-bg-secondary dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-xl px-3.5 py-3 text-fg-primary dark:text-fg-d-primary text-sm min-h-[120px]"
            style={{ textAlignVertical: 'top' }}
            accessibilityLabel="의뢰 사유"
          />
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1 text-right">
            {form.referral_reason.length}/1000
          </Text>
        </View>

        <FormField label="현재 복용 약물" value={form.current_medications} onChange={(v) => setField('current_medications', v)}
          placeholder="Aspirin 100mg, Metformin 500mg" multiline maxLength={500} />
        <FormField label="약물 알레르기" value={form.allergy} onChange={(v) => setField('allergy', v)}
          placeholder="없음 / Penicillin" />
        <FormField label="활력징후 (내원 시)" value={form.vital_signs} onChange={(v) => setField('vital_signs', v)}
          placeholder="BP 120/80 HR 72 RR 16 BT 36.5 SpO2 98%" />
      </View>
    );
  }

  function renderStep5() {
    const effective = getEffectiveFormValues();
    return (
      <View>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mb-4">
          아래 요약 정보를 확인한 후 [미리보기 / 출력] 을 눌러 브라우저에서 인쇄하거나 PDF 로 저장하세요.
          출력된 문서는 기기에만 생성되며 서버에 전송되지 않습니다.
        </Text>

        {/* Summary cards */}
        {[
          { label: '환자명', value: effective.name || '—' },
          { label: '생년월일', value: effective.birth_date || '—' },
          { label: '성별', value: effective.sex === 'M' ? '남' : effective.sex === 'F' ? '여' : '—' },
          { label: '의뢰 기관', value: effective.referring_hospital || '—' },
          { label: '의뢰의', value: `${effective.dr_name} (${effective.referring_dept})` || '—' },
          { label: '수신 기관', value: `${effective.receiving_hospital} ${effective.receiving_dept}` || '—' },
          { label: '주 진단명', value: effective.primary_diagnosis || '—' },
          { label: '긴급도', value: form.urgency === 'emergency' ? '응급' : form.urgency === 'urgent' ? '급성' : '일반' },
        ].map(({ label, value }) => (
          <View key={label} className="flex-row items-start py-2 border-b border-bg-tertiary dark:border-bg-d-tertiary">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs w-24 flex-shrink-0">{label}</Text>
            <Text className="text-fg-primary dark:text-fg-d-primary text-xs flex-1 leading-5">{value}</Text>
          </View>
        ))}

        <View className="mt-2 py-2 border-b border-bg-tertiary dark:border-bg-d-tertiary">
          <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-xs mb-1">의뢰 사유</Text>
          <Text className="text-fg-primary dark:text-fg-d-primary text-xs leading-5">
            {effective.referral_reason || '—'}
          </Text>
        </View>

        {anonymizeToggle ? (
          <View className="mt-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl px-3.5 py-2.5">
            <Text className="text-amber-800 dark:text-amber-300 text-xs">
              익명화 적용됨 — 성명, 생년월일 등 PHI 필드가 마스킹된 상태로 출력됩니다.
            </Text>
          </View>
        ) : null}

        {/* Export button */}
        <Pressable
          onPress={handlePreview}
          className="mt-5 bg-accent-500 rounded-2xl px-5 py-4 flex-row items-center justify-center gap-2 active:opacity-85"
          accessibilityRole="button"
          accessibilityLabel="미리보기 및 출력"
        >
          <Text className="text-white text-sm font-extrabold">미리보기 / 출력</Text>
        </Pressable>

        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs text-center mt-2">
          브라우저 인쇄 → PDF 저장 가능 · 서버 전송 0건
        </Text>
      </View>
    );
  }

  function renderCurrentStep() {
    switch (step) {
      case 1: return renderStep1();
      case 2: return renderStep2();
      case 3: return renderStep3();
      case 4: return renderStep4();
      case 5: return renderStep5();
      default: return null;
    }
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="flex-1">

        {/* Top header */}
        <View className="flex-row items-center px-2 pt-1 pb-2">
          <Pressable onPress={handlePrev} className="p-3 active:opacity-60">
            <ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />
          </Pressable>
          <View className="flex-1 items-center">
            <Text className="text-fg-primary dark:text-fg-d-primary text-base font-extrabold">
              의뢰서 작성
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs">
              {step}/{TOTAL_STEPS} — {STEP_TITLES[step - 1]}
            </Text>
          </View>
          <View className="w-10" />
        </View>

        {/* Emergency banner */}
        {isEmergency ? (
          <View className="mx-5 mb-3 bg-red-500 rounded-xl px-4 py-2.5 flex-row items-center gap-2">
            <AlertCircle size={14} color="#fff" strokeWidth={2.4} />
            <Text className="text-white text-xs font-extrabold flex-1">
              응급 — 의료법 21조의2 즉시 송부 의무
            </Text>
          </View>
        ) : null}

        {/* Progress bar */}
        <View className="px-5 mb-4">
          <View className="h-1.5 bg-bg-tertiary dark:bg-bg-d-tertiary rounded-full overflow-hidden">
            <View
              className="h-full bg-accent-500 rounded-full"
              style={{ width: `${progressPct}%` }}
            />
          </View>
          <View className="flex-row justify-between mt-1">
            {STEP_TITLES.map((title, idx) => (
              <Text
                key={title}
                className={`text-2xs ${idx + 1 === step ? 'text-accent-600 font-extrabold' : 'text-fg-tertiary dark:text-fg-d-tertiary'}`}
              >
                {idx + 1}
              </Text>
            ))}
          </View>
        </View>

        <ScrollView
          contentContainerClassName="px-5 pb-36"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Step title */}
          <Text className="text-fg-primary dark:text-fg-d-primary text-xl font-extrabold mb-5">
            {STEP_TITLES[step - 1]}
          </Text>

          {renderCurrentStep()}
        </ScrollView>
      </SafeAreaView>

      {/* Bottom navigation bar */}
      <View className="absolute bottom-12 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2 pb-2 flex-row items-center justify-between">
        <Pressable
          onPress={handlePrev}
          className="flex-row items-center gap-1 px-4 py-2.5 border border-bg-tertiary dark:border-bg-d-tertiary rounded-full active:opacity-70"
          accessibilityRole="button"
          accessibilityLabel="이전 단계"
        >
          <ChevronLeft size={16} color="#4E5968" strokeWidth={2.2} />
          <Text className="text-fg-secondary dark:text-fg-d-secondary text-sm font-bold">이전</Text>
        </Pressable>

        {step < TOTAL_STEPS ? (
          <Pressable
            onPress={handleNext}
            className="flex-row items-center gap-1 bg-accent-500 px-5 py-2.5 rounded-full active:opacity-85"
            accessibilityRole="button"
            accessibilityLabel="다음 단계"
          >
            <Text className="text-white text-sm font-extrabold">다음</Text>
            <ChevronRight size={16} color="#fff" strokeWidth={2.4} />
          </Pressable>
        ) : null}
      </View>

      {/* F120: DisclaimerFooter (required by F350 lint) */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
