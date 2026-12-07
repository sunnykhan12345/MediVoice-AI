const DEFAULT_API_URL = "http://localhost:5000/v1";
const DEFAULT_WS_URL = "ws://localhost:5000/v1";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;
export const WS_BASE_URL =
  process.env.NEXT_PUBLIC_WS_URL || DEFAULT_WS_URL;

const TOKEN_KEY = "medivoice_access_token";
const PROFILE_KEY = "medivoice_active_profile_id";

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

export function getStoredProfileId() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(PROFILE_KEY);
}

export function setStoredProfileId(profileId) {
  if (typeof window === "undefined") return;
  if (profileId) window.localStorage.setItem(PROFILE_KEY, profileId);
  else window.localStorage.removeItem(PROFILE_KEY);
}

export function clearAuthStorage() {
  setStoredToken(null);
  setStoredProfileId(null);
}

export async function apiRequest(path, options = {}) {
  const {
    method = "GET",
    body = undefined,
    headers = {},
    token = getStoredToken(),
    profileId = getStoredProfileId(),
    isMultipart = false,
  } = options;

  const finalHeaders = { ...headers };
  if (token) finalHeaders.Authorization = `Bearer ${token}`;
  if (profileId) finalHeaders["X-Profile-Id"] = profileId;
  if (!isMultipart && body !== undefined && !finalHeaders["Content-Type"]) {
    finalHeaders["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: finalHeaders,
    body:
      body === undefined
        ? undefined
        : isMultipart
          ? body
          : JSON.stringify(body),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(payload.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = payload.details;
    throw err;
  }

  return payload;
}
