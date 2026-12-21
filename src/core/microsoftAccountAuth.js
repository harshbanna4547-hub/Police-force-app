import {
  AZURE_CLIENT_ID,
  buildMicrosoftAuthorizeUrl,
  generateCodeChallenge,
  generateCodeVerifier,
  MS_TOKEN_URL,
  PKCE_PENDING_STORAGE_KEY,
  PKCE_VERIFIER_STORAGE_KEY
} from "../modules/17_dev_services/pkceAuth.js";

export const PORTAL_AUTH_SESSION_KEY = "police_portal_microsoft_auth";
export const PORTAL_ALLOWED_ACCOUNT_EMAIL = String(
  import.meta.env.VITE_PORTAL_ALLOWED_ACCOUNT_EMAIL || "harshbanna4547@gmail.com"
).trim().toLowerCase();
export const PORTAL_LOGIN_SCOPES = "openid profile email offline_access Files.ReadWrite User.Read";

const inFlightLogins = new Map();

function readSessionStorage(key) {
  try {
    return window.sessionStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function writeSessionStorage(key, value) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Session storage can be unavailable in hardened browsers.
  }
}

function removeSessionStorage(key) {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    // Session storage can be unavailable in hardened browsers.
  }
}

export function readPortalAuthSession() {
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(PORTAL_AUTH_SESSION_KEY) || "null");
    if (!parsed?.accessToken || !parsed?.account?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePortalAuthSession(session) {
  try {
    window.sessionStorage.setItem(PORTAL_AUTH_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Authentication remains available for this page when session storage is blocked.
  }
}

export function clearPortalAuthSession() {
  removeSessionStorage(PORTAL_AUTH_SESSION_KEY);
  removeSessionStorage(PKCE_VERIFIER_STORAGE_KEY);
  removeSessionStorage(PKCE_PENDING_STORAGE_KEY);
}

export function getPortalMicrosoftAccessToken() {
  return readPortalAuthSession()?.accessToken || "";
}

export async function startPortalMicrosoftLogin() {
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = await generateCodeChallenge(codeVerifier);
  writeSessionStorage(PKCE_VERIFIER_STORAGE_KEY, codeVerifier);
  writeSessionStorage(PKCE_PENDING_STORAGE_KEY, "portal-login");
  const redirectUri = window.location.origin;
  window.location.assign(buildMicrosoftAuthorizeUrl({
    clientId: AZURE_CLIENT_ID,
    redirectUri,
    codeChallenge,
    scope: PORTAL_LOGIN_SCOPES
  }));
}

export async function exchangePortalMicrosoftLoginCode(code, codeVerifier) {
  const cacheKey = `${code}:${codeVerifier}`;
  if (inFlightLogins.has(cacheKey)) return inFlightLogins.get(cacheKey);

  const exchangePromise = (async () => {
    const body = new URLSearchParams({
      client_id: AZURE_CLIENT_ID,
      grant_type: "authorization_code",
      code,
      redirect_uri: window.location.origin,
      code_verifier: codeVerifier,
      scope: PORTAL_LOGIN_SCOPES
    });
    const response = await fetch(MS_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString()
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.access_token) {
      throw new Error(data.error_description || data.error || "Microsoft login could not be completed.");
    }
    return data;
  })();

  inFlightLogins.set(cacheKey, exchangePromise);
  try {
    return await exchangePromise;
  } finally {
    inFlightLogins.delete(cacheKey);
  }
}

export async function verifyPortalMicrosoftLogin(accessToken) {
  const response = await fetch("/api/onedrive-sync?action=verify_login", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.authorized) {
    throw new Error(data.error || "Microsoft account is not authorized.");
  }

  async function storePortalRefreshToken(accessToken, refreshToken) {
    if (!refreshToken) return false;
    const response = await fetch("/api/onedrive-sync?action=store_refresh_token", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ refresh_token: refreshToken })
    });
    if (response.status === 404 || response.status === 503) return false;
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "OneDrive refresh token could not be stored.");
    return true;
  }
  return data.account;
}

export async function completePortalMicrosoftLogin(code) {
  const codeVerifier = readSessionStorage(PKCE_VERIFIER_STORAGE_KEY);
  if (!codeVerifier) throw new Error("Microsoft login session expired. Please try again.");
  const tokenResult = await exchangePortalMicrosoftLoginCode(code, codeVerifier);
  const accessToken = tokenResult.access_token;
  const account = await verifyPortalMicrosoftLogin(accessToken);
  await storePortalRefreshToken(accessToken, tokenResult.refresh_token);
  const session = { accessToken, account };
  savePortalAuthSession(session);
  clearPortalAuthSession();
  savePortalAuthSession(session);
  return session;
}
