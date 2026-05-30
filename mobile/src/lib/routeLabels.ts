/**
 * routeLabels.ts — 라우트 경로(usePathname) → 명사형 한국어 라벨 (round-203).
 *
 * "내 관(My Tube)" 동선 스텝에 사람이 읽을 라벨을 붙인다.
 * usePathname 은 그룹 '(tabs)' 없이 경로를 준다 → 키는 '/cards/antibiotics' 형태.
 * 매핑에 없으면 마지막 세그먼트로 폴백.
 *
 * 라벨은 cards 홈(FEATURE_SECTIONS)의 titleKo 와 동일 어휘 — 한 어휘로 통일.
 * F250: 명사형. 액션 동사 없음.
 */

const ROUTE_LABELS: Record<string, string> = {
  '/': '홈',
  '/cards': '카드',
  '/notes': '노트',
  '/scores': '점수',
  '/guidelines': '가이드라인',
  // 카드 하위 화면 (FEATURE_SECTIONS 어휘)
  '/cards/night-mode': '당직 모드',
  '/cards/antibiotics': '경험적 항생제 참고',
  '/cards/handoff': '인수인계 체크리스트',
  '/cards/papers': '이번 주 논문',
  '/cards/guideline-alerts': '가이드라인 알림',
  '/cards/guideline-changes': '가이드라인 변경 비교',
  '/cards/drug-interactions': '약물 상호작용',
  '/cards/tips': '임상 팁',
  '/cards/lab-values': '검사 수치 해석',
  '/cards/physical-exam': '신체 진찰 가이드',
  '/cards/osce': 'OSCE/CPX 준비',
  '/cards/medical-records': '의무기록 작성 가이드',
  '/cards/journal-club': '저널클럽',
  '/cards/case-presentation': '케이스 발표',
  '/cards/rotation-start': '로테이션 퀵스타트',
  '/cards/round-prep': '교수 라운드 프렙',
  '/cards/fee-codes': '수가코드 검색',
  '/cards/patient-explain': '환자 설명 카드',
};

/** 경로 → 라벨. 매핑 없으면 마지막 세그먼트(폴백). */
export function labelForRoute(key: string): string {
  const mapped = ROUTE_LABELS[key];
  if (mapped) return mapped;
  const seg = key.split('/').filter(Boolean).pop();
  return seg ?? key;
}
