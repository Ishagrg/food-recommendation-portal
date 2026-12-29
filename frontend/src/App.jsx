import { Navigate, Route, Routes } from "react-router";
import RequireRole from "./components/RequireRole.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import RegisterPage from "./pages/auth/RegisterPage.jsx";
import TastePage from "./pages/user/TastePage.jsx";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<RequireRole role="user" />}>
          <Route path="/discover" element={<h1 className="p-8 text-5xl">For you</h1>} />
          <Route path="/tastes" element={<TastePage />} />
        </Route>

        <Route element={<RequireRole role="restaurant" />}>
          <Route path="/restaurant" element={<h1 className="p-8 text-5xl">Your dishes</h1>} />
          <Route path="/restaurant/profile" element={<h1 className="p-8 text-5xl">Your restaurant</h1>} />
        </Route>

        {/* The login page sends logged-in people to their own home page */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}
