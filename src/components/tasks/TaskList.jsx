import { useState } from 'react'
import { CheckSquare, Pencil, Trash2, Calendar } from 'lucide-react'
import { TASK_STATUSES } from '../../data/taskData'
import { formatDate, getInitials } from '../../utils/formatters'
import './TaskList.css'

function getPriorityClass(priority) {
  if (priority === 'High') return 'priority-badge--high'
  if (priority === 'Medium') return 'priority-badge--medium'
  return 'priority-badge--low'
}

function getStatusClass(status) {
  if (status === 'Completed') return 'status-select--completed'
  if (status === 'In Progress') return 'status-select--progress'
  return 'status-select--pending'
}

/*
  TaskList
  Responsive table showing tasks, assigned employees, priorities,
  inline status dropdowns, start/due dates, and edit/delete buttons.
*/
function TaskList({
  tasks,
  employeeMap,
  hasActiveFilters,
  onStatusChange,
  onEdit,
  onDelete,
  onResetFilters,
  onCreateNew,
}) {
  const [today] = useState(() => new Date().toISOString().split('T')[0])

  if (tasks.length === 0) {
    return (
      <div className="task-empty">
        <div className="task-empty__icon" aria-hidden="true">
          <CheckSquare size={28} />
        </div>
        <h2 className="task-empty__title">
          {hasActiveFilters ? 'No matching tasks found' : 'No tasks yet'}
        </h2>
        <p className="task-empty__text">
          {hasActiveFilters
            ? 'Try changing your search text or clearing one of the filters.'
            : 'Click "Create New Task" to assign work to an employee.'}
        </p>
        {hasActiveFilters ? (
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onResetFilters}
          >
            Reset Filters
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={onCreateNew}>
            Create New Task
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="task-table-wrapper">
      <table className="task-table">
        <thead>
          <tr>
            <th>Task</th>
            <th>Assigned To</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Dates</th>
            <th className="task-table__actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => {
            const employee = employeeMap.get(task.employeeId)
            const isOverdue =
              task.status !== 'Completed' && task.dueDate && task.dueDate < today

            return (
              <tr key={task.id}>
                <td>
                  <div className="task-cell">
                    <span className="task-id-badge">{task.id}</span>
                    <span className="task-cell__title">{task.title}</span>
                    <p className="task-cell__desc">{task.description}</p>
                  </div>
                </td>

                <td>
                  {employee ? (
                    <div className="task-assignee">
                      <div className="task-assignee__avatar" aria-hidden="true">
                        {getInitials(employee.name)}
                      </div>
                      <div className="task-assignee__info">
                        <span className="task-assignee__name">{employee.name}</span>
                        <span className="task-assignee__meta">
                          {employee.id} · {employee.department}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <span className="task-assignee__missing">
                      Removed employee ({task.employeeId})
                    </span>
                  )}
                </td>

                <td>
                  <span
                    className={`priority-badge ${getPriorityClass(task.priority)}`}
                  >
                    {task.priority}
                  </span>
                </td>

                <td>
                  <label htmlFor={`status-${task.id}`} className="sr-only">
                    Change status for {task.title}
                  </label>
                  <select
                    id={`status-${task.id}`}
                    className={`status-select ${getStatusClass(task.status)}`}
                    value={task.status}
                    onChange={(event) => onStatusChange(task.id, event.target.value)}
                  >
                    {TASK_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>

                <td>
                  <div className="task-dates">
                    <span className="task-dates__row">
                      <Calendar size={14} aria-hidden="true" />
                      <span>
                        {formatDate(task.startDate)} → {formatDate(task.dueDate)}
                      </span>
                    </span>
                    {isOverdue && (
                      <span className="task-overdue-badge">Overdue</span>
                    )}
                  </div>
                </td>

                <td>
                  <div className="task-actions">
                    <button
                      type="button"
                      className="task-icon-btn task-icon-btn--edit"
                      onClick={() => onEdit(task)}
                      aria-label={`Edit ${task.title}`}
                      title="Edit task"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="task-icon-btn task-icon-btn--delete"
                      onClick={() => onDelete(task)}
                      aria-label={`Delete ${task.title}`}
                      title="Delete task"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default TaskList
