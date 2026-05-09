/**
 * DS02 — Input atom
 *
 * Text input with optional icons, error state, and disabled state.
 *
 * Token classes (DS01):
 *   bg-token-surface-elevated / border-token-border — normal
 *   border-token-danger — error state
 *   text-token-text-primary — input text
 *   text-token-text-secondary — placeholder
 *   text-token-text-disabled — disabled
 *   text-token-danger — error message
 *
 * F350 compliant: no medical action verbs.
 */

import { type ReactNode } from 'react';
import {
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type InputType = 'text' | 'textarea' | 'number' | 'password' | 'email';

export interface InputProps {
  /** Current value. */
  value: string;
  /** Called whenever text changes. */
  onChangeText: (text: string) => void;
  /** Placeholder shown when empty. */
  placeholder?: string;
  /** Semantic input type — sets keyboard type and secureTextEntry. Default: 'text'. */
  type?: InputType;
  /** Error message. When truthy, border turns danger-colored and message appears below. */
  error?: string;
  /** Element rendered inside left padding (e.g. lucide icon). */
  iconLeft?: ReactNode;
  /** Element rendered inside right padding. */
  iconRight?: ReactNode;
  /** Allow multiline input (also set by type='textarea'). */
  multiline?: boolean;
  /** Maximum character count. */
  maxLength?: number;
  /** Focus the input on mount. */
  autoFocus?: boolean;
  /** Renders input in muted style and prevents editing. */
  disabled?: boolean;
  /** accessibilityLabel override. */
  accessibilityLabel?: string;
  /** Number of lines for textarea mode. */
  numberOfLines?: number;
  /** Called when the input is submitted. */
  onSubmitEditing?: TextInputProps['onSubmitEditing'];
  /** Return key type. */
  returnKeyType?: TextInputProps['returnKeyType'];
}

// ---------------------------------------------------------------------------
// Keyboard / behavior maps
// ---------------------------------------------------------------------------

function keyboardTypeFor(type: InputType): TextInputProps['keyboardType'] {
  switch (type) {
    case 'number': return 'numeric';
    case 'email': return 'email-address';
    default: return 'default';
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function Input({
  value,
  onChangeText,
  placeholder,
  type = 'text',
  error,
  iconLeft,
  iconRight,
  multiline,
  maxLength,
  autoFocus = false,
  disabled = false,
  accessibilityLabel,
  numberOfLines,
  onSubmitEditing,
  returnKeyType,
}: InputProps) {
  const isMultiline = multiline || type === 'textarea';
  const isPassword = type === 'password';

  const borderClass = error
    ? 'border-token-danger'
    : 'border-token-border';

  const containerClass = [
    'flex-row items-center',
    'bg-token-surface-elevated',
    'border rounded-lg',
    borderClass,
    disabled ? 'opacity-50' : '',
    iconLeft ? 'pl-3' : 'pl-4',
    iconRight ? 'pr-3' : 'pr-4',
    isMultiline ? 'py-3 items-start' : 'h-11',
  ].join(' ');

  return (
    <View>
      <View className={containerClass}>
        {iconLeft ? (
          <View className="mr-2 justify-center">{iconLeft}</View>
        ) : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="var(--color-text-secondary)"
          keyboardType={keyboardTypeFor(type)}
          secureTextEntry={isPassword}
          multiline={isMultiline}
          numberOfLines={isMultiline ? (numberOfLines ?? 4) : 1}
          maxLength={maxLength}
          autoFocus={autoFocus}
          editable={!disabled}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ disabled }}
          allowFontScaling
          className={[
            'flex-1',
            'text-token-text-primary',
            'text-base',
            isMultiline ? 'min-h-[80px]' : '',
          ].join(' ')}
        />

        {iconRight ? (
          <View className="ml-2 justify-center">{iconRight}</View>
        ) : null}
      </View>

      {error ? (
        <Text className="text-token-danger text-xs mt-1 ml-1" accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}
