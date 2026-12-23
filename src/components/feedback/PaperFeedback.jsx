import { useId } from "react";

export function PaperAlert({ message, variant = "warning", onDismiss }) {
  if (!message) return null;

  return (
    <div
      className={`alert alert-${variant} paper-feedback-alert`}
      role={variant === "danger" ? "alert" : "status"}
    >
      <span>{message}</span>
      <button
        type="button"
        className="btn-close paper-feedback-close"
        aria-label="Dismiss message"
        onClick={onDismiss}
      >
        ×
      </button>
    </div>
  );
}

export function PaperModal({
  title,
  message,
  onClose,
  onConfirm,
  confirmLabel = "Confirm",
}) {
  const modalId = `paper-modal-${useId()}`;
  if (!message) return null;

  return (
    <>
      <input
        id={modalId}
        className="modal-state"
        type="checkbox"
        checked
        onChange={(event) => {
          if (!event.target.checked) onClose();
        }}
      />
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${modalId}-title`}
        aria-describedby={`${modalId}-message`}
        onClick={(event) => event.stopPropagation()}
      >
        <label
          className="modal-bg"
          htmlFor={modalId}
          aria-label="Close dialog"
        />
        <div className="modal-body">
          <label className="btn-close" htmlFor={modalId} aria-label="Close">
            ×
          </label>
          <h4 className="modal-title" id={`${modalId}-title`}>
            {title}
          </h4>
          <p className="modal-text" id={`${modalId}-message`}>
            {message}
          </p>
          <button type="button" className="paper-btn" onClick={onClose}>
            {onConfirm ? "Cancel" : "Close"}
          </button>
          {onConfirm && (
            <button
              type="button"
              className="paper-btn btn-danger"
              onClick={onConfirm}
            >
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </>
  );
}
