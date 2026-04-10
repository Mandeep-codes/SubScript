import AuthScreen from '@/components/auth/AuthScreen';
import AuthTextField from '@/components/auth/AuthTextField';
import StatusScreen from '@/components/StatusScreen';
import {
  getClerkErrorMessage,
  normalizeEmail,
  validateConfirmationPassword,
  validateEmail,
  validatePassword,
  validateVerificationCode,
} from '@/lib/auth';
import { useAuth } from '@clerk/expo';
import { useSignUp } from '@clerk/expo/legacy';
import { Link, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

type SignUpFieldErrors = {
  emailAddress?: string;
  password?: string;
  confirmPassword?: string;
  code?: string;
};

const SignUp = () => {
  const { isLoaded } = useAuth();
  const { signUp, isLoaded: isSignUpLoaded } = useSignUp();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [code, setCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState<SignUpFieldErrors>({});
  const [generalError, setGeneralError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResendingCode, setIsResendingCode] = useState(false);

  const isVerificationStep = useMemo(() => {
    if (!isLoaded || !isSignUpLoaded || !signUp) {
      return false;
    }

    return (
      signUp.status === 'missing_requirements' &&
      signUp.unverifiedFields.includes('email_address') &&
      signUp.missingFields.length === 0
    );
  }, [isLoaded, isSignUpLoaded, signUp, signUp?.missingFields, signUp?.status, signUp?.unverifiedFields]);

  const clearMessages = () => {
    setGeneralError('');
    setInfoMessage('');
  };

  const completeSignUp = async () => {
    if (!signUp) {
      setGeneralError('Authentication is still loading. Please try again.');
      return false;
    }

    const { error } = await signUp.__internal_future.finalize();

    if (error) {
      setGeneralError(getClerkErrorMessage(error, 'We could not complete your account setup.'));
      return false;
    }

    router.replace('/(tabs)');
    return true;
  };

  const handleSubmit = async () => {
    if (!isLoaded || !isSignUpLoaded || !signUp) {
      return;
    }

    const nextFieldErrors: SignUpFieldErrors = {
      emailAddress: validateEmail(emailAddress) || undefined,
      password: validatePassword(password) || undefined,
      confirmPassword: validateConfirmationPassword(password, confirmPassword) || undefined,
    };

    setFieldErrors(nextFieldErrors);
    clearMessages();

    if (nextFieldErrors.emailAddress || nextFieldErrors.password || nextFieldErrors.confirmPassword) {
      return;
    }

    setIsSubmitting(true);

    try {
      const normalizedEmail = normalizeEmail(emailAddress);
      const { error } = await signUp.__internal_future.password({
        emailAddress: normalizedEmail,
        password,
      });

      if (error) {
        setGeneralError(getClerkErrorMessage(error, 'We could not create your account.'));
        return;
      }

      const sendCodeResult = await signUp.__internal_future.verifications.sendEmailCode();

      if (sendCodeResult.error) {
        setGeneralError(
          getClerkErrorMessage(sendCodeResult.error, 'We could not send your verification code.'),
        );
        return;
      }

      setInfoMessage(`We sent a verification code to ${normalizedEmail}.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerify = async () => {
    if (!isLoaded || !isSignUpLoaded || !signUp) {
      return;
    }

    const codeError = validateVerificationCode(code) || undefined;
    setFieldErrors((current) => ({ ...current, code: codeError }));
    clearMessages();

    if (codeError) {
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await signUp.__internal_future.verifications.verifyEmailCode({
        code: code.trim(),
      });

      if (error) {
        setGeneralError(getClerkErrorMessage(error, 'That code did not work. Please try again.'));
        return;
      }

      if (signUp.status === 'complete') {
        await completeSignUp();
        return;
      }

      setGeneralError('We could not verify that code. Request a new one and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (!isLoaded || !isSignUpLoaded || !signUp) {
      return;
    }

    clearMessages();
    setIsResendingCode(true);

    try {
      const { error } = await signUp.__internal_future.verifications.sendEmailCode();

      if (error) {
        setGeneralError(getClerkErrorMessage(error, 'We could not send another code right now.'));
        return;
      }

      setInfoMessage(`A fresh verification code was sent to ${normalizeEmail(emailAddress)}.`);
    } finally {
      setIsResendingCode(false);
    }
  };

  const handleStartOver = async () => {
    if (!isLoaded || !isSignUpLoaded || !signUp) {
      return;
    }

    await signUp.__internal_future.reset();
    setCode('');
    setFieldErrors({});
    clearMessages();
  };

  const footer = (
    <View className="auth-link-row">
      <Text className="auth-link-copy">Already have an account?</Text>
      <Link href="/(auth)/sign-in">
        <Text className="auth-link">Sign in</Text>
      </Link>
    </View>
  );

  if (!isLoaded || !isSignUpLoaded) {
    return (
      <StatusScreen
        message="Preparing your account setup"
        detail="If this does not move, enable Native API for the app in Clerk."
      />
    );
  }

  if (isVerificationStep) {
    return (
      <AuthScreen
        title="Check your inbox"
        subtitle="Verify your email to unlock reminders, spending snapshots, and renewal control."
        footer={footer}
      >
        <View className="auth-form">
          <AuthTextField
            label="Verification code"
            value={code}
            onChangeText={(value) => {
              setCode(value);
              setFieldErrors((current) => ({ ...current, code: undefined }));
              clearMessages();
            }}
            error={fieldErrors.code}
            placeholder="Enter the 6-digit code"
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="one-time-code"
          />

          {infoMessage ? <Text className="auth-helper">{infoMessage}</Text> : null}
          {generalError ? <Text className="auth-error">{generalError}</Text> : null}

          <Pressable
            className={`auth-button ${isSubmitting ? 'auth-button-disabled' : ''}`}
            disabled={isSubmitting}
            onPress={handleVerify}
          >
            <Text className="auth-button-text">{isSubmitting ? 'Checking…' : 'Verify email'}</Text>
          </Pressable>

          <Pressable
            className={`auth-secondary-button ${isResendingCode ? 'opacity-60' : ''}`}
            disabled={isResendingCode}
            onPress={handleResendCode}
          >
            <Text className="auth-secondary-button-text">
              {isResendingCode ? 'Sending…' : 'Send a new code'}
            </Text>
          </Pressable>

          <Pressable className="items-center py-2" onPress={handleStartOver}>
            <Text className="text-sm font-sans-semibold text-primary">Use a different email</Text>
          </Pressable>
        </View>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Create your account"
      subtitle="Build one trusted home for bills, trial reminders, and recurring spend."
      footer={footer}
    >
      <View className="auth-form">
        <AuthTextField
          label="Email address"
          value={emailAddress}
          onChangeText={(value) => {
            setEmailAddress(value);
            setFieldErrors((current) => ({ ...current, emailAddress: undefined }));
            clearMessages();
          }}
          error={fieldErrors.emailAddress}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
        />

        <AuthTextField
          label="Password"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setFieldErrors((current) => ({ ...current, password: undefined }));
            clearMessages();
          }}
          error={fieldErrors.password}
          helper="Use at least 8 characters."
          placeholder="Create a strong password"
          secureTextEntry
          secureToggle
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
        />

        <AuthTextField
          label="Confirm password"
          value={confirmPassword}
          onChangeText={(value) => {
            setConfirmPassword(value);
            setFieldErrors((current) => ({ ...current, confirmPassword: undefined }));
            clearMessages();
          }}
          error={fieldErrors.confirmPassword}
          placeholder="Re-enter your password"
          secureTextEntry
          secureToggle
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
        />

        {generalError ? <Text className="auth-error">{generalError}</Text> : null}

        <Pressable
          className={`auth-button ${isSubmitting ? 'auth-button-disabled' : ''}`}
          disabled={isSubmitting}
          onPress={handleSubmit}
        >
          <Text className="auth-button-text">
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </Text>
        </Pressable>

        <View className="auth-divider-row">
          <View className="auth-divider-line" />
          <Text className="auth-divider-text">Trusted onboarding</Text>
          <View className="auth-divider-line" />
        </View>

        <Text className="auth-helper">
          You will verify your email before entering the app, so your billing history stays protected.
        </Text>

        <View nativeID="clerk-captcha" />
      </View>
    </AuthScreen>
  );
};

export default SignUp;
