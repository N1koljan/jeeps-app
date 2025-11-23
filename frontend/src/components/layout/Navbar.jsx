import { Link, useLocation } from "react-router-dom";
import {
  MdSearch,
  MdHome,
  MdRoute,
  MdFavorite,
  MdPerson,
} from "react-icons/md";
import "./Navbar.css";

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo Section */}
        <div className="navbar-logo">
          <span className="logo-icon">🚙</span>
          <div className="logo-text-section">
            <span className="logo-title">
              Jee<span className="logo-highlight">PS</span>
            </span>
            <span className="logo-subtitle">Cebu Jeepney Routes</span>
          </div>
        </div>

        {/* Search Bar */}
        <div className="navbar-search">
          <MdSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search for routes or jeepneys"
            className="search-input"
          />
        </div>

        {/* Navigation Links */}
        <div className="navbar-links">
          <Link
            to="/dashboard"
            className={`nav-link ${isActive("/dashboard") ? "active" : ""}`}
          >
            <MdHome className="nav-icon" />
            <span>Home</span>
          </Link>
          <Link
            to="/routes"
            className={`nav-link ${isActive("/routes") ? "active" : ""}`}
          >
            <MdRoute className="nav-icon" />
            <span>Routes</span>
          </Link>
          <Link
            to="/favorites"
            className={`nav-link ${isActive("/favorites") ? "active" : ""}`}
          >
            <MdFavorite className="nav-icon" />
            <span>Favorites</span>
          </Link>
          <Link
            to="/profile"
            className={`nav-link ${isActive("/profile") ? "active" : ""}`}
          >
            <MdPerson className="nav-icon" />
            <span>Profile</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
