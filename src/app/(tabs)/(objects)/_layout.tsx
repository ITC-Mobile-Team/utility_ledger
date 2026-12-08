import { Stack } from 'expo-router';

// Під екраном, відкритим ззовні (швидка дія), завжди лежить список обʼєктів
export const unstable_settings = { anchor: 'index' };

export default function ObjectsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name='index' />
      <Stack.Screen name='object-form' />
      <Stack.Screen name='object-added' options={{ gestureEnabled: false }} />
      <Stack.Screen name='archive' />
      <Stack.Screen name='[objectId]/index' />
      <Stack.Screen name='[objectId]/services' />
      <Stack.Screen name='[objectId]/service-form' />
      <Stack.Screen name='[objectId]/icon-picker' />
      <Stack.Screen name='[objectId]/[month]/index' />
      <Stack.Screen name='[objectId]/[month]/reading' />
      <Stack.Screen name='[objectId]/[month]/amount' />
      <Stack.Screen name='[objectId]/[month]/bill' />
      <Stack.Screen name='preview' />
    </Stack>
  );
}
