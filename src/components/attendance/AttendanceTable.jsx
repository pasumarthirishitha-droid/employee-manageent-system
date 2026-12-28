import { CalendarCheck, Pencil, Clock } from 'lucide-react'
import {
  formatTime12Hour,
  calculateDuration,
} from '../../data/attendanceData'
import { formatDate, getInitials } from '../../utils/formatters'
import './AttendanceTable.css'

function getStatusBadgeClass(status) {
  if (status === 'Present') return 'att-badge--present'
  if (status === 'Late') return 'att-badge--late'
  if (status === 'Absent') return 'att-badge--absent'
  return 'att-badge--unmarked'
}

/*
  AttendanceTable
  Displays either:
  - Daily sheet rows (one row per employee for the selected date, with quick Present/Absent buttons)
  - History rows (saved records across all dates when viewing "All History")
*/
function AttendanceTable({
  mode,
  rows,
  hasActiveFilters,
  onQuickMark,
  onEdit,
  onResetFilters,
}) {
  if (rows.length === 0) {
    return (
      <div className="attendance-empty">
        <div className="attendance-empty__icon" aria-hidden="true">
          <CalendarCheck size={28} />
        </div>
        <h2 className="attendance-empty__title">
          {hasActiveFilters
            ? 'No matching attendance records'
            : mode === 'history'
              ? 'No attendance history yet'
              : 'No employees found'}
        </h2>
        <p className="attendance-empty__text">
          {hasActiveFilters
            ? 'Try choosing another date, employee, or clearing the search filter.'
            : mode === 'history'
              ? 'Mark attendance on the Daily Sheet to see saved records here.'
              : 'Add employees in the Employees page to start marking attendance.'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn--secondary"
            onClick={onResetFilters}
          >
            Reset Filters
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="attendance-table-wrapper">
      <table className="attendance-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Employee ID</th>
            <th>Date</th>
            <th>Status</th>
            <th>Check-in</th>
            <th>Check-out</th>
            <th>Hours</th>
            <th className="attendance-table__actions-col">Quick Mark / Edit</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const { employee, date, record } = row
            const status = record?.status || 'Not Marked'
            const checkIn = record?.checkIn || ''
            const checkOut = record?.checkOut || ''

            return (
              <tr key={`${date}__${employee.id}`}>
                <td>
                  <div className="att-employee">
                    <div className="att-employee__avatar" aria-hidden="true">
                      {getInitials(employee.name)}
                    </div>
                    <div className="att-employee__info">
                      <span className="att-employee__name">{employee.name}</span>
                      <span className="att-employee__dept">
                        {employee.department}
                      </span>
                    </div>
                  </div>
                </td>

                <td>
                  <span className="att-id-badge">{employee.id}</span>
                </td>

                <td className="att-text att-nowrap">{formatDate(date)}</td>

                <td>
                  <div className="att-status-cell">
                    <span className={`att-badge ${getStatusBadgeClass(status)}`}>
                      {status}
                    </span>
                    {record?.note && (
                      <span className="att-note" title={record.note}>
                        {record.note}
                      </span>
                    )}
                  </div>
                </td>

                <td className="att-text att-nowrap">
                  <span className="att-time">
                    {checkIn && <Clock size={13} aria-hidden="true" />}
                    {formatTime12Hour(checkIn)}
                  </span>
                </td>

                <td className="att-text att-nowrap">
                  <span className="att-time">
                    {checkOut && <Clock size={13} aria-hidden="true" />}
                    {formatTime12Hour(checkOut)}
                  </span>
                </td>

                <td className="att-text att-nowrap att-hours">
                  {calculateDuration(checkIn, checkOut)}
                </td>

                <td>
                  <div className="att-actions">
                    <button
                      type="button"
                      className={`att-quick-btn att-quick-btn--present ${
                        status === 'Present' ? 'is-active' : ''
                      }`}
                      onClick={() => onQuickMark(employee, date, 'Present')}
                      title={`Mark ${employee.name} Present`}
                    >
                      Present
                    </button>
                    <button
                      type="button"
                      className={`att-quick-btn att-quick-btn--absent ${
                        status === 'Absent' ? 'is-active' : ''
                      }`}
                      onClick={() => onQuickMark(employee, date, 'Absent')}
                      title={`Mark ${employee.name} Absent`}
                    >
                      Absent
                    </button>
                    <button
                      type="button"
                      className="att-edit-btn"
                      onClick={() => onEdit(employee, date, record)}
                      aria-label={`Edit attendance for ${employee.name} on ${date}`}
                      title="Edit status, check-in, check-out & note"
                    >
                      <Pencil size={15} />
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

export default AttendanceTable
