// Server Component — medical disclaimer page
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '의료 면책 고지 — GuideOne',
  description: 'GuideOne 의료 면책 고지. 본 앱은 의료기기가 아니며 교육·참고 목적의 서비스입니다.',
};

export default function DisclaimerPage() {
  return (
    <article className="prose prose-slate max-w-none" lang="ko">
      <div className="mb-8 p-5 bg-amber-50 border border-amber-200 rounded-xl">
        <p className="text-amber-800 font-semibold text-sm m-0">
          시행일: 2026년 출시일 | 최종 개정일: 2026-04-26
        </p>
        <p className="text-amber-700 text-xs mt-1 m-0">
          상태: v0 초안. 출시 전 의료법 전문 변호사 자문 예정.
        </p>
      </div>

      <h1>GuideOne 의료 면책 고지</h1>

      <h2>1. 본 앱은 의료기기가 아닙니다</h2>
      <p>
        GuideOne 은 <strong>학회 임상 가이드라인을 학습·참고용으로 요약·인용하는 교육 도구</strong>입니다.
        본 앱은:
      </p>
      <ul>
        <li>「의료기기법」상 <strong>의료기기가 아닙니다</strong>.</li>
        <li>식품의약품안전처(MFDS)의 <strong>의료기기 인허가 대상이 아닙니다</strong>.</li>
        <li>환자의 <strong>진단·치료를 결정하는 도구가 아닙니다</strong>.</li>
        <li><strong>임상 의사결정 지원 시스템(CDSS)이 아닙니다</strong>.</li>
      </ul>

      <h2>2. 정보의 한계</h2>
      <ul>
        <li>
          모든 가이드라인 카드는 <strong>학회 가이드라인의 인용·요약</strong>이며, 원문이 우선합니다.
        </li>
        <li>
          가이드라인은 <strong>자주 개정</strong>됩니다. 카드 하단의 "마지막 검수일"을 반드시 확인하세요.
        </li>
        <li>
          보험·급여 정보는 <strong>HIRA 고시 참고용</strong>이며, 실제 청구는 분기별 변경됩니다.
          정확한 처리는 원무과 또는 건강보험심사평가원에 확인하세요.
        </li>
        <li>
          AI 응답(학습 카드 자동 생성 등)은 <strong>참고용</strong>이며, 의료진의 검수가 필요합니다.
        </li>
      </ul>

      <h2>3. 사용자의 책임</h2>
      <ul>
        <li>모든 진료 판단은 <strong>자격 있는 의료진의 책임</strong>입니다.</li>
        <li>본 앱의 정보를 환자 진료에 단독으로 사용하지 마세요.</li>
        <li>환자에게 직접 의료 조언을 제공하는 도구가 아닙니다.</li>
        <li>응급 상황에서는 <strong>119</strong> 또는 가장 가까운 응급의료센터를 즉시 이용하세요.</li>
      </ul>

      <h2>4. 환자 정보 보호</h2>
      <ul>
        <li>본 앱에 환자의 <strong>식별 정보(이름·등록번호·전화·주소 등)를 입력하지 마세요</strong>.</li>
        <li>사용자가 입력하는 메모·노트는 익명화 권장. 자동 마스킹이 작동하나 100% 보장 불가.</li>
        <li>환자 정보 입력으로 인한 「의료법」·「개인정보보호법」 위반은 사용자 책임입니다.</li>
      </ul>

      <h2>5. 책임의 한계</h2>
      <p>
        법률이 허용하는 최대 범위에서, 회사는 본 앱의 사용으로 인한 다음 사항에 대해 책임을 지지 않습니다:
      </p>
      <ul>
        <li>환자 진단·치료 결과</li>
        <li>가이드라인 정보의 누락·지연·오류</li>
        <li>보험 코드·자기부담률 변경 누락</li>
        <li>AI 응답의 부정확성</li>
        <li>사용자가 환자 정보를 입력함으로써 발생하는 법적 책임</li>
      </ul>
      <p>본 앱은 "있는 그대로" 제공되며, 명시·묵시적 보증을 하지 않습니다.</p>

      <h2>6. 학습·참고 도구로의 명확한 포지셔닝</h2>
      <ul>
        <li>본 앱은 의대생·인턴·전공의·임상의의 <strong>교육·학습·참고</strong>를 목적으로 합니다.</li>
        <li>임상 현장에서 사용 시 <strong>참고 자료</strong>로만 활용하세요.</li>
        <li>의국·병원의 공식 프로토콜 또는 attending 지시가 본 앱의 정보보다 우선합니다.</li>
      </ul>

      <h2>7. 저작권 정책</h2>
      <p>
        본 앱은 가이드라인 <strong>본문을 저장하지 않습니다</strong>. 메타데이터 + 학회 공식 사이트
        딥링크만 보유하며, 원문은 해당 학회 사이트에서 직접 확인하세요. 가이드라인 원문의 저작권은
        각 학회에 귀속됩니다.
      </p>

      <h2>8. 변경사항</h2>
      <p>
        본 면책 고지는 가이드라인 변경, 법령 개정, 의료기기 분류 변경 시 갱신됩니다.
        갱신 시 시행일 7일 전 앱 내 공지하고, 중대한 변경 시 별도 동의를 받습니다.
      </p>
    </article>
  );
}
