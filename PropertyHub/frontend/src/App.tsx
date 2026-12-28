import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AuthProvider from "./context/AuthProvider";

// Layout
import MainLayout from "./layouts/MainLayout";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import PropertyDetails from "./pages/PropertyDetails";
import AddProperty from "./pages/AddProperty";
import EditProperty from "./pages/EditProperty";
import Enquiries from "./pages/Enquiries";
import AdminDashboard from "./pages/AdminDashboard";

// Route protection
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Shared Navbar and Footer for all pages */}
          <Route element={<MainLayout />}>
            <Route
              path="/"
              element={<Navigate to="/properties" replace />}
            />

            {/* Public pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/properties" element={<Properties />} />
            <Route
              path="/properties/:id"
              element={<PropertyDetails />}
            />

            {/* Pages requiring authentication */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/properties/new" element={<AddProperty />} />
              <Route
                path="/properties/:id/edit"
                element={<EditProperty />}
              />
              <Route path="/my-enquiries" element={<Enquiries />} />

              {/* Admin-only pages */}
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<AdminDashboard />} />
              </Route>
            </Route>
          </Route>

          {/* Unknown URLs return to properties */}
          <Route
            path="*"
            element={<Navigate to="/properties" replace />}
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;