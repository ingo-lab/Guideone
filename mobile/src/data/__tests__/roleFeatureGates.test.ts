/**
 * roleFeatureGates.test.ts
 *
 * Verifies PRIVATE_GATE shape and that getRoleFeatureGate / isFeatureEnabled
 * behave correctly for the 'private' (개원의) segment.
 *
 * Round 160 — private segment addition.
 */

import {
  getRoleFeatureGate,
  isFeatureEnabled,
  getDefaultTab,
  ROLE_FEATURE_GATES,
} from '../roleFeatureGates';

describe('PRIVATE_GATE — 개원의 segment', () => {
  const gate = getRoleFeatureGate('private');

  // ── defaultTab ─────────────────────────────────────────────────────────────

  it('defaultTab is home', () => {
    expect(gate.defaultTab).toBe('home');
  });

  it('getDefaultTab helper returns home for private', () => {
    expect(getDefaultTab('private')).toBe('home');
  });

  // ── homeLayout ─────────────────────────────────────────────────────────────

  it('homeLayout contains recent_calc, daily_learning, trending', () => {
    expect(gate.homeLayout).toEqual(['recent_calc', 'daily_learning', 'trending']);
  });

  it('homeLayout does NOT contain rounds, oncall, or followup widgets', () => {
    expect(gate.homeLayout).not.toContain('rounds');
    expect(gate.homeLayout).not.toContain('oncall');
    expect(gate.homeLayout).not.toContain('followup');
  });

  // ── workflow features disabled ─────────────────────────────────────────────

  it('rounds is false', () => {
    expect(gate.features.rounds).toBe(false);
  });

  it('handoff is false', () => {
    expect(gate.features.handoff).toBe(false);
  });

  it('oncall is false', () => {
    expect(gate.features.oncall).toBe(false);
  });

  // ── outpatient reference features enabled ──────────────────────────────────

  it('clinicalSearch is true', () => {
    expect(gate.features.clinicalSearch).toBe(true);
  });

  it('dosingReference is true', () => {
    expect(gate.features.dosingReference).toBe(true);
  });

  it('calculators is true', () => {
    expect(gate.features.calculators).toBe(true);
  });

  it('guidelineEvidence is true', () => {
    expect(gate.features.guidelineEvidence).toBe(true);
  });

  it('followupTracker is true', () => {
    expect(gate.features.followupTracker).toBe(true);
  });

  // ── learning features disabled ─────────────────────────────────────────────

  it('tutorQA is false', () => {
    expect(gate.features.tutorQA).toBe(false);
  });

  it('mcqPractice is false', () => {
    expect(gate.features.mcqPractice).toBe(false);
  });

  it('srCards is false', () => {
    expect(gate.features.srCards).toBe(false);
  });

  it('caseSimulation is false', () => {
    expect(gate.features.caseSimulation).toBe(false);
  });

  // ── research feature disabled ──────────────────────────────────────────────

  it('pubmedSearch is false', () => {
    expect(gate.features.pubmedSearch).toBe(false);
  });

  // ── community ─────────────────────────────────────────────────────────────

  it('communityPosts is true', () => {
    expect(gate.features.communityPosts).toBe(true);
  });

  it('teachingCases is false', () => {
    expect(gate.features.teachingCases).toBe(false);
  });

  // ── isFeatureEnabled helper ────────────────────────────────────────────────

  it('isFeatureEnabled: clinicalSearch true for private', () => {
    expect(isFeatureEnabled('private', 'clinicalSearch')).toBe(true);
  });

  it('isFeatureEnabled: rounds false for private', () => {
    expect(isFeatureEnabled('private', 'rounds')).toBe(false);
  });

  it('isFeatureEnabled: pubmedSearch false for private', () => {
    expect(isFeatureEnabled('private', 'pubmedSearch')).toBe(false);
  });

  // ── registry completeness ──────────────────────────────────────────────────

  it('ROLE_FEATURE_GATES includes private key', () => {
    expect(Object.keys(ROLE_FEATURE_GATES)).toContain('private');
  });

  it('ROLE_FEATURE_GATES.private.segment is private', () => {
    expect(ROLE_FEATURE_GATES.private.segment).toBe('private');
  });
});
