/**
 * PG01 — Paging stack layout
 *
 * Stack navigator for paging screens: compose / inbox / [id] (detail).
 */

import { Stack } from 'expo-router';

export default function PagingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
