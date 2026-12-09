import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DEFAULT_BRANCHES, DEFAULT_YEARS } from '../constants/formOptions';

export default function EventRegisterPage() {
  const { id } = useParams();
  const { user, setAppMessage } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successData, setSuccessData] = useState(null);

  const [metadata, setMetadata] = useState({
    branches: DEFAULT_BRANCHES,
    years: DEFAULT_YEARS,
  });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    branch: '',
    year: '',
  });

  useEffect(() => {
    loadData();
  }, [id, user]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [eventRes, metaRes] = await Promise.all([
        api.getEventDetail(id),
        api.getFormMetadata().catch(() => null),
      ]);

      setEvent(eventRes);
      if (metaRes && metaRes.branches?.length && metaRes.years?.length) {
        setMetadata(metaRes);
      }

      if (user) {
        setFormData((prev) => ({
          ...prev,
          name: prev.name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || '',
          email: prev.email || user.email || '',
          phone: prev.phone || user.profile?.phone || '',
          branch: prev.branch || user.profile?.branch || '',
          year: prev.year || (user.profile?.year ? String(user.profile.year) : ''),
        }));
      }
    } catch (err) {
      setError(err.message || 'Could not load event details.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const trimmed = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      branch: formData.branch.trim(),
      year: formData.year,
    };

    if (!trimmed.name || !trimmed.email || !trimmed.phone || !trimmed.branch || !trimmed.year) {
      setError('Please fill in all required fields.');
      return;
    }

    if (trimmed.phone.length > 15) {
      setError('Contact number must be 15 characters or fewer.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.registerEvent(id, trimmed);
      setSuccessData(res.registration);
      setAppMessage('success', res.message || 'Registration successful!');
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-3 text-muted fw-semibold">Loading event information...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container py-5 text-center">
        <div className="card p-5 border-0 shadow-sm rounded-4">
          <i className="bi bi-exclamation-triangle fs-1 text-warning mb-3"></i>
          <h4>Event Not Found</h4>
          <p className="text-muted">The requested campus event could not be found or may have concluded.</p>
          <div>
            <Link to="/" className="btn btn-primary px-4">Back to All Events</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      {/* Breadcrumb */}
      <div className="mb-4 no-print">
        <Link to="/" className="btn-college-outline">
          <i className="bi bi-arrow-left"></i>
          <span>Back to All Events</span>
        </Link>
      </div>

      {/* Success Pass Preview */}
      {successData ? (
        <div className="row justify-content-center">
          <div className="col-lg-8 col-md-10">
            <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
              <div
                className="p-4 p-md-5 text-center text-white"
                style={{ background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)' }}
              >
                <div
                  className="rounded-circle bg-white text-success d-inline-flex align-items-center justify-content-center mb-3 shadow"
                  style={{ width: '70px', height: '70px', fontSize: '2.5rem' }}
                >
                  <i className="bi bi-check2-circle"></i>
                </div>
                <h2 className="fw-bold mb-2">Registration Confirmed!</h2>
                <p className="mb-0 text-light opacity-90 fs-5">
                  You are registered for <strong>{event.title}</strong>
                </p>
              </div>

              <div className="card-body p-4 p-md-5">
                <div className="card border-2 border-primary border-dashed rounded-4 p-4 bg-light mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
                    <span className="badge bg-primary px-3 py-2 rounded-pill fw-bold">
                      OFFICIAL EVENT PASS
                    </span>
                    <strong className="text-primary fs-5">{successData.pass_code}</strong>
                  </div>

                  <div className="row g-3">
                    <div className="col-sm-6">
                      <small className="text-muted text-uppercase fw-semibold d-block" style={{ fontSize: '0.72rem' }}>
                        Student Name
                      </small>
                      <strong className="text-dark fs-6">{successData.name}</strong>
                    </div>
                    <div className="col-sm-6">
                      <small className="text-muted text-uppercase fw-semibold d-block" style={{ fontSize: '0.72rem' }}>
                        Department &amp; Year
                      </small>
                      <strong className="text-dark fs-6">{successData.branch} (Year {successData.year})</strong>
                    </div>
                    <div className="col-sm-6">
                      <small className="text-muted text-uppercase fw-semibold d-block" style={{ fontSize: '0.72rem' }}>
                        Venue
                      </small>
                      <strong className="text-dark fs-6">{event.venue}</strong>
                    </div>
                    <div className="col-sm-6">
                      <small className="text-muted text-uppercase fw-semibold d-block" style={{ fontSize: '0.72rem' }}>
                        Event Date
                      </small>
                      <strong className="text-dark fs-6">{event.date_full}</strong>
                    </div>
                  </div>
                </div>

                <div className="d-flex flex-wrap gap-3 justify-content-center no-print">
                  <button
                    onClick={() => window.print()}
                    className="btn btn-outline-secondary px-4 py-2 fw-semibold rounded-3 d-inline-flex align-items-center gap-2"
                  >
                    <i className="bi bi-printer"></i>
                    <span>Print Pass</span>
                  </button>

                  {user && (
                    <Link
                      to="/dashboard"
                      className="btn btn-primary px-4 py-2 fw-semibold rounded-3 d-inline-flex align-items-center gap-2"
                    >
                      <i className="bi bi-ticket-perforated"></i>
                      <span>View in Dashboard</span>
                    </Link>
                  )}

                  <Link
                    to="/"
                    className="btn btn-light border px-4 py-2 fw-semibold rounded-3"
                  >
                    Browse Other Events
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="row g-4 justify-content-center">
          {/* Event Info Summary (Left Column) */}
          <div className="col-lg-5 col-md-10">
            <div
              className="card border-0 shadow-sm rounded-3 overflow-hidden h-100"
              style={{ border: '1px solid var(--card-border)' }}
            >
              {/* Event Image */}
              <div style={{ height: '220px', overflow: 'hidden', position: 'relative' }}>
                <img
                  src={event.image_url}
                  alt={event.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80';
                  }}
                />
                <div
                  className="position-absolute bottom-0 start-0 end-0 p-3"
                  style={{ background: 'linear-gradient(to top, rgba(15, 43, 92, 0.9), transparent)' }}
                >
                  <span className={`badge ${event.is_registered ? 'bg-success' : 'bg-primary'} text-white px-2 py-1`}>
                    {event.is_registered ? 'Already Registered' : 'Open for Registration'}
                  </span>
                </div>
              </div>

              <div className="card-body p-4 d-flex flex-column justify-content-between">
                <div>
                  <h3 className="fw-bold mb-3" style={{ color: 'var(--navy-blue)', fontSize: '1.5rem' }}>
                    {event.title}
                  </h3>

                  <p className="text-secondary mb-4" style={{ lineHeight: '1.6', fontSize: '0.95rem' }}>
                    {event.description}
                  </p>

                  {/* Highlights */}
                  <div className="bg-light p-3 rounded-3 border mb-4">
                    <div className="d-flex align-items-center gap-3 mb-2">
                      <i className="bi bi-calendar-event fs-5 text-primary"></i>
                      <div>
                        <small className="text-muted d-block fw-semibold" style={{ fontSize: '0.75rem' }}>
                          DATE
                        </small>
                        <strong className="text-dark">{event.date_full}</strong>
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-3">
                      <i className="bi bi-geo-alt-fill fs-5 text-danger"></i>
                      <div>
                        <small className="text-muted d-block fw-semibold" style={{ fontSize: '0.75rem' }}>
                          VENUE
                        </small>
                        <strong className="text-dark">{event.venue}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Guidelines */}
                  <div>
                    <h6 className="fw-bold text-dark mb-2" style={{ fontSize: '0.9rem' }}>
                      Important Instructions:
                    </h6>
                    <ul className="text-muted small ps-3 mb-0" style={{ lineHeight: '1.6' }}>
                      <li>All bona fide college students are eligible to participate.</li>
                      <li>Please carry your College ID card to the venue on the event day.</li>
                      <li>Attendance and certificate of participation will be awarded post-event.</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-top text-muted small">
                  <i className="bi bi-info-circle me-1"></i> Organised by Student Affairs Committee
                </div>

                <div className="mt-3 p-3 bg-light rounded-3 border text-center">
                  <small className="text-muted d-block mb-2 fw-semibold">Want a competition not listed in this fest?</small>
                  <Link
                    to={`/request-missing-event?related=${encodeURIComponent(event.title)}`}
                    className="btn btn-outline-primary btn-sm w-100 fw-semibold"
                  >
                    <i className="bi bi-lightbulb-fill me-1 text-warning"></i> Request an Event We Missed
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Registration Form (Right Column) */}
          <div className="col-lg-7 col-md-10">
            <div className="registration-box">
              {event.is_registered ? (
                <div className="text-center py-4">
                  <div
                    className="rounded-circle bg-success-subtle text-success d-inline-flex align-items-center justify-content-center mb-3"
                    style={{ width: '72px', height: '72px', fontSize: '2.4rem' }}
                  >
                    <i className="bi bi-patch-check-fill"></i>
                  </div>
                  <h3 className="fw-bold mb-2" style={{ color: 'var(--navy-blue)' }}>
                    You Are Already Registered!
                  </h3>
                  <p className="text-muted mb-4">
                    You have already secured your spot for <strong>{event.title}</strong>. View or print your official event pass from your dashboard.
                  </p>
                  <div className="d-flex flex-wrap gap-2 justify-content-center">
                    <Link to="/dashboard" className="btn btn-primary px-4 py-2 fw-semibold rounded-3">
                      <i className="bi bi-ticket-perforated me-1"></i> View My Pass in Dashboard
                    </Link>
                    <Link to="/" className="btn btn-outline-secondary px-4 py-2 fw-semibold rounded-3">
                      Browse Other Events
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="border-bottom pb-3 mb-4">
                    <h3 className="fw-bold mb-1" style={{ color: 'var(--navy-blue)' }}>
                      Student Registration Form
                    </h3>
                    <p className="text-muted small mb-0">
                      Fill in your information below to register for <strong>{event.title}</strong>.
                    </p>
                  </div>

                  {user ? (
                    <div className="alert alert-info py-2 px-3 small rounded-3 d-flex align-items-center gap-2 mb-4">
                      <i className="bi bi-person-check-fill fs-5 text-primary"></i>
                      <div>
                        Logged in as <strong>{user.first_name || user.username}</strong>. Academic profile details auto-filled!
                      </div>
                    </div>
                  ) : (
                    <div className="alert alert-light border py-2 px-3 small rounded-3 d-flex align-items-center justify-content-between mb-4">
                      <span>
                        <i className="bi bi-info-circle text-primary me-1"></i> Have a student portal account?
                      </span>
                      <Link
                        to={`/login?next=/events/${id}/register`}
                        className="btn btn-outline-primary btn-sm py-1 px-2 fw-semibold"
                      >
                        Log In to Auto-Fill
                      </Link>
                    </div>
                  )}

                  {error && (
                    <div className="alert alert-danger py-2 px-3 small rounded-3 mb-4 d-flex align-items-center gap-2">
                      <i className="bi bi-exclamation-triangle-fill text-danger fs-5"></i>
                      <div>{error}</div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} noValidate>
                    <div className="row g-3">
                      {/* Full Name */}
                      <div className="col-12">
                        <label className="form-label fw-semibold small text-dark">
                          Full Name <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          name="name"
                          className="form-control custom-input"
                          placeholder="Full Name (e.g. John Doe)"
                          value={formData.name}
                          onChange={handleChange}
                          maxLength={100}
                          required
                        />
                      </div>

                      {/* Email */}
                      <div className="col-md-6">
                        <label className="form-label fw-semibold small text-dark">
                          College / Personal Email <span className="text-danger">*</span>
                        </label>
                        <input
                          type="email"
                          name="email"
                          className="form-control custom-input"
                          placeholder="Campus Email (e.g. john@college.edu)"
                          value={formData.email}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      {/* Phone */}
                      <div className="col-md-6">
                        <label className="form-label fw-semibold small text-dark">
                          Contact Number <span className="text-danger">*</span>
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          className="form-control custom-input"
                          placeholder="Contact Number (10 digits)"
                          value={formData.phone}
                          onChange={handleChange}
                          maxLength={15}
                          required
                        />
                      </div>

                      {/* Branch / Department */}
                      <div className="col-md-8">
                        <label className="form-label fw-semibold small text-dark">
                          Department / Branch <span className="text-danger">*</span>
                        </label>
                        <select
                          name="branch"
                          className="form-select custom-input"
                          value={formData.branch}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select Your Department/Branch</option>
                          {metadata.branches.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                          {formData.branch && !metadata.branches.includes(formData.branch) && (
                            <option value={formData.branch}>{formData.branch}</option>
                          )}
                        </select>
                      </div>

                      {/* Year */}
                      <div className="col-md-4">
                        <label className="form-label fw-semibold small text-dark">
                          Year of Study <span className="text-danger">*</span>
                        </label>
                        <select
                          name="year"
                          className="form-select custom-input"
                          value={formData.year}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select Year</option>
                          {metadata.years.map((y) => (
                            <option key={y.value} value={String(y.value)}>
                              {y.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Submit Button */}
                      <div className="col-12 mt-4">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="btn btn-primary w-100 py-3 fw-bold rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2"
                          style={{ backgroundColor: 'var(--primary-blue)', fontSize: '1rem' }}
                        >
                          {submitting ? (
                            <>
                              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                              <span>Submitting Registration...</span>
                            </>
                          ) : (
                            <>
                              <i className="bi bi-send-check-fill"></i>
                              <span>Confirm &amp; Register for Event</span>
                            </>
                          )}
                        </button>
                        <small className="text-muted text-center d-block mt-2">
                          <i className="bi bi-shield-check text-success me-1"></i> Your participation details will be saved to your dashboard.
                        </small>
                      </div>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
