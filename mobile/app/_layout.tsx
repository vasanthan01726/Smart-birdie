import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerStyle: { backgroundColor: '#0066cc' } }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="bluetooth" options={{ headerShown: false }} />
      <Stack.Screen name="mode-select" options={{ headerShown:false }} />
      <Stack.Screen name="fixed-mode" options={{ headerShown:false }} />
      <Stack.Screen name="random-mode" options={{ headerShown:false }} />
    </Stack>
  );
}