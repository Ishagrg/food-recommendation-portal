import { createContext, useContext, useEffect, useState } from "react";
import api, { getToken, removeToken, saveToken } from "../api/client.js";
import { forgetLocation } from "../location.js";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  // After a page reload: use the saved token to find out who is logged in.
  useEffect(() => {
    if (!getToken()) return;
    api
      .get("/auth/me")
      .then((response) => setUser(response.data.user))
      .catch(() => {}) // not logged in: the pages below send the visitor to /login
      .finally(() => setLoading(false));
  }, []);

  async function start(path, details) {
    const { data } = await api.post(path, details);
    saveToken(data.token);
    setUser(data.user);
    return data.user;
  }

  function logout() {
    removeToken();
    forgetLocation();
    setUser(null);
  }

  const value = {
    user,
    setUser,
    loading,
    login: (details) => start("/auth/login", details),
    register: (details) => start("/auth/register", details),
    logout,
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}
