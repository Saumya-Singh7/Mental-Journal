
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const signedIn = Boolean(localStorage.getItem("mental-journal-token"));
  const signOut = () => {
    localStorage.removeItem("mental-journal-token");
    localStorage.removeItem("mental-journal-user");
    navigate("/login");
  };
  return (
    <nav className="navbar navbar-expand-md fixed-top bg-white bg-opacity-90 shadow-sm border-bottom">
      <div className="container">
        <Link to="/" className="navbar-brand fw-bold text-pink-600">Mental Journal</Link>
        <button className="navbar-toggler" type="button" aria-label="Toggle navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse${menuOpen ? " show" : ""}`}>
          <ul className="navbar-nav ms-auto align-items-md-center gap-md-2">
            <li className="nav-item"><Link to="/" className="nav-link" onClick={() => setMenuOpen(false)}>Home</Link></li>
            <li className="nav-item"><Link to="/about" className="nav-link" onClick={() => setMenuOpen(false)}>About</Link></li>
            <li className="nav-item"><Link to={signedIn ? "/dashboard" : "/login"} className="nav-link" onClick={() => setMenuOpen(false)}>{signedIn ? "My Journal" : "Login"}</Link></li>
            <li className="nav-item"><Link to="/dashboard" className="nav-link" onClick={() => setMenuOpen(false)}>Dashboard</Link></li>
            {signedIn && <li className="nav-item"><button onClick={() => { signOut(); setMenuOpen(false); }} className="nav-link btn border-0">Sign out</button></li>}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
