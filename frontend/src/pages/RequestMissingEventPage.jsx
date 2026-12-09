import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function RequestMissingEventPage() {
  const { user, setAppMessage } = useAuth();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const relatedInitial = queryParams.get('related') || '';

  const [topDemanded, setTopDemanded] = useState([]);
  const [activeEvents, setActiveEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    student_name: '',
    email: '',
    event_name: '',
    related_event: relatedInitial,
    category: '',
    reason: '',
    additional_suggestions: '',
  });

  useEffect(() => {
    loadMissingEventData();
  }, [user]);

  const loadMissingEventData = async () => {
    try {
      setLoading(true);
      const res = await api.getMissingEvents();
      setTopDemanded(res.top_demanded || []);
      setActiveEvents(res.active_events || []);
      setCategories(res.categories || []);

      if (user) {
        setFormData((prev) => ({
          ...prev,
          student_name: prev.student_name || `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || '',
          email: prev.email || user.email || '',
        }));
      }
    } catch (err) {
      setError('Could not load proposal data.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSuggest = (name, cat) => {
    setFormData((prev) => ({
      ...prev,
      event_name: name,
      category: cat || prev.category,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const trimmed = {
      ...formData,
      student_name: formData.student_name.trim(),
      email: formData.email.trim(),
      event_name: formData.event_name.trim(),
      related_event: formData.related_event.trim(),
      reason: formData.reason.trim(),
      additional_suggestions: formData.additional_suggestions.trim(),
    };

    if (
      !trimmed.student_name ||
      !trimmed.email ||
      !trimmed.event_name ||
      !trimmed.category ||
      !trimmed.reason
    ) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await api.submitMissingEvent(trimmed);
      setSubmitted(true);
      setAppMessage('success', res.message || 'Thank you for your event proposal!');
      // reload top demanded list
      loadMissingEventData();
    } catch (err) {
      setError(err.message || 'Failed to submit proposal. Please verify your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4">
      {/* Back button */}
      <div className="mb-4">
        <Link to="/" className="btn-college-outline">
          <i className="bi bi-arrow-left"></i>
          <span>Back to All Events</span>
        </Link>
      </div>

      {/* Hero Header Banner */}
      <div
        className="card border-0 rounded-4 shadow-sm mb-4 text-white overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, var(--navy-dark) 0%, var(--navy-blue) 100%)',
        }}
      >
        <div className="card-body p-4 p-md-5">
          <div className="row align-items-center g-4">
            <div className="col-lg-8">
              <span className="badge bg-warning text-dark fw-bold px-3 py-1 rounded-pill mb-2">
                <i className="bi bi-lightbulb-fill me-1"></i> Student Voice &amp; Proposal Portal
              </span>
              <h1 className="fw-bold mb-2 fs-2 text-white">Request an Event We Missed</h1>
              <p
                className="mb-0 text-light opacity-90"
                style={{ fontSize: '1.05rem', lineHeight: '1.6', maxWidth: '720px' }}
              >
                Couldn't find your favorite event or competition in our college fest? Tell us what you want! Submit your request and let the college administration know which additional events students would love to participate in.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end text-center d-none d-lg-block">
              <div
                className="d-inline-flex p-3 rounded-circle bg-white text-primary shadow-lg"
                style={{
                  width: '100px',
                  height: '100px',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2.8rem',
                }}
              >
                <i className="bi bi-megaphone-fill"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 justify-content-center">
        {/* Main Request Form */}
        <div className="col-lg-8 col-md-12">
          <div
            className="card border-0 shadow-sm rounded-4 p-4 p-md-5"
            style={{ border: '1px solid var(--card-border) !important' }}
          >
            <div className="border-bottom pb-3 mb-4">
              <h4 className="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                <i className="bi bi-pencil-square text-primary"></i> Event Proposal Form
              </h4>
              <p className="text-muted small mb-0">
                Fill out the details below. Our college fest coordinators and faculty advisors review all submissions.
              </p>
            </div>

            {submitted ? (
              <div className="text-center py-4">
                <div
                  className="rounded-circle bg-success-subtle text-success d-inline-flex align-items-center justify-content-center mb-3 shadow-sm"
                  style={{ width: '70px', height: '70px', fontSize: '2.5rem' }}
                >
                  <i className="bi bi-check-lg"></i>
                </div>
                <h3 className="fw-bold text-dark mb-2">Proposal Received!</h3>
                <p className="text-muted mb-4" style={{ maxWidth: '480px', margin: '0 auto' }}>
                  Thank you! Your event suggestion has been recorded in the college portal. The Student Affairs Committee will evaluate student interest when planning upcoming schedules.
                </p>
                <div className="d-flex justify-content-center gap-3">
                  <button
                    className="btn btn-outline-primary"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData((prev) => ({
                        ...prev,
                        event_name: '',
                        related_event: '',
                        category: '',
                        reason: '',
                        additional_suggestions: '',
                      }));
                    }}
                  >
                    Submit Another Suggestion
                  </button>
                  <Link to="/" className="btn btn-primary">
                    Return to Campus Events
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {error && (
                  <div className="alert alert-danger py-2 small mb-4 d-flex align-items-center gap-2">
                    <i className="bi bi-exclamation-triangle-fill text-danger fs-5"></i>
                    <div>{error}</div>
                  </div>
                )}

                {/* 1. Student Information */}
                <div className="mb-4">
                  <h6
                    className="fw-bold text-dark text-uppercase small pb-2 border-bottom mb-3"
                    style={{ letterSpacing: '0.5px' }}
                  >
                    <i className="bi bi-person-circle text-primary me-1"></i> 1. Your Student Information
                  </h6>

                  {user && (
                    <div className="alert alert-info py-2 px-3 small rounded-3 d-flex align-items-center gap-2 mb-3">
                      <i className="bi bi-person-check-fill fs-5 text-primary"></i>
                      <div>
                        Submitting as student <strong>{user.first_name || user.username}</strong>. Information pre-filled!
                      </div>
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        Student Name <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        name="student_name"
                        className="form-control custom-input"
                        placeholder="Your Full Name (e.g. John Doe)"
                        value={formData.student_name}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        College Email <span className="text-danger">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        className="form-control custom-input"
                        placeholder="College Email (e.g. student@college.edu)"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Proposed Event Details */}
                <div className="mb-4">
                  <h6
                    className="fw-bold text-dark text-uppercase small pb-2 border-bottom mb-3"
                    style={{ letterSpacing: '0.5px' }}
                  >
                    <i className="bi bi-calendar-plus text-primary me-1"></i> 2. Proposed Event Details
                  </h6>

                  <div className="row g-3">
                    <div className="col-md-7">
                      <label className="form-label fw-semibold small text-dark">
                        Event or Competition Name <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        name="event_name"
                        className="form-control custom-input"
                        placeholder="e.g. Arm Wrestling Competition, BGMI Tournament, Open Mic..."
                        value={formData.event_name}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-5">
                      <label className="form-label fw-semibold small text-dark">
                        Event Category <span className="text-danger">*</span>
                      </label>
                      <select
                        name="category"
                        className="form-select custom-input"
                        value={formData.category}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.length > 0 ? (
                          categories.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))
                        ) : (
                          <>
                            <option value="Sports">Sports</option>
                            <option value="Gaming">Gaming</option>
                            <option value="Technical">Technical</option>
                            <option value="Cultural">Cultural</option>
                            <option value="Music and Entertainment">Music and Entertainment</option>
                            <option value="Other">Other</option>
                          </>
                        )}
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small text-dark">
                        Related College Fest / Event <span className="text-muted fw-normal">(Optional)</span>
                      </label>
                      <input
                        type="text"
                        name="related_event"
                        className="form-control custom-input"
                        placeholder="e.g. Annual Sports Fest, TechFest 2026, Cultural Week"
                        value={formData.related_event}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Justification */}
                <div className="mb-4">
                  <h6
                    className="fw-bold text-dark text-uppercase small pb-2 border-bottom mb-3"
                    style={{ letterSpacing: '0.5px' }}
                  >
                    <i className="bi bi-chat-left-quote text-primary me-1"></i> 3. Why Should We Host This?
                  </h6>

                  <div className="mb-3">
                    <label className="form-label fw-semibold small text-dark">
                      Why do you want this event? <span className="text-danger">*</span>
                    </label>
                    <textarea
                      name="reason"
                      rows="4"
                      className="form-control custom-input"
                      placeholder="e.g. Many students in our college are enthusiastic about arm wrestling and competitive gaming, but these weren't scheduled in the sports meet..."
                      value={formData.reason}
                      onChange={handleChange}
                      required
                    ></textarea>
                  </div>

                  <div>
                    <label className="form-label fw-semibold small text-dark">
                      Additional Suggestions or Rules <span className="text-muted fw-normal">(Optional)</span>
                    </label>
                    <textarea
                      name="additional_suggestions"
                      rows="3"
                      className="form-control custom-input"
                      placeholder="Any specific rules, timings, equipment, or suggestions for the organizers?"
                      value={formData.additional_suggestions}
                      onChange={handleChange}
                    ></textarea>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-warning btn-lg w-100 py-3 fw-bold rounded-3 shadow-sm text-dark d-flex align-items-center justify-content-center gap-2"
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      <span>Submitting Proposal...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send-fill"></i>
                      <span>Submit Event Proposal to Administration</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Sidebar: Student Demand Leaderboard & Inspiration */}
        <div className="col-lg-4 col-md-12">
          {/* Real-time Student Demand Leaderboard */}
          <div
            className="card border-0 shadow-sm rounded-4 mb-4"
            style={{ border: '1px solid var(--card-border) !important' }}
          >
            <div className="card-header bg-white py-3 border-bottom d-flex align-items-center justify-content-between">
              <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-fire text-danger"></i> Student Demand Trend
              </h6>
              <span className="badge bg-danger-subtle text-danger small">Trending</span>
            </div>
            <div className="card-body p-3">
              <p className="text-muted small mb-3">
                Events with high student requests get expedited review by festival committees:
              </p>

              {topDemanded.length > 0 ? (
                <div className="d-flex flex-column gap-2">
                  {topDemanded.map((item, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleSuggest(item.event_name, item.category)}
                      className="p-2 px-3 rounded-3 border bg-light d-flex justify-content-between align-items-center cursor-pointer transition-card"
                      style={{ cursor: 'pointer' }}
                      title="Click to auto-fill this request"
                    >
                      <div>
                        <strong className="d-block text-dark small">{item.event_name}</strong>
                        <span className="badge bg-secondary-subtle text-secondary" style={{ fontSize: '0.68rem' }}>
                          {item.category}
                        </span>
                      </div>
                      <span className="badge bg-primary text-white rounded-pill px-2 py-1 small">
                        {item.total_requests} vote{item.total_requests !== 1 ? 's' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-muted text-center py-3 small">
                  Be the first student to suggest an event!
                </div>
              )}
            </div>
          </div>

          {/* Active Events Reference */}
          <div
            className="card border-0 shadow-sm rounded-4"
            style={{ border: '1px solid var(--card-border) !important' }}
          >
            <div className="card-header bg-white py-3 border-bottom">
              <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                <i className="bi bi-check-circle-fill text-success"></i> Already Scheduled Events
              </h6>
            </div>
            <div className="card-body p-3">
              <p className="text-muted small mb-3">
                Check whether your event is already listed on our main calendar:
              </p>
              <div className="d-flex flex-column gap-2">
                {activeEvents.map((ev) => (
                  <Link
                    key={ev.id}
                    to={`/events/${ev.id}/register`}
                    className="p-2 px-3 rounded-3 border bg-white text-decoration-none text-dark d-flex justify-content-between align-items-center transition-card"
                  >
                    <div>
                      <strong className="d-block small">{ev.title}</strong>
                      <small className="text-muted" style={{ fontSize: '0.72rem' }}>
                        {ev.venue} &bull; {ev.date}
                      </small>
                    </div>
                    <i className="bi bi-chevron-right text-muted small"></i>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
