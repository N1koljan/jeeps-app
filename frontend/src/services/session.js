// The signed-in session, { token, user }, kept in localStorage as one item so
// the token and the user always belong together, also when another tab signs in.
const STORAGE_KEY = "session";

const readStored = () => {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return session?.token && session.user ? session : null;
  } catch {
    return null;
  }
};

// What this tab shows and sends. It changes together with the page, so a form of
// one account is never sent with the token of another.
let current = readStored();
const listeners = new Set();

const setCurrent = (session) => {
  current = session;
  listeners.forEach((listener) => listener());
};

const refresh = () => setCurrent(readStored());

// Another tab signed in or out, or the browser restored this page.
window.addEventListener("storage", refresh);
window.addEventListener("pageshow", (event) => event.persisted && refresh());

// These held the session before.
localStorage.removeItem("token");
localStorage.removeItem("user");

const store = (session) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  setCurrent(session);
};

export const getSession = () => current;

export const getToken = () => current?.token ?? null;

export const saveSession = ({ token, id, username, email }) =>
  store({ token, user: { id, username, email } });

// Updates the user of the session. Ignored when another account signed in
// since the data was requested.
export const saveUser = ({ id, username, email }) => {
  const stored = readStored();
  if (stored?.user.id === id && current?.user.id === id) {
    store({ ...stored, user: { id, username, email } });
  }
};

// Ends the session of this token. A newer session stays.
export const endSession = (token) => {
  if (readStored()?.token === token) {
    localStorage.removeItem(STORAGE_KEY);
  }
  refresh();
};

export const subscribeToSession = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
