/**
 * HO04 — Patient Handoff Receive types.
 *
 * Data structure for transferred patient packets received from another
 * doctor (전원 = inter-hospital, 타과 이전 = inter-department).
 *
 * Privacy contract per LEGAL.md §2.3 + PIPA 23조:
 *   - All identifying fields anonymized at the SENDER side (HO01 round-89)
 *     before encrypted transit (HO03 24h-expiring packet, future round)
 *   - This receive surface stores ONLY anonymized data — see anonymize.ts
 *   - Server PHI count: 0 (device-local only)
 *   - 30-day auto-delete after acknowledgement (PIPA-aligned)
 *
 * SaMD avoidance per F250: NO recommendation/diagnosis/action verbs
 * (처방·권고·시행·투여·진단). Status labels are noun-form only.
 */

/**
 * Lifecycle status of a received transfer packet.
 *
 * State machine:
 *   new → reviewing (when user opens detail)
 *   reviewing → awaiting_response (when user starts response draft)
 *   reviewing → completed (when user marks closed)
 *   awaiting_response → completed
 *   any → stale (when 24h+ without acknowledgement)
 *   any → expired (48h+, manifest disabled)
 */
export type PacketStatus =
  | 'new' // unread arrival
  | 'reviewing' // user opened detail
  | 'awaiting_response' // response draft in progress
  | 'completed' // closed
  | 'stale' // 24h+ untouched (amber warning)
  | 'expired'; // 48h+ (red warning, retention rule)

/** Urgency level set by sender (mirrors PG01 round-88 paging tiers). */
export type PacketUrgency = 'stat' | 'urgent' | 'callback' | 'fyi';

/** Transfer scope — different UX for each. */
export type TransferKind =
  | 'inter_hospital' // 전원 — different hospital
  | 'inter_department'; // 타과 이전 — same hospital, different department

/**
 * The 별지 제4호 form fields, mirrored from HO01 round-89 generation side.
 * All PHI fields receive `anonymize` treatment at sender (no raw names).
 */
export interface ReceivedPatient {
  /** Anonymized name initial (e.g., "홍ㄱㄷ"). */
  nameMasked: string;
  /** Birth year only (e.g., "1980-**-**"). */
  birthMasked: string;
  sex: 'M' | 'F' | 'unknown';
  /** Optional. Stripped to district level (e.g., "서울 강남"). */
  addressMasked?: string;
}

export interface ReceivedSenderInfo {
  doctorNameKoMasked: string; // "김ㅇㅇ 교수"
  facility: string; // "서울아산병원 응급의학과"
  contactPhone?: string; // device-local only
  licenseTier?: 'student' | 'physician'; // HM01 round-87 verification
}

export interface ReceivingFacility {
  name: string; // "본인 의국"
  department?: string;
  receivingDoctorNameMasked?: string;
}

export interface ReceivedPacket {
  /** UUID generated at sender side. */
  id: string;
  /** When packet arrived on this device (unix ms). */
  receivedAt: number;
  /** Sender-set time of original creation (unix ms). */
  createdAt: number;
  kind: TransferKind;
  urgency: PacketUrgency;
  patient: ReceivedPatient;
  sender: ReceivedSenderInfo;
  receiving: ReceivingFacility;
  /**
   * 의뢰 사유 — free-text from the sender. Symptom matcher extracts
   * keywords from this for guideline overlap scoring.
   *
   * IMPORTANT: This is the sender's PARAPHRASED clinical reasoning,
   * not raw guideline text — copyright-safe per ingo_clinical §1.1.
   */
  reason: string;
  /** Brief patient status summary — vital signs, lab abnormalities. */
  briefStatus: string;
  /** Categorical complaint tags chosen by sender. */
  complaintTags: string[];
  /** Attachments — file names only, content stays in sender device. */
  attachmentRefs: string[];
  /** Status from receiver's POV. */
  status: PacketStatus;
  /** When user first opened this packet (unix ms; 0 if never). */
  firstOpenedAt: number;
  /** When user marked completed (unix ms; 0 if not). */
  completedAt: number;
  /**
   * Cached symptom→guideline overlap matches (computed once on receive,
   * displayed in detail view). Refresh on demand.
   */
  matches?: SymptomMatch[];
  /** When matches were computed (unix ms). 0 = never. */
  matchesComputedAt: number;
}

/**
 * One guideline that overlaps with the patient's reason/briefStatus.
 *
 * Weighted score interpretation (0.0-1.0):
 *   ≥ 0.7 → strong overlap, top placement
 *   0.4-0.7 → moderate, secondary
 *   < 0.4 → weak, hidden behind "더 보기"
 */
export interface SymptomMatch {
  guidelineId: string;
  titleKo: string;
  societyNameKo: string;
  publicationYear: number;
  officialUrl: string;
  /** Match score 0.0-1.0. */
  score: number;
  /** Which symptom keywords from the reason text matched this guideline. */
  matchedKeywords: string[];
  /** Why this matched (for debugging + UI explanation). */
  matchReason: string;
}

/**
 * Status display config — keep in sync with UI badges.
 * No action verbs (F350 lint will reject); noun-form labels only.
 */
export const STATUS_LABEL_KO: Record<PacketStatus, string> = {
  new: '새 도착',
  reviewing: '검토 중',
  awaiting_response: '응답 작성 중',
  completed: '처리 완료',
  stale: '시간 경과',
  expired: '만료',
};

export const STATUS_COLOR: Record<PacketStatus, string> = {
  new: 'bg-blue-500',
  reviewing: 'bg-amber-500',
  awaiting_response: 'bg-purple-500',
  completed: 'bg-emerald-500',
  stale: 'bg-orange-500',
  expired: 'bg-red-500',
};
