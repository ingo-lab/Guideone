// Server Component — terms of service page
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '이용약관 — GuideOne',
  description: 'GuideOne 이용약관. 의료 가이드라인 학습·참고 서비스 이용 조건.',
};

export default function TermsPage() {
  return (
    <article className="prose prose-slate max-w-none" lang="ko">
      <div className="mb-8 p-5 bg-slate-50 border border-slate-200 rounded-xl">
        <p className="text-slate-700 font-semibold text-sm m-0">
          시행일: 2026년 출시일 | 최종 개정일: 2026-04-26
        </p>
        <p className="text-slate-500 text-xs mt-1 m-0">
          상태: v0 초안. 출시 전 의료법·전자상거래법 변호사 자문 필수.
        </p>
      </div>

      <h1>GuideOne 이용약관</h1>

      <h2>제1조 (목적)</h2>
      <p>
        본 약관은 GuideOne(이하 "회사" 또는 "앱")이 제공하는 의료 가이드라인 학습·참고 서비스의
        이용 조건을 정합니다.
      </p>

      <h2>제2조 (정의)</h2>
      <ul>
        <li><strong>"서비스"</strong>: 회사가 제공하는 GuideOne 모바일 앱 및 관련 부가 서비스.</li>
        <li><strong>"사용자"</strong>: 본 약관에 동의하고 서비스를 이용하는 사람.</li>
        <li><strong>"회원"</strong>: 가입 절차를 완료한 사용자.</li>
        <li><strong>"가이드라인 카드"</strong>: 학회 임상 가이드라인을 본 앱의 schema로 구조화한 콘텐츠.</li>
        <li><strong>"보험 카드"</strong>: 한국 건강보험 적용 정보를 정리한 콘텐츠.</li>
      </ul>

      <h2>제3조 (약관의 게시·개정)</h2>
      <p>
        본 약관은 앱 내 Profile → Legal 메뉴에서 항상 확인 가능합니다. 회사는 관련 법령을 위반하지
        않는 범위에서 본 약관을 개정할 수 있으며, 개정 시 시행일 7일 전(불리한 변경은 30일 전)
        앱 내 공지 + 이메일로 안내합니다.
      </p>

      <h2>제4조 (서비스의 제공)</h2>
      <p>회사는 다음 서비스를 제공합니다:</p>
      <ol>
        <li>학회 가이드라인 통합 검색·조회</li>
        <li>보험·급여 정보 참고</li>
        <li>임상 점수 계산기</li>
        <li>학습 모드 (학생 segment)</li>
        <li>카카오 채널 봇 검색</li>
        <li>가이드라인 개정 알림</li>
        <li>기타 회사가 추가하는 서비스</li>
      </ol>

      <h2>제5조 (서비스의 한계 — 의료 면책)</h2>
      <ul>
        <li>본 서비스는 <strong>의료기기가 아닙니다</strong>. 자세한 내용은 <a href="/disclaimer">의료 면책 고지</a>를 참조하세요.</li>
        <li>본 서비스의 정보는 <strong>학습·참고용</strong>이며, 진단·치료 결정 도구가 아닙니다.</li>
        <li>모든 진료 판단은 <strong>자격 있는 의료진의 책임</strong>입니다.</li>
      </ul>

      <h2>제6조 (회원가입)</h2>
      <ul>
        <li>만 14세 이상만 가입할 수 있습니다.</li>
        <li>가입 시 본 약관·개인정보처리방침·의료 면책 고지에 모두 동의해야 합니다.</li>
        <li>타인의 정보 도용·허위 정보 입력 시 가입이 취소될 수 있습니다.</li>
      </ul>

      <h2>제7조 (사용자의 의무)</h2>
      <p>사용자는 다음 행위를 하지 않습니다:</p>
      <ol>
        <li>환자의 식별 정보(이름·등록번호 등)를 본 앱에 입력</li>
        <li>본 앱의 정보를 단독으로 환자 진료에 사용</li>
        <li>본 앱의 정보를 무단 복제·재배포·상업적 이용</li>
        <li>다른 사용자의 권리 침해</li>
        <li>시스템 부하 유발 (자동 크롤링 등)</li>
        <li>본 앱의 면책 고지·출처 표기 제거 또는 변조</li>
      </ol>

      <h2>제8조 (지적재산권)</h2>
      <ul>
        <li>가이드라인 카드의 <strong>요약·구조화 결과물</strong>의 저작권은 회사에 있습니다.</li>
        <li>학회 원문 가이드라인의 저작권은 해당 학회에 있으며, 회사는 fair use 범위 + 출처 표기 + 원문 링크로 사용합니다.</li>
        <li>HIRA 고시 등 공공 정보는 공공저작물 자유이용 정책에 따릅니다.</li>
        <li>사용자가 추가하는 메모·노트의 저작권은 사용자에게 있습니다.</li>
      </ul>

      <h2>제9조 (유료 서비스)</h2>
      <ul>
        <li>회사는 일부 기능을 유료로 제공할 수 있습니다.</li>
        <li>결제는 Apple In-App Purchase 또는 Google Play Billing을 통해 이루어집니다.</li>
        <li>환불은 Apple/Google 정책 + 「전자상거래법」에 따릅니다.</li>
        <li>학생 segment는 무료 plan으로 제공됩니다.</li>
      </ul>

      <h2>제10조 (서비스 이용 제한)</h2>
      <p>회사는 다음 사유 발생 시 서비스 이용을 제한할 수 있습니다:</p>
      <ol>
        <li>본 약관 위반</li>
        <li>「의료법」·「개인정보보호법」 등 관련 법령 위반</li>
        <li>부정 결제 또는 결제 chargeback</li>
        <li>시스템에 중대한 부하 유발</li>
      </ol>

      <h2>제11조 (계정 탈퇴)</h2>
      <p>
        사용자는 언제든지 Profile → 계정 탈퇴 메뉴에서 탈퇴할 수 있습니다. 탈퇴 후 30일 grace
        period 동안 복구 가능하며, 30일 후 모든 PII가 영구 삭제됩니다.
      </p>

      <h2>제12조 (책임의 한계)</h2>
      <p>법률이 허용하는 최대 범위에서, 회사는 다음에 대해 책임지지 않습니다:</p>
      <ul>
        <li>천재지변·전쟁·전기 통신 서비스 장애 등 불가항력</li>
        <li>사용자의 귀책사유로 인한 서비스 이용 장애</li>
        <li>본 앱의 정보를 환자 진료에 단독으로 사용한 경우의 결과</li>
        <li>사용자가 환자 정보를 입력함으로써 발생하는 법적 책임</li>
      </ul>

      <h2>제13조 (준거법·관할)</h2>
      <p>본 약관은 대한민국 법률에 따라 해석되며, 분쟁 발생 시 회사 소재지 관할 법원을 제1심 관할로 합니다.</p>

      <h2>개정 이력</h2>
      <div className="not-prose overflow-x-auto">
        <table className="min-w-full text-sm border border-slate-200 rounded-lg">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-slate-700 border-b">버전</th>
              <th className="px-4 py-2 text-left font-semibold text-slate-700 border-b">일자</th>
              <th className="px-4 py-2 text-left font-semibold text-slate-700 border-b">내용</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-4 py-2">v0</td>
              <td className="px-4 py-2">2026-04-26</td>
              <td className="px-4 py-2">초안 작성</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  );
}
