/**
 * Clinical-research deep-link helpers.
 *
 * We don't proxy or store research metadata — we build URLs that hand the
 * user off to PubMed (NCBI) and ClinicalTrials.gov with their search query
 * pre-filled from a guideline's keywords + topic. Zero API keys, zero
 * rate-limit headaches, and the user lands on the canonical search results.
 *
 * If we later want richer in-app preview, these same helpers can be paired
 * with NCBI E-utilities (`esearch.fcgi` + `esummary.fcgi`) — just swap the
 * URL builder for an API call. Schema kept small to ease that transition.
 */

export interface ResearchSearchParams {
  /** Free-form query — typically the guideline's title_en or topic_code */
  query: string;
  /** Extra keywords to AND into the query for precision */
  keywords?: string[];
  /** Limit to recent N years (PubMed `&filter=years.<n>`) */
  recentYears?: number;
}

function tokensFromParams(p: ResearchSearchParams): string[] {
  const out: string[] = [];
  if (p.query) out.push(p.query);
  if (p.keywords && p.keywords.length > 0) {
    // Cap keywords to avoid 414 URL Too Long; PubMed handles 5-6 cleanly
    out.push(...p.keywords.slice(0, 4));
  }
  return out;
}

/** PubMed search results URL (English UI). */
export function pubmedSearchUrl(p: ResearchSearchParams): string {
  const terms = tokensFromParams(p).join(' ');
  const params = new URLSearchParams({ term: terms });
  if (p.recentYears && p.recentYears > 0) {
    params.append('filter', `years.${p.recentYears}-`);
  }
  return `https://pubmed.ncbi.nlm.nih.gov/?${params.toString()}`;
}

/** ClinicalTrials.gov search results URL — CT.gov uses the `cond` param for condition. */
export function clinicalTrialsUrl(p: ResearchSearchParams): string {
  const terms = tokensFromParams(p).join(' ');
  const params = new URLSearchParams({ cond: terms, aggFilters: 'status:rec,act' });
  return `https://clinicaltrials.gov/search?${params.toString()}`;
}

/** KMbase / KoreaMed (Korean medical literature). */
export function koreaMedUrl(p: ResearchSearchParams): string {
  const terms = tokensFromParams(p).join(' ');
  return `https://kmbase.medric.or.kr/Main.aspx?menu=01&d=KMBASE&i=${encodeURIComponent(
    terms,
  )}`;
}

/** Google Scholar — broadest reach, useful when PubMed has no hits. */
export function scholarUrl(p: ResearchSearchParams): string {
  const terms = tokensFromParams(p).join(' ');
  const params = new URLSearchParams({ q: terms, hl: 'en' });
  return `https://scholar.google.com/scholar?${params.toString()}`;
}
