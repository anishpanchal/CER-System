import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="college-footer no-print">
      <div className="container">
        <div className="row g-4 mb-4">
          <div className="col-lg-4 col-md-6">
            <h5 className="d-flex align-items-center gap-2">
              <i className="bi bi-buildings-fill text-primary"></i>
              College Event Registration Portal
            </h5>
            <p className="small text-light opacity-75 mb-3" style={{ lineHeight: '1.6' }}>
              The central online portal for exploring, registering, and tracking participation in academic seminars, hackathons, sports tournaments, and annual college cultural festivals.
            </p>
            <div className="d-flex gap-3 fs-5">
              <span className="text-light opacity-75" title="Campus Website"><i className="bi bi-globe"></i></span>
              <span className="text-light opacity-75" title="Instagram"><i className="bi bi-instagram"></i></span>
              <span className="text-light opacity-75" title="LinkedIn"><i className="bi bi-linkedin"></i></span>
              <span className="text-light opacity-75" title="YouTube"><i className="bi bi-youtube"></i></span>
            </div>
          </div>

          <div className="col-lg-2 col-md-3 col-6">
            <h5>Navigation</h5>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li><Link to="/">Upcoming Events</Link></li>
              <li><Link to="/request-missing-event">Request New Event</Link></li>
              <li><Link to="/dashboard">Student Passes</Link></li>
              <li><Link to="/login">Student Sign In</Link></li>
              <li><Link to="/signup">New Registration</Link></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-3 col-6">
            <h5>Event Categories</h5>
            <ul className="list-unstyled small d-flex flex-column gap-2 mb-0">
              <li><span className="text-light opacity-75">&bull; Technical &amp; Coding Meets</span></li>
              <li><span className="text-light opacity-75">&bull; College Sports Tournaments</span></li>
              <li><span className="text-light opacity-75">&bull; Cultural &amp; Drama Fests</span></li>
              <li><span className="text-light opacity-75">&bull; Gaming &amp; E-Sports Arenas</span></li>
              <li><span className="text-light opacity-75">&bull; Music &amp; Entertainment</span></li>
            </ul>
          </div>

          <div className="col-lg-3 col-md-12">
            <h5>Student Support</h5>
            <div className="bg-dark bg-opacity-50 p-3 rounded-3 border border-secondary border-opacity-25 small">
              <div className="mb-2">
                <i className="bi bi-envelope text-primary me-2"></i>
                <span>support-events@college.edu</span>
              </div>
              <div className="mb-2">
                <i className="bi bi-telephone text-primary me-2"></i>
                <span>+91 98765 43210</span>
              </div>
              <div>
                <i className="bi bi-clock text-primary me-2"></i>
                <span>Mon – Fri: 9:00 AM – 5:00 PM</span>
              </div>
            </div>
            <div className="mt-3">
              <a href="/admin/" className="btn btn-sm btn-outline-light w-100 rounded-2" style={{ fontSize: '0.8rem' }}>
                <i className="bi bi-lock-fill me-1"></i> Coordinator / Admin Access
              </a>
            </div>
          </div>
        </div>

        <div className="border-top border-secondary border-opacity-25 pt-3 text-center small text-light opacity-50">
          <p className="mb-0">
            &copy; {new Date().getFullYear()} College Event Registration System &bull; Designed &amp; Maintained for Student Affairs.
          </p>
        </div>
      </div>
    </footer>
  );
}
