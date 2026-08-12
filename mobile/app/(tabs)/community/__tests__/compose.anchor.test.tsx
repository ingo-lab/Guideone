/**
 * compose.anchor — anchor-mode integration tests.
 * Round 335 — validates thread + adaptation mode rendering.
 *
 * NOTE: These tests exercise the pure helpers and mode parsing only.
 * Full screen render tests are in src/features/communityHospital/__tests__/composeParams.test.ts
 * (pure unit tests).
 *
 * This file validates the mode-selection logic via parseComposeMode, which is
 * the critical bridge between URL params and store calls.
 */

import { parseComposeMode } from '@/features/communityHospital/composeParams';

describe('compose anchor — parseComposeMode integration', () => {
  describe('community board (legacy path)', () => {
    it('no guidelineId → legacy mode (regression guard)', () => {
      expect(parseComposeMode({ category: 'note' }).mode).toBe('legacy');
    });

    it('empty guidelineId → legacy mode (regression guard)', () => {
      expect(parseComposeMode({ guidelineId: '' }).mode).toBe('legacy');
    });
  });

  describe('thread mode — GuidelineCommunitySection "동료 토론 시작" params', () => {
    it('type=thread kind=discussion → thread mode with discussion kind', () => {
      const result = parseComposeMode({
        guidelineId: 'STEMI2024',
        pointKey: 'dx.1',
        type: 'thread',
        kind: 'discussion',
      });
      expect(result).toEqual({
        mode: 'thread',
        guidelineId: 'STEMI2024',
        pointKey: 'dx.1',
        threadKind: 'discussion',
      });
    });

    it('type=thread kind=caveat → caveat thread (맥락 단서 CTA)', () => {
      const result = parseComposeMode({
        guidelineId: 'STEMI2024',
        pointKey: 'tx.2',
        type: 'thread',
        kind: 'caveat',
      });
      expect(result).toEqual({
        mode: 'thread',
        guidelineId: 'STEMI2024',
        pointKey: 'tx.2',
        threadKind: 'caveat',
      });
    });
  });

  describe('adaptation mode — GuidelineCommunitySection "원내 적용 메모 작성" params', () => {
    it('type=adaptation → adaptation mode', () => {
      const result = parseComposeMode({
        guidelineId: 'STEMI2024',
        pointKey: 'dx.1',
        type: 'adaptation',
      });
      expect(result).toEqual({
        mode: 'adaptation',
        guidelineId: 'STEMI2024',
        pointKey: 'dx.1',
      });
    });

    it('empty pointKey → normalised to null', () => {
      const result = parseComposeMode({
        guidelineId: 'STEMI2024',
        pointKey: '',
        type: 'adaptation',
      });
      expect(result.mode).toBe('adaptation');
      if (result.mode === 'adaptation') {
        expect(result.pointKey).toBeNull();
      }
    });
  });
});
