import { useState } from 'react'
import Modal from '../common/Modal'
import { DEPARTMENTS } from '../../data/initialData'
import { generateNextEmployeeId } from '../../utils/formatters'
import './EmployeeFormModal.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function buildInitialForm(employeeToEdit, employees) {
  if (employeeToEdit) {
    return { ...employeeToEdit }
  }

  return {
    id: generateNextEmployeeId(employees),
    name: '',
    email: '',
    phone: '',
    department: DEPARTMENTS[0],
    role: '',
    joiningDate: new Date().toISOString().split('T')[0],
  }
}

/*
  EmployeeFormModal
  Handles both adding a new employee and editing an existing employee.
  Includes clear validation messages under each field.
*/
function EmployeeFormModal({ employeeToEdit, employees, onSave, onClose }) {
  const isEditing = Boolean(employeeToEdit)
  const [formData, setFormData] = useState(() =>
    buildInitialForm(employeeToEdit, employees),
  )
  const [errors, setErrors] = useState({})

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    // Clear the error message as soon as the user starts fixing the field
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  function validateForm() {
    const newErrors = {}
    const trimmedId = formData.id.trim()
    const trimmedName = formData.name.trim()
    const trimmedEmail = formData.email.trim()
    const trimmedPhone = formData.phone.trim()
    const phoneDigits = trimmedPhone.replace(/\D/g, '')

    if (!trimmedId) {
      newErrors.id = 'Employee ID is required.'
    } else {
      const duplicate = employees.some(
        (emp) =>
          emp.id.toLowerCase() === trimmedId.toLowerCase() &&
          (!isEditing || emp.id !== employeeToEdit.id),
      )
      if (duplicate) {
        newErrors.id = 'This Employee ID is already used by another employee.'
      }
    }

    if (!trimmedName) {
      newErrors.name = 'Employee name is required.'
    } else if (trimmedName.length < 2) {
      newErrors.name = 'Name must be at least 2 characters.'
    }

    if (!trimmedEmail) {
      newErrors.email = 'Email address is required.'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address.'
    }

    if (!trimmedPhone) {
      newErrors.phone = 'Phone number is required.'
    } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      newErrors.phone = 'Enter a valid phone number (7 to 15 digits).'
    }

    if (!formData.department.trim()) {
      newErrors.department = 'Please select a department.'
    }

    if (!formData.role.trim()) {
      newErrors.role = 'Job role is required.'
    }

    if (!formData.joiningDate) {
      newErrors.joiningDate = 'Joining date is required.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!validateForm()) return

    onSave(
      {
        id: formData.id.trim().toUpperCase(),
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        department: formData.department.trim(),
        role: formData.role.trim(),
        joiningDate: formData.joiningDate,
      },
      isEditing ? employeeToEdit.id : null,
    )
  }

  return (
    <Modal
      isOpen
      title={isEditing ? 'Edit Employee' : 'Add New Employee'}
      subtitle={
        isEditing
          ? 'Update employee details and save your changes.'
          : 'Fill in the details below to register a new employee.'
      }
      onClose={onClose}
      maxWidth="640px"
    >
      <form className="employee-form" onSubmit={handleSubmit} noValidate>
        <div className="employee-form__grid">
          <div className="form-group">
            <label htmlFor="emp-id" className="form-label">
              Employee ID <span className="form-required">*</span>
            </label>
            <input
              id="emp-id"
              name="id"
              type="text"
              className={`form-input ${errors.id ? 'form-input--error' : ''}`}
              placeholder="e.g. EMP-1006"
              value={formData.id}
              onChange={handleChange}
            />
            {errors.id && <p className="form-error">{errors.id}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-name" className="form-label">
              Employee Name <span className="form-required">*</span>
            </label>
            <input
              id="emp-name"
              name="name"
              type="text"
              className={`form-input ${errors.name ? 'form-input--error' : ''}`}
              placeholder="Enter full name"
              value={formData.name}
              onChange={handleChange}
            />
            {errors.name && <p className="form-error">{errors.name}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-email" className="form-label">
              Email Address <span className="form-required">*</span>
            </label>
            <input
              id="emp-email"
              name="email"
              type="email"
              className={`form-input ${errors.email ? 'form-input--error' : ''}`}
              placeholder="name@company.com"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-phone" className="form-label">
              Phone Number <span className="form-required">*</span>
            </label>
            <input
              id="emp-phone"
              name="phone"
              type="tel"
              className={`form-input ${errors.phone ? 'form-input--error' : ''}`}
              placeholder="+91 98765 43210"
              value={formData.phone}
              onChange={handleChange}
            />
            {errors.phone && <p className="form-error">{errors.phone}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-department" className="form-label">
              Department <span className="form-required">*</span>
            </label>
            <select
              id="emp-department"
              name="department"
              className={`form-input ${errors.department ? 'form-input--error' : ''}`}
              value={formData.department}
              onChange={handleChange}
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
            {errors.department && <p className="form-error">{errors.department}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="emp-role" className="form-label">
              Job Role <span className="form-required">*</span>
            </label>
            <input
              id="emp-role"
              name="role"
              type="text"
              className={`form-input ${errors.role ? 'form-input--error' : ''}`}
              placeholder="e.g. Frontend Developer"
              value={formData.role}
              onChange={handleChange}
            />
            {errors.role && <p className="form-error">{errors.role}</p>}
          </div>

          <div className="form-group form-group--full">
            <label htmlFor="emp-joining-date" className="form-label">
              Joining Date <span className="form-required">*</span>
            </label>
            <input
              id="emp-joining-date"
              name="joiningDate"
              type="date"
              className={`form-input ${errors.joiningDate ? 'form-input--error' : ''}`}
              value={formData.joiningDate}
              onChange={handleChange}
            />
            {errors.joiningDate && (
              <p className="form-error">{errors.joiningDate}</p>
            )}
          </div>
        </div>

        <div className="employee-form__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn--primary">
            {isEditing ? 'Save Changes' : 'Register Employee'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default EmployeeFormModal
