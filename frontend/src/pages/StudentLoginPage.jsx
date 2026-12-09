import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function StudentLoginPage() {
  const { user, loading: authLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const rawNext = queryParams.get('next') || '/dashboard';
  const nextUrl = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user && !submitting) {
      navigate(nextUrl, { replace: true });
    }
  }, [user, authLoading, nextUrl, navigate, submitting]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please provide both username and password.');
      return;
    }

    try {
      setSubmitting(true);
      await login(username.trim(), password);
      navigate(nextUrl, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid username or password. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-5 col-md-8 col-sm-11">
          {/* Back to Home */}
          <div className="mb-3">
            <Link to="/" className="btn-college-outline">
              <i className="bi bi-arrow-left"></i>
              <span>Back to Events</span>
            </Link>
          </div>

          {/* Login Card */}
          <div
            className="card border-0 shadow-sm rounded-4 overflow-hidden"
            style={{ border: '1px solid var(--card-border)' }}
          >
            {/* Header Banner */}
            <div
              className="p-4 text-center"
              style={{
                background: 'linear-gradient(135deg, var(--navy-dark) 0%, var(--navy-blue) 100%)',
                color: 'white',
              }}
            >
              <div
                className="d-inline-flex align-items-center justify-content-center bg-white text-primary rounded-circle shadow-sm mb-3"
                style={{ width: '60px', height: '60px', fontSize: '1.7rem' }}
              >
                <i className="bi bi-person-fill"></i>
              </div>
              <h3 className="fw-bold mb-1">Student Portal</h3>
              <p className="mb-0 text-light opacity-75 small">
                Log in to view your registrations &amp; access event passes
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
                {/* Username */}
                <div className="mb-3">
                  <label className="form-label fw-semibold small text-dark">
                    <i className="bi bi-person text-primary me-1"></i> Username / Student ID
                  </label>
                  <input
                    type="text"
                    className="form-control custom-input"
                    placeholder="Username or Student ID"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>

                {/* Password */}
                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label fw-semibold small text-dark mb-0">
                      <i className="bi bi-key text-primary me-1"></i> Password
                    </label>
                  </div>
                  <input
                    type="password"
                    className="form-control custom-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary w-100 py-2 fw-semibold rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2"
                  style={{ backgroundColor: 'var(--primary-blue)', fontSize: '1rem' }}
                >
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      <span>Signing In...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to Student Account</span>
                      <i className="bi bi-arrow-right"></i>
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="position-relative text-center my-4">
                <hr className="text-muted" />
                <span className="position-absolute top-50 start-50 translate-middle bg-white px-3 small text-muted">
                  New Student?
                </span>
              </div>

              {/* Register link */}
              <div className="text-center">
                <p className="small text-muted mb-3">Don't have an account on the event portal yet?</p>
                <Link to="/signup" className="btn btn-outline-primary w-100 py-2 fw-semibold rounded-3 small">
                  <i className="bi bi-person-plus-fill me-1"></i> Create Student Account
                </Link>
              </div>

              {/* Faculty / Admin Help Link */}
              <div className="text-center mt-4 pt-3 border-top">
                <span className="small text-muted">College Faculty / Event Coordinator?</span>
                <a href="/admin/login/" className="small text-decoration-none fw-semibold ms-1">
                  Admin Portal <i className="bi bi-box-arrow-up-right ms-1"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
