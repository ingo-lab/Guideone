// Server Component — root layout
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'https://guideone.vercel.app',
  ),
  title: 'GuideOne — 한국 임상 가이드라인, 한 손에',
  description:
    '665개 임상 가이드라인 · 45개 계산기 · 138개 보험 정보. 의대생·전공의·임상의를 위한 통합 임상 도구 앱.',
  keywords: [
    '진료지침',
    '임상 점수 계산기',
    '의대생 앱',
    '전공의 앱',
    '임상 가이드라인',
    '보험 코드',
    'GuideOne',
    'INGO Clinical',
  ],
  authors: [{ name: 'GuideOne Team' }],
  openGraph: {
    title: 'GuideOne — 한국 임상 가이드라인, 한 손에',
    description:
      '665개 가이드라인 · 45개 계산기 · 138개 보험 정보. 의대생·전공의를 위한 임상 도구 앱.',
    type: 'website',
    locale: 'ko_KR',
    siteName: 'GuideOne',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GuideOne — 한국 임상 가이드라인, 한 손에',
    description: '의대생·전공의를 위한 임상 가이드라인 + 계산기 + 보험 통합 앱.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
        <link
          rel="stylesheet"
          as="style"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
