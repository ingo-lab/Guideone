/**
 * Community × Hospital guards — unit tests (Round 334).
 */

jest.mock('react-native-url-polyfill/auto', () => {});

import {
  assertCanWrite,
  canWrite,
  findActionVerb,
  hasActionVerb,
  validateCaveat,
  validateComposeBody,
  validateLabel,
  validateQuoteOrPaste,
  validateUserProse,
} from '../guards';

describe('communityHospital/guards', () => {
  describe('F250 action verbs', () => {
    it('detects Korean banned verbs', () => {
      expect(hasActionVerb('항생제를 투여한다')).toBe(true);
      expect(findActionVerb('항생제를 투여한다')).toBe('투여');
      expect(hasActionVerb('원내 적용 메모입니다')).toBe(false);
    });

    it('rejects prose containing action verbs', () => {
      const r = validateUserProse('이 경우 PCI를 시행합니다');
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.code).toBe('f250_action_verb');
    });
  });

  describe('PHI', () => {
    it('blocks resident-number-like patterns', () => {
      const r = validateUserProse('환자 900101-1234567 참고');
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.code).toBe('phi_detected');
    });
  });

  describe('quote / label ceiling', () => {
    it('allows ≤15-word labels', () => {
      expect(validateLabel('D2B 목표 시간').ok).toBe(true);
    });

    it('blocks >15-word paste as society quote', () => {
      const long =
        'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen';
      const r = validateQuoteOrPaste(long);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.code).toBe('quote_too_long');
    });

    it('blocks single-line long paste in compose body', () => {
      const long =
        'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen';
      const r = validateComposeBody(long);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.code).toBe('quote_too_long');
    });
  });

  describe('caveat structure', () => {
    it('requires ≥1 context axis', () => {
      const r = validateCaveat(
        { contextAxes: [], confidence: 'personal', evidenceLinks: [] },
        '관찰 메모',
      );
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.code).toBe('caveat_axes_required');
    });

    it('accepts valid caveat', () => {
      const r = validateCaveat(
        {
          contextAxes: ['고령75+'],
          confidence: 'personal',
          evidenceLinks: ['https://pubmed.ncbi.nlm.nih.gov/1'],
        },
        '재평가 후 보류한 경우가 많았습니다',
      );
      expect(r.ok).toBe(true);
    });
  });

  describe('CM02 tier matrix', () => {
    it('visitor writes nothing', () => {
      expect(canWrite('visitor', 'discussion')).toBe(false);
      expect(canWrite('visitor', 'reply')).toBe(false);
      expect(assertCanWrite('visitor', 'adaptation').ok).toBe(false);
    });

    it('student may discuss/reply but not caveat/case/adaptation', () => {
      expect(canWrite('student', 'discussion')).toBe(true);
      expect(canWrite('student', 'reply')).toBe(true);
      expect(canWrite('student', 'caveat')).toBe(false);
      expect(canWrite('student', 'case')).toBe(false);
      expect(canWrite('student', 'adaptation')).toBe(false);
    });

    it('physician may write all surfaces', () => {
      expect(canWrite('physician', 'caveat')).toBe(true);
      expect(canWrite('physician', 'adaptation')).toBe(true);
      expect(canWrite('physician', 'case')).toBe(true);
    });
  });
});
