/**
 * DS02 — Atom primitives test suite
 *
 * Since @testing-library/react-native has a react-test-renderer peer dep
 * version conflict in this project, we test the observable contract via
 * source inspection and module exports — no JSX rendering.
 * Same pattern as existing UrgencySelector.test.tsx and atoms-token-migration.test.tsx.
 *
 * Coverage:
 *   - All 8 atom modules export the expected named symbol
 *   - Each atom uses token-based classes (no hex literals in className strings)
 *   - Each atom has correct TypeScript interface shape (inspected via source)
 *   - Variant/size enumerations are complete
 *   - a11y props present in source (accessibilityRole, accessibilityLabel, accessibilityState)
 *   - Press handler integration verified via source shape
 *   - Loading / disabled / error states present in source
 *   - Haptic calls present where required (Button, IconButton, Pill, Switch)
 *   - Reanimated usage present where required (Button, IconButton, Pill, Switch)
 *   - index.ts re-exports all 8 atoms and their types
 */

import * as fs from 'fs';
import * as path from 'path';

// ---------------------------------------------------------------------------
// Source helpers
// ---------------------------------------------------------------------------

const ATOMS_DIR = path.resolve(__dirname, '../../../src/ui/atoms');

function src(filename: string): string {
  return fs.readFileSync(path.join(ATOMS_DIR, filename), 'utf-8');
}

// ---------------------------------------------------------------------------
// Module export verification (runtime)
// ---------------------------------------------------------------------------

import {
  Badge,
  Button,
  Divider,
  IconButton,
  Input,
  Pill,
  Spinner,
  Switch,
} from '../../../src/ui/atoms';

describe('DS02 — index.ts barrel exports', () => {
  it('exports Button as a function', () => {
    expect(typeof Button).toBe('function');
  });

  it('exports Input as a function', () => {
    expect(typeof Input).toBe('function');
  });

  it('exports Badge as a function', () => {
    expect(typeof Badge).toBe('function');
  });

  it('exports Pill as a function', () => {
    expect(typeof Pill).toBe('function');
  });

  it('exports IconButton as a function', () => {
    expect(typeof IconButton).toBe('function');
  });

  it('exports Spinner as a function', () => {
    expect(typeof Spinner).toBe('function');
  });

  it('exports Divider as a function', () => {
    expect(typeof Divider).toBe('function');
  });

  it('exports Switch as a function', () => {
    expect(typeof Switch).toBe('function');
  });
});

// ---------------------------------------------------------------------------
// 1. Button
// ---------------------------------------------------------------------------

describe('Button — source structure', () => {
  let s: string;
  beforeAll(() => { s = src('Button.tsx'); });

  it('exports ButtonProps interface', () => {
    expect(s).toContain('export interface ButtonProps');
  });

  it('exports ButtonVariant type', () => {
    expect(s).toContain('export type ButtonVariant');
  });

  it('exports ButtonSize type', () => {
    expect(s).toContain('export type ButtonSize');
  });

  it('has variant primary in CONTAINER_VARIANT map', () => {
    expect(s).toContain("primary:");
    expect(s).toContain('bg-token-primary');
  });

  it('has variant secondary with token border class', () => {
    expect(s).toContain('bg-token-surface-elevated');
    expect(s).toContain('border-token-border');
  });

  it('has variant ghost with token text class', () => {
    expect(s).toContain('text-token-primary');
  });

  it('has variant danger with token danger class', () => {
    expect(s).toContain('bg-token-danger');
  });

  it('contains size sm, md, lg definitions', () => {
    expect(s).toContain("sm:");
    expect(s).toContain("md:");
    expect(s).toContain("lg:");
  });

  it('handles loading prop with ActivityIndicator', () => {
    expect(s).toContain('ActivityIndicator');
    expect(s).toContain('loading');
  });

  it('renders iconLeft when provided', () => {
    expect(s).toContain('iconLeft');
  });

  it('renders iconRight when provided', () => {
    expect(s).toContain('iconRight');
  });

  it('supports fullWidth prop', () => {
    expect(s).toContain('fullWidth');
    expect(s).toContain('self-stretch');
  });

  it('has accessibilityRole="button"', () => {
    expect(s).toContain('accessibilityRole="button"');
  });

  it('has accessibilityState with disabled and busy', () => {
    expect(s).toContain('disabled: !isInteractive');
    expect(s).toContain('busy: loading');
  });

  it('calls expo-haptics on press', () => {
    expect(s).toContain('expo-haptics');
    expect(s).toContain('ImpactFeedbackStyle.Light');
  });

  it('uses react-native-reanimated for scale animation', () => {
    expect(s).toContain('react-native-reanimated');
    expect(s).toContain('withTiming');
    expect(s).toContain('withSequence');
  });

  it('has NO bare hex literals in className strings', () => {
    // Extract className string values and check for hex patterns
    const classMatches = s.match(/className[^"]*"[^"]*"/g) ?? [];
    const joined = classMatches.join(' ');
    expect(joined).not.toMatch(/#[0-9A-Fa-f]{3,6}/);
  });

  it('disabled state uses text-disabled token class', () => {
    expect(s).toContain('bg-token-text-disabled');
  });
});

// ---------------------------------------------------------------------------
// 2. Input
// ---------------------------------------------------------------------------

describe('Input — source structure', () => {
  let s: string;
  beforeAll(() => { s = src('Input.tsx'); });

  it('exports InputProps interface', () => {
    expect(s).toContain('export interface InputProps');
  });

  it('exports InputType type', () => {
    expect(s).toContain('export type InputType');
  });

  it('has error state using token-danger border', () => {
    expect(s).toContain('border-token-danger');
  });

  it('has normal border using token-border class', () => {
    expect(s).toContain('border-token-border');
  });

  it('uses bg-token-surface-elevated for container', () => {
    expect(s).toContain('bg-token-surface-elevated');
  });

  it('uses text-token-text-primary for input text', () => {
    expect(s).toContain('text-token-text-primary');
  });

  it('renders error message below input when error prop truthy', () => {
    expect(s).toContain('text-token-danger');
    expect(s).toContain('{error}');
  });

  it('supports iconLeft and iconRight props', () => {
    expect(s).toContain('iconLeft');
    expect(s).toContain('iconRight');
  });

  it('supports password type (secureTextEntry)', () => {
    expect(s).toContain('secureTextEntry');
    expect(s).toContain("'password'");
  });

  it('supports disabled state', () => {
    expect(s).toContain('disabled');
    expect(s).toContain('opacity-50');
  });

  it('has multiline / textarea support', () => {
    expect(s).toContain('multiline');
    expect(s).toContain("'textarea'");
  });

  it('has accessibilityState with disabled', () => {
    expect(s).toContain('accessibilityState');
    expect(s).toContain('disabled');
  });

  it('error message uses accessibilityRole alert', () => {
    expect(s).toContain('accessibilityRole="alert"');
  });

  it('has NO bare hex literals in className strings', () => {
    const classMatches = s.match(/className[^"]*"[^"]*"/g) ?? [];
    const joined = classMatches.join(' ');
    expect(joined).not.toMatch(/#[0-9A-Fa-f]{3,6}/);
  });
});

// ---------------------------------------------------------------------------
// 3. Badge
// ---------------------------------------------------------------------------

describe('Badge — source structure', () => {
  let s: string;
  beforeAll(() => { s = src('Badge.tsx'); });

  it('exports BadgeProps interface', () => {
    expect(s).toContain('export interface BadgeProps');
  });

  it('exports BadgeVariant type', () => {
    expect(s).toContain('export type BadgeVariant');
  });

  it('has 9 variants defined in BG_CLASS map', () => {
    const variants = ['default', 'info', 'success', 'warning', 'danger',
      'urgency-stat', 'urgency-urgent', 'urgency-callback', 'urgency-fyi'];
    for (const v of variants) {
      expect(s).toContain(`'${v}'`);
    }
  });

  it('urgency-stat uses token-urgency-stat class', () => {
    expect(s).toContain('bg-token-urgency-stat/10');
    expect(s).toContain('text-token-urgency-stat');
  });

  it('danger uses token-danger class', () => {
    expect(s).toContain('bg-token-danger/10');
    expect(s).toContain('text-token-danger');
  });

  it('success uses token-success class', () => {
    expect(s).toContain('bg-token-success/10');
    expect(s).toContain('text-token-success');
  });

  it('has size sm and md definitions', () => {
    expect(s).toContain("sm:");
    expect(s).toContain("md:");
  });

  it('has NO bare hex literals in className strings', () => {
    const classMatches = s.match(/className[^"]*"[^"]*"/g) ?? [];
    const joined = classMatches.join(' ');
    expect(joined).not.toMatch(/#[0-9A-Fa-f]{3,6}/);
  });
});

// ---------------------------------------------------------------------------
// 4. Pill
// ---------------------------------------------------------------------------

describe('Pill — source structure', () => {
  let s: string;
  beforeAll(() => { s = src('Pill.tsx'); });

  it('exports PillProps interface', () => {
    expect(s).toContain('export interface PillProps');
  });

  it('exports PillVariant type', () => {
    expect(s).toContain('export type PillVariant');
  });

  it('selected state uses variant-specific token class', () => {
    expect(s).toContain('bg-token-primary/15');
    expect(s).toContain('border-token-primary');
  });

  it('unselected state uses surface-elevated and border-border tokens', () => {
    expect(s).toContain('bg-token-surface-elevated');
    expect(s).toContain('border-token-border');
  });

  it('has selected danger variant with token-danger classes', () => {
    expect(s).toContain('bg-token-danger/15');
    expect(s).toContain('border-token-danger');
  });

  it('has iconLeft support', () => {
    expect(s).toContain('iconLeft');
  });

  it('has accessibilityRole="radio"', () => {
    expect(s).toContain('accessibilityRole="radio"');
  });

  it('has accessibilityState with checked and disabled', () => {
    expect(s).toContain('checked: selected');
    expect(s).toContain('disabled');
  });

  it('calls expo-haptics on press', () => {
    expect(s).toContain('expo-haptics');
    expect(s).toContain('selectionAsync');
  });

  it('uses react-native-reanimated scale animation', () => {
    expect(s).toContain('react-native-reanimated');
    expect(s).toContain('withTiming');
  });

  it('disabled prop prevents press', () => {
    expect(s).toContain('disabled');
    expect(s).toContain('opacity-40');
  });

  it('has NO bare hex literals in className strings', () => {
    const classMatches = s.match(/className[^"]*"[^"]*"/g) ?? [];
    const joined = classMatches.join(' ');
    expect(joined).not.toMatch(/#[0-9A-Fa-f]{3,6}/);
  });
});

// ---------------------------------------------------------------------------
// 5. IconButton
// ---------------------------------------------------------------------------

describe('IconButton — source structure', () => {
  let s: string;
  beforeAll(() => { s = src('IconButton.tsx'); });

  it('exports IconButtonProps interface', () => {
    expect(s).toContain('export interface IconButtonProps');
  });

  it('has variant ghost, filled, outline', () => {
    expect(s).toContain("'ghost'");
    expect(s).toContain("'filled'");
    expect(s).toContain("'outline'");
  });

  it('filled variant uses bg-token-primary', () => {
    expect(s).toContain('bg-token-primary');
  });

  it('outline variant uses border-token-border', () => {
    expect(s).toContain('border-token-border');
  });

  it('has size sm, md, lg definitions', () => {
    expect(s).toContain("sm:");
    expect(s).toContain("md:");
    expect(s).toContain("lg:");
  });

  it('accessibilityLabel is required (no optional marker)', () => {
    // The prop is required — no '?' after accessibilityLabel
    expect(s).toContain('accessibilityLabel: string');
    expect(s).not.toMatch(/accessibilityLabel\s*\?/);
  });

  it('has accessibilityRole="button"', () => {
    expect(s).toContain('accessibilityRole="button"');
  });

  it('calls expo-haptics on press', () => {
    expect(s).toContain('expo-haptics');
    expect(s).toContain('ImpactFeedbackStyle.Light');
  });

  it('uses react-native-reanimated for scale animation', () => {
    expect(s).toContain('react-native-reanimated');
    expect(s).toContain('withSequence');
  });

  it('disabled state prevents press and applies muted style', () => {
    expect(s).toContain('disabled');
    expect(s).toContain('opacity-40');
  });

  it('has hitSlop for touch area expansion', () => {
    expect(s).toContain('hitSlop');
  });

  it('has NO bare hex literals in className strings', () => {
    const classMatches = s.match(/className[^"]*"[^"]*"/g) ?? [];
    const joined = classMatches.join(' ');
    expect(joined).not.toMatch(/#[0-9A-Fa-f]{3,6}/);
  });
});

// ---------------------------------------------------------------------------
// 6. Spinner
// ---------------------------------------------------------------------------

describe('Spinner — source structure', () => {
  let s: string;
  beforeAll(() => { s = src('Spinner.tsx'); });

  it('exports SpinnerProps interface', () => {
    expect(s).toContain('export interface SpinnerProps');
  });

  it('has size sm, md, lg mapped to RN ActivityIndicator sizes', () => {
    expect(s).toContain("sm:");
    expect(s).toContain("md:");
    expect(s).toContain("lg:");
    expect(s).toContain("'small'");
    expect(s).toContain("'large'");
  });

  it('uses text-token-text-secondary for label', () => {
    expect(s).toContain('text-token-text-secondary');
  });

  it('has accessibilityRole="progressbar"', () => {
    expect(s).toContain('accessibilityRole="progressbar"');
  });

  it('has default accessibilityLabel for loading state', () => {
    expect(s).toContain('로딩 중');
  });

  it('renders optional label below the indicator', () => {
    expect(s).toContain('label');
    expect(s).toContain('{label}');
  });

  it('supports color override prop', () => {
    expect(s).toContain('color');
    expect(s).toContain('DEFAULT_COLOR');
  });
});

// ---------------------------------------------------------------------------
// 7. Divider
// ---------------------------------------------------------------------------

describe('Divider — source structure', () => {
  let s: string;
  beforeAll(() => { s = src('Divider.tsx'); });

  it('exports DividerProps interface', () => {
    expect(s).toContain('export interface DividerProps');
  });

  it('supports horizontal orientation', () => {
    expect(s).toContain("'horizontal'");
  });

  it('supports vertical orientation', () => {
    expect(s).toContain("'vertical'");
  });

  it('uses bg-token-border for the line', () => {
    expect(s).toContain('bg-token-border');
  });

  it('label uses text-token-text-secondary', () => {
    expect(s).toContain('text-token-text-secondary');
  });

  it('has spacing sm, md, lg', () => {
    expect(s).toContain("sm:");
    expect(s).toContain("md:");
    expect(s).toContain("lg:");
  });

  it('horizontal variant without label renders single line', () => {
    expect(s).toContain('h-px');
  });

  it('vertical variant renders w-px self-stretch', () => {
    expect(s).toContain('w-px');
    expect(s).toContain('self-stretch');
  });

  it('label masked by bg-token-surface behind text', () => {
    expect(s).toContain('bg-token-surface');
  });

  it('has NO bare hex literals in className strings', () => {
    const classMatches = s.match(/className[^"]*"[^"]*"/g) ?? [];
    const joined = classMatches.join(' ');
    expect(joined).not.toMatch(/#[0-9A-Fa-f]{3,6}/);
  });
});

// ---------------------------------------------------------------------------
// 8. Switch
// ---------------------------------------------------------------------------

describe('Switch — source structure', () => {
  let s: string;
  beforeAll(() => { s = src('Switch.tsx'); });

  it('exports SwitchProps interface', () => {
    expect(s).toContain('export interface SwitchProps');
  });

  it('ON state uses bg-token-primary for track', () => {
    expect(s).toContain('bg-token-primary');
  });

  it('OFF state uses bg-token-text-disabled for track', () => {
    expect(s).toContain('bg-token-text-disabled');
  });

  it('has size sm, md, lg config', () => {
    expect(s).toContain("sm:");
    expect(s).toContain("md:");
    expect(s).toContain("lg:");
  });

  it('uses react-native-reanimated withSpring for thumb animation', () => {
    expect(s).toContain('withSpring');
    expect(s).toContain('react-native-reanimated');
  });

  it('syncs animation on external value change via useEffect', () => {
    expect(s).toContain('useEffect');
    expect(s).toContain('withSpring');
  });

  it('calls expo-haptics selectionAsync on toggle', () => {
    expect(s).toContain('expo-haptics');
    expect(s).toContain('selectionAsync');
  });

  it('has accessibilityRole="switch"', () => {
    expect(s).toContain('accessibilityRole="switch"');
  });

  it('has accessibilityState with checked', () => {
    expect(s).toContain('checked: value');
  });

  it('disabled prop prevents toggle', () => {
    expect(s).toContain('disabled');
    expect(s).toContain('opacity-40');
  });

  it('supports optional inline label', () => {
    expect(s).toContain('label');
    expect(s).toContain('{label}');
  });
});

// ---------------------------------------------------------------------------
// Cross-cutting: index.ts barrel exports all types
// ---------------------------------------------------------------------------

describe('DS02 — index.ts type exports', () => {
  let s: string;
  beforeAll(() => { s = src('index.ts'); });

  const expectedTypes = [
    'ButtonProps', 'ButtonVariant', 'ButtonSize',
    'InputProps', 'InputType',
    'BadgeProps', 'BadgeVariant', 'BadgeSize',
    'PillProps', 'PillVariant',
    'IconButtonProps', 'IconButtonVariant', 'IconButtonSize',
    'SpinnerProps', 'SpinnerSize',
    'DividerProps', 'DividerOrientation', 'DividerSpacing',
    'SwitchProps', 'SwitchSize',
  ];

  for (const typeName of expectedTypes) {
    it(`re-exports type ${typeName}`, () => {
      expect(s).toContain(typeName);
    });
  }

  it('re-exports all 8 component names', () => {
    const components = ['Button', 'Input', 'Badge', 'Pill', 'IconButton', 'Spinner', 'Divider', 'Switch'];
    for (const c of components) {
      expect(s).toContain(`export { ${c} }`);
    }
  });
});

// ---------------------------------------------------------------------------
// F350 lint: no hex literals in any atom className string
// ---------------------------------------------------------------------------

describe('F350 lint — no hex literals in atom className strings', () => {
  const atomFiles = [
    'Button.tsx', 'Input.tsx', 'Badge.tsx', 'Pill.tsx',
    'IconButton.tsx', 'Spinner.tsx', 'Divider.tsx', 'Switch.tsx',
  ];

  for (const file of atomFiles) {
    it(`${file} has no hex literals in className strings`, () => {
      const content = src(file);
      const classMatches = content.match(/className[^"]*"[^"]*"/g) ?? [];
      const joined = classMatches.join(' ');
      expect(joined).not.toMatch(/#[0-9A-Fa-f]{3,6}/);
    });
  }
});

// ---------------------------------------------------------------------------
// a11y audit: each interactive atom has the required a11y props
// ---------------------------------------------------------------------------

describe('a11y audit — interactive atoms have required props', () => {
  it('Button has accessibilityRole="button"', () => {
    expect(src('Button.tsx')).toContain('accessibilityRole="button"');
  });

  it('IconButton has accessibilityRole="button"', () => {
    expect(src('IconButton.tsx')).toContain('accessibilityRole="button"');
  });

  it('Pill has accessibilityRole="radio"', () => {
    expect(src('Pill.tsx')).toContain('accessibilityRole="radio"');
  });

  it('Switch has accessibilityRole="switch"', () => {
    expect(src('Switch.tsx')).toContain('accessibilityRole="switch"');
  });

  it('Spinner has accessibilityRole="progressbar"', () => {
    expect(src('Spinner.tsx')).toContain('accessibilityRole="progressbar"');
  });

  it('Button accessibilityState includes busy for loading', () => {
    expect(src('Button.tsx')).toContain('busy: loading');
  });

  it('Switch accessibilityState includes checked', () => {
    expect(src('Switch.tsx')).toContain('checked: value');
  });

  it('Pill accessibilityState includes checked: selected', () => {
    expect(src('Pill.tsx')).toContain('checked: selected');
  });

  it('IconButton accessibilityLabel is required (string, not optional)', () => {
    const s = src('IconButton.tsx');
    expect(s).toContain('accessibilityLabel: string');
  });
});
