/**
 * Client for the backend body endpoint. Returns three states:
 *
 *   - { kind: 'body', body }     Tier 1 with ingested content available
 *   - { kind: 'pending', ... }   Tier 1 license but body not yet ingested
 *   - { kind: 'forbidden', ... } Tier 2/3 — license forbids in-app body
 *
 * The detail screen uses these states to choose between rendering the
 * structured body inline, an iframe of the official URL (with a sandbox
 * permissive enough to display most society pages while still blocking
 * top-level navigation hijacks), and the legacy "open in browser" CTA.
 */
import { API_URL } from './api';

export interface GuidelineBodySection {
  heading: string;
  level?: number;
  paragraphs: string[];
}

/** Round 44 — section → PDF page mapping produced by enrich-pdf-pages.py */
export interface SectionAnchor {
  heading: string;
  page: number;
  /**
   * Round 46 — provenance flag.
   *   'pdf-outline' — Round 51: extracted from PDF native bookmarks (most accurate)
   *   'manual'      — page corrected via content/section-anchor-overrides.json
   *   'heuristic'   — pypdf text-search guess (used as fallback when no outline)
   * Older bodies (pre-Round 46) omit this field; treat as 'heuristic'.
   */
  source?: 'pdf-outline' | 'manual' | 'heuristic';
  /**
   * Round 46 — heuristic confidence (0.0 = miss, 0.5 = partial, 1.0 = exact).
   * Present only when source='heuristic'. Mobile UI shows "추정" when < 0.5.
   */
  match_score?: number;
  /**
   * Round 51 — hierarchical level (1=chapter, 2=section, 3+=subsection).
   * Drives indentation in the TOC drawer. Optional for legacy bodies.
   */
  level?: number;
}

/**
 * A single extracted recommendation statement from a Tier 1 body.
 * Produced by scripts/extract-recommendations.py (idempotent, pattern-based).
 * We never fabricate these — only surface what is literally in the body text.
 */
export interface BodyRecommendation {
  /**
   * ESC/ACC class (I | IIa | IIb | III) or GRADE strength
   * ('strong' | 'conditional' | 'against'), or null when not determinable.
   */
  class: 'I' | 'IIa' | 'IIb' | 'III' | 'strong' | 'conditional' | 'against' | null;
  /** Evidence grade A/B/C/D when explicitly stated in source text, else null. */
  grade: 'A' | 'B' | 'C' | 'D' | null;
  /** Trimmed recommendation sentence (≤ 200 chars). */
  text: string;
  /** Section heading of the containing section. */
  section: string;
  /** PDF page number (reserved — populated by enrich pass, currently null). */
  page: number | null;
}

export interface GuidelineBodyDoc {
  _status?: string;
  _seeded_at?: string;
  /** Round 32 — quality tier. 1=PDF-extracted, 2=iframe-embed, 3=link-only. */
  tier?: 1 | 2 | 3;
  /** Round 32 — when true, mobile reader renders an iframe of `embed_url`. */
  is_embed?: boolean;
  /** Round 32 — URL to embed when is_embed=true. */
  embed_url?: string;
  /**
   * Round 50e — set by clean-bodies v2.3.0 when ≥50% of source sections were
   * dropped as garbled. Body was auto-downgraded from Tier 1 → Tier 2.
   * UI surfaces a friendly notice explaining why PDF mode is recommended.
   *
   * Round 51 (BUG-R51-004) — also set by clean-bodies v2.4.0 when the source
   * PDF contains heavy CMap-failure residue (PUA + control + replacement
   * chars >= 200, or absolute >= 30 with fraction >= 0.05%). Plus manual
   * override for KR_NS02/KR_NS03 where the only available PDF is a
   * non-clinical society document (BUG-R51-002).
   */
  _garbled_downgrade?: boolean;
  _garbled_downgrade_reason?: string;
  /**
   * Round 51 — diagnostic counter for CMap-garbled chars in the source PDF
   * (PUA + control + replacement). Stamped by clean-bodies v2.4.0 on every
   * body so the audit can see it. UI is not yet wired to this field; it's
   * exposed for future debug pages and the QA report.
   */
  _cmap_pua_count?: number;
  /**
   * OCR fallback (scripts/ocr-fallback.py) — extraction provenance.
   *   'pypdf'         — default pypdf text extraction (no marker emitted)
   *   'ocr-tesseract' — re-extracted via pypdfium2 + tesseract (kor+eng)
   *   'ocr-claude'    — re-extracted via Claude Haiku 4.5 vision
   *   'manual'        — hand-curated body
   * Only the OCR variants are surfaced as a small "OCR 추출" badge.
   */
  _extraction_method?: 'pypdf' | 'ocr-tesseract' | 'ocr-claude' | 'manual';
  /** OCR quality verdict — 'good' replaces sections, others stamp metadata only. */
  _ocr_quality?: 'good' | 'insufficient' | 'failed';
  /** True after OCR has been attempted at least once (idempotency marker). */
  _ocr_attempted?: boolean;
  title_ko?: string;
  title_en?: string;
  publisher?: string;
  version?: string;
  sections: GuidelineBodySection[];
  references_external?: string[];
  /**
   * Round 44 — source PDF filename under /static/assets/<id>/<filename>.
   * Present only when body was extracted from a local PDF.
   */
  _source_pdf?: string;
  /**
   * Round 44 — absolute or relative URL for the PDF viewer.
   * Added by enrich-pdf-pages.py or the backend /pdf-url endpoint.
   */
  pdf_url?: string;
  /**
   * Round 44 — section anchors: heading → first page the section appears on.
   * Added by enrich-pdf-pages.py (heuristic) or extract-pdf-outline.py (Round 51,
   * native PDF bookmarks). Used by PdfSectionNav and PdfViewer TOC drawer.
   */
  section_anchors?: SectionAnchor[];
  /**
   * Round 51 — anchor extraction pipeline version. '2.0.0' = pdf-outline first,
   * heuristic fallback. Bodies without this marker are pre-Round 51 (heuristic only).
   */
  _anchor_pass?: string;
  /**
   * Round 51 — actual PDF page count after most recent extract.
   * Distinct from `_pages_extracted` (legacy MAX_PAGES sentinel).
   */
  _pages_extracted_actual?: number;
  /**
   * Round 47 — extracted recommendation statements.
   * Populated by scripts/extract-recommendations.py for Tier 1 bodies.
   * Present only when at least one recommendation was detected.
   */
  recommendations?: BodyRecommendation[];
  /**
   * Round 50 — Pattern G quick reference summary.
   * Stamped by scripts/extract-quick-ref.py (idempotent).
   * top_recs: top 1-2 strongest recommendations for one-glance reference.
   * drugs: up to 5 drug name strings from first 3 sections.
   * scores: clinical score/calc names found in body text.
   */
  quick_ref?: {
    top_recs: Array<{
      class: BodyRecommendation['class'];
      grade: BodyRecommendation['grade'];
      text: string;
      section: string;
    }>;
    drugs: string[];
    scores: string[];
  };
}

export type GuidelineBodyResult =
  | { kind: 'body'; body: GuidelineBodyDoc; license_type: string; official_url?: string }
  | { kind: 'pending'; license_type: string; official_url?: string; message: string }
  | { kind: 'forbidden'; license_type: string; official_url?: string; message: string };

export async function fetchGuidelineBody(
  guidelineId: string,
  signal?: AbortSignal,
): Promise<GuidelineBodyResult> {
  const res = await fetch(`${API_URL}/guidelines/${encodeURIComponent(guidelineId)}/body`, {
    signal,
  });

  if (res.status === 200) {
    const data = (await res.json()) as {
      body: GuidelineBodyDoc;
      license_type: string;
      official_url?: string;
    };
    return {
      kind: 'body',
      body: data.body,
      license_type: data.license_type,
      official_url: data.official_url,
    };
  }

  // 404 or 451 — both have a structured detail
  // reason: unknown json shape from backend
  let detail: Record<string, unknown> | null = null;
  try {
    detail = (await res.json()) as Record<string, unknown>;
  } catch {
    // ignore
  }
  const detailObj = (detail?.detail ?? {}) as Record<string, unknown>;
  const reason = (detailObj.reason as string | undefined) ?? 'body-not-ingested';
  const license_type = (detailObj.license_type as string | undefined) ?? 'UNKNOWN';
  const official_url = detailObj.official_url as string | undefined;
  const message = (detailObj.message as string | undefined) ?? '본문 표시 불가';

  if (res.status === 451 || reason === 'license-not-tier-1') {
    return { kind: 'forbidden', license_type, official_url, message };
  }
  return { kind: 'pending', license_type, official_url, message };
}
