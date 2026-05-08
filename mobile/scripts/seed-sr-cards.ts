/**
 * EDU01 — SR Cards Seed Script
 *
 * Generates 30 sample flashcards from the top 5 Korean clinical guidelines
 * (cardiology + endocrinology + infectious disease + general practice).
 *
 * Each guideline produces 6 cards covering common section headers.
 * Content is copyright-safe: key point keywords only + society attribution + URL.
 * Full guideline text is NEVER stored (per docs/LEGAL.md §2.1).
 *
 * Usage (called from app startup in mobile/src/features/sr/seedOnLaunch.ts):
 *   import { SR_SEED_CARDS } from './scripts/seed-sr-cards';
 *   store.seedCards(SR_SEED_CARDS);
 *
 * Idempotent: store.seedCards() skips duplicates by (refId + front).
 */

import type { SrCardType } from '../src/data/db/schema';

interface SeedCard {
  cardType: SrCardType;
  refId: string;
  front: string;
  back: string;
  createdAt: number;
}

const NOW = 0; // placeholder — seedCards uses Date.now() for createdAt

// ---------------------------------------------------------------------------
// C01 — 한국 고혈압 진료지침 (대한고혈압학회 2022)
// ---------------------------------------------------------------------------
const C01_URL = 'https://www.koreanhypertension.org/reference/guide?mode=read&idno=10081';

const C01_CARDS: SeedCard[] = [
  {
    cardType: 'guideline',
    refId: 'C01',
    front: '고혈압 1단계·2단계 혈압 기준치는?',
    back: `1단계: 수축기 140–159 또는 이완기 90–99 mmHg · 2단계: ≥160/100 mmHg — 자세한 권고는 대한고혈압학회 사이트 참조 ${C01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'C01',
    front: '고혈압 진단을 위한 진료실 혈압 측정 횟수 기준?',
    back: `2회 이상 방문 × 2회 이상 측정 평균 사용 — 자세한 권고는 대한고혈압학회 사이트 참조 ${C01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'C01',
    front: '고혈압 1차 약제 4대 계열은?',
    back: `ARB / ACEi · CCB · 이뇨제(티아지드) · 베타차단제 — 자세한 권고는 대한고혈압학회 사이트 참조 ${C01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'C01',
    front: '당뇨·CKD 동반 고혈압 목표 혈압은?',
    back: `< 130/80 mmHg (일반 목표 < 140/90) — 자세한 권고는 대한고혈압학회 사이트 참조 ${C01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'C01',
    front: '백의 고혈압 확인을 위한 권고 검사 방법?',
    back: `24시간 활동혈압(ABPM) 또는 가정혈압모니터링(HBPM) — 자세한 권고는 대한고혈압학회 사이트 참조 ${C01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'C01',
    front: '고혈압 생활습관 개선 — 나트륨 제한 목표?',
    back: `나트륨 2,000 mg/일 이하 (소금 5 g/일) — 자세한 권고는 대한고혈압학회 사이트 참조 ${C01_URL}`,
    createdAt: NOW,
  },
];

// ---------------------------------------------------------------------------
// C02 — 한국인 이상지질혈증 진료지침 (한국지질·동맥경화학회 2022)
// ---------------------------------------------------------------------------
const C02_URL = 'https://www.lipid.or.kr/reference/guideline.php';

const C02_CARDS: SeedCard[] = [
  {
    cardType: 'guideline',
    refId: 'C02',
    front: '초고위험군 LDL-C 목표치는?',
    back: `< 55 mg/dL (최대 50% 감소 목표) — 자세한 권고는 한국지질동맥경화학회 사이트 참조 ${C02_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'C02',
    front: '고위험군 LDL-C 목표치는?',
    back: `< 70 mg/dL — 자세한 권고는 한국지질동맥경화학회 사이트 참조 ${C02_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'C02',
    front: '이상지질혈증 1차 치료제는?',
    back: `스타틴(Statin) — 자세한 권고는 한국지질동맥경화학회 사이트 참조 ${C02_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'C02',
    front: '스타틴 불충분 시 병용 가능한 LDL-C 감소제?',
    back: `에제티미브(Ezetimibe), PCSK9 억제제 — 자세한 권고는 한국지질동맥경화학회 사이트 참조 ${C02_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'C02',
    front: '이상지질혈증 심혈관 위험도 분류 4단계는?',
    back: `초고위험군 / 고위험군 / 중등도위험군 / 저위험군 — 자세한 권고는 한국지질동맥경화학회 사이트 참조 ${C02_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'C02',
    front: '혼합형 이상지질혈증(고TG + 저HDL) 비약물 핵심 치료?',
    back: `체중 감량 · 음주 제한 · 운동 증가 — 자세한 권고는 한국지질동맥경화학회 사이트 참조 ${C02_URL}`,
    createdAt: NOW,
  },
];

// ---------------------------------------------------------------------------
// E01 — 당뇨병 진료지침 (대한당뇨병학회 2023)
// ---------------------------------------------------------------------------
const E01_URL = 'https://www.diabetes.or.kr/bbs/?code=guide';

const E01_CARDS: SeedCard[] = [
  {
    cardType: 'guideline',
    refId: 'E01',
    front: '제2형 당뇨병 진단 기준 4가지?',
    back: `공복혈당 ≥ 126 / 식후 2h ≥ 200 / HbA1c ≥ 6.5% / 증상 + 임의혈당 ≥ 200 mg/dL — 자세한 권고는 대한당뇨병학회 사이트 참조 ${E01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'E01',
    front: '당뇨병 혈당 조절 목표 HbA1c는?',
    back: `일반적으로 < 6.5%; 고령·저혈당 위험 높은 경우 < 8.0% — 자세한 권고는 대한당뇨병학회 사이트 참조 ${E01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'E01',
    front: '당뇨병 1차 경구약제는?',
    back: `Metformin (신기능 정상 시) — 자세한 권고는 대한당뇨병학회 사이트 참조 ${E01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'E01',
    front: '심혈관 위험 동반 당뇨병에서 SGLT-2i 또는 GLP-1RA 사용 근거?',
    back: `심혈관·신장 보호 효과 입증 (EMPA-REG OUTCOME, LEADER 등) — 자세한 권고는 대한당뇨병학회 사이트 참조 ${E01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'E01',
    front: '당뇨병 신증 초기 지표(microalbuminuria) 정의?',
    back: `소변 알부민/크레아티닌 비 30–300 mg/g — 자세한 권고는 대한당뇨병학회 사이트 참조 ${E01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'E01',
    front: '당뇨병 환자 혈압 목표치?',
    back: `< 130/80 mmHg (ARB 또는 ACEi 1차 선택) — 자세한 권고는 대한당뇨병학회 사이트 참조 ${E01_URL}`,
    createdAt: NOW,
  },
];

// ---------------------------------------------------------------------------
// I02 — 지역사회획득 폐렴 진료지침 (대한결핵및호흡기학회 2024)
// ---------------------------------------------------------------------------
const I02_URL = 'https://www.lungkorea.org/bbs/?code=guide';

const I02_CARDS: SeedCard[] = [
  {
    cardType: 'guideline',
    refId: 'I02',
    front: '지역사회획득 폐렴(CAP) 외래/입원 분류 도구?',
    back: `CURB-65 또는 PSI/PORT score — 자세한 권고는 대한결핵및호흡기학회 사이트 참조 ${I02_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'I02',
    front: 'CURB-65 점수 ≥ 2점의 임상적 의미는?',
    back: `입원 고려 (30일 사망률 상승) — 자세한 권고는 대한결핵및호흡기학회 사이트 참조 ${I02_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'I02',
    front: 'CAP 경증 외래 표준 항생제?',
    back: `아목시실린 단독 또는 마크로라이드 — 자세한 권고는 대한결핵및호흡기학회 사이트 참조 ${I02_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'I02',
    front: 'CAP 중등도 입원 표준 항생제 조합?',
    back: `베타락탐 + 마크로라이드 또는 호흡기 퀴놀론 단독 — 자세한 권고는 대한결핵및호흡기학회 사이트 참조 ${I02_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'I02',
    front: 'CAP 항생제 치료 기간 권고?',
    back: `경증 5일, 중등도 7일, 중증 10–14일 — 자세한 권고는 대한결핵및호흡기학회 사이트 참조 ${I02_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'I02',
    front: 'CAP 폐렴구균 예방접종 고위험군 기준?',
    back: `65세 이상 · 만성 심폐·간질환 · 면역저하 · 무비장증 — 자세한 권고는 대한결핵및호흡기학회 사이트 참조 ${I02_URL}`,
    createdAt: NOW,
  },
];

// ---------------------------------------------------------------------------
// I01 — 항생제 사용지침 (대한감염학회 2024) — EM focus
// ---------------------------------------------------------------------------
const I01_URL = 'https://www.ksid.or.kr/rang_board/list.html?cate=45&code=nco';

const I01_CARDS: SeedCard[] = [
  {
    cardType: 'guideline',
    refId: 'I01',
    front: '항생제 내성 MRSA 1차 치료제?',
    back: `반코마이신(Vancomycin) — 자세한 권고는 대한감염학회 사이트 참조 ${I01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'I01',
    front: '카바페넴 내성 장내세균(CRE) 치료 원칙?',
    back: `콜리스틴 병용요법 또는 세프타지딤-아비박탐 — 자세한 권고는 대한감염학회 사이트 참조 ${I01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'I01',
    front: '패혈증 의심 시 항생제 투여 시간 목표?',
    back: `진단 후 1시간 이내 (hour-1 bundle) — 자세한 권고는 대한감염학회 사이트 참조 ${I01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'I01',
    front: '요로감염(단순성 방광염) 1차 항생제?',
    back: `Fosfomycin 단회 또는 Nitrofurantoin 5일 — 자세한 권고는 대한감염학회 사이트 참조 ${I01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'I01',
    front: 'Clostridioides difficile 감염(CDI) 1차 치료제?',
    back: `경증 Metronidazole; 중등·중증 Vancomycin 경구 — 자세한 권고는 대한감염학회 사이트 참조 ${I01_URL}`,
    createdAt: NOW,
  },
  {
    cardType: 'guideline',
    refId: 'I01',
    front: '항생제 Allergy 교차반응: 페니실린-세팔로스포린?',
    back: `교차반응 < 2%; 심한 아나필락시스 병력 시 피함 — 자세한 권고는 대한감염학회 사이트 참조 ${I01_URL}`,
    createdAt: NOW,
  },
];

// ---------------------------------------------------------------------------
// Export all 30 cards
// ---------------------------------------------------------------------------

export const SR_SEED_CARDS: SeedCard[] = [
  ...C01_CARDS,
  ...C02_CARDS,
  ...E01_CARDS,
  ...I02_CARDS,
  ...I01_CARDS,
];

// Total: 5 guidelines × 6 cards = 30
