import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Notification() {
  const { message, clearMessage } = useAuth();

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      clearMessage();
    }, 6000);
    return () => clearTimeout(timer);
  }, [message, clearMessage]);

  if (!message) return null;

  const isSuccess = message.type === 'success';
  const isError = message.type === 'error' || message.type === 'danger';

  const alertClass = isSuccess
    ? 'alert-success'
    : isError
    ? 'alert-danger'
    : 'alert-info';

  const iconClass = isSuccess
    ? 'bi-check-circle-fill text-success'
    : isError
    ? 'bi-exclamation-triangle-fill text-danger'
    : 'bi-info-circle-fill text-info';

  return (
    <div className="container mt-3 no-print">
      <div
        className={`alert ${alertClass} alert-dismissible fade show d-flex align-items-center shadow-sm rounded-3 py-3 px-4`}
        role="alert"
      >
        <i className={`bi ${iconClass} fs-5 me-2`}></i>
        <div className="flex-grow-1 fw-medium">{message.text}</div>
        <button
          type="button"
          className="btn-close shadow-none"
          onClick={clearMessage}
          aria-label="Close"
        ></button>
      </div>
    </div>
  );
}
