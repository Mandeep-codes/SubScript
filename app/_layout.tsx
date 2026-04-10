import '@/global.css';

import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import type { ErrorBoundaryProps } from 'expo-router';
import { Stack } from 'expo-router';
import { Text, View } from 'react-native';

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '';

if (!publishableKey) {
  throw new Error('Add EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY to your .env file.');
}

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <Stack screenOptions={{ headerShown: false }} />
    </ClerkProvider>
  );
}

export function ErrorBoundary({ error }: ErrorBoundaryProps) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
        backgroundColor: '#081126',
      }}
    >
      <Text
        style={{
          color: '#fff9e3',
          fontSize: 20,
          fontWeight: '700',
          textAlign: 'center',
          marginBottom: 12,
        }}
      >
        App failed to start
      </Text>
      <Text
        style={{
          color: 'rgba(255,249,227,0.8)',
          fontSize: 14,
          textAlign: 'center',
          lineHeight: 20,
        }}
      >
        {error.message}
      </Text>
    </View>
  );
}
