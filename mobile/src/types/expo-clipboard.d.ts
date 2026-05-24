/**
 * Minimal ambient type declaration for expo-clipboard (~7.0.x).
 * Remove when expo-clipboard ships its own bundled types or is added to @types.
 *
 * R195 Phase B.5 — added alongside expo-clipboard dependency.
 */
declare module 'expo-clipboard' {
  /**
   * Sets the clipboard content to the given string value.
   * Resolves when the value has been set.
   */
  export function setStringAsync(value: string): Promise<void>;

  /**
   * Gets the clipboard string value.
   * Returns null if the clipboard is empty or contains non-string content.
   */
  export function getStringAsync(): Promise<string | null>;

  /**
   * Returns true if there is a string value in the clipboard.
   */
  export function hasStringAsync(): Promise<boolean>;
}
