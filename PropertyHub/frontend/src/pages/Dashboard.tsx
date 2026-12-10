import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="dashboard">

      <h1>PropertyHub Dashboard</h1>

      <h2>
        Welcome, {user?.username}!
      </h2>

      <p>Email: {user?.email}</p>

      <p>You are successfully logged in.</p>

      <button onClick={handleLogout}>
        Logout
      </button>

    </div>
  );
};

export default Dashboard;