import React from 'react';
import { Routes, Route, Navigate, useParams, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Notification from './components/Notification';

import HomePage from './pages/HomePage';
import EventRegisterPage from './pages/EventRegisterPage';
import StudentLoginPage from './pages/StudentLoginPage';
import StudentSignUpPage from './pages/StudentSignUpPage';
import StudentDashboardPage from './pages/StudentDashboardPage';
import RequestMissingEventPage from './pages/RequestMissingEventPage';

function LegacyRegisterRedirect() {
  const { eventId } = useParams();
  return <Navigate to={`/events/${eventId}/register`} replace />;
}

function NotFoundPage() {
  return (
    <div className="container py-5 text-center">
      <div className="card p-5 border-0 shadow-sm rounded-4" style={{ maxWidth: '520px', margin: '0 auto' }}>
        <i className="bi bi-compass fs-1 text-primary mb-3"></i>
        <h2 className="fw-bold text-dark">Page Not Found</h2>
        <p className="text-muted">The page you were looking for doesn't exist on the student portal.</p>
        <div>
          <Link to="/" className="btn btn-primary px-4 py-2 rounded-3">Return to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <Notification />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/events/:id/register" element={<EventRegisterPage />} />
          {/* Legacy route compatibility */}
          <Route path="/register/:eventId" element={<LegacyRegisterRedirect />} />
          <Route path="/login" element={<StudentLoginPage />} />
          <Route path="/signup" element={<StudentSignUpPage />} />
          <Route path="/dashboard" element={<StudentDashboardPage />} />
          <Route path="/request-missing-event" element={<RequestMissingEventPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
