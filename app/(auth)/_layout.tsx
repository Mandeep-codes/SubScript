import { useAuth } from '@clerk/expo';
import StatusScreen from '@/components/StatusScreen';
import { Redirect, Stack } from 'expo-router';

export default function AuthLayout() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <StatusScreen
        message="Loading secure sign in"
        detail="If this hangs, confirm Native API is enabled in your Clerk dashboard."
      />
    );
  }

  if (isSignedIn) {
    return <Redirect href="/(tabs)" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
