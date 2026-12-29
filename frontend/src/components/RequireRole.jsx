import { Navigate, Outlet } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import Layout from "./Layout.jsx";
import { Loading } from "./ui.jsx";

export const homePage = { user: "/discover", restaurant: "/restaurant" };

// Shows the pages inside it only to the right role.
// This is for a good experience. The real protection is in the backend.
export default function RequireRole({ role }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) return <Navigate to={homePage[user.role]} replace />;
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}
