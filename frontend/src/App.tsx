import "./App.css";
import Landing from "./pages/landing";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import Login from "./components/login";
import Register from "./components/register";
import Authentication from "./pages/authentication";
import { AuthProvider } from "./contexts/AuthProvider";
import Home from "./pages/home";

function App() {
  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/authentication" element={<Authentication />}>
              <Route index element={<Navigate to="login" replace />} />
              <Route path="login" element={<Login />} />
              <Route path="register" element={<Register />} />
            </Route>
            <Route path= "/home" element={<Home />}/>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}

export default App;
