import { useSyncExternalStore } from "react";
import { getSession, subscribeToSession } from "../services/session";

// Data and forms of an account belong in a component with userId as its key, so
// they are thrown away when another account signs in, also from another tab.
export const useSession = () => {
  const session = useSyncExternalStore(subscribeToSession, getSession);
  return { isSignedIn: session !== null, userId: session?.user.id };
};
