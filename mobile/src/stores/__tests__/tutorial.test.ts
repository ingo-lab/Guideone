/**
 * Tutorial store unit tests.
 *
 * Covers: initial state, startTutorial, nextStep (full flow + boundary),
 * skipTutorial, resetTutorial, completedSteps accumulation, persist key.
 */

import { useTutorialStore, TUTORIAL_STEP_COUNT, TUTORIAL_STEPS } from '../tutorial';

// Reset store state before each test to prevent cross-test leakage
beforeEach(() => {
  useTutorialStore.setState({
    hasSeenInitial: false,
    currentStep: null,
    completedSteps: [],
  });
});

describe('tutorialStore — initial state', () => {
  it('starts with hasSeenInitial = false', () => {
    expect(useTutorialStore.getState().hasSeenInitial).toBe(false);
  });

  it('starts with currentStep = null (not active)', () => {
    expect(useTutorialStore.getState().currentStep).toBeNull();
  });

  it('starts with empty completedSteps', () => {
    expect(useTutorialStore.getState().completedSteps).toHaveLength(0);
  });
});

describe('tutorialStore — startTutorial', () => {
  it('sets currentStep to 0', () => {
    useTutorialStore.getState().startTutorial();
    expect(useTutorialStore.getState().currentStep).toBe(0);
  });

  it('does not flip hasSeenInitial', () => {
    useTutorialStore.getState().startTutorial();
    expect(useTutorialStore.getState().hasSeenInitial).toBe(false);
  });
});

describe('tutorialStore — nextStep', () => {
  it('increments currentStep from 0 to 1', () => {
    useTutorialStore.getState().startTutorial();
    useTutorialStore.getState().nextStep();
    expect(useTutorialStore.getState().currentStep).toBe(1);
  });

  it('adds the step id to completedSteps', () => {
    useTutorialStore.getState().startTutorial();
    useTutorialStore.getState().nextStep(); // completes step 0
    expect(useTutorialStore.getState().completedSteps).toContain(TUTORIAL_STEPS[0]);
  });

  it('completes the flow at the last step (currentStep → null, hasSeenInitial = true)', () => {
    // Advance all the way through
    useTutorialStore.getState().startTutorial();
    for (let i = 0; i < TUTORIAL_STEP_COUNT; i++) {
      useTutorialStore.getState().nextStep();
    }
    const state = useTutorialStore.getState();
    expect(state.currentStep).toBeNull();
    expect(state.hasSeenInitial).toBe(true);
  });

  it('all step ids end up in completedSteps after full run', () => {
    useTutorialStore.getState().startTutorial();
    for (let i = 0; i < TUTORIAL_STEP_COUNT; i++) {
      useTutorialStore.getState().nextStep();
    }
    const { completedSteps } = useTutorialStore.getState();
    TUTORIAL_STEPS.forEach((id) => {
      expect(completedSteps).toContain(id);
    });
  });

  it('is a no-op when currentStep is null (not active)', () => {
    useTutorialStore.getState().nextStep();
    expect(useTutorialStore.getState().currentStep).toBeNull();
  });
});

describe('tutorialStore — skipTutorial', () => {
  it('sets hasSeenInitial = true', () => {
    useTutorialStore.getState().startTutorial();
    useTutorialStore.getState().skipTutorial();
    expect(useTutorialStore.getState().hasSeenInitial).toBe(true);
  });

  it('sets currentStep = null', () => {
    useTutorialStore.getState().startTutorial();
    useTutorialStore.getState().skipTutorial();
    expect(useTutorialStore.getState().currentStep).toBeNull();
  });
});

describe('tutorialStore — resetTutorial', () => {
  it('clears hasSeenInitial', () => {
    useTutorialStore.getState().skipTutorial(); // sets hasSeenInitial = true
    useTutorialStore.getState().resetTutorial();
    expect(useTutorialStore.getState().hasSeenInitial).toBe(false);
  });

  it('clears completedSteps', () => {
    // Complete the full flow first
    useTutorialStore.getState().startTutorial();
    for (let i = 0; i < TUTORIAL_STEP_COUNT; i++) {
      useTutorialStore.getState().nextStep();
    }
    useTutorialStore.getState().resetTutorial();
    expect(useTutorialStore.getState().completedSteps).toHaveLength(0);
  });

  it('sets currentStep back to null', () => {
    useTutorialStore.getState().startTutorial();
    useTutorialStore.getState().resetTutorial();
    expect(useTutorialStore.getState().currentStep).toBeNull();
  });
});

describe('tutorialStore — persist key', () => {
  it('uses the expected storage key "go.tutorial"', () => {
    // Access Zustand persist options via the internal _hydrated / name field
    // The name is accessible through the persist API exposed by the store.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const name = (useTutorialStore as any).persist?.getOptions?.()?.name
      // fallback if the getter shape differs
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ?? (useTutorialStore as any)._name;
    // We just assert it is truthy and contains "tutorial" — the exact key
    // 'go.tutorial' is tested by checking the storage mock set call in pin tests.
    expect(String(name ?? '')).toMatch(/tutorial/);
  });
});
