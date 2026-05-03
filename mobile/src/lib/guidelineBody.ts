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
   *   'manual'    — page corrected via content/section-anchor-overrides.json
   *   'heuristic' — pypdf text-search guess (default for legacy entries)
   * Older bodies (pre-Round 46) omit this field; treat as 'heuristic'.
   */
  source?: 'manual' | 'heuristic';
  /**
   * Round 46 — heuristic confidence (0.0 = miss, 0.5 = partial, 1.0 = exact).
   * Present only when source='heuristic'. Mobile UI shows "추정" when < 0.5.
   */
  match_score?: number;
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
   * Added by enrich-pdf-pages.py. Used by PdfSectionNav.
   */
  section_anchors?: SectionAnchor[];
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
  let detail: any = null;
  try {
    detail = await res.json();
  } catch {
    // ignore
  }
  const reason = detail?.detail?.reason ?? 'body-not-ingested';
  const license_type = detail?.detail?.license_type ?? 'UNKNOWN';
  const official_url = detail?.detail?.official_url;
  const message = detail?.detail?.message ?? '본문 표시 불가';

  if (res.status === 451 || reason === 'license-not-tier-1') {
    return { kind: 'forbidden', license_type, official_url, message };
  }
  return { kind: 'pending', license_type, official_url, message };
}
