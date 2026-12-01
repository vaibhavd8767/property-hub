import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav>
      <h2>PropertyHub</h2>

      <Link to="/">Home</Link> {" | "}
      <Link to="/properties">Properties</Link> {" | "}
      <Link to="/login">Login</Link> {" | "}
      <Link to="/register">Register</Link>
    </nav>
  );
}

export default Navbar;