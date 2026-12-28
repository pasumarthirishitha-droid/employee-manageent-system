import { useState } from 'react'
import { CalendarDays } from 'lucide-react'
import Modal from '../common/Modal'
import {
  LEAVE_TYPES,
  calculateLeaveDays,
  generateNextLeaveId,
} from '../../data/leaveData'
import './LeaveFormModal.css'

function getTodayDate() {
  return new Date().toISOString().split('T')[0]
}

/*
  LeaveFormModal
  Popup form for submitting a new employee leave request.
  Automatically calculates total leave days as start and end dates change.
*/
function LeaveFormModal({ employees, leaves, onSave, onClose }) {
  const [formData, setFormData] = useState(() => {
    const today = getTodayDate()
    return {
      employeeId: employees[0]?.id || '',
      leaveType: LEAVE_TYPES[0],
      startDate: today,
      endDate: today,
      reason: '',
    }
  })
  const [errors, setErrors] = useState({})

  const totalDays = calculateLeaveDays(formData.startDate, formData.endDate)

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (name === 'startDate' && errors.endDate) {
      setErrors((prev) => ({ ...prev, endDate: '' }))
    }
  }

  function validateForm() {
    const newErrors = {}
    const trimmedReason = formData.reason.trim()

    if (!formData.employeeId) {
      newErrors.employeeId = 'Please select an employee.'
    }

    if (!LEAVE_TYPES.includes(formData.leaveType)) {
      newErrors.leaveType = 'Please choose a valid leave type.'
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required.'
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required.'
    } else if (formData.startDate && formData.endDate < formData.startDate) {
      newErrors.endDate = 'End date cannot be earlier than start date.'
    }

    if (!trimmedReason) {
      newErrors.reason = 'Please provide a brief reason for the leave.'
    } else if (trimmedReason.length < 5) {
      newErrors.reason = 'Reason must be at least 5 characters.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!validateForm()) return

    onSave({
      id: generateNextLeaveId(leaves),
      employeeId: formData.employeeId,
      leaveType: formData.leaveType,
      startDate: formData.startDate,
      endDate: formData.endDate,
      days: calculateLeaveDays(formData.startDate, formData.endDate),
      reason: formData.reason.trim(),
      status: 'Pending',
      appliedDate: getTodayDate(),
    })
  }

  return (
    <Modal
      isOpen
      title="New Leave Request"
      subtitle="Submit a leave request for approval by Admin."
      onClose={onClose}
      maxWidth="580px"
    >
      <form className="leave-form" onSubmit={handleSubmit} noValidate>
        <div className="leave-form__grid">
          <div className="leave-form__group leave-form__group--full">
            <label htmlFor="leave-employee" className="leave-form__label">
              Employee <span className="leave-form__required">*</span>
            </label>
            <select
              id="leave-employee"
              name="employeeId"
              className={`leave-form__input ${
                errors.employeeId ? 'leave-form__input--error' : ''
              }`}
              value={formData.employeeId}
              onChange={handleChange}
              disabled={employees.length === 0}
            >
              <option value="">
                {employees.length === 0
                  ? 'No employees available (add one first)'
                  : 'Select an employee'}
              </option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name} ({employee.id}) — {employee.department}
                </option>
              ))}
            </select>
            {errors.employeeId && (
              <p className="leave-form__error">{errors.employeeId}</p>
            )}
          </div>

          <div className="leave-form__group leave-form__group--full">
            <label htmlFor="leave-type" className="leave-form__label">
              Leave Type <span className="leave-form__required">*</span>
            </label>
            <select
              id="leave-type"
              name="leaveType"
              className={`leave-form__input ${
                errors.leaveType ? 'leave-form__input--error' : ''
              }`}
              value={formData.leaveType}
              onChange={handleChange}
            >
              {LEAVE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.leaveType && (
              <p className="leave-form__error">{errors.leaveType}</p>
            )}
          </div>

          <div className="leave-form__group">
            <label htmlFor="leave-start" className="leave-form__label">
              Start Date <span className="leave-form__required">*</span>
            </label>
            <input
              id="leave-start"
              name="startDate"
              type="date"
              className={`leave-form__input ${
                errors.startDate ? 'leave-form__input--error' : ''
              }`}
              value={formData.startDate}
              onChange={handleChange}
            />
            {errors.startDate && (
              <p className="leave-form__error">{errors.startDate}</p>
            )}
          </div>

          <div className="leave-form__group">
            <label htmlFor="leave-end" className="leave-form__label">
              End Date <span className="leave-form__required">*</span>
            </label>
            <input
              id="leave-end"
              name="endDate"
              type="date"
              className={`leave-form__input ${
                errors.endDate ? 'leave-form__input--error' : ''
              }`}
              value={formData.endDate}
              onChange={handleChange}
            />
            {errors.endDate && (
              <p className="leave-form__error">{errors.endDate}</p>
            )}
          </div>
        </div>

        {/* Live Calculated Days Preview */}
        <div
          className={`leave-days-preview ${
            totalDays === 0 ? 'leave-days-preview--invalid' : ''
          }`}
        >
          <CalendarDays size={18} aria-hidden="true" />
          <span>
            {totalDays > 0
              ? `Total Leave Days: ${totalDays} ${totalDays === 1 ? 'day' : 'days'}`
              : 'Select a valid start and end date to calculate days.'}
          </span>
        </div>

        <div className="leave-form__group">
          <label htmlFor="leave-reason" className="leave-form__label">
            Reason <span className="leave-form__required">*</span>
          </label>
          <textarea
            id="leave-reason"
            name="reason"
            rows="3"
            className={`leave-form__textarea ${
              errors.reason ? 'leave-form__input--error' : ''
            }`}
            placeholder="Write a brief reason for this leave request..."
            value={formData.reason}
            onChange={handleChange}
          />
          {errors.reason && <p className="leave-form__error">{errors.reason}</p>}
        </div>

        <div className="leave-form__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn--primary"
            disabled={employees.length === 0}
          >
            Submit Leave Request
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default LeaveFormModal
