import { Pencil, Trash2, Users } from 'lucide-react'
import { formatDate, getInitials } from '../../utils/formatters'
import './EmployeeTable.css'

/*
  EmployeeTable
  Displays the filtered list of employees in a clean, responsive table.
  Shows a helpful empty state if no employees match.
*/
function EmployeeTable({
  employees,
  hasActiveFilters,
  onEdit,
  onDelete,
  onResetFilters,
  onAddNew,
}) {
  if (employees.length === 0) {
    return (
      <div className="employee-empty">
        <div className="employee-empty__icon" aria-hidden="true">
          <Users size={28} />
        </div>
        <h2 className="employee-empty__title">
          {hasActiveFilters ? 'No matching employees found' : 'No employees yet'}
        </h2>
        <p className="employee-empty__text">
          {hasActiveFilters
            ? 'Try adjusting your search text or department filter.'
            : 'Click "Add New Employee" to register your first team member.'}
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
          <button type="button" className="btn btn--primary" onClick={onAddNew}>
            Add New Employee
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="employee-table-wrapper">
      <table className="employee-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Employee ID</th>
            <th>Department</th>
            <th>Job Role</th>
            <th>Phone</th>
            <th>Joining Date</th>
            <th className="employee-table__actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((employee) => (
            <tr key={employee.id}>
              <td>
                <div className="employee-cell">
                  <div className="employee-cell__avatar" aria-hidden="true">
                    {getInitials(employee.name)}
                  </div>
                  <div className="employee-cell__info">
                    <span className="employee-cell__name">{employee.name}</span>
                    <span className="employee-cell__email">{employee.email}</span>
                  </div>
                </div>
              </td>
              <td>
                <span className="employee-id-badge">{employee.id}</span>
              </td>
              <td>
                <span className="department-badge">{employee.department}</span>
              </td>
              <td className="employee-table__text">{employee.role}</td>
              <td className="employee-table__text employee-table__nowrap">
                {employee.phone}
              </td>
              <td className="employee-table__text employee-table__nowrap">
                {formatDate(employee.joiningDate)}
              </td>
              <td>
                <div className="employee-actions">
                  <button
                    type="button"
                    className="icon-action-btn icon-action-btn--edit"
                    onClick={() => onEdit(employee)}
                    aria-label={`Edit ${employee.name}`}
                    title="Edit employee"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-action-btn icon-action-btn--delete"
                    onClick={() => onDelete(employee)}
                    aria-label={`Delete ${employee.name}`}
                    title="Delete employee"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default EmployeeTable
