import { useEffect } from 'react'
import { X } from 'lucide-react'
import './Modal.css'

/*
  Modal
  A reusable popup dialog used for forms and confirmation messages.
  Closes when you click the X button, click outside, or press Escape.
*/
function Modal({ isOpen, title, subtitle, onClose, children, maxWidth = '600px' }) {
  // Listen for the Escape key while the modal is open
  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="modal"
        style={{ maxWidth }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal__header">
          <div>
            <h2 id="modal-title" className="modal__title">
              {title}
            </h2>
            {subtitle && <p className="modal__subtitle">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="modal__close-btn"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={19} />
          </button>
        </div>

        <div className="modal__body">{children}</div>
      </div>
    </div>
  )
}

export default Modal
