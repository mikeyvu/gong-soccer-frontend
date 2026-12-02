// Remembers, across the redirect to /auth, that the user was signed out because their session expired.
const SESSION_EXPIRED_KEY = "gong_session_expired";

export function markSessionExpired(): void {
  try {
    sessionStorage.setItem(SESSION_EXPIRED_KEY, "1");
  } catch {
    // Storage blocked: the user still lands on the login screen, just without the message.
  }
}

/** True once after markSessionExpired; clears the flag. */
export function consumeSessionExpired(): boolean {
  try {
    const expired = sessionStorage.getItem(SESSION_EXPIRED_KEY) === "1";
    sessionStorage.removeItem(SESSION_EXPIRED_KEY);
    return expired;
  } catch {
    return false;
  }
}
