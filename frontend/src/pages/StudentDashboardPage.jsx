import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function StudentDashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPass, setSelectedPass] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login?next=/dashboard', { replace: true });
      return;
    }
    if (user) {
      fetchDashboard();
    }
  }, [user, authLoading, navigate]);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getDashboard();
      setDashboardData(res);
    } catch (err) {
      setError(err.message || 'Could not load your dashboard details.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (authLoading || loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted fw-semibold">Loading student dashboard...</p>
      </div>
    );
  }

  const profile = dashboardData?.profile;
  const registrations = dashboardData?.registrations || [];

  return (
    <div className="container py-4">
      {/* Top Greeting & Header Bar */}
      <div
        className="card border-0 rounded-4 shadow-sm mb-4 text-white overflow-hidden no-print"
        style={{
          background: 'linear-gradient(135deg, var(--navy-dark) 0%, var(--navy-blue) 100%)',
        }}
      >
        <div className="card-body p-4 p-md-5">
          <div className="row align-items-center g-4">
            <div className="col-md-8">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-circle bg-white text-primary d-flex align-items-center justify-content-center shadow fw-bold fs-3"
                  style={{ width: '65px', height: '65px', minWidth: '65px' }}
                >
                  {(user?.first_name || user?.username || 'S').charAt(0).toUpperCase()}
                </div>
                <div>
                  <span className="badge bg-success-subtle text-success border border-success-subtle mb-1">
                    <i className="bi bi-patch-check-fill me-1"></i> Verified Student Profile
                  </span>
                  <h2 className="fw-bold mb-1 fs-3">
                    Welcome, {user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : user?.username}!
                  </h2>
                  <p className="mb-0 text-light opacity-75 small">
                    Student ID: <strong>{user?.username}</strong>
                    {profile?.roll_number && (
                      <> &bull; Roll No: <strong>{profile.roll_number}</strong></>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="col-md-4 text-md-end">
              <Link to="/#eventsList" className="btn btn-warning fw-semibold px-3 py-2 shadow-sm rounded-3">
                <i className="bi bi-search me-1"></i> Browse More Events
              </Link>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger py-3 rounded-3 mb-4 d-flex align-items-center justify-content-between no-print">
          <span>
            <i className="bi bi-exclamation-octagon-fill me-2"></i> {error}
          </span>
          <button className="btn btn-sm btn-outline-danger" onClick={fetchDashboard}>
            Retry
          </button>
        </div>
      )}

      <div className="row g-4 no-print">
        {/* Student Info Sidebar (Left Column) */}
        <div className="col-lg-4 col-md-5">
          <div
            className="card border-0 shadow-sm rounded-4 mb-4"
            style={{ border: '1px solid var(--card-border)' }}
          >
            <div className="card-header bg-white py-3 border-bottom">
              <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-person-lines-fill text-primary"></i> Academic Profile
              </h6>
            </div>
            <div className="card-body p-4">
              <div className="d-flex flex-column gap-3">
                <div>
                  <small className="text-muted text-uppercase fw-semibold" style={{ fontSize: '0.72rem' }}>
                    Department / Branch
                  </small>
                  <p className="mb-0 fw-semibold text-dark">{profile?.branch || 'Not specified'}</p>
                </div>
                <hr className="my-1 text-muted opacity-25" />
                <div>
                  <small className="text-muted text-uppercase fw-semibold" style={{ fontSize: '0.72rem' }}>
                    Year of Study
                  </small>
                  <p className="mb-0 fw-semibold text-dark">
                    {profile?.year ? `Year ${profile.year}` : 'Not specified'}
                  </p>
                </div>
                <hr className="my-1 text-muted opacity-25" />
                <div>
                  <small className="text-muted text-uppercase fw-semibold" style={{ fontSize: '0.72rem' }}>
                    College Email
                  </small>
                  <p className="mb-0 fw-semibold text-dark text-break">{user?.email || 'Not specified'}</p>
                </div>
                <hr className="my-1 text-muted opacity-25" />
                <div>
                  <small className="text-muted text-uppercase fw-semibold" style={{ fontSize: '0.72rem' }}>
                    Contact Number
                  </small>
                  <p className="mb-0 fw-semibold text-dark">{profile?.phone || 'Not specified'}</p>
                </div>
              </div>

              <div className="mt-4 pt-2 border-top">
                <button
                  onClick={handleLogout}
                  className="btn btn-outline-danger w-100 py-2 rounded-3 small fw-semibold d-flex align-items-center justify-content-center gap-1"
                >
                  <i className="bi bi-box-arrow-right me-1"></i> Log Out
                </button>
              </div>
            </div>
          </div>

          {/* Activity Summary Stat Card */}
          <div className="card border-0 shadow-sm rounded-4 p-4 text-center bg-light border">
            <div className="d-flex justify-content-around">
              <div>
                <span className="fs-2 fw-bold text-primary">{registrations.length}</span>
                <small className="d-block text-muted fw-semibold" style={{ fontSize: '0.75rem' }}>
                  Total Registered
                </small>
              </div>
              <div className="vr"></div>
              <div>
                <span className="fs-2 fw-bold text-success">
                  <i className="bi bi-check2-circle"></i>
                </span>
                <small className="d-block text-muted fw-semibold" style={{ fontSize: '0.75rem' }}>
                  Status Active
                </small>
              </div>
            </div>
          </div>
        </div>

        {/* Registered Events Section (Right Column) */}
        <div className="col-lg-8 col-md-7">
          <div
            className="card border-0 shadow-sm rounded-4"
            style={{ border: '1px solid var(--card-border)' }}
          >
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center border-bottom">
              <h5 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-ticket-perforated-fill text-primary"></i> My Event Registrations
              </h5>
              <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">
                {registrations.length} Event{registrations.length !== 1 ? 's' : ''}
              </span>
            </div>

            <div className="card-body p-4">
              {registrations.length > 0 ? (
                <div className="d-flex flex-column gap-3">
                  {registrations.map((reg) => (
                    <div
                      key={reg.id}
                      className="card border rounded-3 p-3 transition-card"
                      style={{
                        borderColor: 'var(--card-border)',
                        backgroundColor: '#fafbfd',
                      }}
                    >
                      <div className="row align-items-center g-3">
                        {/* Event Thumbnail */}
                        <div className="col-sm-3 col-12">
                          <div className="rounded-3 overflow-hidden" style={{ height: '95px', width: '100%' }}>
                            <img
                              src={reg.event.image_url}
                              alt={reg.event.title}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src =
                                  'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80';
                              }}
                            />
                          </div>
                        </div>

                        {/* Details */}
                        <div className="col-sm-6 col-12">
                          <div className="d-flex align-items-center gap-2 mb-1">
                            <span
                              className="badge bg-success-subtle text-success border border-success-subtle"
                              style={{ fontSize: '0.72rem' }}
                            >
                              <i className="bi bi-check-circle-fill me-1"></i> Registered
                            </span>
                            <small className="text-muted fw-semibold" style={{ fontSize: '0.75rem' }}>
                              {reg.pass_code}
                            </small>
                          </div>

                          <h6 className="fw-bold text-dark mb-1 fs-6">{reg.event.title}</h6>

                          <div className="d-flex flex-wrap gap-2 text-muted small" style={{ fontSize: '0.8rem' }}>
                            <span>
                              <i className="bi bi-calendar3 text-primary me-1"></i> {reg.event.date_display}
                            </span>
                            <span>&bull;</span>
                            <span>
                              <i className="bi bi-geo-alt text-danger me-1"></i> {reg.event.venue}
                            </span>
                          </div>
                          <small className="text-muted d-block mt-1" style={{ fontSize: '0.72rem' }}>
                            Registered on: {reg.registered_at}
                          </small>
                        </div>

                        {/* Pass button */}
                        <div className="col-sm-3 col-12 text-sm-end">
                          <button
                            onClick={() => setSelectedPass(reg)}
                            className="btn btn-outline-primary btn-sm px-3 py-2 fw-semibold rounded-3 d-inline-flex align-items-center gap-1"
                          >
                            <i className="bi bi-qr-code"></i>
                            <span>View Pass</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5">
                  <div className="d-inline-flex p-4 rounded-circle bg-light text-muted mb-3">
                    <i className="bi bi-ticket-detailed fs-1"></i>
                  </div>
                  <h5 className="fw-bold text-dark">No Registered Events Yet</h5>
                  <p className="text-muted small mb-3">
                    You haven't signed up for any campus competitions or symposiums yet.
                  </p>
                  <Link to="/" className="btn btn-primary px-4 py-2 rounded-3 fw-semibold">
                    Explore Upcoming Events
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal / Overlay for Event Pass */}
      {selectedPass && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: 'rgba(15, 43, 92, 0.65)' }}
          onClick={() => setSelectedPass(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
              <div
                className="p-4 text-center text-white position-relative"
                style={{ background: 'linear-gradient(135deg, #0a1e40 0%, #0f2b5c 100%)' }}
              >
                <button
                  type="button"
                  className="btn-close btn-close-white position-absolute top-0 end-0 m-3 shadow-none no-print"
                  onClick={() => setSelectedPass(null)}
                ></button>
                <span className="badge bg-warning text-dark fw-bold px-3 py-1 rounded-pill mb-2">
                  OFFICIAL ADMIT PASS
                </span>
                <h4 className="fw-bold mb-1">{selectedPass.event.title}</h4>
                <p className="mb-0 text-light opacity-75 small">{selectedPass.pass_code}</p>
              </div>

              <div className="modal-body p-4">
                <div className="bg-light p-3 rounded-3 border mb-3">
                  <div className="row g-2 small">
                    <div className="col-6">
                      <span className="text-muted d-block">STUDENT NAME</span>
                      <strong className="text-dark">{selectedPass.name}</strong>
                    </div>
                    <div className="col-6">
                      <span className="text-muted d-block">DEPT / YEAR</span>
                      <strong className="text-dark">
                        {selectedPass.branch} (Yr {selectedPass.year})
                      </strong>
                    </div>
                    <div className="col-6 mt-2">
                      <span className="text-muted d-block">DATE</span>
                      <strong className="text-dark">{selectedPass.event.date_display}</strong>
                    </div>
                    <div className="col-6 mt-2">
                      <span className="text-muted d-block">VENUE</span>
                      <strong className="text-dark">{selectedPass.event.venue}</strong>
                    </div>
                  </div>
                </div>

                <div className="text-center p-3 border-2 border-secondary border-dashed rounded-3 mb-3 bg-white">
                  <i className="bi bi-qr-code fs-1 text-primary"></i>
                  <div className="small text-muted mt-1">Scan at entrance with College ID card</div>
                </div>

                <div className="d-flex gap-2 no-print">
                  <button
                    onClick={() => window.print()}
                    className="btn btn-outline-secondary w-50 fw-semibold"
                  >
                    <i className="bi bi-printer me-1"></i> Print
                  </button>
                  <button
                    onClick={() => setSelectedPass(null)}
                    className="btn btn-primary w-50 fw-semibold"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
