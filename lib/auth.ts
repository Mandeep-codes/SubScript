import { isClerkAPIResponseError } from '@clerk/expo';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (value: string) => value.trim().toLowerCase();

export const validateEmail = (value: string) => {
  if (!value.trim()) {
    return 'Enter your email address.';
  }

  if (!emailPattern.test(normalizeEmail(value))) {
    return 'Enter a valid email address.';
  }

  return '';
};

export const validatePassword = (value: string) => {
  if (!value) {
    return 'Enter your password.';
  }

  if (value.length < 8) {
    return 'Use at least 8 characters.';
  }

  return '';
};

export const validateConfirmationPassword = (password: string, confirmation: string) => {
  if (!confirmation) {
    return 'Confirm your password.';
  }

  if (password !== confirmation) {
    return 'Passwords do not match.';
  }

  return '';
};

export const validateVerificationCode = (value: string) => {
  if (!value.trim()) {
    return 'Enter the verification code.';
  }

  if (value.trim().length < 6) {
    return 'Enter the full verification code.';
  }

  return '';
};

export const getClerkErrorMessage = (
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
) => {
  if (isClerkAPIResponseError(error) && error.errors.length > 0) {
    return error.errors[0]?.longMessage || error.errors[0]?.message || fallback;
  }

  if (error instanceof Error) {
    return error.message || fallback;
  }

  return fallback;
};
