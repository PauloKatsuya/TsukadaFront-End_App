import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#2c2f38', 
        },
        headerTintColor: '#f1c40f', 
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerShown: false, 
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Início' }} />
    </Stack>
  );
}