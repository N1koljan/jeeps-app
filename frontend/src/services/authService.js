import api from "./api";
import { saveSession } from "./session";

export const authService = {
  // Creates the account only. The user signs in afterwards.
  signUp: async (username, email, password) => {
    await api.post("/auth/signup", { username, email, password });
  },

  signIn: async (email, password) => {
    const { data } = await api.post("/auth/signin", { email, password });
    saveSession(data);
  },
};
