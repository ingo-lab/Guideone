/**
 * DS02 — Atom primitives barrel export
 *
 * 8 composable atoms that 35 molecules can import from a single entry-point.
 * All atoms use DS01 token classes exclusively (no hex literals).
 */

export { Button } from './Button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './Button';

export { Input } from './Input';
export type { InputProps, InputType } from './Input';

export { Badge } from './Badge';
export type { BadgeProps, BadgeVariant, BadgeSize } from './Badge';

export { Pill } from './Pill';
export type { PillProps, PillVariant } from './Pill';

export { IconButton } from './IconButton';
export type { IconButtonProps, IconButtonVariant, IconButtonSize } from './IconButton';

export { Spinner } from './Spinner';
export type { SpinnerProps, SpinnerSize } from './Spinner';

export { Divider } from './Divider';
export type { DividerProps, DividerOrientation, DividerSpacing } from './Divider';

export { Switch } from './Switch';
export type { SwitchProps, SwitchSize } from './Switch';

// Round 114 — Rounds Mode atoms
export { RoundsModeBadge } from './RoundsModeBadge';
export type { RoundsModeBadgeProps } from './RoundsModeBadge';

export { RoundsEntryButton } from './RoundsEntryButton';
export type { RoundsEntryButtonProps } from './RoundsEntryButton';

export { PatientAlias } from './PatientAlias';
export type { PatientAliasProps } from './PatientAlias';

// R188 — StateButton (disabled border pattern)
export { StateButton } from './StateButton';
export type { StateButtonProps, StateButtonVariant, StateButtonSize } from './StateButton';

// R188 — Toast system
export { ToastProvider, useToast } from './Toast';

// R195 — F080 Recently Changed badge
export { RecentlyChangedBadge } from './RecentlyChangedBadge';
export type { RecentlyChangedBadgeProps } from './RecentlyChangedBadge';
