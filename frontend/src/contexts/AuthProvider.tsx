import axios from "axios";
import { useState, type ReactNode } from "react";
import httpStatus from "http-status";
import { AuthContext, type AuthContextType, type User } from "./AuthContext";

const client = axios.create({
  baseURL: "http://localhost:8000/api/v1/users",
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [userData, setUserData] = useState<User | null>(null);

  const handleRegister = async (
    name: string,
    username: string,
    password: string,
  ) => {
    try {
      const request = await client.post("/register", {
        name,
        username,
        password,
      });
      if (request.status === httpStatus.CREATED) {
        return request.data.message;
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  };

  const handleLogin = async (username: string, password: string) => {
    try {
      const request = await client.post("/login", {
        username,
        password,
      });
      if (request.status === httpStatus.OK) {
        localStorage.setItem("token", request.data.token);
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  };

  const value: AuthContextType = {
    userData,
    setUserData,
    handleRegister,
    handleLogin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
