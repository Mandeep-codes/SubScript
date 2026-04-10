import { useClerk, useUser } from '@clerk/expo';
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import { styled } from 'nativewind';
import { Pressable, Text, View } from 'react-native';

const SafeAreaView = styled(RNSafeAreaView);

const Settings = () => {
  const { signOut } = useClerk();
  const { user } = useUser();

  const email = user?.primaryEmailAddress?.emailAddress || user?.emailAddresses[0]?.emailAddress;
  const displayName = user?.firstName || user?.fullName || 'Your account';

  return (
    <SafeAreaView className="flex-1 bg-background p-5">
      <View className="gap-5">
        <View>
          <Text className="text-3xl font-sans-bold text-primary">Settings</Text>
          <Text className="mt-2 text-base font-sans-medium text-muted-foreground">
            Manage your account access and keep this device secure.
          </Text>
        </View>

        <View className="rounded-3xl border border-border bg-card p-5">
          <Text className="text-xs font-sans-semibold uppercase tracking-[1px] text-muted-foreground">
            Signed in as
          </Text>
          <Text className="mt-3 text-2xl font-sans-bold text-primary">{displayName}</Text>
          {email ? (
            <Text className="mt-1 text-sm font-sans-medium text-muted-foreground">{email}</Text>
          ) : null}
        </View>

        <Pressable className="auth-button" onPress={() => signOut()}>
          <Text className="auth-button-text">Sign out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default Settings;
