import AuthScreen from '@/components/auth/AuthScreen';
import AuthTextField from '@/components/auth/AuthTextField';
import StatusScreen from '@/components/StatusScreen';
import { getClerkErrorMessage, normalizeEmail, validateEmail, validatePassword, validateVerificationCode } from '@/lib/auth';
import { useAuth } from '@clerk/expo';
import { useSignIn } from '@clerk/expo/legacy';
import { Link, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

type SignInFieldErrors = {
  emailAddress?: string;
  password?: string;
  code?: string;
};

const SignIn = () => {
  const { isLoaded } = useAuth();
  const { signIn, isLoaded: isSignInLoaded } = useSignIn();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState<SignInFieldErrors>({});
  const [generalError, setGeneralError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResendingCode, setIsResendingCode] = useState(false);

  const requiresClientTrust = useMemo(
    () => Boolean(isLoaded && isSignInLoaded && signIn?.status === 'needs_client_trust'),
    [isLoaded, isSignInLoaded, signIn?.status],
  );

  const clearMessages = () => {
    setGeneralError('');
    setInfoMessage('');
  };

  const finalizeSignIn = async () => {
    if (!signIn) {
      setGeneralError('Authentication is still loading. Please try again.');
      return false;
    }

    const { error } = await signIn.__internal_future.finalize();

    if (error) {
      setGeneralError(getClerkErrorMessage(error, 'We could not finish signing you in.'));
      return false;
    }

    router.replace('/(tabs)');
    return true;
  };

  const handleSubmit = async () => {
    if (!isLoaded || !isSignInLoaded || !signIn) {
      return;
    }

    const nextFieldErrors: SignInFieldErrors = {
      emailAddress: validateEmail(emailAddress) || undefined,
      password: validatePassword(password) || undefined,
    };

    setFieldErrors(nextFieldErrors);
    clearMessages();

    if (nextFieldErrors.emailAddress || nextFieldErrors.password) {
      return;
    }

    setIsSubmitting(true);

    try {
      const normalizedEmail = normalizeEmail(emailAddress);
      const { error } = await signIn.__internal_future.password({
        emailAddress: normalizedEmail,
        password,
      });

      if (error) {
        setGeneralError(getClerkErrorMessage(error, 'We could not sign you in with those details.'));
        return;
      }

      if (signIn.status === 'complete') {
        await finalizeSignIn();
        return;
      }

      if (signIn.status === 'needs_client_trust') {
        const sendCodeResult = await signIn.__internal_future.mfa.sendEmailCode();

        if (sendCodeResult.error) {
          setGeneralError(
            getClerkErrorMessage(sendCodeResult.error, 'We could not send a verification code.'),
          );
          return;
        }

        setInfoMessage(`A verification code was sent to ${normalizedEmail}.`);
        return;
      }

      setGeneralError('We could not finish signing you in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerify = async () => {
    if (!isLoaded || !isSignInLoaded || !signIn) {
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
      const { error } = await signIn.__internal_future.mfa.verifyEmailCode({ code: code.trim() });

      if (error) {
        setGeneralError(getClerkErrorMessage(error, 'That code did not work. Please try again.'));
        return;
      }

      if (signIn.status === 'complete') {
        await finalizeSignIn();
        return;
      }

      setGeneralError('We could not verify that code. Request a new one and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (!isLoaded || !isSignInLoaded || !signIn) {
      return;
    }

    clearMessages();
    setIsResendingCode(true);

    try {
      const { error } = await signIn.__internal_future.mfa.sendEmailCode();

      if (error) {
        setGeneralError(getClerkErrorMessage(error, 'We could not send a new code right now.'));
        return;
      }

      setInfoMessage(`A fresh verification code was sent to ${normalizeEmail(emailAddress)}.`);
    } finally {
      setIsResendingCode(false);
    }
  };

  const handleStartOver = async () => {
    if (!isLoaded || !isSignInLoaded || !signIn) {
      return;
    }

    await signIn.__internal_future.reset();
    setCode('');
    setFieldErrors({});
    clearMessages();
  };

  const footer = (
    <View className="auth-link-row">
      <Text className="auth-link-copy">New here?</Text>
      <Link href="/(auth)/sign-up">
        <Text className="auth-link">Create your account</Text>
      </Link>
    </View>
  );

  if (!isLoaded || !isSignInLoaded) {
    return (
      <StatusScreen
        message="Loading secure sign in"
        detail="If this does not move, enable Native API for the app in Clerk."
      />
    );
  }

  if (requiresClientTrust) {
    return (
      <AuthScreen
        title="Confirm it’s you"
        subtitle="One more check keeps your subscription data and payment history protected."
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
            <Text className="auth-button-text">{isSubmitting ? 'Checking…' : 'Verify and continue'}</Text>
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
      title="Welcome back"
      subtitle="Sign in to stay ahead of renewals, trials, and surprise charges."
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
          placeholder="Enter your password"
          secureTextEntry
          secureToggle
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="password"
          textContentType="password"
        />

        {generalError ? <Text className="auth-error">{generalError}</Text> : null}

        <Pressable
          className={`auth-button ${isSubmitting ? 'auth-button-disabled' : ''}`}
          disabled={isSubmitting}
          onPress={handleSubmit}
        >
          <Text className="auth-button-text">{isSubmitting ? 'Signing in…' : 'Continue'}</Text>
        </Pressable>

        <View className="auth-divider-row">
          <View className="auth-divider-line" />
          <Text className="auth-divider-text">Protected account access</Text>
          <View className="auth-divider-line" />
        </View>

        <Text className="auth-helper">
          Your account keeps renewal activity, payment details, and alerts in one secure place.
        </Text>
      </View>
    </AuthScreen>
  );
};

export default SignIn;
