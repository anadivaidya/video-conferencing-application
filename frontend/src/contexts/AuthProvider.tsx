import axios from "axios";
import { useEffect, useState, type ReactNode } from "react";
import httpStatus from "http-status";
import { AuthContext, type AuthContextType, type User } from "./AuthContext";

const client = axios.create({
  baseURL: "http://localhost:8000/api/v1/users",
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token){
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
})

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [userData, setUserData] = useState<User | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    client.get("/get-all-activity").catch((error) => {
      if (error.response?.status === httpStatus.UNAUTHORIZED){
        localStorage.removeItem("token");
        setUserData(null);
      }
    })
  }, [])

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
        if (request.data.user){
          setUserData(request.data.user);
        }
      }
    } catch (error) {
      console.log(error);
      throw error;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token")
    setUserData(null);
  }

  const value: AuthContextType = {
    userData,
    setUserData,
    handleRegister,
    handleLogin,
    handleLogout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
