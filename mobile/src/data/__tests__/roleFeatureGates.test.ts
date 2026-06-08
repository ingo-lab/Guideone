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
  DEFAULT_TAB_MANIFEST,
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

  it('homeLayout contains recent_calc, daily_learning, my_tools, trending', () => {
    // R215 — my_tools (역할 추천 도구) inserted after daily_learning.
    expect(gate.homeLayout).toEqual([
      'recent_calc',
      'daily_learning',
      'my_tools',
      'trending',
    ]);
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

describe('FELLOW_GATE — research-forward tab manifest', () => {
  const gate = getRoleFeatureGate('fellow');

  it('tabManifest is defined (fellow has a custom manifest)', () => {
    expect(gate.tabManifest).toBeDefined();
  });

  it('tabManifest surfaces the research tab', () => {
    const names = (gate.tabManifest ?? []).map((t) => t.name);
    expect(names).toContain('research');
  });

  it('tabManifest does NOT surface the generic cards (도구) tab', () => {
    const names = (gate.tabManifest ?? []).map((t) => t.name);
    expect(names).not.toContain('cards');
  });

  it('tabManifest order is [home, rounds, guidelines, research, profile]', () => {
    const names = (gate.tabManifest ?? []).map((t) => t.name);
    expect(names).toEqual(['home', 'rounds', 'guidelines', 'research', 'profile']);
  });

  it('tabManifest is NOT equal to DEFAULT_TAB_MANIFEST', () => {
    expect(gate.tabManifest).not.toEqual(DEFAULT_TAB_MANIFEST);
  });

  it('keeps the fixed 5-tab anchors (home@0, profile@4 myinfo)', () => {
    const m = gate.tabManifest ?? [];
    expect(m).toHaveLength(5);
    expect(m[0].name).toBe('home');
    expect(m[4].name).toBe('profile');
    expect(m[4].titleKey).toBe('tab.myinfo');
  });
});
