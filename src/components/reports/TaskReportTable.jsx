import { formatDate } from '../../utils/formatters'
import './ReportTables.css'

function getPriorityBadge(priority) {
  if (priority === 'High') return 'report-badge--red'
  if (priority === 'Medium') return 'report-badge--amber'
  return 'report-badge--blue'
}

function getStatusBadge(status) {
  if (status === 'Completed') return 'report-badge--green'
  if (status === 'In Progress') return 'report-badge--blue'
  return 'report-badge--slate'
}

function TaskReportTable({ tasks, employeeMap }) {
  if (tasks.length === 0) {
    return (
      <div className="report-empty">
        No tasks match the selected date range and employee filter.
      </div>
    )
  }

  return (
    <div className="report-table-wrapper">
      <table className="report-table">
        <thead>
          <tr>
            <th>Task ID</th>
            <th>Task</th>
            <th>Assigned To</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Start Date</th>
            <th>Due Date</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => {
            const employee = employeeMap.get(task.employeeId)
            return (
              <tr key={task.id}>
                <td>
                  <span className="report-code">{task.id}</span>
                </td>
                <td>
                  <div className="report-cell-primary report-note">
                    <span className="report-cell-name">{task.title}</span>
                    <span className="report-cell-sub">{task.description}</span>
                  </div>
                </td>
                <td>
                  <div className="report-cell-primary">
                    <span className="report-cell-name">
                      {employee?.name || 'Former Employee'}
                    </span>
                    <span className="report-cell-sub">
                      {task.employeeId} · {employee?.department || 'Removed'}
                    </span>
                  </div>
                </td>
                <td>
                  <span className={`report-badge ${getPriorityBadge(task.priority)}`}>
                    {task.priority}
                  </span>
                </td>
                <td>
                  <span className={`report-badge ${getStatusBadge(task.status)}`}>
                    {task.status}
                  </span>
                </td>
                <td className="report-nowrap">{formatDate(task.startDate)}</td>
                <td className="report-nowrap">{formatDate(task.dueDate)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default TaskReportTable
