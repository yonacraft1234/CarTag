import { Stack } from 'expo-router';

export default function CarsLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: '#1a73e8',
        headerTitleStyle: { fontWeight: '700' },
        headerBackTitle: '',
      }}
    />
  );
}
