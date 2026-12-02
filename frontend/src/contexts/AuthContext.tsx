import { createContext, useContext } from "react";

export interface User {
  name: string;
  username: string;
}

export interface AuthContextType {
  userData: User | null;
  authLoading: boolean;
  setUserData: React.Dispatch<React.SetStateAction<User | null>>;
  handleRegister: (
    name: string,
    username: string,
    password: string,
  ) => Promise<string | undefined>;
  handleLogin: (
    username: string,
    password: string
  ) => void;
  handleLogout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};