// Talks to the backend in /server. In development Vite forwards "/api" to
// http://localhost:4000 (see vite.config.js), so no CORS or cookie trouble.
// For a separate API address, set VITE_API_URL=https://api.example.com/api
const BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status = 0, fields = {}, code) {
    super(message);
    this.code = code;
    this.status = status;
    this.fields = fields || {};
  }
}

// The short-lived access token is kept in memory only (never localStorage).
// The long-lived refresh token is an httpOnly cookie the page cannot read.
let accessToken = null;
// Goes up on every real sign in, so a slower background refresh that started
// earlier cannot overwrite it.
let generation = 0;
export const setAccessToken = (token) => (accessToken = token);

async function request(path, { method = "GET", body, token } = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      credentials: "include",
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Cannot reach the server. Check your connection and try again.",
    );
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const fallback =
      res.status >= 500
        ? "The server is not responding. Please try again in a moment."
        : `Request failed (${res.status})`;
    throw new ApiError(
      data?.error || fallback,
      res.status,
      data?.fields,
      data?.code,
    );
  }
  return data;
}

// One refresh at a time, even if several calls fail together.
let refreshing = null;
export function refreshSession() {
  const started = generation;
  refreshing ??= request("/auth/refresh", { method: "POST" })
    .then((data) => {
      if (started !== generation) return null;
      accessToken = data.accessToken;
      return data.user;
    })
    .catch((error) => {
      if (started === generation) accessToken = null;
      if (error.status && error.status !== 401) throw error;
      return null; // not signed in (or server unreachable)
    })
    .finally(() => (refreshing = null));
  return refreshing;
}

// For signed-in calls: retries once with a fresh token if the old one ended.
export async function api(path, options = {}) {
  try {
    return await request(path, { ...options, token: accessToken });
  } catch (error) {
    if (error.status !== 401) throw error;
    if (!(await refreshSession())) throw error;
    return request(path, { ...options, token: accessToken });
  }
}

// For sign in / sign up style calls that return { user, accessToken }.
export async function authCall(path, body) {
  const data = await request(path, { method: "POST", body });
  if (data.accessToken) {
    accessToken = data.accessToken;
    generation++;
  }
  return data;
}

export const publicCall = (path, body, method = "POST") =>
  request(path, { method, body });
