import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async (e) => {
    e.preventDefault();
    closeMenu();
    await logout();
    navigate('/');
  };

  return (
    <header className="no-print">
      {/* Top University Strip */}
      <div className="top-strip">
        <div className="container d-flex justify-content-between align-items-center">
          <div>
            <i className="bi bi-mortarboard-fill me-1"></i>
            <strong>CAMPUS EVENT PORTAL</strong> &bull; Student Affairs &amp; Cultural Council
          </div>
          <div className="d-flex align-items-center gap-3">
            <span><i className="bi bi-envelope-fill me-1"></i> events@college.edu</span>
            <span className="d-none d-md-inline">|</span>
            <span className="d-none d-md-inline"><i className="bi bi-geo-alt-fill me-1"></i> Main Campus Auditorium</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="navbar navbar-expand-lg college-navbar py-2">
        <div className="container">
          <Link to="/" className="navbar-brand" onClick={closeMenu}>
            <div className="brand-icon-box">
              <i className="bi bi-calendar2-check"></i>
            </div>
            <div>
              <span className="d-block lh-1 text-primary fw-bold" style={{ fontSize: '1.25rem' }}>
                CDGI <span style={{ color: 'var(--navy-blue)' }}>Events</span>
              </span>
              <small className="text-muted fw-normal" style={{ fontSize: '0.68rem', letterSpacing: '0.5px' }}>
                Event Registration System
              </small>
            </div>
          </Link>

          <button
            className="navbar-toggler border-0 shadow-none"
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-controls="navbarMain"
            aria-expanded={menuOpen}
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className={`collapse navbar-collapse ${menuOpen ? 'show' : ''}`} id="navbarMain">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0 ms-lg-4 gap-1">
              <li className="nav-item">
                <NavLink
                  to="/"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  end
                  onClick={closeMenu}
                >
                  <i className="bi bi-calendar-event me-1"></i> All Events
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink
                  to="/request-missing-event"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  <i className="bi bi-lightbulb-fill text-warning me-1"></i> Request An Event
                </NavLink>
              </li>
              {user && (
                <li className="nav-item">
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    <i className="bi bi-ticket-perforated me-1"></i> My Registrations
                  </NavLink>
                </li>
              )}
            </ul>

            <div className="d-flex align-items-center gap-2">
              {user ? (
                <div className="d-flex align-items-center gap-2">
                  <Link
                    to="/dashboard"
                    onClick={closeMenu}
                    className="btn btn-outline-primary py-2 px-3 fw-semibold rounded-3 d-inline-flex align-items-center gap-2"
                    style={{ fontSize: '0.9rem' }}
                  >
                    <div
                      className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center fw-bold"
                      style={{ width: '24px', height: '24px', fontSize: '0.75rem' }}
                    >
                      {(user.first_name || user.username).charAt(0).toUpperCase()}
                    </div>
                    <span>{user.first_name || user.username}</span>
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="btn btn-light border py-2 px-3 text-danger fw-semibold rounded-3 d-inline-flex align-items-center gap-1"
                    style={{ fontSize: '0.88rem' }}
                    title="Log Out"
                  >
                    <i className="bi bi-box-arrow-right"></i>
                    <span className="d-none d-sm-inline">Logout</span>
                  </button>
                </div>
              ) : (
                <div className="d-flex align-items-center gap-2">
                  <Link to="/login" onClick={closeMenu} className="btn-college-outline">
                    <i className="bi bi-box-arrow-in-right"></i>
                    <span>Student Login</span>
                  </Link>
                  <Link to="/signup" onClick={closeMenu} className="btn-college-blue">
                    <i className="bi bi-person-plus"></i>
                    <span>Sign Up</span>
                  </Link>
                </div>
              )}

              {/* Admin Portal Shortcut */}
              <a
                href="/admin/"
                className="btn btn-sm btn-light border text-muted d-none d-xl-inline-flex align-items-center gap-1 ms-2"
                style={{ fontSize: '0.8rem' }}
                title="Staff / Admin Portal"
              >
                <i className="bi bi-shield-lock"></i>
                <span>Admin</span>
              </a>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
