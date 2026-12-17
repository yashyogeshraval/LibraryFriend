const AUTH_ERROR_MESSAGES = {
  "auth/invalid-email": "That doesn't look like a valid email address.",
  "auth/missing-email": "Enter your email address.",
  "auth/missing-password": "Enter your password.",
  "auth/weak-password": "Your password needs at least 6 characters.",
  "auth/email-already-in-use": "There's already an account with that email.",
  "auth/invalid-credential": "Wrong email or password.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/user-not-found": "Wrong email or password.",
  "auth/too-many-requests": "Too many attempts. Wait a moment and try again.",
  "auth/network-request-failed": "Check your connection and try again.",
};

export const getAuthErrorMessage = (error) =>
  AUTH_ERROR_MESSAGES[error?.code] ?? error?.message ?? "Something went wrong.";
