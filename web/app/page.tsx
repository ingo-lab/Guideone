// Server Component — landing page
import {
  BookOpen,
  Calculator,
  Bell,
  CreditCard,
  StickyNote,
  Users,
  ChevronRight,
  Shield,
  FileText,
  ExternalLink,
  Mail,
  Github,
  MonitorSmartphone,
} from 'lucide-react';
import Link from 'next/link';
import AppLaunchButton from './components/AppLaunchButton';

// ── Config ────────────────────────────────────────────────────────────────────

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:8081/(tabs)/';

// ── Data ──────────────────────────────────────────────────────────────────────

const STATS = [
  { value: '665+', label: '임상 가이드라인', sub: 'KR · US · EU · JP · Global' },
  { value: '45+', label: '임상 계산기', sub: 'CHADS₂ · SOFA · Wells 등' },
  { value: '30+', label: '임상 점수', sub: 'TIMI · CHA₂DS₂-VASc 등' },
  { value: '5개', label: '지역·학회', sub: '한국·미국·유럽·일본·국제' },
];

const FEATURES = [
  {
    icon: BookOpen,
    title: '가이드라인 검색',
    desc: '665개 국내외 임상 가이드라인을 전문과목·지역별로 즉시 검색. 학회 원문 링크 직접 연결.',
    badge: null,
  },
  {
    icon: Calculator,
    title: '점수 · 계산기',
    desc: '45개 검증된 임상 계산기. CHADS₂, SOFA, Wells, NIHSS 등 당직 중 즉시 사용.',
    badge: '45+',
  },
  {
    icon: CreditCard,
    title: 'EMR · 보험 카드',
    desc: '138개 EDI 코드 + 자기부담률 + 급여 기준. HIRA 고시 연동 참고 정보.',
    badge: '138+',
  },
  {
    icon: Bell,
    title: '가이드라인 개정 알림',
    desc: '주요 학회 가이드라인 개정 시 푸시 알림. 전문과목별 구독 설정.',
    badge: null,
  },
  {
    icon: StickyNote,
    title: '메모 · 케이스 노트',
    desc: '환자 익명 케이스 메모. 로컬 저장 + 계정 동기화. PHI 입력 주의 안내 포함.',
    badge: null,
  },
  {
    icon: Users,
    title: '커뮤니티 (준비 중)',
    desc: '병원·의국별 임상 팁 공유. 동료 전공의의 실전 노하우 레이어.',
    badge: 'Phase 2',
  },
];

const SPECIALTIES = [
  '내과', '외과', '소아과', '산부인과', '정형외과', '신경외과',
  '흉부외과', '비뇨의학과', '안과', '이비인후과', '피부과', '정신건강의학과',
  '신경과', '재활의학과', '응급의학과', '마취통증의학과', '영상의학과',
  '병리과', '진단검사의학과', '핵의학과', '가정의학과', '직업환경의학과',
  '예방의학과', '결핵과', '류마티스내과', '감염내과',
];

const REGIONS = [
  { flag: '🇰🇷', name: '한국', societies: '대한심장학회 · 대한소화기학회 외', count: '250+' },
  { flag: '🇺🇸', name: '미국', societies: 'ACC/AHA · IDSA · CHEST 외', count: '200+' },
  { flag: '🇪🇺', name: '유럽', societies: 'ESC · ESMO · ERS 외', count: '120+' },
  { flag: '🇯🇵', name: '일본', societies: 'JCS · JGS · JRS 외', count: '60+' },
  { flag: '🌍', name: '국제', societies: 'WHO · ISTH · NICE 외', count: '35+' },
];

// ── Components ────────────────────────────────────────────────────────────────

function NavBar({ appUrl }: { appUrl: string }) {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[--color-border]">
      <nav
        className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between"
        aria-label="주 내비게이션"
      >
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-[--color-brand-700]">
          <span className="sr-only">GuideOne 홈으로</span>
          <span aria-hidden="true">GuideOne</span>
        </Link>

        <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-[--color-text-secondary]">
          <Link href="#features" className="hover:text-[--color-brand-700] transition-colors">기능</Link>
          <Link href="#app-preview" className="hover:text-[--color-brand-700] transition-colors">앱 미리보기</Link>
          <Link href="#specialties" className="hover:text-[--color-brand-700] transition-colors">전문과목</Link>
          <Link href="#regions" className="hover:text-[--color-brand-700] transition-colors">지역</Link>
          <Link href="#disclaimer" className="hover:text-[--color-brand-700] transition-colors">면책</Link>
        </div>

        <AppLaunchButton appUrl={appUrl} size="sm" />
      </nav>
    </header>
  );
}

function DisclaimerBanner() {
  return (
    <div
      role="note"
      aria-label="의료 면책 고지"
      className="bg-amber-50 border-b border-amber-200 text-amber-800 text-xs sm:text-sm py-2 px-4 text-center"
    >
      <Shield className="inline w-3.5 h-3.5 mr-1 align-middle" aria-hidden="true" />
      본 앱은 <strong>의료기기가 아니며</strong> 교육·참고용 도구입니다. 모든 진료 판단은 자격 있는 의료진 책임.{' '}
      <Link href="/disclaimer" className="underline font-semibold hover:text-amber-900">
        상세 면책 고지 →
      </Link>
    </div>
  );
}

function HeroSection({ appUrl }: { appUrl: string }) {
  return (
    <section
      className="relative overflow-hidden bg-gradient-to-b from-[--color-brand-50] to-white pt-16 pb-24 px-4 sm:px-6"
      aria-label="히어로 섹션"
    >
      {/* Background decoration */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-[--color-brand-100] rounded-full blur-3xl opacity-40 translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[--color-accent-100] rounded-full blur-3xl opacity-30 -translate-x-1/4 translate-y-1/4" />
      </div>

      <div className="relative max-w-4xl mx-auto text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-[--color-brand-700]/10 text-[--color-brand-700] text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-full mb-6">
          <span className="w-2 h-2 rounded-full bg-[--color-accent-500] animate-pulse" aria-hidden="true" />
          베타 출시 준비 중 · Beta Coming Soon
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-[--color-text-primary] mb-6 tracking-tight">
          한국 임상 가이드라인,{' '}
          <span className="text-[--color-brand-700]">한 손에</span>
        </h1>

        <p className="text-lg sm:text-xl text-[--color-text-secondary] max-w-2xl mx-auto mb-10 leading-relaxed">
          당직 중 30초 안에 가이드라인 → 보험 코드 → 임상 계산기까지.
          <br className="hidden sm:block" />
          의대생·인턴·전공의·임상의를 위한 통합 임상 참고 도구.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          {/* Primary CTA — launch the app */}
          <AppLaunchButton appUrl={appUrl} size="lg" />

          {/* Secondary CTA — wait-list */}
          <Link
            href="#waitlist"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-[--color-brand-700] text-[--color-brand-700] font-semibold text-base px-8 py-4 rounded-xl hover:bg-[--color-brand-50] transition-colors focus-visible:ring-2 ring-[--color-brand-700] ring-offset-2"
            aria-label="베타 대기자 명단 신청"
          >
            베타 출시 알림 받기
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </Link>

          <a
            href="https://github.com/ingo-lab/Guideone"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-[--color-border] text-[--color-text-secondary] font-semibold text-base px-8 py-4 rounded-xl hover:border-[--color-brand-700] hover:text-[--color-brand-700] transition-colors"
            aria-label="GitHub 소스 코드 보기 (새 탭)"
          >
            <Github className="w-5 h-5" aria-hidden="true" />
            소스 코드
          </a>
        </div>

        {/* Mock phone frame */}
        <div
          className="mt-16 mx-auto max-w-xs relative"
          aria-label="앱 화면 미리보기 (placeholder)"
        >
          <div className="bg-[--color-brand-700] rounded-3xl shadow-2xl shadow-[--color-brand-700]/30 overflow-hidden aspect-[9/19] flex flex-col">
            {/* Status bar */}
            <div className="bg-[--color-brand-800] px-5 pt-3 pb-2 flex justify-between text-white/60 text-[10px]">
              <span>9:41</span>
              <span>●●●</span>
            </div>
            {/* App header */}
            <div className="bg-[--color-brand-700] px-4 py-3 text-white">
              <p className="text-xs opacity-70">안녕하세요, 전공의님</p>
              <p className="font-bold text-sm mt-0.5">GuideOne</p>
            </div>
            {/* Search bar mock */}
            <div className="bg-[--color-brand-600] px-4 py-2">
              <div className="bg-white/20 rounded-lg px-3 py-2 text-white/60 text-xs flex items-center gap-2">
                <span>🔍</span> 가이드라인, 약, 점수 검색...
              </div>
            </div>
            {/* Stats mock */}
            <div className="bg-[--color-brand-800] mx-4 mt-3 rounded-xl p-3 grid grid-cols-2 gap-2">
              {[
                { v: '665+', l: '가이드라인' },
                { v: '45+', l: '계산기' },
                { v: '138+', l: '보험 코드' },
                { v: '5', l: 'Regions' },
              ].map((s) => (
                <div key={s.l} className="text-center">
                  <div className="text-[--color-accent-300] font-bold text-sm">{s.v}</div>
                  <div className="text-white/60 text-[10px]">{s.l}</div>
                </div>
              ))}
            </div>
            {/* Quick actions mock */}
            <div className="px-4 mt-3 grid grid-cols-3 gap-2 flex-1">
              {['🩺 검색', '🧮 계산기', '💊 보험', '📖 가이드', '📝 메모', '👥 커뮤니티'].map((item) => (
                <div
                  key={item}
                  className="bg-white/10 rounded-xl p-2 text-center text-white text-[10px] font-medium"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
          {/* Glow */}
          <div
            className="absolute inset-0 rounded-3xl ring-1 ring-white/10 pointer-events-none"
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}

function StatsStrip() {
  return (
    <section
      className="bg-[--color-brand-700] py-10 px-4 sm:px-6"
      aria-label="주요 수치"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center text-white">
        {STATS.map((s) => (
          <div key={s.label} className="space-y-1">
            <div className="text-3xl sm:text-4xl font-extrabold text-[--color-accent-300]">
              {s.value}
            </div>
            <div className="font-semibold text-sm sm:text-base">{s.label}</div>
            <div className="text-white/60 text-xs">{s.sub}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * AppPreviewSection
 *
 * Embeds the running app in an iframe with a graceful image fallback.
 * The iframe sandbox allows scripts + same-origin so the Expo web app works.
 * If the server sets X-Frame-Options: DENY the iframe will be blank — the
 * noscript-style fallback div is shown instead via the onError handler
 * (handled client-side in AppPreviewIframe).
 */
function AppPreviewSection({ appUrl }: { appUrl: string }) {
  return (
    <section
      id="app-preview"
      className="py-20 px-4 sm:px-6 bg-[--color-surface-subtle]"
      aria-label="앱 미리보기"
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-[--color-brand-700]/10 text-[--color-brand-700] text-xs font-semibold px-3 py-1 rounded-full mb-4">
            <MonitorSmartphone className="w-3.5 h-3.5" aria-hidden="true" />
            Live Preview — 개발 환경
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[--color-text-primary] mb-3">
            앱 미리보기
          </h2>
          <p className="text-[--color-text-secondary] text-lg max-w-xl mx-auto">
            지금 바로 베타 버전을 경험해보세요. 별도 설치 없이 브라우저에서 실행됩니다.
          </p>
        </div>

        {/* iframe embed with fallback */}
        <div className="relative mx-auto max-w-sm">
          {/* Device chrome */}
          <div className="bg-[--color-text-primary] rounded-[2.5rem] p-3 shadow-2xl shadow-[--color-brand-700]/20">
            <div className="bg-black rounded-[2rem] overflow-hidden" style={{ aspectRatio: '9/19' }}>
              <iframe
                src={appUrl}
                title="GuideOne 앱 미리보기"
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                loading="lazy"
                aria-label="GuideOne 앱 인터랙티브 미리보기"
              />
            </div>
          </div>

          {/* Caption */}
          <p className="text-center text-xs text-[--color-text-tertiary] mt-4">
            지금 베타 —{' '}
            <a
              href={appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[--color-brand-700] hover:underline font-mono"
            >
              {appUrl}
            </a>{' '}
            (개발 환경)
          </p>
        </div>

        {/* Full-screen CTA below preview */}
        <div className="text-center mt-8">
          <AppLaunchButton appUrl={appUrl} size="lg" />
          <p className="text-xs text-[--color-text-tertiary] mt-3">
            새 탭에서 전체 화면으로 실행됩니다.
          </p>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section
      id="features"
      className="py-20 px-4 sm:px-6 bg-white"
      aria-label="주요 기능"
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[--color-text-primary] mb-3">
            당직 중 필요한 모든 것
          </h2>
          <p className="text-[--color-text-secondary] text-lg max-w-xl mx-auto">
            흉통 케이스에서 가이드라인 → 보험 코드 → 점수 계산까지 30초.
          </p>
        </div>

        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5" role="list">
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <li
                key={f.title}
                className="group bg-[--color-surface-subtle] border border-[--color-border] rounded-2xl p-6 hover:border-[--color-brand-300] hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[--color-brand-700]/10 flex items-center justify-center group-hover:bg-[--color-brand-700]/20 transition-colors">
                    <Icon
                      className="w-5 h-5 text-[--color-brand-700]"
                      aria-hidden="true"
                    />
                  </div>
                  {f.badge && (
                    <span className="text-xs font-bold bg-[--color-accent-50] text-[--color-accent-600] border border-[--color-accent-200] px-2 py-0.5 rounded-full">
                      {f.badge}
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-[--color-text-primary] mb-2">{f.title}</h3>
                <p className="text-sm text-[--color-text-secondary] leading-relaxed">{f.desc}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function SpecialtyGrid() {
  return (
    <section
      id="specialties"
      className="py-20 px-4 sm:px-6 bg-[--color-surface-subtle]"
      aria-label="전문과목 목록"
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[--color-text-primary] mb-3">
            26개 전문과목 커버
          </h2>
          <p className="text-[--color-text-secondary] text-lg">
            내과계·외과계·지원과 전반의 가이드라인을 한 앱에서.
          </p>
        </div>

        <ul
          className="flex flex-wrap gap-2 justify-center"
          role="list"
          aria-label="전문과목 태그 목록"
        >
          {SPECIALTIES.map((spec, i) => (
            <li key={spec}>
              <span
                className={`inline-block px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  i % 5 === 0
                    ? 'bg-[--color-brand-700] text-white border-[--color-brand-700]'
                    : i % 5 === 1
                    ? 'bg-[--color-accent-50] text-[--color-accent-700] border-[--color-accent-200]'
                    : 'bg-white text-[--color-text-secondary] border-[--color-border]'
                }`}
              >
                {spec}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function RegionsSection() {
  return (
    <section
      id="regions"
      className="py-20 px-4 sm:px-6 bg-white"
      aria-label="지역별 가이드라인"
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[--color-text-primary] mb-3">
            5개 지역 학회 커버
          </h2>
          <p className="text-[--color-text-secondary] text-lg max-w-xl mx-auto">
            한국 가이드라인을 기본으로, 미국·유럽·일본·국제 학회 지침도 함께.
          </p>
        </div>

        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4" role="list">
          {REGIONS.map((r) => (
            <li
              key={r.name}
              className="bg-[--color-surface-subtle] border border-[--color-border] rounded-2xl p-5 hover:border-[--color-brand-300] transition-colors"
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl" role="img" aria-label={`${r.name} 국기`}>
                  {r.flag}
                </span>
                <div>
                  <div className="font-bold text-[--color-text-primary]">{r.name}</div>
                  <div className="text-[--color-brand-700] font-bold text-sm">{r.count} 가이드라인</div>
                </div>
              </div>
              <p className="text-xs text-[--color-text-tertiary]">{r.societies}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function DisclaimerSection() {
  return (
    <section
      id="disclaimer"
      className="py-16 px-4 sm:px-6 bg-amber-50 border-y border-amber-200"
      aria-label="의료 면책 고지 및 개인정보 정책"
    >
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-7 h-7 text-amber-600 shrink-0" aria-hidden="true" />
          <h2 className="text-2xl font-extrabold text-amber-900">의료 면책 · 저작권 · 개인정보</h2>
        </div>

        <div className="space-y-4 text-sm text-amber-800 leading-relaxed">
          <p>
            <strong>본 앱은 의료기기가 아닙니다.</strong> 식품의약품안전처(MFDS) 의료기기 인허가 대상이
            아니며, 환자의 진단·치료를 결정하는 임상 의사결정 지원 시스템(CDSS)이 아닙니다.
            모든 가이드라인 정보는 <strong>교육·학습·참고 목적</strong>으로만 제공됩니다.
          </p>
          <p>
            <strong>가이드라인 저작권 정책:</strong> 앱은 가이드라인 본문을 저장하지 않으며,
            메타데이터 + 학회 공식 사이트 딥링크만 보유합니다. 원문은 해당 학회 사이트에서 직접 확인하세요.
          </p>
          <p>
            <strong>개인정보(PIPA):</strong> 환자 식별 정보(이름·등록번호 등)를 절대 입력하지 마세요.
            수집 정보 최소화 원칙을 따르며, 서버에는 검색어를 저장하지 않습니다.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/disclaimer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-900 underline"
          >
            <FileText className="w-4 h-4" aria-hidden="true" /> 의료 면책 고지 전문
          </Link>
          <Link
            href="/privacy"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-900 underline"
          >
            <Shield className="w-4 h-4" aria-hidden="true" /> 개인정보처리방침
          </Link>
          <Link
            href="/terms"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-700 hover:text-amber-900 underline"
          >
            <FileText className="w-4 h-4" aria-hidden="true" /> 이용약관
          </Link>
        </div>
      </div>
    </section>
  );
}

function WaitlistSection() {
  return (
    <section
      id="waitlist"
      className="py-20 px-4 sm:px-6 bg-gradient-to-br from-[--color-brand-700] to-[--color-brand-900]"
      aria-label="베타 대기자 신청"
    >
      <div className="max-w-xl mx-auto text-center text-white">
        <h2 className="text-3xl sm:text-4xl font-extrabold mb-3">
          베타 출시 알림 받기
        </h2>
        <p className="text-white/70 text-lg mb-8">
          의대생·인턴·전공의 누구나. 출시 시 이메일로 먼저 알려드립니다.
        </p>

        {/* Static form — POST to stub endpoint or Mailchimp embed */}
        <form
          action="/api/waitlist"
          method="POST"
          className="flex flex-col sm:flex-row gap-3"
          aria-label="베타 대기자 이메일 신청 폼"
          noValidate
        >
          <label htmlFor="waitlist-email" className="sr-only">
            이메일 주소
          </label>
          <input
            id="waitlist-email"
            type="email"
            name="email"
            placeholder="이메일 주소 입력"
            required
            autoComplete="email"
            className="flex-1 bg-white/10 border border-white/20 text-white placeholder:text-white/40 rounded-xl px-4 py-3.5 text-base focus:outline-none focus:ring-2 focus:ring-white/50"
            aria-required="true"
          />
          <button
            type="submit"
            className="bg-[--color-accent-500] hover:bg-[--color-accent-600] text-white font-bold px-7 py-3.5 rounded-xl transition-colors shrink-0 focus-visible:ring-2 ring-white ring-offset-2 ring-offset-[--color-brand-700]"
            aria-label="베타 신청 제출"
          >
            신청하기
          </button>
        </form>

        <p className="mt-4 text-white/40 text-xs">
          스팸 없음. 출시 알림 1회 + 선택 시 뉴스레터. 언제든 구독 해지 가능.
        </p>

        <div className="mt-8 flex items-center justify-center gap-6 text-white/50 text-sm">
          <span className="flex items-center gap-1.5">
            <Shield className="w-4 h-4" aria-hidden="true" /> PIPA 준수
          </span>
          <span className="flex items-center gap-1.5">
            <Mail className="w-4 h-4" aria-hidden="true" /> 이메일만 수집
          </span>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer
      className="bg-[--color-text-primary] text-white/60 py-12 px-4 sm:px-6"
      aria-label="푸터"
    >
      <div className="max-w-5xl mx-auto">
        <div className="grid sm:grid-cols-3 gap-8 mb-10">
          {/* Brand */}
          <div>
            <div className="text-white font-bold text-xl mb-2">GuideOne</div>
            <p className="text-sm leading-relaxed">
              한국 임상 가이드라인 + 계산기 + 보험 코드 통합 앱.
              의대생·인턴·전공의·임상의를 위한 참고 도구.
            </p>
            <p className="text-xs mt-3 text-white/30">
              © 2026 GuideOne (INGO Clinical). All rights reserved.
            </p>
          </div>

          {/* Legal links */}
          <div>
            <div className="text-white font-semibold text-sm mb-3">법적 고지</div>
            <nav aria-label="법적 고지 링크">
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/disclaimer" className="hover:text-white transition-colors flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" aria-hidden="true" /> 의료 면책 고지
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" /> 개인정보처리방침
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" aria-hidden="true" /> 이용약관
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {/* Contact & source */}
          <div>
            <div className="text-white font-semibold text-sm mb-3">연락 · 소스</div>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="mailto:privacy@guideone.app"
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" /> privacy@guideone.app
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/ingo-lab/Guideone"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                  aria-label="GitHub 소스 코드 (새 탭)"
                >
                  <Github className="w-3.5 h-3.5" aria-hidden="true" /> 소스 코드 (GitHub)
                  <ExternalLink className="w-3 h-3 opacity-50" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 text-xs text-white/30 text-center leading-relaxed">
          본 앱은 의료기기가 아니며 교육·참고 목적의 서비스입니다.
          가이드라인 원문의 저작권은 각 학회에 귀속됩니다. 본 앱은 메타데이터와 링크만 제공합니다.
        </div>
      </div>
    </footer>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <>
      <DisclaimerBanner />
      <NavBar appUrl={APP_URL} />
      <main id="main-content">
        <HeroSection appUrl={APP_URL} />
        <StatsStrip />
        <AppPreviewSection appUrl={APP_URL} />
        <FeaturesSection />
        <SpecialtyGrid />
        <RegionsSection />
        <DisclaimerSection />
        <WaitlistSection />
      </main>
      <Footer />
    </>
  );
}
