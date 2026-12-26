import { useMemo, useSyncExternalStore } from "react";
import {
  getStoredUserText,
  getToken,
  subscribeToSession,
} from "../services/session";

const parseUser = (text) => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const useSession = () => {
  const token = useSyncExternalStore(subscribeToSession, getToken);
  const userText = useSyncExternalStore(subscribeToSession, getStoredUserText);
  const user = useMemo(() => parseUser(userText), [userText]);
  return { isSignedIn: Boolean(token), user: token ? user : null };
};
