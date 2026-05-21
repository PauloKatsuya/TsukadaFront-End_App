import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#2c2f38', // Cor do fundo da Tsukada
        },
        headerTintColor: '#f1c40f', // Amarelo da Tsukada
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        headerShown: false, // Se quiser esconder o header padrão e usar o teu customizado
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Início' }} />
    </Stack>
  );
}