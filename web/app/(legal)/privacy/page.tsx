// Server Component — privacy policy page (PIPA-aware)
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '개인정보처리방침 — GuideOne',
  description: 'GuideOne 개인정보처리방침. PIPA 준수, 환자 PHI 미수집 원칙.',
};

export default function PrivacyPage() {
  return (
    <article className="prose prose-slate max-w-none" lang="ko">
      <div className="mb-8 p-5 bg-blue-50 border border-blue-200 rounded-xl">
        <p className="text-blue-800 font-semibold text-sm m-0">
          시행일: 2026년 출시일 | 최종 개정일: 2026-04-26
        </p>
        <p className="text-blue-700 text-xs mt-1 m-0">
          상태: v0 초안. 출시 전 개인정보 전문 변호사 자문 예정.
          PIPA + Apple ATT + Google Play Data Safety 동시 충족 목표.
        </p>
      </div>

      <h1>GuideOne 개인정보처리방침</h1>

      <h2>1. 총칙</h2>
      <p>
        GuideOne(이하 "회사" 또는 "앱")은 사용자의 개인정보를 매우 중요하게 생각하며,
        「개인정보 보호법」(이하 "PIPA") 및 관련 법령을 준수합니다. 본 처리방침은 회사가 처리하는
        개인정보의 종류, 수집·이용 목적, 보유 기간, 사용자의 권리 등을 안내합니다.
      </p>
      <p>본 앱은 <strong>만 14세 미만의 아동</strong>의 가입을 허용하지 않습니다.</p>
      <p>
        본 앱은 <strong>의료기기가 아니며</strong>, 진단·치료 결정 도구가 아닙니다.
        자세한 의료 면책은 <a href="/disclaimer">의료 면책 고지</a>를 참조하세요.
      </p>

      <h2>2. 수집하는 개인정보 항목</h2>

      <h3>2.1 회원가입 시 (필수)</h3>
      <ul>
        <li>이메일 주소</li>
        <li>패스워드 (Argon2id 해시로만 저장, 평문 미보유)</li>
        <li>생년월일 (만 14세 검증 목적)</li>
        <li>사용자 segment (본과생/인턴/전공의/의사/연구자)</li>
      </ul>

      <h3>2.2 회원가입 시 (선택)</h3>
      <ul>
        <li>소속 학교·병원</li>
        <li>의사면허번호 (의사 segment, 면허 검증 활성화 시 — Phase 3+)</li>
        <li>마케팅 수신 동의</li>
      </ul>

      <h3>2.3 절대 수집하지 않는 정보</h3>
      <ul>
        <li>환자 식별 정보 (이름·등록번호·주민번호·전화·주소 등)</li>
        <li>환자 의료 기록</li>
        <li>위치 정보 (GPS·IP 기반 정밀 위치)</li>
        <li>연락처 (주소록)</li>
      </ul>

      <h2>3. 수집·이용 목적 및 보유 기간</h2>
      <div className="not-prose overflow-x-auto">
        <table className="min-w-full text-sm border border-slate-200 rounded-lg">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-slate-700 border-b">목적</th>
              <th className="px-4 py-2 text-left font-semibold text-slate-700 border-b">항목</th>
              <th className="px-4 py-2 text-left font-semibold text-slate-700 border-b">보유 기간</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="px-4 py-2">회원가입·인증</td>
              <td className="px-4 py-2">이메일·패스워드·생년월일</td>
              <td className="px-4 py-2">회원 탈퇴 시까지</td>
            </tr>
            <tr>
              <td className="px-4 py-2">서비스 제공</td>
              <td className="px-4 py-2">segment·즐겨찾기·메모</td>
              <td className="px-4 py-2">회원 탈퇴 시까지</td>
            </tr>
            <tr>
              <td className="px-4 py-2">알림 발송</td>
              <td className="px-4 py-2">구독 topic·푸시 토큰</td>
              <td className="px-4 py-2">구독 해지 시</td>
            </tr>
            <tr>
              <td className="px-4 py-2">서비스 개선</td>
              <td className="px-4 py-2">익명화된 사용 패턴</td>
              <td className="px-4 py-2">1년 후 영구 삭제</td>
            </tr>
            <tr>
              <td className="px-4 py-2">결제·환불</td>
              <td className="px-4 py-2">거래 ID·영수증</td>
              <td className="px-4 py-2">「전자상거래법」 5년</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>4. 처리 위탁</h2>
      <div className="not-prose overflow-x-auto">
        <table className="min-w-full text-sm border border-slate-200 rounded-lg">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-slate-700 border-b">수탁자</th>
              <th className="px-4 py-2 text-left font-semibold text-slate-700 border-b">위탁 업무</th>
              <th className="px-4 py-2 text-left font-semibold text-slate-700 border-b">보관 위치</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {[
              ['Supabase Inc.', '인증·데이터베이스', 'Singapore (v1) → Seoul (v1.5+)'],
              ['Anthropic PBC', 'AI 응답 생성', '미국. PII 미전송'],
              ['OpenAI Inc.', 'Embedding', '미국. 검색어 단어 단위만'],
              ['Sentry', '에러·성능 모니터링', 'EU·USA. PII 마스킹'],
              ['Fly.io', '백엔드 호스팅', 'Tokyo (v1) → Seoul (v2)'],
              ['Kakao Corp.', '카카오 SSO·봇', '한국'],
            ].map(([vendor, task, location]) => (
              <tr key={vendor}>
                <td className="px-4 py-2 font-medium">{vendor}</td>
                <td className="px-4 py-2">{task}</td>
                <td className="px-4 py-2 text-slate-500">{location}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>5. 사용자 권리 (PIPA 보장)</h2>
      <ul>
        <li><strong>열람 요청</strong>: 앱 Profile 화면 또는 <a href="mailto:privacy@guideone.app">privacy@guideone.app</a></li>
        <li><strong>정정·삭제 요청</strong>: Profile 화면 직접 수정 또는 이메일</li>
        <li><strong>처리정지 요청</strong>: 이메일</li>
        <li><strong>데이터 export</strong>: Profile → 데이터 export → 30일 이내 이메일 zip 발송</li>
        <li><strong>계정 탈퇴</strong>: Profile → 계정 탈퇴 → 30일 grace 후 영구 삭제</li>
      </ul>

      <h2>6. 보안 조치</h2>
      <ul>
        <li>HTTPS / TLS 1.3 전용</li>
        <li>패스워드 Argon2id 해시 (Supabase 위임)</li>
        <li>API 토큰 expo-secure-store (Keychain / Android Keystore) 저장</li>
        <li>접근 권한 최소화 + 2FA (직원 콘솔)</li>
        <li>로그 PII 자동 마스킹</li>
      </ul>

      <h2>7. 14세 미만 아동</h2>
      <p>
        본 앱은 만 14세 미만 아동의 가입을 허용하지 않습니다. 14세 미만 정보가 수집된 경우 즉시
        삭제합니다. 법정대리인은{' '}
        <a href="mailto:privacy@guideone.app">privacy@guideone.app</a>으로 연락해 주세요.
      </p>

      <h2>8. 개인정보 보호책임자</h2>
      <ul>
        <li>이메일: <a href="mailto:privacy@guideone.app">privacy@guideone.app</a></li>
        <li>회신 기한: 영업일 기준 5일 이내</li>
      </ul>
      <p>권익 침해 구제 기관:</p>
      <ul>
        <li>개인정보분쟁조정위원회 (kopico.go.kr · 1833-6972)</li>
        <li>개인정보보호위원회 (pipc.go.kr · 02-2100-3000)</li>
        <li>한국인터넷진흥원 개인정보침해신고센터 (privacy.kisa.or.kr · 118)</li>
      </ul>

      <h2>9. 개정 이력</h2>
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
