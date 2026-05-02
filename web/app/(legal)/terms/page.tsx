// Server Component — renders the canonical terms of service markdown.
import type { Metadata } from 'next';
import LegalDocument from '../_lib/LegalDocument';

export const metadata: Metadata = {
  title: '서비스 이용약관 — GuideOne',
  description:
    'GuideOne 서비스 이용약관. 25개 조문 풀버전 (대한민국 법령 준수, 서울중앙지방법원 전속관할).',
};

export default function TermsPage() {
  return (
    <LegalDocument
      file="policies/terms-of-service-ko.md"
      title="GuideOne 서비스 이용약관"
    />
  );
}
