/**
 * F230 — 재진 Follow-up 체크리스트 상세 화면
 *
 * 의사용 만성질환 재진 reminder (PHI 입력 없음).
 * - 카테고리별 접이식 섹션
 * - 항목별 체크박스 + 주기 뱃지
 * - 체크 상태 device-local AsyncStorage 저장 (사용자별 격리)
 * - 출력: expo-sharing Phase 1 (expo-sharing 미설치 → Alert 안내)
 * - BookmarkButton (targetType='checklist')
 * - F120 DisclaimerFooter (F350 lint 필수)
 *
 * ACTION VERB FREE: 체크 항목은 "확인"/"검토"/"점검" 명사형만 사용.
 */

import * as Linking from 'expo-linking';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  RefreshCw,
  Share2,
} from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/stores/auth';
import { useChecklistStore } from '@/stores/checklistState';
import { Button, IconButton } from '@/ui/atoms';
import { BookmarkButton } from '@/ui/molecules/BookmarkButton';
import { DisclaimerFooter } from '@/ui/molecules/DisclaimerFooter';

// ---------------------------------------------------------------------------
// Data types (mirrors follow-up-checklists.json schema)
// ---------------------------------------------------------------------------

interface CheckItem {
  text_ko: string;
  frequency_hint: string;
  note_ko: string | null;
}

interface Category {
  name_ko: string;
  items: CheckItem[];
}

interface SocietySource {
  name_ko: string;
  name_en: string;
  guideline_ko: string;
  url: string;
  year: number;
}

interface DiseaseChecklist {
  id: string;
  disease_ko: string;
  disease_en: string;
  icd10_codes: string[];
  society_source: SocietySource;
  categories: Category[];
}

// ---------------------------------------------------------------------------
// Static data (inlined to avoid async JSON loading in Phase 0)
// ---------------------------------------------------------------------------

const CHECKLISTS: DiseaseChecklist[] = [
  {
    id: 'htn-followup',
    disease_ko: '고혈압',
    disease_en: 'Hypertension',
    icd10_codes: ['I10', 'I11', 'I12', 'I13', 'I15'],
    society_source: {
      name_ko: '대한고혈압학회',
      name_en: 'Korean Society of Hypertension',
      guideline_ko: '한국 고혈압 진료지침 2022',
      url: 'https://www.koreanhypertension.org/reference/guide?mode=read&idno=10081',
      year: 2022,
    },
    categories: [
      {
        name_ko: '혈압 측정 및 목표',
        items: [
          { text_ko: '진료실 혈압 측정 결과 확인', frequency_hint: '매 방문', note_ko: null },
          { text_ko: '가정 혈압 자가측정 기록 검토', frequency_hint: '매 방문', note_ko: '아침 기상 후 1시간 이내, 저녁 취침 전 각 2회 × 7일 권장' },
          { text_ko: '혈압 목표 달성 여부 점검 (130/80 mmHg 미만)', frequency_hint: '매 방문', note_ko: '당뇨·CKD·심부전 동반 시 더 엄격한 목표 적용 여부 검토' },
          { text_ko: '기립성 저혈압 증상 여부 확인', frequency_hint: '매 방문', note_ko: '노인·이뇨제 병용 환자' },
        ],
      },
      {
        name_ko: '혈액 및 검뇨 검사',
        items: [
          { text_ko: '혈청 전해질 (Na, K, Cr), BUN 결과 검토', frequency_hint: '3~6개월', note_ko: 'ARB/ACEi·이뇨제 병용 환자 — 안정 후 6~12개월 간격' },
          { text_ko: '소변 알부민/크레아티닌 비 (UACR) 결과 검토', frequency_hint: '연 1회', note_ko: '당뇨 동반 시 연 1회 이상' },
          { text_ko: '공복혈당 또는 HbA1c 결과 확인', frequency_hint: '연 1회', note_ko: '이뇨제·베타차단제 사용 환자' },
        ],
      },
      {
        name_ko: '장기 합병증 평가',
        items: [
          { text_ko: '심전도 검토 (LVH 유무)', frequency_hint: '연 1회', note_ko: null },
          { text_ko: '안저 검사 일정 확인', frequency_hint: '연 1~2회', note_ko: '당뇨 동반 고혈압 환자' },
          { text_ko: 'eGFR 추이 검토', frequency_hint: '3~6개월', note_ko: 'CKD 동반 시' },
        ],
      },
      {
        name_ko: '생활 습관 점검',
        items: [
          { text_ko: '저염식(나트륨 2 g/일 미만) 이행도 확인', frequency_hint: '매 방문', note_ko: null },
          { text_ko: '유산소 운동 빈도·강도 확인', frequency_hint: '매 방문', note_ko: '주 5회 이상 30분 중강도 목표' },
          { text_ko: '흡연 상태 및 금연 지원 필요 여부 확인', frequency_hint: '매 방문', note_ko: null },
          { text_ko: '절주 이행도 확인', frequency_hint: '매 방문', note_ko: null },
        ],
      },
      {
        name_ko: '약물 순응도',
        items: [
          { text_ko: '항고혈압제 복용 순응도 점검', frequency_hint: '매 방문', note_ko: null },
          { text_ko: '부작용 증상 유무 확인 (기침·부종·두통 등)', frequency_hint: '매 방문', note_ko: 'ACEi 기침 시 ARB 전환 고려 여부 기록' },
          { text_ko: '다약제 복용 약물 목록 검토 (상호작용 가능성 점검)', frequency_hint: '6개월', note_ko: null },
        ],
      },
    ],
  },
  {
    id: 'dm2-followup',
    disease_ko: '2형 당뇨병',
    disease_en: 'Type 2 Diabetes Mellitus',
    icd10_codes: ['E11'],
    society_source: {
      name_ko: '대한당뇨병학회',
      name_en: 'Korean Diabetes Association',
      guideline_ko: '당뇨병 진료지침 2023',
      url: 'https://www.diabetes.or.kr/pro/publish/guide.php',
      year: 2023,
    },
    categories: [
      {
        name_ko: '혈당 조절 지표',
        items: [
          { text_ko: 'HbA1c 결과 검토 (목표 6.5~7.5% 개별화)', frequency_hint: '3개월', note_ko: '저혈당 위험·기대여명·동반질환에 따라 개별 목표 설정' },
          { text_ko: '공복·식후 자가혈당 측정 기록 검토', frequency_hint: '매 방문', note_ko: 'CGM 사용 환자 — TIR(70~180 mg/dL ≥ 70%) 확인' },
          { text_ko: '저혈당 에피소드 빈도 및 중증도 확인', frequency_hint: '매 방문', note_ko: '야간 저혈당 특이 여부 점검' },
        ],
      },
      {
        name_ko: '혈액 검사',
        items: [
          { text_ko: '공복혈당·HbA1c 결과 확인', frequency_hint: '3개월', note_ko: null },
          { text_ko: '지질 검사 (LDL-C·TG·HDL-C) 결과 검토', frequency_hint: '연 1회', note_ko: 'LDL-C 목표 확인 (심혈관 위험에 따라 70~100 mg/dL)' },
          { text_ko: 'eGFR·혈청 크레아티닌 결과 검토', frequency_hint: '연 1회', note_ko: '신기능 저하 시 SGLT-2i·메트포르민 용량 검토' },
          { text_ko: '간기능 (AST/ALT) 확인', frequency_hint: '연 1회', note_ko: '스타틴·메트포르민 장기 복용자' },
        ],
      },
      {
        name_ko: '소변 검사',
        items: [
          { text_ko: '소변 알부민/크레아티닌 비 (UACR) 결과 검토', frequency_hint: '연 1회', note_ko: '당뇨콩팥병 선별·모니터링' },
          { text_ko: '소변 분석 (케톤·단백뇨) 결과 확인', frequency_hint: '연 1회', note_ko: null },
        ],
      },
      {
        name_ko: '미세혈관 합병증 평가',
        items: [
          { text_ko: '안저 검사(망막증) 결과 검토', frequency_hint: '연 1회', note_ko: '진단 직후 첫 검사, 이후 연 1회. 증식성 망막증 시 더 자주 확인' },
          { text_ko: '발 신경병증 증상 및 발 검진 결과 확인', frequency_hint: '연 1회', note_ko: '단모노필라멘트·진동 감각 검사 포함' },
          { text_ko: '족부 상처·감염·변형 유무 점검', frequency_hint: '매 방문', note_ko: null },
        ],
      },
      {
        name_ko: '대혈관 합병증 및 심혈관 위험',
        items: [
          { text_ko: '혈압 측정 결과 검토 (목표 130/80 mmHg 미만)', frequency_hint: '매 방문', note_ko: null },
          { text_ko: '심혈관 질환 증상 유무 확인 (흉통·호흡곤란)', frequency_hint: '매 방문', note_ko: null },
          { text_ko: 'ASCVD 위험도 재평가 여부 검토', frequency_hint: '연 1회', note_ko: '스타틴·아스피린 적응 여부 재확인' },
        ],
      },
      {
        name_ko: '약물 및 생활습관',
        items: [
          { text_ko: '경구 혈당강하제 복용 순응도 점검', frequency_hint: '매 방문', note_ko: null },
          { text_ko: '인슐린 주사 부위·기술 확인', frequency_hint: '3개월', note_ko: '인슐린 사용 환자' },
          { text_ko: '체중·BMI 변화 추이 확인', frequency_hint: '매 방문', note_ko: null },
          { text_ko: '식이 탄수화물 관리 이행도 확인', frequency_hint: '매 방문', note_ko: null },
        ],
      },
    ],
  },
  {
    id: 'dyslipidemia-followup',
    disease_ko: '이상지질혈증',
    disease_en: 'Dyslipidemia',
    icd10_codes: ['E78', 'E78.0', 'E78.1', 'E78.2', 'E78.3', 'E78.4', 'E78.5'],
    society_source: {
      name_ko: '한국지질·동맥경화학회',
      name_en: 'Korean Society of Lipidology and Atherosclerosis',
      guideline_ko: '이상지질혈증 진료지침 2022',
      url: 'https://www.lipid.or.kr/reference/guideline.php',
      year: 2022,
    },
    categories: [
      {
        name_ko: '지질 검사 결과 검토',
        items: [
          { text_ko: '총 콜레스테롤·LDL-C·HDL-C·TG 결과 확인', frequency_hint: '3~6개월', note_ko: '치료 시작 후 초기 모니터링' },
          { text_ko: 'LDL-C 목표 달성 여부 점검', frequency_hint: '3~6개월', note_ko: '초고위험군: <55 mg/dL, 고위험군: <70 mg/dL, 중등도: <100 mg/dL' },
          { text_ko: 'Non-HDL-C 추이 검토', frequency_hint: '3~6개월', note_ko: 'TG 높을 때 보조 지표로 활용' },
        ],
      },
      {
        name_ko: '스타틴 관련 안전성',
        items: [
          { text_ko: '근육통·근력저하 증상 유무 확인', frequency_hint: '매 방문', note_ko: null },
          { text_ko: 'CK 수치 검토 (근병증 의심 시)', frequency_hint: '증상 시', note_ko: '무증상 시 정기 측정 불필요' },
          { text_ko: '간기능 (AST/ALT) 결과 검토', frequency_hint: '치료 시작 후 12주, 이후 연 1회', note_ko: null },
          { text_ko: '신규 당뇨 발생 위험 점검 (공복혈당 결과 확인)', frequency_hint: '연 1회', note_ko: '고용량 스타틴 장기 복용자' },
        ],
      },
      {
        name_ko: '심혈관 위험 재평가',
        items: [
          { text_ko: '심혈관 위험군 분류 재확인', frequency_hint: '연 1회', note_ko: '초고위험군(ACS/뇌졸중 기왕력 등) 여부 점검' },
          { text_ko: '혈압·혈당·흡연 상태 재확인', frequency_hint: '매 방문', note_ko: '복합 심혈관 위험인자 관리' },
          { text_ko: '관상동맥 질환 증상 유무 점검', frequency_hint: '매 방문', note_ko: null },
        ],
      },
      {
        name_ko: '약물 순응도 및 용량',
        items: [
          { text_ko: '스타틴 복용 순응도 점검', frequency_hint: '매 방문', note_ko: null },
          { text_ko: '복용 중인 다른 약물과의 상호작용 점검', frequency_hint: '6개월', note_ko: '피브레이트·사이클로스포린·아미오다론 병용 시' },
          { text_ko: '생활 습관 개선 이행도 확인 (식이·운동)', frequency_hint: '매 방문', note_ko: null },
        ],
      },
    ],
  },
  {
    id: 'copd-followup',
    disease_ko: '만성폐쇄성폐질환 (COPD)',
    disease_en: 'Chronic Obstructive Pulmonary Disease',
    icd10_codes: ['J44', 'J44.0', 'J44.1', 'J44.9'],
    society_source: {
      name_ko: '대한결핵및호흡기학회',
      name_en: 'Korean Academy of Tuberculosis and Respiratory Diseases',
      guideline_ko: '만성폐쇄성폐질환 진료지침 2023',
      url: 'https://www.lungkorea.org/bbs/index.html?code=guide&number=13250&mode=view',
      year: 2023,
    },
    categories: [
      {
        name_ko: '증상 및 운동 능력',
        items: [
          { text_ko: '호흡곤란 정도 확인 (mMRC 척도 기록)', frequency_hint: '매 방문', note_ko: null },
          { text_ko: 'COPD Assessment Test (CAT) 점수 검토', frequency_hint: '3개월', note_ko: 'CAT ≥ 10 = 증상 부담 높음' },
          { text_ko: '6분 보행 거리 또는 운동 능력 추이 확인', frequency_hint: '6개월~연 1회', note_ko: null },
          { text_ko: '지난 방문 이후 급성 악화(AECOPD) 횟수 확인', frequency_hint: '매 방문', note_ko: '연 2회 이상 = 고위험 분류 재검토' },
        ],
      },
      {
        name_ko: '폐기능 검사',
        items: [
          { text_ko: '폐기능 검사(FEV1, FVC, FEV1/FVC) 결과 검토', frequency_hint: '연 1회', note_ko: 'GOLD 병기 분류 기준' },
          { text_ko: '폐기능 저하 속도 추이 확인', frequency_hint: '연 1회', note_ko: null },
        ],
      },
      {
        name_ko: '흡입기 사용 및 산소 치료',
        items: [
          { text_ko: '흡입기 사용 기술 점검 (실제 시연 확인)', frequency_hint: '매 방문', note_ko: '잘못된 흡입 기술은 치료 실패의 주요 원인' },
          { text_ko: '흡입기 약물 종류 및 순응도 확인', frequency_hint: '매 방문', note_ko: null },
          { text_ko: '장기산소요법 적용 여부 및 산소 사용 시간 점검', frequency_hint: '3~6개월', note_ko: 'SaO2 ≤ 88% 또는 PaO2 ≤ 55 mmHg 기준' },
        ],
      },
      {
        name_ko: '동반 질환 및 합병증',
        items: [
          { text_ko: '심혈관 질환 동반 여부 및 상태 확인', frequency_hint: '연 1회', note_ko: 'COPD 사망 1위 원인' },
          { text_ko: '폐암 선별 검사 대상 여부 검토', frequency_hint: '연 1회', note_ko: '55세 이상·흡연력 30갑년 이상·금연 15년 미만' },
          { text_ko: '골다공증 위험 평가 및 골밀도 검사 여부 검토', frequency_hint: '연 1회', note_ko: '전신 스테로이드 사용력 있는 환자' },
          { text_ko: '우울·불안 증상 유무 확인', frequency_hint: '매 방문', note_ko: null },
        ],
      },
      {
        name_ko: '예방 접종 및 금연',
        items: [
          { text_ko: '독감 예방접종 완료 여부 확인', frequency_hint: '연 1회', note_ko: null },
          { text_ko: '폐렴구균 백신 접종 여부 확인', frequency_hint: '연 1회', note_ko: 'PCV15/PCV20 + PPSV23 스케줄 확인' },
          { text_ko: '흡연 상태 및 금연 지원 필요 여부 확인', frequency_hint: '매 방문', note_ko: '금연은 COPD 진행 억제의 가장 중요한 요소' },
        ],
      },
    ],
  },
  {
    id: 'ckd-followup',
    disease_ko: '만성콩팥병 (CKD)',
    disease_en: 'Chronic Kidney Disease',
    icd10_codes: ['N18', 'N18.1', 'N18.2', 'N18.3', 'N18.4', 'N18.5', 'N18.6', 'N18.9'],
    society_source: {
      name_ko: '대한신장학회',
      name_en: 'Korean Society of Nephrology',
      guideline_ko: '2024 당뇨병콩팥병 진료지침 / 2023 현미경혈뇨 진료지침',
      url: 'https://ksn.or.kr/bbs/?code=guideline_k',
      year: 2024,
    },
    categories: [
      {
        name_ko: '신기능 모니터링',
        items: [
          { text_ko: 'eGFR 결과 및 CKD 병기(G1~G5) 재확인', frequency_hint: '3~6개월', note_ko: 'G3b 이상 — 3개월마다 모니터링' },
          { text_ko: '혈청 크레아티닌·BUN 결과 검토', frequency_hint: '3~6개월', note_ko: null },
          { text_ko: 'UACR(소변 알부민/크레아티닌 비) 추이 검토', frequency_hint: '3~6개월', note_ko: 'A1(<30)/A2(30~300)/A3(>300) 분류 확인' },
          { text_ko: '신기능 급격 저하 원인 탐색 여부 점검', frequency_hint: '필요 시', note_ko: '3개월 내 eGFR 25% 이상 감소 시' },
        ],
      },
      {
        name_ko: '전해질 및 산-염기',
        items: [
          { text_ko: '혈청 칼륨(K) 결과 검토', frequency_hint: '3개월', note_ko: 'G3b 이상·ARB/ACEi·SGLT-2i 사용 환자' },
          { text_ko: '혈청 중탄산염 (HCO3-) 결과 검토', frequency_hint: '3~6개월', note_ko: '대사성 산증 여부 확인 (목표 >22 mEq/L)' },
          { text_ko: '혈청 인(P)·칼슘(Ca) 결과 검토', frequency_hint: '3~6개월', note_ko: 'G3b 이상 — CKD-MBD 관리' },
        ],
      },
      {
        name_ko: '빈혈 및 CKD-MBD',
        items: [
          { text_ko: 'CBC·헤모글로빈 결과 검토', frequency_hint: '3~6개월', note_ko: 'Hb < 10 g/dL 시 ESA 적응 여부 검토' },
          { text_ko: '혈청 PTH 결과 검토', frequency_hint: '3~6개월', note_ko: 'G3a 이상 — 2차성 부갑상선항진증 모니터링' },
          { text_ko: '혈청 25-OH 비타민 D 결과 확인', frequency_hint: '연 1회', note_ko: null },
        ],
      },
      {
        name_ko: '심혈관 위험 및 혈압',
        items: [
          { text_ko: '혈압 측정 결과 검토 (목표 130/80 mmHg 미만)', frequency_hint: '매 방문', note_ko: null },
          { text_ko: '지질 검사 결과 검토', frequency_hint: '연 1회', note_ko: 'CKD 환자 심혈관 위험 고위험군 이상' },
          { text_ko: '혈당 조절 상태 확인 (당뇨 동반 시 HbA1c)', frequency_hint: '3개월', note_ko: '당뇨병콩팥병 동반 환자 — 목표 6.5~8.0% 개별화' },
        ],
      },
      {
        name_ko: '약물 검토 및 신대체요법 준비',
        items: [
          { text_ko: '신기능 기반 약물 용량 조정 필요 여부 점검', frequency_hint: '매 방문', note_ko: 'eGFR 변화에 따른 메트포르민·NSAID·조영제 등 재검토' },
          { text_ko: 'SGLT-2i 적응증 유지 여부 확인', frequency_hint: '3개월', note_ko: 'eGFR < 20 mL/min/1.73m² 시 중단 검토' },
          { text_ko: '투석·이식 준비 시점 논의 여부 기록', frequency_hint: '필요 시', note_ko: 'eGFR < 15 mL/min/1.73m² 또는 G5 접근 시' },
          { text_ko: '동정맥루 또는 복막투석 카테터 준비 시점 확인', frequency_hint: '필요 시', note_ko: '신대체요법 예정 환자' },
        ],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeCheckKey(catIdx: number, itemIdx: number): string {
  return `${catIdx}:${itemIdx}`;
}

function totalItems(checklist: DiseaseChecklist): number {
  return checklist.categories.reduce((s, c) => s + c.items.length, 0);
}

function checkedCount(checklist: DiseaseChecklist, checks: Record<string, boolean>): number {
  let n = 0;
  checklist.categories.forEach((cat, ci) => {
    cat.items.forEach((_, ii) => {
      if (checks[makeCheckKey(ci, ii)]) n++;
    });
  });
  return n;
}

// buildHtmlReport: Phase 1 — expo-file-system + expo-sharing 설치 후 구현 예정.
// HTML 템플릿은 준비되어 있음 (handleShare 참조).
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function _buildHtmlReport_phase1(checklist: DiseaseChecklist, checks: Record<string, boolean>): string {
  const today = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
  const categorySections = checklist.categories.map((cat, ci) => {
    const itemRows = cat.items.map((item, ii) => {
      const done = Boolean(checks[makeCheckKey(ci, ii)]);
      const checkMark = done ? '[v]' : '[ ]';
      const note = item.note_ko ? `<br><small style="color:#666">${item.note_ko}</small>` : '';
      return `<tr><td style="padding:4px 8px;width:30px">${checkMark}</td>
        <td style="padding:4px 8px">${item.text_ko}${note}</td>
        <td style="padding:4px 8px;color:#059669;font-size:12px;white-space:nowrap">${item.frequency_hint}</td></tr>`;
    }).join('');
    return `<h3 style="margin:16px 0 4px;font-size:14px;color:#4E5968">${cat.name_ko}</h3>
    <table style="width:100%;border-collapse:collapse;font-size:13px">${itemRows}</table>`;
  }).join('');
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">
<title>${checklist.disease_ko} 재진 체크리스트</title></head>
<body style="font-family:sans-serif;padding:24px;max-width:600px;margin:0 auto">
  <h1 style="font-size:20px;margin:0 0 4px">${checklist.disease_ko} 재진 체크리스트</h1>
  <p style="color:#666;font-size:12px;margin:0 0 16px">작성일: ${today} · ${checklist.society_source.name_ko} ${checklist.society_source.year}</p>
  ${categorySections}
  <hr style="margin:24px 0">
  <p style="color:#999;font-size:10px">교육·참고용 · 진료 판단은 의료진의 책임입니다. GuideOne</p>
</body></html>`;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function ChecklistDiseaseScreen() {
  const { disease } = useLocalSearchParams<{ disease: string }>();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const userId = user?.email ?? 'guest';

  const load = useChecklistStore((s) => s.load);
  const getChecks = useChecklistStore((s) => s.getChecks);
  const setCheck = useChecklistStore((s) => s.setCheck);
  const resetAll = useChecklistStore((s) => s.resetAll);

  // Expanded category state (all open by default)
  const [expandedCats, setExpandedCats] = useState<Record<number, boolean>>({});

  const checklist = CHECKLISTS.find((c) => c.id === disease);

  // Load persisted checks on mount
  useEffect(() => {
    if (disease) {
      load(disease, userId);
      // Default all categories expanded
      if (checklist) {
        const initial: Record<number, boolean> = {};
        checklist.categories.forEach((_, i) => { initial[i] = true; });
        setExpandedCats(initial);
      }
    }
  }, [disease, userId, load, checklist]);

  const checks = getChecks(disease ?? '', userId);

  const toggleCategory = useCallback((idx: number) => {
    setExpandedCats((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }, []);

  const handleCheck = useCallback(async (catIdx: number, itemIdx: number, value: boolean) => {
    if (!disease) return;
    await setCheck(disease, userId, makeCheckKey(catIdx, itemIdx), value);
  }, [disease, userId, setCheck]);

  const handleReset = useCallback(() => {
    if (!disease) return;
    Alert.alert(
      '체크 초기화',
      '모든 항목의 체크 표시가 지워집니다. 계속하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '초기화',
          style: 'destructive',
          onPress: () => resetAll(disease, userId),
        },
      ],
    );
  }, [disease, userId, resetAll]);

  // Phase 1 deferred: expo-sharing + expo-file-system 미설치.
  // Phase 1 (EAS Build 연동 후): HTML → temp file → Sharing.shareAsync 구현 예정.
  const handleShare = useCallback(() => {
    if (!checklist) return;
    Alert.alert(
      '출력 / 공유',
      `${checklist.disease_ko} 체크리스트 출력 기능은 Phase 1 (EAS Build) 배포 후 활성됩니다.\n\n완료: ${checkedCount(checklist, checks)}/${totalItems(checklist)}개`,
      [{ text: '확인' }],
    );
  }, [checklist, checks]);

  async function openSource(url: string) {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('열 수 없음', `브라우저에서 열어주세요:\n${url}`);
    }
  }

  // Not found state
  if (!checklist) {
    return (
      <View className="flex-1 bg-bg-primary items-center justify-center">
        <Text className="text-fg-secondary text-sm">
          체크리스트를 찾을 수 없습니다: {disease}
        </Text>
        <Button
          variant="ghost"
          size="sm"
          onPress={() => router.back()}
        >
          돌아가기
        </Button>
      </View>
    );
  }

  const total = totalItems(checklist);
  const done = checkedCount(checklist, checks);
  const progressPct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <View className="flex-1 bg-bg-primary dark:bg-bg-d-primary">
      <SafeAreaView edges={['top']} className="bg-bg-primary dark:bg-bg-d-primary flex-1">
        <ScrollView contentContainerClassName="pb-36" showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View className="flex-row items-center justify-between px-2 pt-1 pb-3">
            <IconButton
              icon={<ChevronLeft size={24} color="#191F28" strokeWidth={2.4} />}
              onPress={() => router.back()}
              variant="ghost"
              size="md"
              accessibilityLabel="뒤로가기"
            />
            <View className="flex-row items-center gap-1">
              <IconButton
                icon={<RefreshCw size={18} color="#8B95A1" strokeWidth={2} />}
                onPress={handleReset}
                variant="ghost"
                size="md"
                accessibilityLabel="체크 초기화"
              />
              <BookmarkButton
                targetType="checklist"
                targetId={checklist.id}
                titleSnapshot={`${checklist.disease_ko} 재진 체크리스트`}
                categorySnapshot={checklist.society_source.name_ko}
              />
            </View>
          </View>

          {/* Brand-700 header card — criteria name + org + inline progress bar (CriteriaScreen design) */}
          <View className="mx-5 mb-1">
            <View
              style={{
                backgroundColor: '#084848',
                borderRadius: 18,
                padding: 20,
              }}
            >
              {/* Org eyebrow */}
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '800',
                  letterSpacing: 1.3,
                  opacity: 0.7,
                  textTransform: 'uppercase',
                  color: '#FFFFFF',
                }}
              >
                {checklist.society_source.name_ko} · {checklist.society_source.year}
              </Text>
              {/* Disease name — displayBold 22px tracking-tight */}
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: '800',
                  letterSpacing: -0.55,
                  color: '#FFFFFF',
                  marginTop: 6,
                  lineHeight: 28,
                }}
              >
                {checklist.disease_ko}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '500',
                  color: '#FFFFFF',
                  opacity: 0.85,
                  marginTop: 6,
                }}
              >
                {checklist.disease_en}
              </Text>
              {/* Inline progress bar + counter */}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 16 }}>
                <View
                  style={{
                    flex: 1,
                    height: 6,
                    borderRadius: 9999,
                    backgroundColor: 'rgba(255,255,255,0.18)',
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      width: `${progressPct}%`,
                      height: '100%',
                      backgroundColor: '#FFFFFF',
                    }}
                  />
                </View>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '800',
                    color: '#FFFFFF',
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {done}/{total} 충족
                </Text>
              </View>
            </View>
          </View>

          {/* ICD-10 codes + source link */}
          <View className="px-5 mt-3">
            <View className="flex-row flex-wrap gap-1.5 mb-2">
              {checklist.icd10_codes.slice(0, 4).map((code) => (
                <View key={code} className="bg-bg-secondary dark:bg-bg-d-tertiary px-2 py-0.5 rounded-md">
                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-bold font-mono">
                    {code}
                  </Text>
                </View>
              ))}
            </View>
            <Pressable
              onPress={() => openSource(checklist.society_source.url)}
              className="bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl px-4 py-3 flex-row items-center justify-between active:opacity-80"
              accessibilityRole="link"
              accessibilityLabel="가이드라인 원문 열기"
            >
              <View className="flex-row items-center flex-1">
                <ExternalLink size={14} color="#4E5968" strokeWidth={2.2} />
                <View className="ml-2 flex-1">
                  <Text className="text-fg-secondary dark:text-fg-d-secondary text-2xs font-extrabold tracking-wide uppercase">
                    원문 — {checklist.society_source.guideline_ko}
                  </Text>
                </View>
              </View>
              <ChevronRight size={14} color="#8B95A1" strokeWidth={2.2} />
            </Pressable>
          </View>

          {/* Category sections */}
          <View className="px-5 mt-5 gap-2.5">
            {checklist.categories.map((cat, catIdx) => {
              const isExpanded = expandedCats[catIdx] !== false;
              const catChecked = cat.items.filter((_, ii) => checks[makeCheckKey(catIdx, ii)]).length;

              return (
                <View
                  key={catIdx}
                  className="bg-white dark:bg-bg-d-secondary border border-bg-tertiary dark:border-bg-d-tertiary rounded-2xl overflow-hidden shadow-sm"
                >
                  {/* Category header */}
                  <Pressable
                    onPress={() => toggleCategory(catIdx)}
                    className="px-4 py-3.5 flex-row items-center justify-between active:bg-bg-secondary dark:active:bg-bg-d-tertiary"
                    accessibilityRole="button"
                    accessibilityLabel={`${cat.name_ko} ${isExpanded ? '접기' : '펼치기'}`}
                    accessibilityState={{ expanded: isExpanded }}
                  >
                    <View className="flex-1 mr-2">
                      <Text className="text-fg-primary dark:text-fg-d-primary text-sm font-extrabold">
                        {cat.name_ko}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-2">
                      {/* Category count badge — brand-700 when complete, bg-secondary otherwise */}
                      <View
                        style={{
                          paddingHorizontal: 8,
                          paddingVertical: 2,
                          borderRadius: 9999,
                          backgroundColor: catChecked === cat.items.length ? '#084848' : '#F2F4F6',
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: '700',
                            fontVariant: ['tabular-nums'],
                            color: catChecked === cat.items.length ? '#FFFFFF' : '#8B95A1',
                          }}
                        >
                          {catChecked}/{cat.items.length}
                        </Text>
                      </View>
                      {isExpanded ? (
                        <ChevronUp size={16} color="#8B95A1" strokeWidth={2.2} />
                      ) : (
                        <ChevronDown size={16} color="#8B95A1" strokeWidth={2.2} />
                      )}
                    </View>
                  </Pressable>

                  {/* Items */}
                  {isExpanded ? (
                    <View className="border-t border-bg-tertiary dark:border-bg-d-tertiary">
                      {cat.items.map((item, itemIdx) => {
                        const key = makeCheckKey(catIdx, itemIdx);
                        const checked = checks[key] ?? false;

                        return (
                          <Pressable
                            key={itemIdx}
                            onPress={() => handleCheck(catIdx, itemIdx, !checked)}
                            className={`px-4 py-3 flex-row items-start ${
                              itemIdx < cat.items.length - 1 ? 'border-b border-bg-tertiary dark:border-bg-d-tertiary' : ''
                            } active:bg-bg-secondary dark:active:bg-bg-d-tertiary`}
                            accessibilityRole="checkbox"
                            accessibilityLabel={item.text_ko}
                            accessibilityState={{ checked }}
                          >
                            {/* Checkbox: 24×24 brand-700 when checked (CriteriaScreen spec) */}
                            <View
                              style={{
                                width: 24,
                                height: 24,
                                borderRadius: 6,
                                marginRight: 12,
                                marginTop: 2,
                                flexShrink: 0,
                                alignItems: 'center',
                                justifyContent: 'center',
                                backgroundColor: checked ? '#084848' : '#FFFFFF',
                                borderWidth: checked ? 0 : 2,
                                borderColor: '#E5E8EB',
                              }}
                            >
                              {checked ? (
                                <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800', lineHeight: 16 }}>
                                  ✓
                                </Text>
                              ) : null}
                            </View>

                            {/* Text block */}
                            <View className="flex-1">
                              {/* Criterion text: 700 14px fg-primary (CriteriaScreen spec) */}
                              <Text
                                style={{
                                  fontSize: 14,
                                  fontWeight: '700',
                                  lineHeight: 20,
                                  color: checked ? '#8B95A1' : '#191F28',
                                  textDecorationLine: checked ? 'line-through' : 'none',
                                }}
                              >
                                {item.text_ko}
                              </Text>

                              {/* Frequency badge — brand-100 bg + brand-700 text (per R119 token rule) */}
                              <View className="flex-row items-center gap-2 mt-1">
                                <View style={{ backgroundColor: '#BFE3E3', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
                                  <Text style={{ color: '#084848', fontSize: 11, fontWeight: '700' }}>
                                    {item.frequency_hint}
                                  </Text>
                                </View>
                                {item.note_ko ? (
                                  <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs flex-1 leading-4" numberOfLines={2}>
                                    {item.note_ko}
                                  </Text>
                                ) : null}
                              </View>
                            </View>
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>

          {/* Result interpretation card — brand-50 bg, appears when all items checked (CriteriaScreen design) */}
          {done === total && total > 0 ? (
            <View
              className="mt-4 mx-5"
              style={{
                backgroundColor: '#E6F4F4',
                borderRadius: 14,
                padding: 16,
                borderWidth: 1,
                borderColor: '#BFE3E3',
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '800',
                  letterSpacing: 1.2,
                  textTransform: 'uppercase',
                  color: '#084848',
                  opacity: 0.7,
                  marginBottom: 4,
                }}
              >
                확인 완료
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '700',
                  color: '#084848',
                  lineHeight: 20,
                }}
              >
                모든 항목({total}개) 확인 완료
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '500',
                  color: '#084848',
                  opacity: 0.8,
                  marginTop: 4,
                  lineHeight: 18,
                }}
              >
                가이드라인 기준 재진 항목을 모두 점검하였습니다. 임상 판단은 의료진의 책임입니다.
              </Text>
            </View>
          ) : null}

          {/* Source disclosure */}
          <View className="mt-6 mx-5 bg-bg-secondary dark:bg-bg-d-secondary rounded-2xl p-4">
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs font-extrabold tracking-widest uppercase mb-1.5">
              출처
            </Text>
            <Text className="text-fg-primary dark:text-fg-d-primary text-sm leading-5">
              {checklist.society_source.guideline_ko} · {checklist.society_source.name_ko} · {checklist.society_source.year}
            </Text>
            <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs mt-1 leading-4">
              본 화면은 가이드라인 follow-up 섹션의 확인 항목 목록. 임상 권고는 학회 본문에서 확인.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Export bar — sits above the absolute DisclaimerFooter */}
      <View className="absolute bottom-12 left-0 right-0 bg-white/95 dark:bg-bg-d-secondary/95 border-t border-bg-tertiary dark:border-bg-d-tertiary px-5 pt-2 pb-2 flex-row items-center justify-between">
        <Button
          variant="primary"
          size="sm"
          onPress={handleShare}
          iconLeft={<Share2 size={14} color="#fff" strokeWidth={2.2} />}
          accessibilityLabel="체크리스트 출력 / 공유"
        >
          출력 / 공유
        </Button>
        <Text className="text-fg-tertiary dark:text-fg-d-tertiary text-2xs tabular-nums">
          {done}/{total} 완료 ({progressPct}%)
        </Text>
      </View>

      {/* F120: sticky disclaimer footer (required by F350 lint) */}
      <DisclaimerFooter lang="ko" />
    </View>
  );
}
