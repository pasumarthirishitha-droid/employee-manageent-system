import { CalendarOff, Check, X } from 'lucide-react'
import { calculateLeaveDays } from '../../data/leaveData'
import { formatDate, getInitials } from '../../utils/formatters'
import './LeaveTable.css'

function getStatusBadgeClass(status) {
  if (status === 'Approved') return 'leave-status--approved'
  if (status === 'Rejected') return 'leave-status--rejected'
  return 'leave-status--pending'
}

function getTypeBadgeClass(leaveType) {
  if (leaveType === 'Sick Leave') return 'leave-type--sick'
  if (leaveType === 'Earned Leave') return 'leave-type--earned'
  return 'leave-type--casual'
}

/*
  LeaveTable
  Displays all employee leave records with calculated leave days,
  status badges, and Admin Approve / Reject action buttons.
*/
function LeaveTable({
  leaves,
  employeeMap,
  hasActiveFilters,
  onUpdateStatus,
  onResetFilters,
  onAddNew,
}) {
  if (leaves.length === 0) {
    return (
      <div className="leave-empty">
        <div className="leave-empty__icon" aria-hidden="true">
          <CalendarOff size={28} />
        </div>
        <h2 className="leave-empty__title">
          {hasActiveFilters ? 'No matching leave records' : 'No leave requests yet'}
        </h2>
        <p className="leave-empty__text">
          {hasActiveFilters
            ? 'Try changing your search text or clearing one of the filters.'
            : 'Click "New Leave Request" to submit the first employee leave record.'}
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
            New Leave Request
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="leave-table-wrapper">
      <table className="leave-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Employee ID</th>
            <th>Leave Type</th>
            <th>Dates</th>
            <th>Days</th>
            <th>Reason</th>
            <th>Status</th>
            <th className="leave-table__actions-col">Admin Action</th>
          </tr>
        </thead>
        <tbody>
          {leaves.map((leave) => {
            const employee = employeeMap.get(leave.employeeId)
            const displayName = employee?.name || 'Former Employee'
            const displayDept = employee?.department || 'Removed'
            const totalDays =
              leave.days || calculateLeaveDays(leave.startDate, leave.endDate)

            return (
              <tr key={leave.id}>
                <td>
                  <div className="leave-employee">
                    <div className="leave-employee__avatar" aria-hidden="true">
                      {getInitials(displayName)}
                    </div>
                    <div className="leave-employee__info">
                      <span className="leave-employee__name">{displayName}</span>
                      <span className="leave-employee__meta">
                        {leave.id} · {displayDept}
                      </span>
                    </div>
                  </div>
                </td>

                <td>
                  <span className="leave-id-badge">{leave.employeeId}</span>
                </td>

                <td>
                  <span
                    className={`leave-type-badge ${getTypeBadgeClass(leave.leaveType)}`}
                  >
                    {leave.leaveType}
                  </span>
                </td>

                <td className="leave-text leave-nowrap">
                  {formatDate(leave.startDate)} → {formatDate(leave.endDate)}
                </td>

                <td>
                  <span className="leave-days-pill">
                    {totalDays} {totalDays === 1 ? 'day' : 'days'}
                  </span>
                </td>

                <td>
                  <p className="leave-reason" title={leave.reason}>
                    {leave.reason}
                  </p>
                </td>

                <td>
                  <span
                    className={`leave-status-badge ${getStatusBadgeClass(leave.status)}`}
                  >
                    {leave.status}
                  </span>
                </td>

                <td>
                  <div className="leave-actions">
                    <button
                      type="button"
                      className={`leave-action-btn leave-action-btn--approve ${
                        leave.status === 'Approved' ? 'is-selected' : ''
                      }`}
                      onClick={() => onUpdateStatus(leave, 'Approved')}
                      disabled={leave.status === 'Approved'}
                      aria-label={`Approve leave request ${leave.id}`}
                      title={
                        leave.status === 'Approved'
                          ? 'Already approved'
                          : 'Approve leave request'
                      }
                    >
                      <Check size={15} />
                      <span>Approve</span>
                    </button>

                    <button
                      type="button"
                      className={`leave-action-btn leave-action-btn--reject ${
                        leave.status === 'Rejected' ? 'is-selected' : ''
                      }`}
                      onClick={() => onUpdateStatus(leave, 'Rejected')}
                      disabled={leave.status === 'Rejected'}
                      aria-label={`Reject leave request ${leave.id}`}
                      title={
                        leave.status === 'Rejected'
                          ? 'Already rejected'
                          : 'Reject leave request'
                      }
                    >
                      <X size={15} />
                      <span>Reject</span>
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

export default LeaveTable
