import { Navigate, Route, Routes } from "react-router";
import RequireRole from "./components/RequireRole.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import LoginPage from "./pages/auth/LoginPage.jsx";
import RegisterPage from "./pages/auth/RegisterPage.jsx";
import DashboardPage from "./pages/restaurant/DashboardPage.jsx";
import DishFormPage from "./pages/restaurant/DishFormPage.jsx";
import ProfilePage from "./pages/restaurant/ProfilePage.jsx";
import DiscoverPage from "./pages/user/DiscoverPage.jsx";
import DishPage from "./pages/user/DishPage.jsx";
import FavouritesPage from "./pages/user/FavouritesPage.jsx";
import TastePage from "./pages/user/TastePage.jsx";

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<RequireRole role="user" />}>
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/favourites" element={<FavouritesPage />} />
          <Route path="/dishes/:dishId" element={<DishPage />} />
          <Route path="/tastes" element={<TastePage />} />
        </Route>

        <Route element={<RequireRole role="restaurant" />}>
          <Route path="/restaurant" element={<DashboardPage />} />
          <Route path="/restaurant/profile" element={<ProfilePage />} />
          <Route path="/restaurant/dishes/new" element={<DishFormPage key="new" />} />
          <Route path="/restaurant/dishes/:dishId" element={<DishFormPage key="edit" />} />
        </Route>

        {/* The login page sends logged-in people to their own home page */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}
