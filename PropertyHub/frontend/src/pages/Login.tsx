
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    // Input validation
    if (!username.trim() || !password) {
      setError("Please enter username and password.");
      return;
    }

    try {
      setLoading(true);

      // Call Django Login API
      await login(username.trim(), password);

      // Successful login
      navigate("/dashboard", { replace: true });

    } catch (err: unknown) {
      console.error("LOGIN ERROR:", err);

      const errorResponse = (
        err as {
          response?: {
            data?: {
              detail?: string;
              message?: string;
              non_field_errors?: string[];
              password?: string[];
              username?: string[];
            };
          };
        }
      ).response?.data;

      setError(
        errorResponse?.detail ||
        errorResponse?.message ||
        errorResponse?.non_field_errors?.[0] ||
        errorResponse?.password?.[0] ||
        errorResponse?.username?.[0] ||
        "Invalid username or password."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">

      <div className="login-card">

        <h1>PropertyHub</h1>

        <h2>Welcome Back</h2>

        <p>Login to your PropertyHub account</p>

        <form onSubmit={handleSubmit}>

          <label htmlFor="username">
            Username
          </label>

          <input
            id="username"
            type="text"
            placeholder="Enter username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError("");
            }}
            autoComplete="username"
            required
          />

          <label htmlFor="password">
            Password
          </label>

          <input
            id="password"
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError("");
            }}
            autoComplete="current-password"
            required
          />

          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p>
          Don't have an account?{" "}
          <Link to="/register">
            Register
          </Link>
        </p>

      </div>

    </div>
  );
};

export default Login;
