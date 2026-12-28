import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const AdminRoute = () => {
  const { user } = useAuth();

  // Only staff users can access admin pages.
  if (!user?.is_staff) {
    return <Navigate to="/properties" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;