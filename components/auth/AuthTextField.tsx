import { clsx } from 'clsx';
import { useState } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

type AuthTextFieldProps = TextInputProps & {
  error?: string;
  helper?: string;
  label: string;
  secureToggle?: boolean;
};

const AuthTextField = ({
  error,
  helper,
  label,
  secureToggle,
  secureTextEntry,
  ...props
}: AuthTextFieldProps) => {
  const [isSecure, setIsSecure] = useState(Boolean(secureTextEntry));

  return (
    <View className="auth-field">
      <Text className="auth-label">{label}</Text>

      <View
        className={clsx(
          'flex-row items-center rounded-2xl border bg-background px-4',
          error ? 'border-destructive' : 'border-border',
        )}
      >
        <TextInput
          className="flex-1 py-4 text-base font-sans-medium text-primary"
          placeholderTextColor="#6b6b6b"
          secureTextEntry={secureToggle ? isSecure : secureTextEntry}
          {...props}
        />

        {secureToggle ? (
          <Pressable onPress={() => setIsSecure((current) => !current)} hitSlop={8}>
            <Text className="text-sm font-sans-semibold text-muted-foreground">
              {isSecure ? 'Show' : 'Hide'}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {error ? <Text className="auth-error">{error}</Text> : null}
      {!error && helper ? <Text className="auth-helper">{helper}</Text> : null}
    </View>
  );
};

export default AuthTextField;
