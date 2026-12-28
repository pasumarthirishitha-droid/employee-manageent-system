import { useState } from 'react'
import Modal from '../common/Modal'
import {
  ATTENDANCE_STATUSES,
  LATE_AFTER_TIME,
  buildAttendanceId,
  isCheckInLate,
} from '../../data/attendanceData'
import { formatDate } from '../../utils/formatters'
import './AttendanceEditModal.css'

function buildInitialForm(employee, date, existingRecord) {
  if (existingRecord) {
    return {
      status: existingRecord.status,
      checkIn: existingRecord.checkIn || '',
      checkOut: existingRecord.checkOut || '',
      note: existingRecord.note || '',
    }
  }

  return {
    status: 'Present',
    checkIn: '09:00',
    checkOut: '',
    note: '',
  }
}

/*
  AttendanceEditModal
  Popup form to mark or edit an employee's attendance status,
  check-in time, check-out time, and optional note.
*/
function AttendanceEditModal({ employee, date, existingRecord, onSave, onClose }) {
  const isEditing = Boolean(existingRecord)
  const [formData, setFormData] = useState(() =>
    buildInitialForm(employee, date, existingRecord),
  )
  const [errors, setErrors] = useState({})

  function handleStatusChange(newStatus) {
    setFormData((prev) => {
      if (newStatus === 'Absent') {
        return { ...prev, status: newStatus, checkIn: '', checkOut: '' }
      }

      // Provide a sensible default check-in time when switching back from Absent
      const defaultCheckIn = newStatus === 'Late' ? '09:45' : '09:00'
      return {
        ...prev,
        status: newStatus,
        checkIn: prev.checkIn || defaultCheckIn,
      }
    })
    setErrors({})
  }

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (name === 'checkIn' && errors.checkOut) {
      setErrors((prev) => ({ ...prev, checkOut: '' }))
    }
  }

  function validateForm() {
    const newErrors = {}

    if (!ATTENDANCE_STATUSES.includes(formData.status)) {
      newErrors.status = 'Please choose a valid attendance status.'
    }

    if (formData.status !== 'Absent') {
      if (!formData.checkIn) {
        newErrors.checkIn = 'Check-in time is required for Present or Late.'
      }

      if (formData.checkIn && formData.checkOut && formData.checkOut < formData.checkIn) {
        newErrors.checkOut = 'Check-out time cannot be earlier than check-in time.'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!validateForm()) return

    onSave({
      id: buildAttendanceId(date, employee.id),
      date,
      employeeId: employee.id,
      status: formData.status,
      checkIn: formData.status === 'Absent' ? '' : formData.checkIn,
      checkOut: formData.status === 'Absent' ? '' : formData.checkOut,
      note: formData.note.trim(),
    })
  }

  const showLateHint =
    formData.status === 'Present' && isCheckInLate(formData.checkIn)

  return (
    <Modal
      isOpen
      title={isEditing ? 'Edit Attendance Record' : 'Mark Attendance'}
      subtitle={`${employee.name} (${employee.id}) · ${formatDate(date)}`}
      onClose={onClose}
      maxWidth="520px"
    >
      <form className="attendance-form" onSubmit={handleSubmit} noValidate>
        <div className="attendance-form__group">
          <span className="attendance-form__label">
            Status <span className="attendance-form__required">*</span>
          </span>
          <div className="status-toggle-group" role="group" aria-label="Attendance status">
            {ATTENDANCE_STATUSES.map((statusOption) => (
              <button
                key={statusOption}
                type="button"
                className={`status-toggle-btn status-toggle-btn--${statusOption.toLowerCase()} ${
                  formData.status === statusOption ? 'is-selected' : ''
                }`}
                onClick={() => handleStatusChange(statusOption)}
              >
                {statusOption}
              </button>
            ))}
          </div>
          {errors.status && <p className="attendance-form__error">{errors.status}</p>}
        </div>

        <div className="attendance-form__grid">
          <div className="attendance-form__group">
            <label htmlFor="att-checkin" className="attendance-form__label">
              Check-in Time {formData.status !== 'Absent' && <span className="attendance-form__required">*</span>}
            </label>
            <input
              id="att-checkin"
              name="checkIn"
              type="time"
              className={`attendance-form__input ${
                errors.checkIn ? 'attendance-form__input--error' : ''
              }`}
              value={formData.checkIn}
              onChange={handleChange}
              disabled={formData.status === 'Absent'}
            />
            {errors.checkIn && (
              <p className="attendance-form__error">{errors.checkIn}</p>
            )}
            {showLateHint && (
              <p className="attendance-form__hint">
                Check-in is after {LATE_AFTER_TIME}. Consider marking as Late.
              </p>
            )}
          </div>

          <div className="attendance-form__group">
            <label htmlFor="att-checkout" className="attendance-form__label">
              Check-out Time
            </label>
            <input
              id="att-checkout"
              name="checkOut"
              type="time"
              className={`attendance-form__input ${
                errors.checkOut ? 'attendance-form__input--error' : ''
              }`}
              value={formData.checkOut}
              onChange={handleChange}
              disabled={formData.status === 'Absent'}
            />
            {errors.checkOut && (
              <p className="attendance-form__error">{errors.checkOut}</p>
            )}
          </div>
        </div>

        <div className="attendance-form__group">
          <label htmlFor="att-note" className="attendance-form__label">
            Note (optional)
          </label>
          <input
            id="att-note"
            name="note"
            type="text"
            className="attendance-form__input"
            placeholder="e.g. Working from home, traffic delay, sick leave"
            value={formData.note}
            onChange={handleChange}
          />
        </div>

        <div className="attendance-form__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn--primary">
            {isEditing ? 'Save Changes' : 'Save Attendance'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default AttendanceEditModal
