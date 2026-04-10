import { useAuth } from '@clerk/expo';
import StatusScreen from '@/components/StatusScreen';
import { Redirect } from 'expo-router';

export default function Index() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <StatusScreen message="Loading your workspace" detail="Preparing secure access." />;
  }

  return <Redirect href={isSignedIn ? '/(tabs)' : '/(auth)/sign-in'} />;
}
