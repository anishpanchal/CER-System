import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';

export default function HomePage() {
  const { user } = useAuth();
  const location = useLocation();
  const searchInputRef = useRef(null);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, [user]);

  useEffect(() => {
    if (!loading && location.hash === '#eventsList') {
      const el = document.getElementById('eventsList');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [loading, location.hash]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getEvents();
      setEvents(res.events || []);
    } catch (err) {
      setError('Could not load events. Please check the backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      searchInputRef.current?.focus();
    } else {
      document.getElementById('eventsList')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const filteredEvents = events.filter((ev) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      ev.title.toLowerCase().includes(term) ||
      ev.venue.toLowerCase().includes(term) ||
      ev.description.toLowerCase().includes(term)
    );
  });

  return (
    <div>
      {/* Blue Hero Banner */}
      <section className="college-hero text-center">
        <div className="container">
          <span
            className="badge bg-white text-primary px-3 py-2 rounded-pill fw-bold mb-3 shadow-sm"
            style={{ fontSize: '0.85rem' }}
          >
            <i className="bi bi-stars text-warning me-1"></i> Official Student Events Calendar
          </span>
          <h1 className="mb-3">College Event Registration System</h1>
          <p className="mb-4">
            Browse upcoming technical symposiums, hackathons, sports meets, and cultural festivals. Register with your student ID to secure your participation pass.
          </p>

          {/* Search Filter Box */}
          <div className="row justify-content-center">
            <div className="col-lg-7 col-md-9">
              <form onSubmit={handleSearchSubmit} className="card p-2 shadow-sm border-0" style={{ borderRadius: '10px' }}>
                <div className="input-group">
                  <span className="input-group-text bg-white border-0 text-muted ps-3">
                    <i className="bi bi-search fs-5"></i>
                  </span>
                  <input
                    ref={searchInputRef}
                    type="text"
                    id="searchEventsInput"
                    className="form-control border-0 shadow-none ps-2"
                    placeholder="Search by event title, venue, or topic..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ fontSize: '1rem' }}
                  />
                  {searchTerm && (
                    <button
                      className="btn btn-link text-muted border-0 me-1"
                      type="button"
                      onClick={() => setSearchTerm('')}
                      aria-label="Clear search"
                    >
                      <i className="bi bi-x-circle-fill"></i>
                    </button>
                  )}
                  <button className="btn btn-primary px-4 fw-semibold" style={{ borderRadius: '6px' }} type="submit">
                    Search
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Request an Event We Missed - Prominent Callout Banner */}
      <div className="container my-4">
        <div
          className="card border-0 rounded-4 shadow-sm overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #0a1e40 0%, #0f2b5c 100%)',
            color: '#ffffff',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div className="card-body p-4 p-md-5">
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <span className="badge bg-warning text-dark fw-bold px-3 py-1 rounded-pill mb-2">
                  <i className="bi bi-lightbulb-fill me-1"></i> Student Proposal Initiative
                </span>
                <h3 className="fw-bold mb-2 text-white fs-4">
                  Couldn't find your favorite event or competition in our college fest?
                </h3>
                <p className="mb-0 text-light opacity-90" style={{ fontSize: '0.96rem', lineHeight: '1.6' }}>
                  Tell us what you want! Submit your request and let the college administration know which additional events students would love to participate in.
                </p>
              </div>
              <div className="col-lg-4 text-lg-end text-start">
                <Link
                  to="/request-missing-event"
                  className="btn btn-warning btn-lg px-4 py-3 fw-bold rounded-3 shadow d-inline-flex align-items-center gap-2"
                >
                  <i className="bi bi-plus-circle-fill"></i>
                  <span>Request an Event We Missed</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Events Section */}
      <section className="container pb-5" id="eventsList">
        {/* Category & Status Header */}
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
          <div>
            <h3 className="fw-bold mb-1" style={{ color: 'var(--navy-blue)' }}>
              Upcoming Campus Events
            </h3>
            <p className="text-muted mb-0 small">Open for registrations across all departments and academic years</p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2 rounded-pill fw-semibold">
              <i className="bi bi-calendar3 me-1"></i>
              <span>{filteredEvents.length} Event{filteredEvents.length !== 1 ? 's' : ''} {searchTerm.trim() ? 'Matching' : 'Scheduled'}</span>
            </span>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger py-3 rounded-3 mb-4 d-flex align-items-center justify-content-between">
            <span>
              <i className="bi bi-exclamation-octagon-fill me-2"></i> {error}
            </span>
            <button className="btn btn-sm btn-outline-danger" onClick={fetchEvents}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" style={{ width: '3rem', height: '3rem' }}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3 text-muted fw-semibold">Fetching upcoming campus events...</p>
          </div>
        ) : (
          <div className="row g-4" id="eventsGrid">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event) => <EventCard key={event.id} event={event} />)
            ) : (
              <div className="col-12">
                <div className="card p-5 text-center border-0 shadow-sm rounded-4">
                  <i className="bi bi-calendar-x fs-1 text-muted mb-3"></i>
                  <h4 className="text-dark">No Events Found</h4>
                  <p className="text-muted">
                    {searchTerm
                      ? `No events matched your search "${searchTerm}". Try searching for another topic or venue.`
                      : 'Currently there are no active events in the system. Log into the admin portal to publish new events.'}
                  </p>
                  <div className="mt-2">
                    {searchTerm ? (
                      <button className="btn btn-outline-primary" onClick={() => setSearchTerm('')}>
                        Clear Search Filter
                      </button>
                    ) : (
                      <a href="/admin/events/event/add/" className="btn-college-blue">
                        <i className="bi bi-plus-circle me-1"></i> Add Event in Admin
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
