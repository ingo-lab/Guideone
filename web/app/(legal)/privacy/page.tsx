// Server Component — renders the canonical privacy policy markdown.
import type { Metadata } from 'next';
import LegalDocument from '../_lib/LegalDocument';

export const metadata: Metadata = {
  title: '개인정보처리방침 — GuideOne',
  description:
    'GuideOne 개인정보처리방침. 「개인정보 보호법」(PIPA) 제30조에 따른 16개 조문 풀버전.',
};

export default function PrivacyPage() {
  return (
    <LegalDocument
      file="policies/privacy-policy-ko.md"
      title="GuideOne 개인정보처리방침"
    />
  );
}
