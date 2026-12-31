const SESSION_KEY = "digitalinapp_admin_session";
export const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

export function getAdminSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.token) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setAdminSession({ token, expiresAt, user }) {
  const session = {
    token,
    expiresAt: expiresAt || Date.now() + 8 * 60 * 60 * 1000,
    user: user || null,
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  // Clean up any legacy insecure localStorage key
  localStorage.removeItem("digitalinapp_admin_token");
  return session;
}

export function clearAdminSession() {
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem("digitalinapp_admin_token");
}

export function isSessionValid() {
  const session = getAdminSession();
  if (!session) return false;
  if (typeof session.token !== "string" || session.token.split(".").length !== 3) {
    return false;
  }
  if (!session.expiresAt || Date.now() >= Number(session.expiresAt)) {
    clearAdminSession();
    return false;
  }
  return true;
}

export function getAuthHeaders() {
  const session = getAdminSession();
  if (!session?.token) return {};
  return { Authorization: `Bearer ${session.token}` };
}
