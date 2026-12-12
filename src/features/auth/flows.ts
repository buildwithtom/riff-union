export const screens = {
  login: "Log in",
  register: "Create account",
  forgot: "Forgot password",
  recover: "Reset password",
  verify: "Verify email",
  callback: "Google sign-in",
} as const;
export type Screen = keyof typeof screens;
export function callbackUrl(
  origin: string,
  screen: "verify" | "recover" | "callback",
) {
  return new URL("/auth/" + screen + "/", origin).href;
}
export function validEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
export function passwordIssue(password: string) {
  if (password.length < 12) return "Use at least 12 characters.";
  if (new TextEncoder().encode(password).length > 72)
    return "Use a password of 72 bytes or fewer.";
  return "";
}
export function emailProof(fragment: string) {
  const token = new URLSearchParams(fragment.replace(/^#/, "")).get(
    "token_hash",
  );
  return token && /^[a-zA-Z0-9_-]{16,256}$/.test(token) ? token : null;
}
export function authMessage(error: unknown) {
  const code =
    error && typeof error === "object" && "code" in error ? error.code : "";
  switch (code) {
    case "invalid_credentials":
      return "The email or password is incorrect.";
    case "email_not_confirmed":
      return "Verify your email before logging in.";
    case "weak_password":
      return "Choose a stronger password.";
    case "same_password":
      return "Choose a different password.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many requests. Wait a moment and try again.";
    case "otp_expired":
    case "flow_state_expired":
    case "bad_code_verifier":
      return "This link expired or has already been used. Start again.";
    default:
      return "The request could not be completed. Check your connection and try again.";
  }
}
