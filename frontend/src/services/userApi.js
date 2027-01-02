import api from "./api";
import { endSession, getToken, saveUser } from "./session";

export const getUserProfile = async () => {
  const { data } = await api.get("/user/profile");
  saveUser(data);
  return data;
};

// The token stays valid after an email change, so only the stored user changes.
export const updateUserProfile = async (changes) => {
  const { data } = await api.put("/user/profile", changes);
  saveUser(data);
  return data;
};

// The server keeps no sessions, so the local one ends even if the call fails.
export const logoutUser = async () => {
  const token = getToken();
  try {
    await api.post("/user/logout");
  } catch {
    // Nothing to undo on the server.
  } finally {
    endSession(token);
  }
};

export const deactivateAccount = async () => {
  const token = getToken();
  await api.delete("/user/account");
  endSession(token);
};
