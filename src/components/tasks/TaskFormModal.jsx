import { useState } from 'react'
import Modal from '../common/Modal'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  generateNextTaskId,
} from '../../data/taskData'
import './TaskFormModal.css'

function getTodayDate() {
  return new Date().toISOString().split('T')[0]
}

function buildInitialTaskForm(taskToEdit, employees) {
  if (taskToEdit) {
    return { ...taskToEdit }
  }

  return {
    title: '',
    description: '',
    employeeId: employees[0]?.id || '',
    startDate: getTodayDate(),
    dueDate: getTodayDate(),
    priority: 'Medium',
    status: 'Pending',
  }
}

/*
  TaskFormModal
  Popup form used to both create a new task and edit an existing task.
  Connects directly to the employee list so tasks can be assigned to real employees.
*/
function TaskFormModal({ taskToEdit, tasks, employees, onSave, onClose }) {
  const isEditing = Boolean(taskToEdit)
  const [formData, setFormData] = useState(() =>
    buildInitialTaskForm(taskToEdit, employees),
  )
  const [errors, setErrors] = useState({})

  // Check if an edited task belongs to an employee who was later removed
  const assignedEmployeeMissing =
    isEditing &&
    formData.employeeId &&
    !employees.some((emp) => emp.id === formData.employeeId)

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
    if (name === 'startDate' && errors.dueDate) {
      setErrors((prev) => ({ ...prev, dueDate: '' }))
    }
  }

  function validateForm() {
    const newErrors = {}
    const trimmedTitle = formData.title.trim()
    const trimmedDescription = formData.description.trim()

    if (!trimmedTitle) {
      newErrors.title = 'Task title is required.'
    } else if (trimmedTitle.length < 3) {
      newErrors.title = 'Title must be at least 3 characters.'
    }

    if (!trimmedDescription) {
      newErrors.description = 'Task description is required.'
    } else if (trimmedDescription.length < 5) {
      newErrors.description = 'Please write a short description (at least 5 characters).'
    }

    if (!formData.employeeId) {
      newErrors.employeeId = 'Please assign this task to an employee.'
    }

    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required.'
    }

    if (!formData.dueDate) {
      newErrors.dueDate = 'Due date is required.'
    } else if (formData.startDate && formData.dueDate < formData.startDate) {
      newErrors.dueDate = 'Due date cannot be earlier than start date.'
    }

    if (!TASK_PRIORITIES.includes(formData.priority)) {
      newErrors.priority = 'Please select a valid priority.'
    }

    if (!TASK_STATUSES.includes(formData.status)) {
      newErrors.status = 'Please select a valid status.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!validateForm()) return

    onSave(
      {
        id: isEditing ? taskToEdit.id : generateNextTaskId(tasks),
        title: formData.title.trim(),
        description: formData.description.trim(),
        employeeId: formData.employeeId,
        startDate: formData.startDate,
        dueDate: formData.dueDate,
        priority: formData.priority,
        status: formData.status,
      },
      isEditing,
    )
  }

  return (
    <Modal
      isOpen
      title={isEditing ? 'Edit Task' : 'Create New Task'}
      subtitle={
        isEditing
          ? `Updating task ${taskToEdit.id}. Save when finished.`
          : 'Assign a new task to a team member with dates and priority.'
      }
      onClose={onClose}
      maxWidth="640px"
    >
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="task-form__grid">
          <div className="task-form__group task-form__group--full">
            <label htmlFor="task-title" className="task-form__label">
              Task Title <span className="task-form__required">*</span>
            </label>
            <input
              id="task-title"
              name="title"
              type="text"
              className={`task-form__input ${errors.title ? 'task-form__input--error' : ''}`}
              placeholder="e.g. Prepare Q1 attendance report"
              value={formData.title}
              onChange={handleChange}
            />
            {errors.title && <p className="task-form__error">{errors.title}</p>}
          </div>

          <div className="task-form__group task-form__group--full">
            <label htmlFor="task-description" className="task-form__label">
              Description <span className="task-form__required">*</span>
            </label>
            <textarea
              id="task-description"
              name="description"
              rows="3"
              className={`task-form__textarea ${
                errors.description ? 'task-form__input--error' : ''
              }`}
              placeholder="Describe what needs to be done..."
              value={formData.description}
              onChange={handleChange}
            />
            {errors.description && (
              <p className="task-form__error">{errors.description}</p>
            )}
          </div>

          <div className="task-form__group task-form__group--full">
            <label htmlFor="task-employee" className="task-form__label">
              Assign To Employee <span className="task-form__required">*</span>
            </label>
            <select
              id="task-employee"
              name="employeeId"
              className={`task-form__input ${
                errors.employeeId ? 'task-form__input--error' : ''
              }`}
              value={formData.employeeId}
              onChange={handleChange}
              disabled={employees.length === 0 && !assignedEmployeeMissing}
            >
              <option value="">
                {employees.length === 0
                  ? 'No employees available (add one first)'
                  : 'Select an employee'}
              </option>
              {assignedEmployeeMissing && (
                <option value={formData.employeeId}>
                  Former Employee ({formData.employeeId})
                </option>
              )}
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name} ({employee.id}) — {employee.department}
                </option>
              ))}
            </select>
            {errors.employeeId && (
              <p className="task-form__error">{errors.employeeId}</p>
            )}
          </div>

          <div className="task-form__group">
            <label htmlFor="task-start-date" className="task-form__label">
              Start Date <span className="task-form__required">*</span>
            </label>
            <input
              id="task-start-date"
              name="startDate"
              type="date"
              className={`task-form__input ${
                errors.startDate ? 'task-form__input--error' : ''
              }`}
              value={formData.startDate}
              onChange={handleChange}
            />
            {errors.startDate && (
              <p className="task-form__error">{errors.startDate}</p>
            )}
          </div>

          <div className="task-form__group">
            <label htmlFor="task-due-date" className="task-form__label">
              Due Date <span className="task-form__required">*</span>
            </label>
            <input
              id="task-due-date"
              name="dueDate"
              type="date"
              className={`task-form__input ${
                errors.dueDate ? 'task-form__input--error' : ''
              }`}
              value={formData.dueDate}
              onChange={handleChange}
            />
            {errors.dueDate && (
              <p className="task-form__error">{errors.dueDate}</p>
            )}
          </div>

          <div className="task-form__group">
            <label htmlFor="task-priority" className="task-form__label">
              Priority <span className="task-form__required">*</span>
            </label>
            <select
              id="task-priority"
              name="priority"
              className={`task-form__input ${
                errors.priority ? 'task-form__input--error' : ''
              }`}
              value={formData.priority}
              onChange={handleChange}
            >
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>
            {errors.priority && (
              <p className="task-form__error">{errors.priority}</p>
            )}
          </div>

          <div className="task-form__group">
            <label htmlFor="task-status" className="task-form__label">
              Status <span className="task-form__required">*</span>
            </label>
            <select
              id="task-status"
              name="status"
              className={`task-form__input ${
                errors.status ? 'task-form__input--error' : ''
              }`}
              value={formData.status}
              onChange={handleChange}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            {errors.status && <p className="task-form__error">{errors.status}</p>}
          </div>
        </div>

        <div className="task-form__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onClose}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn--primary">
            {isEditing ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default TaskFormModal
