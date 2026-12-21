import process from "node:process";

export const DEFAULT_ALLOWED_MICROSOFT_ACCOUNT_EMAIL = "harshbanna4547@gmail.com";

export function getAllowedMicrosoftAccountEmail(env = process.env) {
  return String(env.PORTAL_ALLOWED_ACCOUNT_EMAIL || DEFAULT_ALLOWED_MICROSOFT_ACCOUNT_EMAIL).trim().toLowerCase();
}

export async function verifyMicrosoftAccountAccessToken({
  accessToken,
  allowedEmail,
  fetchImpl = globalThis.fetch
}) {
  const token = String(accessToken || "").trim();
  const allowed = String(allowedEmail || "").trim().toLowerCase();
  if (!token) {
    const error = new Error("Microsoft account login required.");
    error.status = 401;
    throw error;
  }
  if (!allowed) {
    const error = new Error("Portal Microsoft account allowlist is not configured.");
    error.status = 503;
    throw error;
  }

  const response = await fetchImpl("https://graph.microsoft.com/v1.0/me", {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) {
    const error = new Error("Microsoft account token was rejected.");
    error.status = response.status === 401 || response.status === 403 ? 401 : 502;
    throw error;
  }

  const profile = await response.json();
  const accountEmail = String(profile.mail || profile.userPrincipalName || "").trim().toLowerCase();
  if (!accountEmail || accountEmail !== allowed) {
    const error = new Error("This Microsoft account is not authorized for this portal.");
    error.status = 403;
    throw error;
  }

  return {
    email: accountEmail,
    name: String(profile.displayName || profile.mail || accountEmail).trim()
  };
}
