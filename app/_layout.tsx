import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: '#1a1a1a',
        },
        headerTintColor: '#0A84FF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        contentStyle: {
          backgroundColor: '#1a1a1a',
        },
      }}
    >
      <Stack.Screen 
        name="index" 
        options={{ 
          title: 'Guardian AI',
          headerShown: true,
        }} 
      />
    </Stack>
  );
}
