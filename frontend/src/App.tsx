import "./App.css";
import Landing from "./pages/landing";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Login from "./components/login";
import Register from "./components/register";
import Authentication from "./pages/authentication";
import { AuthProvider } from "./contexts/AuthProvider";
import Home from "./pages/home";
import type { ReactNode } from "react";
import { useAuth } from "./contexts/AuthContext";
import Lobby from "./pages/lobby";
import Room from "./pages/room";

function GuestOnlyRoute({ children }: { children: ReactNode }) {
  const { userData } = useAuth();
  const hasToken = Boolean(localStorage.getItem("token"));

  if (userData || hasToken) {
    return <Navigate to="/home" replace />;
  }
  return <>{children}</>;
}

function App() {
  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route
              path="/authentication"
              element={
                <GuestOnlyRoute>
                  <Authentication />
                </GuestOnlyRoute>
              }
            />
            <Route path="/authentication" element={<Authentication />}>
              <Route index element={<Navigate to="login" replace />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
            </Route>
            <Route path="/home" element={<Home />} />
            <Route path="/lobby" element={<Lobby />}/>
            <Route path="/room/:roomId" element={<Room/>}/>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
