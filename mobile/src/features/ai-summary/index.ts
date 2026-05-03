/**
 * AI Summary — Pattern E barrel.
 * Opt-in LLM smart summary using user-supplied Anthropic API key.
 */

export type {
  AiSummary,
  AiSummaryCitation,
  AiSummaryDecisionStep,
  AiSummaryKeyDrug,
  AiSummaryKeyRec,
  RecClass,
} from './types';

export {
  AI_SUMMARY_PROMPT,
  AiSummaryError,
  generateSummary,
  type GenerateSummaryOptions,
} from './generate';
