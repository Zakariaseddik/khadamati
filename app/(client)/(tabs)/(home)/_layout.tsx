import { Stack } from 'expo-router';

export default function HomeLayout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" options={{ title: 'Khadamati' }} />
      <Stack.Screen name="worker/[id]" options={{ title: 'Profil du travailleur' }} />
      <Stack.Screen name="booking/[workerId]" options={{ title: 'Nouvelle réservation' }} />
    </Stack>
  );
}
