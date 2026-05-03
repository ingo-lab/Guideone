// Server Component — shared layout for legal pages
import Link from 'next/link';
import { Shield, FileText, ChevronLeft } from 'lucide-react';

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Disclaimer banner */}
      <div
        role="note"
        aria-label="의료 면책 고지"
        className="bg-amber-50 border-b border-amber-200 text-amber-800 text-xs sm:text-sm py-2 px-4 text-center"
      >
        <Shield className="inline w-3.5 h-3.5 mr-1 align-middle" aria-hidden="true" />
        본 앱은 <strong>의료기기가 아니며</strong> 교육·참고용 도구입니다.
      </div>

      {/* Nav */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <nav
          className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between"
          aria-label="법적 페이지 내비게이션"
        >
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold text-[--color-brand-700] hover:text-[--color-brand-800] transition-colors"
            aria-label="GuideOne 홈으로 돌아가기"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            GuideOne 홈
          </Link>

          <div className="hidden sm:flex items-center gap-4 text-sm text-slate-500">
            <Link href="/disclaimer" className="hover:text-[--color-brand-700] transition-colors flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" aria-hidden="true" /> 의료 면책
            </Link>
            <Link href="/privacy" className="hover:text-[--color-brand-700] transition-colors flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" aria-hidden="true" /> 개인정보
            </Link>
            <Link href="/terms" className="hover:text-[--color-brand-700] transition-colors flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" aria-hidden="true" /> 이용약관
            </Link>
          </div>
        </nav>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {children}
      </main>

      <footer className="border-t border-slate-200 py-6 px-4 text-center text-xs text-slate-400">
        © 2026 GuideOne (INGO Clinical) —{' '}
        <Link href="/" className="underline hover:text-slate-600">홈으로</Link>
      </footer>
    </>
  );
}
