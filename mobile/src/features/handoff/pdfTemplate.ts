/**
 * HO01 — 별지 제4호 요양급여의뢰서 HTML/PDF template generator
 *
 * Generates an HTML string that closely mirrors the official 별지 제4호 form.
 * 별지 제4호 is 공공자료 (public domain) — no copyright risk.
 *
 * PDF approach:
 *   - expo-print is NOT in package.json → use HTML print dialog fallback.
 *   - The generated HTML is opened in expo-web-browser (already installed)
 *     or displayed via WebView with a print button.
 *   - When expo-print is added in Phase 1 EAS build, swap printAsync() in.
 *
 * Server storage: ZERO. All data stays on device. No fetch calls here.
 */

export interface ReferralFormData {
  // Section 1: Patient
  name: string;
  birth_date: string;
  sex: string;
  rrn_partial?: string;
  address?: string;
  contact?: string;

  // Section 2: Referring doctor
  dr_name: string;
  dr_license_no: string;
  referring_hospital: string;
  referring_hospital_code?: string;
  referring_dept: string;
  referring_date: string;
  referring_contact?: string;

  // Section 3: Receiving facility
  receiving_hospital: string;
  receiving_hospital_code?: string;
  receiving_dept: string;
  receiving_dr?: string;
  urgency: 'emergency' | 'urgent' | 'routine';

  // Section 4: Reason
  primary_diagnosis: string;
  icd10_code?: string;
  referral_reason: string;
  current_medications?: string;
  allergy?: string;
  vital_signs?: string;

  // Section 5: Attachments
  attach_ecg?: boolean;
  attach_cxr?: boolean;
  attach_lab?: boolean;
  attach_imaging?: boolean;
  attach_pathology?: boolean;
  attach_other?: string;
}

function esc(s: string | undefined | null): string {
  if (!s) return '';
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function checkbox(checked: boolean | undefined): string {
  return checked ? '☑' : '☐';
}

function urgencyLabel(u: string): string {
  if (u === 'emergency') return '응급 (의료법 21조의2 즉시 송부)';
  if (u === 'urgent') return '급성 (당일)';
  return '일반';
}

/**
 * Build the full HTML representing 별지 제4호 요양급여의뢰서.
 * Layout matches the official government form as closely as possible with CSS.
 */
export function buildReferralHtml(data: ReferralFormData, isEmergency: boolean): string {
  const today = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const attachList = [
    data.attach_ecg && '심전도 (ECG)',
    data.attach_cxr && '흉부 X-ray',
    data.attach_lab && '혈액검사 결과지',
    data.attach_imaging && '영상 CD (CT/MRI)',
    data.attach_pathology && '조직병리 결과',
    data.attach_other,
  ].filter(Boolean).join(', ') || '없음';

  const emergencyBanner = isEmergency
    ? `<div style="background:#dc2626;color:#fff;padding:10px 16px;font-size:13px;font-weight:bold;text-align:center;border-radius:4px;margin-bottom:12px;">
        응급 — 의료법 제21조의2 (2025-06-21 시행): 응급환자 의뢰서 즉시 송부 의무
      </div>`
    : '';

  return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>요양급여의뢰서 (별지 제4호)</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Malgun Gothic', '맑은 고딕', 'Apple SD Gothic Neo', sans-serif;
      font-size: 12px;
      color: #111;
      background: #fff;
      padding: 20px;
      max-width: 740px;
      margin: 0 auto;
    }
    .form-title-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 8px;
    }
    .form-id {
      font-size: 10px;
      color: #666;
    }
    h1 {
      font-size: 18px;
      font-weight: 900;
      text-align: center;
      margin-bottom: 4px;
      letter-spacing: 2px;
    }
    .subtitle {
      text-align: center;
      font-size: 10px;
      color: #666;
      margin-bottom: 12px;
    }
    table.form-table {
      width: 100%;
      border-collapse: collapse;
      border: 1.5px solid #111;
    }
    table.form-table th,
    table.form-table td {
      border: 1px solid #555;
      padding: 5px 8px;
      vertical-align: top;
      line-height: 1.5;
    }
    table.form-table th {
      background: #f3f4f6;
      font-weight: 700;
      text-align: left;
      width: 130px;
      white-space: nowrap;
      font-size: 11px;
    }
    .section-header {
      background: #e5e7eb;
      font-weight: 900;
      font-size: 11px;
      text-align: center;
      letter-spacing: 1px;
    }
    .reason-cell {
      min-height: 80px;
      white-space: pre-wrap;
      word-break: break-all;
    }
    .attach-row {
      font-size: 11px;
    }
    .disclaimer {
      margin-top: 16px;
      padding: 8px 12px;
      border: 1px solid #d1d5db;
      border-radius: 4px;
      font-size: 9px;
      color: #6b7280;
      background: #f9fafb;
    }
    .sig-area {
      margin-top: 12px;
      display: flex;
      justify-content: flex-end;
      gap: 40px;
      font-size: 11px;
    }
    .sig-block { text-align: center; }
    .sig-line {
      width: 100px;
      border-bottom: 1px solid #555;
      height: 24px;
      margin-top: 4px;
    }
    @media print {
      body { padding: 10px; }
      .no-print { display: none; }
    }
  </style>
</head>
<body>
  ${emergencyBanner}

  <div class="form-title-bar">
    <span class="form-id">별지 제4호 (의료법 시행규칙)</span>
    <span class="form-id">작성일: ${today}</span>
  </div>
  <h1>요양급여의뢰서</h1>
  <p class="subtitle">의료법 시행규칙 별지 제4호 양식 · 공공자료</p>

  <table class="form-table">
    <!-- Section 1: 환자 정보 -->
    <tr>
      <td colspan="4" class="section-header">환 자 정 보</td>
    </tr>
    <tr>
      <th>성명</th>
      <td>${esc(data.name)}</td>
      <th>성별</th>
      <td>${esc(data.sex === 'M' ? '남' : data.sex === 'F' ? '여' : data.sex)}</td>
    </tr>
    <tr>
      <th>생년월일</th>
      <td>${esc(data.birth_date)}</td>
      <th>주민번호 앞6</th>
      <td>${esc(data.rrn_partial) || '—'}</td>
    </tr>
    <tr>
      <th>주소</th>
      <td colspan="3">${esc(data.address) || '—'}</td>
    </tr>
    <tr>
      <th>연락처</th>
      <td colspan="3">${esc(data.contact) || '—'}</td>
    </tr>

    <!-- Section 2: 의뢰의 -->
    <tr>
      <td colspan="4" class="section-header">의 뢰 의 정 보</td>
    </tr>
    <tr>
      <th>의사 성명</th>
      <td>${esc(data.dr_name)}</td>
      <th>면허번호</th>
      <td>${esc(data.dr_license_no)}</td>
    </tr>
    <tr>
      <th>의뢰 기관명</th>
      <td>${esc(data.referring_hospital)}</td>
      <th>요양기관 기호</th>
      <td>${esc(data.referring_hospital_code) || '—'}</td>
    </tr>
    <tr>
      <th>진료과</th>
      <td>${esc(data.referring_dept)}</td>
      <th>의뢰일</th>
      <td>${esc(data.referring_date)}</td>
    </tr>
    <tr>
      <th>연락처</th>
      <td colspan="3">${esc(data.referring_contact) || '—'}</td>
    </tr>

    <!-- Section 3: 수신 기관 -->
    <tr>
      <td colspan="4" class="section-header">수 신 기 관</td>
    </tr>
    <tr>
      <th>수신 기관명</th>
      <td>${esc(data.receiving_hospital)}</td>
      <th>수신 기관 기호</th>
      <td>${esc(data.receiving_hospital_code) || '—'}</td>
    </tr>
    <tr>
      <th>진료 희망과</th>
      <td>${esc(data.receiving_dept)}</td>
      <th>수신 의사</th>
      <td>${esc(data.receiving_dr) || '—'}</td>
    </tr>
    <tr>
      <th>긴급도</th>
      <td colspan="3">${esc(urgencyLabel(data.urgency))}</td>
    </tr>

    <!-- Section 4: 의뢰 사유 -->
    <tr>
      <td colspan="4" class="section-header">의 뢰 사 유</td>
    </tr>
    <tr>
      <th>주 진단명</th>
      <td>${esc(data.primary_diagnosis)}</td>
      <th>ICD-10</th>
      <td>${esc(data.icd10_code) || '—'}</td>
    </tr>
    <tr>
      <th>의뢰 사유</th>
      <td colspan="3" class="reason-cell">${esc(data.referral_reason)}</td>
    </tr>
    <tr>
      <th>현재 복용 약물</th>
      <td colspan="3">${esc(data.current_medications) || '—'}</td>
    </tr>
    <tr>
      <th>약물 알레르기</th>
      <td>${esc(data.allergy) || '없음'}</td>
      <th>활력징후</th>
      <td>${esc(data.vital_signs) || '—'}</td>
    </tr>

    <!-- Section 5: 동반 자료 -->
    <tr>
      <td colspan="4" class="section-header">동 반 자 료</td>
    </tr>
    <tr>
      <td colspan="4" class="attach-row">
        ${checkbox(data.attach_ecg)} 심전도&nbsp;&nbsp;
        ${checkbox(data.attach_cxr)} 흉부 X-ray&nbsp;&nbsp;
        ${checkbox(data.attach_lab)} 혈액검사 결과지&nbsp;&nbsp;
        ${checkbox(data.attach_imaging)} 영상 CD&nbsp;&nbsp;
        ${checkbox(data.attach_pathology)} 조직병리&nbsp;&nbsp;
        <br>기타: ${esc(data.attach_other) || '—'}
      </td>
    </tr>
  </table>

  <!-- Signature block -->
  <div class="sig-area">
    <div class="sig-block">
      <div>의뢰의 서명</div>
      <div class="sig-line"></div>
    </div>
    <div class="sig-block">
      <div>인</div>
      <div class="sig-line"></div>
    </div>
  </div>

  <!-- F120 Disclaimer -->
  <div class="disclaimer">
    본 문서는 GuideOne (교육·참고용 도구) 에서 생성된 의뢰서 초안입니다.
    진료 판단은 의료진의 책임이며, 모든 임상 결정은 담당 의료진이 직접 수행합니다.
    본 앱은 이 문서의 의학적 내용에 대해 책임을 지지 않습니다.<br>
    별지 제4호 · 의료법 시행규칙 · 공공자료 · GuideOne v1
  </div>

  <div class="no-print" style="margin-top:16px;text-align:center;">
    <button onclick="window.print()"
      style="background:#2563eb;color:#fff;border:none;padding:10px 28px;border-radius:6px;font-size:14px;cursor:pointer;">
      인쇄 / PDF 저장
    </button>
  </div>
</body>
</html>`;
}
