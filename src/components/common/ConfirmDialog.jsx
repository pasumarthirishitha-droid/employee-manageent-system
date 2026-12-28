import { AlertTriangle } from 'lucide-react'
import Modal from './Modal'
import './ConfirmDialog.css'

/*
  ConfirmDialog
  Asks the user to confirm before permanently deleting a record.
*/
function ConfirmDialog({
  isOpen,
  title = 'Confirm Delete',
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onCancel} maxWidth="440px">
      <div className="confirm-dialog">
        <div className="confirm-dialog__icon" aria-hidden="true">
          <AlertTriangle size={24} />
        </div>
        <p className="confirm-dialog__message">{message}</p>
        <div className="confirm-dialog__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default ConfirmDialog
