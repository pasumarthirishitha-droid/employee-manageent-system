import { formatDate } from '../../utils/formatters'
import { formatTime12Hour, calculateDuration } from '../../data/attendanceData'
import './ReportTables.css'

function getStatusBadge(status) {
  if (status === 'Present') return 'report-badge--green'
  if (status === 'Late') return 'report-badge--amber'
  return 'report-badge--red'
}

function AttendanceReportTable({ records, employeeMap }) {
  if (records.length === 0) {
    return (
      <div className="report-empty">
        No attendance records match the selected date range and employee filter.
      </div>
    )
  }

  return (
    <div className="report-table-wrapper">
      <table className="report-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Employee</th>
            <th>Employee ID</th>
            <th>Status</th>
            <th>Check-in</th>
            <th>Check-out</th>
            <th>Hours</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => {
            const employee = employeeMap.get(record.employeeId)
            return (
              <tr key={record.id}>
                <td className="report-nowrap">{formatDate(record.date)}</td>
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
                  <span className="report-code">{record.employeeId}</span>
                </td>
                <td>
                  <span className={`report-badge ${getStatusBadge(record.status)}`}>
                    {record.status}
                  </span>
                </td>
                <td className="report-nowrap">
                  {formatTime12Hour(record.checkIn)}
                </td>
                <td className="report-nowrap">
                  {formatTime12Hour(record.checkOut)}
                </td>
                <td className="report-nowrap">
                  {calculateDuration(record.checkIn, record.checkOut)}
                </td>
                <td className="report-note">{record.note || '—'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default AttendanceReportTable
