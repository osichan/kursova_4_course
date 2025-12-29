const TOKEN_KEY = "auth_token";

export const getToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token: string): void => {
  if (typeof window === "undefined") {
    return;
  }
  localStorage.setItem(TOKEN_KEY, token);
  // Dispatch custom event to notify components about auth state change
  window.dispatchEvent(
    new CustomEvent("authStateChanged", { detail: { authenticated: true } })
  );
};

export const clearToken = (): void => {
  if (typeof window === "undefined") {
    return;
  }
  localStorage.removeItem(TOKEN_KEY);
  // Dispatch custom event to notify components about auth state change
  window.dispatchEvent(
    new CustomEvent("authStateChanged", { detail: { authenticated: false } })
  );
};
