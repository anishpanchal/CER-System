import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { DEFAULT_BRANCHES, DEFAULT_YEARS } from '../constants/formOptions';

export default function StudentSignUpPage() {
  const { user, loading: authLoading, signup } = useAuth();
  const navigate = useNavigate();

  const [metadata, setMetadata] = useState({
    branches: DEFAULT_BRANCHES,
    years: DEFAULT_YEARS,
  });
  const [formData, setFormData] = useState({
    username: '',
    roll_number: '',
    first_name: '',
    last_name: '',
    branch: '',
    year: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user && !submitting) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, authLoading, navigate, submitting]);

  useEffect(() => {
    api
      .getFormMetadata()
      .then((res) => {
        if (res?.branches?.length && res?.years?.length) {
          setMetadata(res);
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      username: formData.username.trim(),
      roll_number: formData.roll_number.trim(),
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      branch: formData.branch.trim(),
      year: formData.year,
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      password: formData.password,
      confirm_password: formData.confirm_password,
    };

    if (
      !payload.username ||
      !payload.roll_number ||
      !payload.first_name ||
      !payload.last_name ||
      !payload.branch ||
      !payload.year ||
      !payload.email ||
      !payload.phone ||
      !payload.password
    ) {
      setError('Please fill in all mandatory identification and profile fields.');
      return;
    }

    if (payload.phone.length > 15) {
      setError('Contact phone number must be 15 characters or fewer.');
      return;
    }

    if (payload.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (payload.password !== payload.confirm_password) {
      setError('Passwords do not match. Please ensure both passwords match.');
      return;
    }

    try {
      setSubmitting(true);
      await signup(payload);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Account registration failed. Please review your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8 col-md-10 col-sm-12">
          {/* Back Button */}
          <div className="mb-3">
            <Link to="/" className="btn-college-outline">
              <i className="bi bi-arrow-left"></i>
              <span>Back to Events</span>
            </Link>
          </div>

          {/* Signup Card */}
          <div
            className="card border-0 shadow-sm rounded-4 overflow-hidden"
            style={{ border: '1px solid var(--card-border)' }}
          >
            {/* Header Banner */}
            <div
              className="p-4 p-md-5 text-center text-white"
              style={{
                background: 'linear-gradient(135deg, var(--navy-dark) 0%, var(--navy-blue) 100%)',
              }}
            >
              <div
                className="d-inline-flex align-items-center justify-content-center bg-white text-primary rounded-circle shadow-sm mb-3"
                style={{ width: '60px', height: '60px', fontSize: '1.7rem' }}
              >
                <i className="bi bi-person-plus-fill"></i>
              </div>
              <h3 className="fw-bold mb-1">Create Student Profile</h3>
              <p className="mb-0 text-light opacity-75 small">
                Sign up once to register for campus hackathons, workshops, and competitions seamlessly
              </p>
            </div>

            <div className="card-body p-4 p-md-5">
              {error && (
                <div className="alert alert-danger py-2 small mb-4 d-flex align-items-center gap-2" role="alert">
                  <i className="bi bi-exclamation-triangle-fill text-danger fs-5"></i>
                  <div>{error}</div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                {/* 1. Student Identification */}
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <i className="bi bi-person-badge text-primary fs-5"></i>
                  <h6 className="fw-bold text-dark mb-0">1. Student Identification</h6>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-dark">
                      Username / Student ID <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      name="username"
                      className="form-control custom-input"
                      placeholder="e.g. anish_c"
                      value={formData.username}
                      onChange={handleChange}
                      maxLength={150}
                      required
                    />
                    <small className="text-muted" style={{ fontSize: '0.72rem' }}>Unique ID used for signing in</small>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-dark">
                      Roll / Enrollment Number <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      name="roll_number"
                      className="form-control custom-input"
                      placeholder="e.g. 0827CS221001"
                      value={formData.roll_number}
                      onChange={handleChange}
                      maxLength={50}
                      required
                    />
                    <small className="text-muted" style={{ fontSize: '0.72rem' }}>As shown on college ID card</small>
                  </div>
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-dark">
                      First Name <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      name="first_name"
                      className="form-control custom-input"
                      placeholder="First Name"
                      value={formData.first_name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-dark">
                      Last Name <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      name="last_name"
                      className="form-control custom-input"
                      placeholder="Last Name"
                      value={formData.last_name}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* 2. Department & Academic Info */}
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <i className="bi bi-mortarboard text-primary fs-5"></i>
                  <h6 className="fw-bold text-dark mb-0">2. Department &amp; Contact Information</h6>
                </div>

                <div className="row g-3 mb-3">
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
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>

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
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-dark">
                      College Email Address <span className="text-danger">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      className="form-control custom-input"
                      placeholder="e.g. student@college.edu"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-dark">
                      Contact Phone <span className="text-danger">*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      className="form-control custom-input"
                      placeholder="Contact number (10 digits)"
                      value={formData.phone}
                      onChange={handleChange}
                      maxLength={15}
                      required
                    />
                  </div>
                </div>

                {/* 3. Account Security */}
                <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                  <i className="bi bi-shield-lock text-primary fs-5"></i>
                  <h6 className="fw-bold text-dark mb-0">3. Account Security</h6>
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-dark">
                      Password <span className="text-danger">*</span>
                    </label>
                    <input
                      type="password"
                      name="password"
                      className="form-control custom-input"
                      placeholder="Create strong password (min 6 chars)"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label fw-semibold small text-dark">
                      Confirm Password <span className="text-danger">*</span>
                    </label>
                    <input
                      type="password"
                      name="confirm_password"
                      className="form-control custom-input"
                      placeholder="Confirm password"
                      value={formData.confirm_password}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary w-100 py-3 fw-bold rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2"
                  style={{ backgroundColor: 'var(--primary-blue)', fontSize: '1rem' }}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      <span>Creating Student Profile...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-person-check-fill"></i>
                      <span>Complete Registration &amp; Enter Portal</span>
                    </>
                  )}
                </button>

                <p className="text-center small text-muted mt-3 mb-0">
                  Already have an account?{' '}
                  <Link to="/login" className="fw-semibold text-decoration-none">
                    Log in here
                  </Link>
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
