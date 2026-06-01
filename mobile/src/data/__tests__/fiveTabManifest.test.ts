/**
 * 5-tab shell — segment 별 bottom-bar manifest 가드.
 */
import { getRoleFeatureGate, DEFAULT_TAB_MANIFEST } from '../roleFeatureGates';
import { ALL_SEGMENTS } from '@/stores/auth';

const manifestFor = (seg: (typeof ALL_SEGMENTS)[number]) =>
  getRoleFeatureGate(seg).tabManifest ?? DEFAULT_TAB_MANIFEST;

describe('5-tab manifest', () => {
  it('모든 segment 가 정확히 5탭', () => {
    for (const seg of ALL_SEGMENTS) expect(manifestFor(seg)).toHaveLength(5);
  });
  it('고정 앵커: slot0=home, slot4=profile', () => {
    for (const seg of ALL_SEGMENTS) {
      const m = manifestFor(seg);
      expect(m[0].name).toBe('home');
      expect(m[4].name).toBe('profile');
    }
  });
  it('소프트 앵커 guidelines(레퍼런스) 가 모든 segment 에 존재', () => {
    for (const seg of ALL_SEGMENTS) {
      expect(manifestFor(seg).some((s) => s.name === 'guidelines')).toBe(true);
    }
  });
  it('탭 이름 중복 없음', () => {
    for (const seg of ALL_SEGMENTS) {
      const names = manifestFor(seg).map((s) => s.name);
      expect(new Set(names).size).toBe(names.length);
    }
  });
  it('profile 는 내정보(titleKey tab.myinfo) 로 relabel', () => {
    for (const seg of ALL_SEGMENTS) {
      const p = manifestFor(seg).find((s) => s.name === 'profile');
      expect(p?.titleKey).toBe('tab.myinfo');
    }
  });
  it('guidelines 는 레퍼런스(titleKey tab.reference) 로 relabel', () => {
    for (const seg of ALL_SEGMENTS) {
      const g = manifestFor(seg).find((s) => s.name === 'guidelines');
      expect(g?.titleKey).toBe('tab.reference');
    }
  });
});
