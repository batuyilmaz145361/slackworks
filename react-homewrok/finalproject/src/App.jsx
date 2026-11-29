import React from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import DetailPage from "./pages/DetailPage";

function ProtectedRoutes() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  const handleSelectCoin = (coin) => {
    const id = coin?.uuid || coin?.id;
    if (id) {
      navigate(`/coin/${id}`, { state: { coin } });
    }
  };

  return (
    <Routes>
      <Route
        path="/"
        element={<DashboardPage onSelectCoin={handleSelectCoin} />}
      />
      <Route path="/coin/:id" element={<DetailPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ProtectedRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}