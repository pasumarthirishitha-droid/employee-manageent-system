import { CheckCircle2, X } from 'lucide-react'
import './Toast.css'

/*
  Toast
  Displays a clean success message banner after adding, editing, or deleting.
*/
function Toast({ message, onClose }) {
  if (!message) return null

  return (
    <div className="toast" role="status" aria-live="polite">
      <div className="toast__content">
        <CheckCircle2 size={19} className="toast__icon" aria-hidden="true" />
        <span className="toast__message">{message}</span>
      </div>
      <button
        type="button"
        className="toast__close"
        onClick={onClose}
        aria-label="Dismiss notification"
      >
        <X size={16} />
      </button>
    </div>
  )
}

export default Toast
