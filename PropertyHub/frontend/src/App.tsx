import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AuthProvider from "./context/AuthProvider";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Properties from "./pages/Properties";
import PropertyDetails from "./pages/PropertyDetails";
import AddProperty from "./pages/AddProperty";
import EditProperty from "./pages/EditProperty";
import Enquiries from "./pages/Enquiries";

// Components
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* Default Route */}
          <Route
            path="/"
            element={<Navigate to="/properties" replace />}
          />

          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Public Property Routes */}
          <Route
            path="/properties"
            element={<Properties />}
          />

          <Route
            path="/properties/:id"
            element={<PropertyDetails />}
          />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            {/* Add Property */}
            <Route
              path="/properties/new"
              element={<AddProperty />}
            />

            {/* Edit Property */}
            <Route
              path="/properties/:id/edit"
              element={<EditProperty />}
            />

            {/* My Enquiries - NEW */}
            <Route
              path="/my-enquiries"
              element={<Enquiries />}
            />

          </Route>

          {/* Fallback Route */}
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