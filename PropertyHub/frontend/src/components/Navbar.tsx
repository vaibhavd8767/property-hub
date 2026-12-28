import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Go back when there is an in-app history entry.
  // Otherwise return to the properties homepage.
  const handleBack = () => {
    const historyIndex = window.history.state?.idx;

    if (typeof historyIndex === "number" && historyIndex > 0) {
      navigate(-1);
    } else {
      navigate("/properties");
    }
  };

  // Clear authentication and redirect to login.
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white shadow-sm">
      <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        {/* Brand */}
        <Link
          to="/properties"
          className="text-2xl font-bold tracking-tight text-blue-700"
        >
          PropertyHub
        </Link>

        {/* Navigation links */}
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium sm:gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="rounded-lg border border-gray-300 px-3 py-2 text-gray-700 hover:bg-gray-100"
          >
            Back
          </button>

          <Link
            to="/properties"
            className="rounded-lg px-3 py-2 text-gray-700 hover:bg-blue-50 hover:text-blue-700"
          >
            Home
          </Link>

          {user ? (
            <>
              {user.is_staff ? (
                <Link
                  to="/admin"
                  className="rounded-lg px-3 py-2 text-blue-700 hover:bg-blue-50"
                >
                  Admin
                </Link>
              ) : (
                <Link
                  to="/dashboard"
                  className="rounded-lg px-3 py-2 text-gray-700 hover:bg-blue-50"
                >
                  Dashboard
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                state={{ from: location }}
                className="rounded-lg px-3 py-2 text-gray-700 hover:bg-blue-50"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;