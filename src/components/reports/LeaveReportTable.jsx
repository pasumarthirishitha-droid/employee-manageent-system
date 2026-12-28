import { formatDate } from '../../utils/formatters'
import { calculateLeaveDays } from '../../data/leaveData'
import './ReportTables.css'

function getStatusBadge(status) {
  if (status === 'Approved') return 'report-badge--green'
  if (status === 'Rejected') return 'report-badge--red'
  return 'report-badge--amber'
}

function LeaveReportTable({ leaves, employeeMap }) {
  if (leaves.length === 0) {
    return (
      <div className="report-empty">
        No leave records match the selected date range and employee filter.
      </div>
    )
  }

  return (
    <div className="report-table-wrapper">
      <table className="report-table">
        <thead>
          <tr>
            <th>Leave ID</th>
            <th>Employee</th>
            <th>Employee ID</th>
            <th>Leave Type</th>
            <th>Dates</th>
            <th>Days</th>
            <th>Status</th>
            <th>Reason</th>
          </tr>
        </thead>
        <tbody>
          {leaves.map((leave) => {
            const employee = employeeMap.get(leave.employeeId)
            const days =
              leave.days || calculateLeaveDays(leave.startDate, leave.endDate)

            return (
              <tr key={leave.id}>
                <td>
                  <span className="report-code">{leave.id}</span>
                </td>
                <td>
                  <div className="report-cell-primary">
                    <span className="report-cell-name">
                      {employee?.name || 'Former Employee'}
                    </span>
                    <span className="report-cell-sub">
                      {employee?.department || 'Removed'}
                    </span>
                  </div>
                </td>
                <td>
                  <span className="report-code">{leave.employeeId}</span>
                </td>
                <td className="report-nowrap">
                  <span className="report-badge report-badge--blue">
                    {leave.leaveType}
                  </span>
                </td>
                <td className="report-nowrap">
                  {formatDate(leave.startDate)} → {formatDate(leave.endDate)}
                </td>
                <td className="report-nowrap">
                  <strong>
                    {days} {days === 1 ? 'day' : 'days'}
                  </strong>
                </td>
                <td>
                  <span className={`report-badge ${getStatusBadge(leave.status)}`}>
                    {leave.status}
                  </span>
                </td>
                <td className="report-note">{leave.reason}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default LeaveReportTable
