import { safeGet, safeSet, safeRemove } from "./safeStorage";

const SESSION_KEY = "morocco_ai_session";

export const getSession = () => {
  return safeGet(SESSION_KEY, null);
};

export const loginSession = ({ email, name }) => {
  const existing = getSession();
  const session = {
    id: existing?.id || Date.now().toString(),
    email: email || existing?.email || "",
    name: name || email?.split("@")[0] || "Traveler",
    profileImage: existing?.profileImage || null,
    createdAt: existing?.createdAt || new Date().toISOString(),
  };
  safeSet(SESSION_KEY, session);
  window.dispatchEvent(new CustomEvent("amudux:session:changed"));
  return session;
};

/**
 * Update session fields without replacing the whole session.
 * Useful for profile image, name changes, etc.
 */
export const updateSession = (updates) => {
  const session = getSession();
  if (!session) return null;

  const next = {
    ...session,
    ...(updates || {}),
    updatedAt: new Date().toISOString(),
  };
  safeSet(SESSION_KEY, next);
  window.dispatchEvent(new CustomEvent("amudux:session:changed"));
  return next;
};

export const logoutSession = () => {
  safeRemove(SESSION_KEY);
  window.dispatchEvent(new CustomEvent("amudux:session:changed"));
};
