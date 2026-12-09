import React from 'react';
import { Link } from 'react-router-dom';

export default function EventCard({ event }) {
  return (
    <div className="col-lg-4 col-md-6">
      <div className="event-card">
        {/* Event Image with Date Badge */}
        <div className="event-card-img-wrapper">
          <img
            src={event.image_url}
            alt={event.title}
            className="event-card-img"
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80';
            }}
          />
          <div className="event-date-badge">
            <i className="bi bi-calendar-event text-primary"></i>
            <span>{event.date_display}</span>
          </div>
        </div>

        {/* Event Details */}
        <div className="event-card-body">
          <h4 className="event-title">{event.title}</h4>
          <p className="event-desc">{event.description}</p>

          {/* Venue Info Box */}
          <div className="event-meta-info">
            <div className="d-flex align-items-center mb-1">
              <i className="bi bi-geo-alt-fill text-danger"></i>
              <strong>Venue:&nbsp;</strong>
              <span className="text-truncate">{event.venue}</span>
            </div>
            <div className="d-flex align-items-center">
              <i className="bi bi-clock-history text-primary"></i>
              <strong>Date:&nbsp;</strong>
              <span>{event.date_full}</span>
            </div>
          </div>

          {/* Action Button */}
          {event.is_registered ? (
            <Link
              to="/dashboard"
              className="btn btn-outline-success w-100 justify-content-center d-flex align-items-center gap-2 fw-semibold py-2 rounded-3"
            >
              <i className="bi bi-patch-check-fill"></i>
              <span>Registered (View Pass)</span>
            </Link>
          ) : (
            <Link
              to={`/events/${event.id}/register`}
              className="btn-college-blue w-100 justify-content-center"
            >
              <span>Register Now</span>
              <i className="bi bi-arrow-right"></i>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
