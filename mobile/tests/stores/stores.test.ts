import { useAuthStore } from '@/stores/auth';
import { useOnboardingStore } from '@/stores/onboarding';
import { useSettingsStore } from '@/stores/settings';

describe('settingsStore', () => {
  beforeEach(() => {
    useSettingsStore.setState({ lang: 'ko', theme: 'light', fontScale: 1.0 });
  });

  it('default lang is ko, theme is light', () => {
    expect(useSettingsStore.getState().lang).toBe('ko');
    expect(useSettingsStore.getState().theme).toBe('light');
    expect(useSettingsStore.getState().fontScale).toBe(1.0);
  });

  it('setLang updates lang', () => {
    useSettingsStore.getState().setLang('en');
    expect(useSettingsStore.getState().lang).toBe('en');
  });

  it('setTheme updates theme', () => {
    useSettingsStore.getState().setTheme('dark');
    expect(useSettingsStore.getState().theme).toBe('dark');
  });

  it('setFontScale clamps externally — accepts any number passed in', () => {
    useSettingsStore.getState().setFontScale(1.25);
    expect(useSettingsStore.getState().fontScale).toBe(1.25);
  });
});

describe('onboardingStore', () => {
  beforeEach(() => {
    useOnboardingStore.setState({ onboardedAt: null, disclaimerAcceptedAt: null });
  });

  it('starts not onboarded', () => {
    expect(useOnboardingStore.getState().onboardedAt).toBeNull();
    expect(useOnboardingStore.getState().disclaimerAcceptedAt).toBeNull();
  });

  it('markOnboarded sets ISO timestamps for both fields', () => {
    useOnboardingStore.getState().markOnboarded();
    const s = useOnboardingStore.getState();
    expect(s.onboardedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(s.disclaimerAcceptedAt).toBe(s.onboardedAt);
  });

  it('reset clears both fields', () => {
    useOnboardingStore.getState().markOnboarded();
    useOnboardingStore.getState().reset();
    expect(useOnboardingStore.getState().onboardedAt).toBeNull();
    expect(useOnboardingStore.getState().disclaimerAcceptedAt).toBeNull();
  });
});

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null });
  });

  it('starts with no user', () => {
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('signInMock creates a demo user with kind="demo"', () => {
    useAuthStore.getState().signInMock({
      email: 'darren@cnu.ac.kr',
      segment: 'student',
    });
    const u = useAuthStore.getState().user;
    expect(u).not.toBeNull();
    expect(u!.kind).toBe('demo');
    expect(u!.segment).toBe('student');
    expect(u!.email).toBe('darren@cnu.ac.kr');
  });

  it('setSegment updates the user when one exists', () => {
    useAuthStore.getState().signInMock({ email: 'a@b.c', segment: 'student' });
    useAuthStore.getState().setSegment('r1');
    expect(useAuthStore.getState().user?.segment).toBe('r1');
  });

  it('setSegment creates a lazy demo user when no user is signed in (Round 32 behaviour)', () => {
    useAuthStore.getState().setSegment('r1');
    // Round 32: setSegment lazily creates a demo user rather than silently no-op-ing
    const u = useAuthStore.getState().user;
    expect(u).not.toBeNull();
    expect(u?.segment).toBe('r1');
    expect(u?.kind).toBe('demo');
  });

  it('signOut clears the user', () => {
    useAuthStore.getState().signInMock({ email: 'a@b.c', segment: 'attending' });
    useAuthStore.getState().signOut();
    expect(useAuthStore.getState().user).toBeNull();
  });
});
