import { useState } from 'react'
import { CalendarClock } from 'lucide-react'
import Modal from '../common/Modal'
import {
  ATTENDANCE_STATUSES,
  DEFAULT_CHECK_IN,
  DEFAULT_CHECK_OUT,
  LATE_THRESHOLD_TIME,
  generateNextAttendanceId,
} from '../../data/attendanceData'
import {
  getStatusFromCheckIn,
  isValidTimeRange,
} from '../../utils/attendance'
import './AttendanceFormModal.css'

/*
  AttendanceFormModal
  Used both to mark a new attendance record and to edit an existing one.
  The employee list comes from the existing Employees data (LocalStorage).
*/
function buildInitialForm(recordToEdit, employees, records, defaultDate) {
  if (recordToEdit) {
    return { ...recordToEdit }
  }

  // Suggest the first employee who has not been marked for this date yet.
  const firstUnmarked = employees.find(
    (employee) =>
      !records.some(
        (record) =>
          record.employeeId === employee.id && record.date === defaultDate,
      ),
  )

  return {
    id: generateNextAttendanceId(records),
    employeeId: firstUnmarked?.id || employees[0]?.id || '',
    date: defaultDate,
    status: 'Present',
    checkIn: DEFAULT_CHECK_IN,
    checkOut: DEFAULT_CHECK_OUT,
  }
}

function AttendanceFormModal({
  recordToEdit,
  records,
  employees,
  defaultDate,
  onSave,
  onClose,
}) {
  const isEditing = Boolean(recordToEdit)
  const [formData, setFormData] = useState(() =>
    buildInitialForm(recordToEdit, employees, records, defaultDate),
  )
  const [errors, setErrors] = useState({})

  function updateField(name, value) {
    setFormData((prev) => {
      const next = { ...prev, [name]: value }

      // Absent employees do not need check-in or check-out times.
      if (name === 'status' && value === 'Absent') {
        next.checkIn = ''
        next.checkOut = ''
      }

      if (name === 'status' && value !== 'Absent' && !prev.checkIn) {
        next.checkIn = DEFAULT_CHECK_IN
      }

      if (name === 'status' && value !== 'Absent' && !prev.checkOut) {
        next.checkOut = DEFAULT_CHECK_OUT
      }

      // Check-in after 09:30 is automatically flagged as Late.
      if (name === 'checkIn' && value && next.status !== 'Absent') {
        next.status = getStatusFromCheckIn(value)
      }

      return next
    })

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  function validateForm() {
    const newErrors = {}

    if (!formData.employeeId) {
      newErrors.employeeId = 'Please select an employee.'
    } else if (!employees.some((employee) => employee.id === formData.employeeId)) {
      newErrors.employeeId = 'Select a valid employee from the directory.'
    }

    if (!formData.date) {
      newErrors.date = 'Attendance date is required.'
    }

    if (!ATTENDANCE_STATUSES.includes(formData.status)) {
      newErrors.status = 'Please choose Present, Absent, or Late.'
    }

    // Only one attendance record is allowed per employee per date.
    const duplicate = records.some(
      (record) =>
        record.employeeId === formData.employeeId &&
        record.date === formData.date &&
        (!isEditing || record.id !== recordToEdit.id),
    )
    if (duplicate) {
      newErrors.employeeId =
        'Attendance for this employee on this date already exists. Edit that record instead.'
    }

    if (formData.status !== 'Absent') {
      if (!formData.checkIn) {
        newErrors.checkIn = 'Check-in time is required.'
      }
      if (!formData.checkOut) {
        newErrors.checkOut = 'Check-out time is required.'
      }
      if (!isValidTimeRange(formData.checkIn, formData.checkOut)) {
        newErrors.checkOut = 'Check-out time must be later than check-in time.'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (!validateForm()) return

    onSave({
      id: formData.id,
      employeeId: formData.employeeId,
      date: formData.date,
      status: formData.status,
      checkIn: formData.status === 'Absent' ? '' : formData.checkIn,
      checkOut: formData.status === 'Absent' ? '' : formData.checkOut,
    })
  }

  return (
    <Modal
      isOpen
      title={isEditing ? 'Edit Attendance Record' : 'Mark Attendance'}
      subtitle={
        isEditing
          ? 'Update the status, date, or timings for this record.'
          : 'Record attendance for an employee from your existing directory.'
      }
      onClose={onClose}
      maxWidth="580px"
    >
      <form className="attendance-form" onSubmit={handleSubmit} noValidate>
        <div className="attendance-form__grid">
          <div className="attendance-form__field attendance-form__field--full">
            <label htmlFor="att-employee" className="attendance-form__label">
              Employee <span className="attendance-form__required">*</span>
            </label>
            <select
              id="att-employee"
              name="employeeId"
              className={`attendance-form__input ${errors.employeeId ? 'attendance-form__input--error' : ''}`}
              value={formData.employeeId}
              onChange={(event) => updateField('employeeId', event.target.value)}
            >
              <option value="">Select an employee</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name} ({employee.id}) — {employee.department}
                </option>
              ))}
            </select>
            {errors.employeeId && (
              <p className="attendance-form__error">{errors.employeeId}</p>
            )}
          </div>

          <div className="attendance-form__field">
            <label htmlFor="att-date" className="attendance-form__label">
              Attendance Date <span className="attendance-form__required">*</span>
            </label>
            <input
              id="att-date"
              name="date"
              type="date"
              className={`attendance-form__input ${errors.date ? 'attendance-form__input--error' : ''}`}
              value={formData.date}
              onChange={(event) => updateField('date', event.target.value)}
            />
            {errors.date && <p className="attendance-form__error">{errors.date}</p>}
          </div>

          <div className="attendance-form__field">
            <label htmlFor="att-status" className="attendance-form__label">
              Status <span className="attendance-form__required">*</span>
            </label>
            <select
              id="att-status"
              name="status"
              className={`attendance-form__input ${errors.status ? 'attendance-form__input--error' : ''}`}
              value={formData.status}
              onChange={(event) => updateField('status', event.target.value)}
            >
              {ATTENDANCE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {errors.status && <p className="attendance-form__error">{errors.status}</p>}
          </div>

          <div className="attendance-form__field">
            <label htmlFor="att-checkin" className="attendance-form__label">
              Check-in Time
            </label>
            <input
              id="att-checkin"
              name="checkIn"
              type="time"
              className={`attendance-form__input ${errors.checkIn ? 'attendance-form__input--error' : ''}`}
              value={formData.checkIn}
              disabled={formData.status === 'Absent'}
              onChange={(event) => updateField('checkIn', event.target.value)}
            />
            {errors.checkIn ? (
              <p className="attendance-form__error">{errors.checkIn}</p>
            ) : (
              <p className="attendance-form__hint">
                After {LATE_THRESHOLD_TIME} is marked Late automatically
              </p>
            )}
          </div>

          <div className="attendance-form__field">
            <label htmlFor="att-checkout" className="attendance-form__label">
              Check-out Time
            </label>
            <input
              id="att-checkout"
              name="checkOut"
              type="time"
              className={`attendance-form__input ${errors.checkOut ? 'attendance-form__input--error' : ''}`}
              value={formData.checkOut}
              disabled={formData.status === 'Absent'}
              onChange={(event) => updateField('checkOut', event.target.value)}
            />
            {errors.checkOut && (
              <p className="attendance-form__error">{errors.checkOut}</p>
            )}
          </div>
        </div>

        {formData.status === 'Absent' && (
          <div className="attendance-form__note">
            <CalendarClock size={16} aria-hidden="true" />
            <span>Absent records are saved without check-in or check-out times.</span>
          </div>
        )}

        <div className="attendance-form__actions">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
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

export default AttendanceFormModal
