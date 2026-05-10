/**
 * Profile > Protocols — nested Stack layout (Round 132)
 *
 * Slides in from the profile stack. Each child screen manages
 * its own Stack.Screen header options.
 */

import { Stack } from 'expo-router';

export default function ProtocolsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    />
  );
}
