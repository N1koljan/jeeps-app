// The signed-in session, kept in localStorage.
const TOKEN_KEY = "token";
const USER_KEY = "user";
const listeners = new Set();

const notify = () => listeners.forEach((listener) => listener());

export const getToken = () => localStorage.getItem(TOKEN_KEY) || null;

export const getStoredUserText = () => localStorage.getItem(USER_KEY);

export const saveUser = ({ id, username, email }) => {
  localStorage.setItem(USER_KEY, JSON.stringify({ id, username, email }));
  notify();
};

export const saveSession = ({ token, ...user }) => {
  localStorage.setItem(TOKEN_KEY, token);
  saveUser(user);
};

export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  notify();
};

// Calls listener on every change, also from another tab.
export const subscribeToSession = (listener) => {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
};
