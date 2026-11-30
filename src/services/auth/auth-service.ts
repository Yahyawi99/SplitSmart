import {
  emailOtp,
  requestPasswordReset,
  resetPassword,
  signIn,
  signOut,
  signUp,
  updateUser,
} from "@/lib/auth-client";

export function signInWithEmail(...args: Parameters<typeof signIn.email>) {
  return signIn.email(...args);
}

export function signInWithSocialProvider(
  ...args: Parameters<typeof signIn.social>
) {
  return signIn.social(...args);
}

export function signInAnonymously() {
  return signIn.anonymous();
}

export function registerWithEmail(...args: Parameters<typeof signUp.email>) {
  return signUp.email(...args);
}

export function sendVerificationCode(
  ...args: Parameters<typeof emailOtp.sendVerificationOtp>
) {
  return emailOtp.sendVerificationOtp(...args);
}

export function verifyEmailCode(
  ...args: Parameters<typeof emailOtp.verifyEmail>
) {
  return emailOtp.verifyEmail(...args);
}

export function sendPasswordResetLink(
  ...args: Parameters<typeof requestPasswordReset>
) {
  return requestPasswordReset(...args);
}

export function updatePassword(...args: Parameters<typeof resetPassword>) {
  return resetPassword(...args);
}

export function signOutUser() {
  return signOut();
}

export function updateUserProfile(
  ...args: Parameters<typeof updateUser>
) {
  return updateUser(...args);
}
