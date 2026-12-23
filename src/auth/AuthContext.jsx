import { createContext, useContext, useState } from "react";
import {
  getLocalSession,
  loginLocalAccount,
  logoutLocalAccount,
  registerLocalAccount,
} from "./localAuth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(getLocalSession);

  const login = async (email, password) => setSession(await loginLocalAccount(email, password));
  const register = async (email, password) => setSession(await registerLocalAccount(email, password));
  const logout = () => {
    logoutLocalAccount();
    setSession(null);
  };

  return (
    <AuthContext.Provider value={{ session, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside AuthProvider.");
  return auth;
};
