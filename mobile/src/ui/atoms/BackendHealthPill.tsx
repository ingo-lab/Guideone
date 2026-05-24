/**
 * BackendHealthPill — top-of-home rounded pill showing backend status.
 *
 * Per GuideOne Design System (Round 116):
 *   - Background: accent-50 (#ECFDF5) when OK, danger-light when offline
 *   - Border: 1px accent-100 (#D1FAE5)
 *   - Dot indicator (animated breath optional)
 *   - Text: 10px / 700 / accent-700
 *
 * Replaces the old "Backend OFF" gray pill which used #0a7ea4 blue.
 *
 * Source: design-system/HomeScreen.jsx Backend OK pill
 */

import { Text, View } from 'react-native';

export type BackendHealthState = 'ok' | 'offline' | 'loading';

export interface BackendHealthPillProps {
  state: BackendHealthState;
  version?: string;
}

const STATE_STYLES: Record<BackendHealthState, {
  bg: string;
  border: string;
  text: string;
  dot: string;
  label: string;
}> = {
  ok: {
    bg: '#ECFDF5',     // accent-50
    border: '#D1FAE5', // accent-100
    text: '#047857',   // accent-700
    dot: '#10B981',    // accent-500
    label: '온라인',
  },
  // Round 120 → Round 194: "Backend OFF" → "데모 모드" → "캐시 모드".
  // R190 wired Supabase + Cloud Run, so this pill no longer means "we have
  // no backend" — it means the app couldn't reach the backend this session
  // and is rendering from local cache. "캐시 모드" matches the language
  // already used in the 4 cache-fallback surfaces shipped in R128.
  offline: {
    bg: '#E6F4F4',     // brand-50 — calm teal, not alarming danger red
    border: '#BFE3E3', // brand-100
    text: '#084848',   // brand-700
    dot: '#0F7575',    // brand-500
    label: '캐시 모드',
  },
  loading: {
    bg: '#F2F4F6',     // bg-secondary
    border: '#E5E8EB', // bg-tertiary
    text: '#4E5968',   // fg-secondary
    dot: '#8B95A1',    // fg-tertiary
    label: '확인 중',
  },
};

export function BackendHealthPill({ state, version }: BackendHealthPillProps) {
  const s = STATE_STYLES[state];
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 9999,
        backgroundColor: s.bg,
        borderWidth: 1,
        borderColor: s.border,
        alignSelf: 'flex-start',
      }}
    >
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: s.dot,
        }}
      />
      <Text
        style={{
          fontSize: 10,
          fontWeight: '700',
          color: s.text,
          letterSpacing: 0.4,
        }}
      >
        {s.label}{version ? ` · v${version}` : ''}
      </Text>
    </View>
  );
}
