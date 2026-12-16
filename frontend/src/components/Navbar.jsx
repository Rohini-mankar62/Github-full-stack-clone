
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./navbar.css";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="github-navbar">

      {/* LEFT NAVBAR */}
      <div className="navbar-left">

        <button
          className="navbar-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

        <Link to="/" className="github-logo-link">
          <img
            src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png"
            alt="GitHub"
            className="github-logo"
          />
        </Link>

        <Link to="/" className="navbar-dashboard-title">
          Dashboard
        </Link>

      </div>

      {/* RIGHT NAVBAR */}
      <div className="navbar-right">

        <div className="navbar-search">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Type / to search"
          />
          <span className="search-shortcut">/</span>
        </div>

        <Link to="/profile" className="navbar-icon-btn">
          ♙
        </Link>

        <div className="navbar-divider"></div>

        <Link to="/create" className="navbar-create-btn">
          + <span>⌄</span>
        </Link>

        <Link to="/profile" className="navbar-icon-btn">
          ◉
        </Link>

        <Link to="/profile" className="navbar-icon-btn">
          ⚙
        </Link>

        <Link to="/profile" className="navbar-profile">
          <img
            src="https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png"
            alt="Profile"
          />
        </Link>

      </div>

      {/* TOGGLE MENU */}
      {menuOpen && (
        <div className="github-menu">

          <div className="github-menu-header">
            <span>Menu</span>
            <button onClick={() => setMenuOpen(false)}>×</button>
          </div>

          <Link to="/" onClick={() => setMenuOpen(false)}>
            <span>⌂</span> Home
          </Link>

          <Link to="/feed" onClick={() => setMenuOpen(false)}>
            <span>◎</span> Feed
          </Link>

          <Link to="/issues" onClick={() => setMenuOpen(false)}>
            <span>⊙</span> Issues
          </Link>

          <Link to="/pulls" onClick={() => setMenuOpen(false)}>
            <span>⑂</span> Pull Requests
          </Link>

          <Link to="/repositories" onClick={() => setMenuOpen(false)}>
            <span>▣</span> All Repositories
          </Link>

        </div>
      )}

    </header>
  );
};

export default Navbar;
