// Server Component — renders the canonical medical disclaimer markdown.
import type { Metadata } from 'next';
import LegalDocument from '../_lib/LegalDocument';

export const metadata: Metadata = {
  title: '의료 면책 고지 — GuideOne',
  description:
    'GuideOne 의료 면책 고지. 본 서비스는 의료기기가 아니며 임상 의사결정 도구가 아닙니다. 응급상황 시 즉시 119에 연락하십시오.',
};

export default function DisclaimerPage() {
  return (
    <LegalDocument
      file="policies/medical-disclaimer-ko.md"
      title="GuideOne 의료 면책 고지"
    />
  );
}
