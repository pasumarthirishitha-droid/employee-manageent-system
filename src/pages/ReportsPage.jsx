import { useState, useEffect, useMemo } from 'react'
import {
  Printer,
  Download,
  CalendarCheck,
  CalendarOff,
  CheckSquare,
  RotateCcw,
} from 'lucide-react'
import { loadFromStorage } from '../utils/storage'
import { downloadCsvFile } from '../utils/csvExport'
import { STORAGE_KEYS, initialEmployees } from '../data/initialData'
import {
  SAMPLE_ATTENDANCE,
  calculateDuration,
  formatTime12Hour,
} from '../data/attendanceData'
import {
  LEAVES_STORAGE_KEY,
  SAMPLE_LEAVES,
  calculateLeaveDays,
} from '../data/leaveData'
import { SAMPLE_TASKS } from '../data/taskData'
import { formatDate } from '../utils/formatters'
import Toast from '../components/common/Toast'
import AttendanceReportTable from '../components/reports/AttendanceReportTable'
import LeaveReportTable from '../components/reports/LeaveReportTable'
import TaskReportTable from '../components/reports/TaskReportTable'
import './ReportsPage.css'

const REPORT_TABS = [
  { id: 'attendance', label: 'Attendance Report', icon: CalendarCheck },
  { id: 'leaves', label: 'Leave Summary', icon: CalendarOff },
  { id: 'tasks', label: 'Task Summary', icon: CheckSquare },
]

function readAllReportData() {
  return {
    employees: loadFromStorage(STORAGE_KEYS.employees, initialEmployees),
    attendance: loadFromStorage(STORAGE_KEYS.attendance, SAMPLE_ATTENDANCE),
    leaves: loadFromStorage(LEAVES_STORAGE_KEY, SAMPLE_LEAVES),
    tasks: loadFromStorage(STORAGE_KEYS.tasks, SAMPLE_TASKS),
  }
}

/*
  ReportsPage
  Read-only reporting center combining Employee, Attendance, Leave, and Task data.
  Supports date range filtering, employee filtering, printing, and CSV downloads.
*/
function ReportsPage() {
  const [data, setData] = useState(() => readAllReportData())
  const [activeTab, setActiveTab] = useState('attendance')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [employeeFilter, setEmployeeFilter] = useState('All')
  const [toastMessage, setToastMessage] = useState('')
  const [generatedDate] = useState(() => new Date().toISOString().split('T')[0])

  // Sync automatically if data changes in another browser tab or on focus
  useEffect(() => {
    function syncData() {
      setData(readAllReportData())
    }

    function handleVisibility() {
      if (document.visibilityState === 'visible') {
        syncData()
      }
    }

    window.addEventListener('storage', syncData)
    window.addEventListener('focus', syncData)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      window.removeEventListener('storage', syncData)
      window.removeEventListener('focus', syncData)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  // Auto-hide toast message after 4 seconds
  useEffect(() => {
    if (!toastMessage) return
    const timer = setTimeout(() => setToastMessage(''), 4000)
    return () => clearTimeout(timer)
  }, [toastMessage])

  const { employees, attendance, leaves, tasks } = data

  const employeeMap = useMemo(() => {
    return new Map(employees.map((employee) => [employee.id, employee]))
  }, [employees])

  const hasInvalidDateRange = Boolean(startDate && endDate && endDate < startDate)

  // Filtered Attendance Records
  const filteredAttendance = useMemo(() => {
    if (hasInvalidDateRange) return []
    return [...attendance]
      .filter((record) => {
        const matchesEmp =
          employeeFilter === 'All' || record.employeeId === employeeFilter
        const matchesStart = !startDate || record.date >= startDate
        const matchesEnd = !endDate || record.date <= endDate
        return matchesEmp && matchesStart && matchesEnd
      })
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [attendance, employeeFilter, startDate, endDate, hasInvalidDateRange])

  // Filtered Leave Records (uses inclusive date-range overlap)
  const filteredLeaves = useMemo(() => {
    if (hasInvalidDateRange) return []
    return [...leaves]
      .filter((leave) => {
        const matchesEmp =
          employeeFilter === 'All' || leave.employeeId === employeeFilter
        const matchesStart = !startDate || leave.endDate >= startDate
        const matchesEnd = !endDate || leave.startDate <= endDate
        return matchesEmp && matchesStart && matchesEnd
      })
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
  }, [leaves, employeeFilter, startDate, endDate, hasInvalidDateRange])

  // Filtered Task Records (uses inclusive date-range overlap)
  const filteredTasks = useMemo(() => {
    if (hasInvalidDateRange) return []
    return [...tasks]
      .filter((task) => {
        const matchesEmp =
          employeeFilter === 'All' || task.employeeId === employeeFilter
        const matchesStart = !startDate || task.dueDate >= startDate
        const matchesEnd = !endDate || task.startDate <= endDate
        return matchesEmp && matchesStart && matchesEnd
      })
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate))
  }, [tasks, employeeFilter, startDate, endDate, hasInvalidDateRange])

  // Summary metrics for the active report
  const attendanceStats = useMemo(() => {
    const present = filteredAttendance.filter((r) => r.status === 'Present').length
    const late = filteredAttendance.filter((r) => r.status === 'Late').length
    const absent = filteredAttendance.filter((r) => r.status === 'Absent').length
    const total = filteredAttendance.length
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0
    return { total, present, late, absent, rate }
  }, [filteredAttendance])

  const leaveStats = useMemo(() => {
    const pending = filteredLeaves.filter((l) => l.status === 'Pending').length
    const approved = filteredLeaves.filter((l) => l.status === 'Approved').length
    const rejected = filteredLeaves.filter((l) => l.status === 'Rejected').length
    const totalDays = filteredLeaves.reduce(
      (sum, l) => sum + (l.days || calculateLeaveDays(l.startDate, l.endDate)),
      0,
    )
    return { total: filteredLeaves.length, pending, approved, rejected, totalDays }
  }, [filteredLeaves])

  const taskStats = useMemo(() => {
    const pending = filteredTasks.filter((t) => t.status === 'Pending').length
    const inProgress = filteredTasks.filter((t) => t.status === 'In Progress').length
    const completed = filteredTasks.filter((t) => t.status === 'Completed').length
    const total = filteredTasks.length
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0
    return { total, pending, inProgress, completed, completionRate }
  }, [filteredTasks])

  const activeRowCount =
    activeTab === 'attendance'
      ? filteredAttendance.length
      : activeTab === 'leaves'
        ? filteredLeaves.length
        : filteredTasks.length

  const hasFilters = Boolean(startDate || endDate || employeeFilter !== 'All')

  const selectedEmployeeLabel =
    employeeFilter === 'All'
      ? 'All Employees'
      : `${employeeMap.get(employeeFilter)?.name || employeeFilter} (${employeeFilter})`

  const dateRangeLabel =
    startDate && endDate
      ? `${formatDate(startDate)} to ${formatDate(endDate)}`
      : startDate
        ? `From ${formatDate(startDate)}`
        : endDate
          ? `Up to ${formatDate(endDate)}`
          : 'All Dates'

  const activeTabInfo = REPORT_TABS.find((tab) => tab.id === activeTab)

  function handleResetFilters() {
    setStartDate('')
    setEndDate('')
    setEmployeeFilter('All')
  }

  function handlePrint() {
    window.print()
  }

  function handleDownloadCsv() {
    if (activeTab === 'attendance') {
      const headers = [
        'Date',
        'Employee Name',
        'Employee ID',
        'Department',
        'Status',
        'Check-in',
        'Check-out',
        'Hours',
        'Note',
      ]
      const rows = filteredAttendance.map((record) => {
        const emp = employeeMap.get(record.employeeId)
        return [
          record.date,
          emp?.name || 'Former Employee',
          record.employeeId,
          emp?.department || 'Removed',
          record.status,
          formatTime12Hour(record.checkIn),
          formatTime12Hour(record.checkOut),
          calculateDuration(record.checkIn, record.checkOut),
          record.note || '',
        ]
      })
      downloadCsvFile('attendance-report.csv', headers, rows)
      setToastMessage('Downloaded attendance-report.csv.')
      return
    }

    if (activeTab === 'leaves') {
      const headers = [
        'Leave ID',
        'Employee Name',
        'Employee ID',
        'Department',
        'Leave Type',
        'Start Date',
        'End Date',
        'Total Days',
        'Status',
        'Reason',
      ]
      const rows = filteredLeaves.map((leave) => {
        const emp = employeeMap.get(leave.employeeId)
        const days =
          leave.days || calculateLeaveDays(leave.startDate, leave.endDate)
        return [
          leave.id,
          emp?.name || 'Former Employee',
          leave.employeeId,
          emp?.department || 'Removed',
          leave.leaveType,
          leave.startDate,
          leave.endDate,
          days,
          leave.status,
          leave.reason,
        ]
      })
      downloadCsvFile('leave-summary-report.csv', headers, rows)
      setToastMessage('Downloaded leave-summary-report.csv.')
      return
    }

    const headers = [
      'Task ID',
      'Title',
      'Description',
      'Assigned To',
      'Employee ID',
      'Department',
      'Priority',
      'Status',
      'Start Date',
      'Due Date',
    ]
    const rows = filteredTasks.map((task) => {
      const emp = employeeMap.get(task.employeeId)
      return [
        task.id,
        task.title,
        task.description,
        emp?.name || 'Former Employee',
        task.employeeId,
        emp?.department || 'Removed',
        task.priority,
        task.status,
        task.startDate,
        task.dueDate,
      ]
    })
    downloadCsvFile('task-summary-report.csv', headers, rows)
    setToastMessage('Downloaded task-summary-report.csv.')
  }

  return (
    <section className="reports-page">
      {/* Screen Header */}
      <div className="reports-header no-print">
        <div>
          <h1 className="reports-header__title">Reports</h1>
          <p className="reports-header__subtitle">
            Generate printable and downloadable summaries for attendance, leaves, and tasks.
          </p>
        </div>

        <div className="reports-header__actions">
          <button
            type="button"
            className="btn btn--secondary"
            onClick={handlePrint}
            disabled={hasInvalidDateRange}
          >
            <Printer size={17} />
            <span>Print Report</span>
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleDownloadCsv}
            disabled={activeRowCount === 0}
          >
            <Download size={17} />
            <span>Download CSV</span>
          </button>
        </div>
      </div>

      {/* Print-Only Formal Report Banner */}
      <div className="print-header">
        <h1 className="print-header__title">
          WorkDesk — {activeTabInfo?.label}
        </h1>
        <p className="print-header__meta">
          Date Range: <strong>{dateRangeLabel}</strong> · Employee:{' '}
          <strong>{selectedEmployeeLabel}</strong> · Generated:{' '}
          <strong>{formatDate(generatedDate)}</strong>
        </p>
      </div>

      {/* Toast Message */}
      <div className="no-print">
        <Toast message={toastMessage} onClose={() => setToastMessage('')} />
      </div>

      {/* Report Type Tabs */}
      <div className="reports-tabs no-print" role="tablist" aria-label="Report types">
        {REPORT_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            className={`reports-tab ${activeTab === id ? 'is-active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Filters Toolbar */}
      <div className="reports-filters no-print">
        <div className="reports-filter-group">
          <label htmlFor="report-start-date" className="reports-filter-label">
            From Date
          </label>
          <input
            id="report-start-date"
            type="date"
            className="reports-filter-control"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
          />
        </div>

        <div className="reports-filter-group">
          <label htmlFor="report-end-date" className="reports-filter-label">
            To Date
          </label>
          <input
            id="report-end-date"
            type="date"
            className="reports-filter-control"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
          />
        </div>

        <div className="reports-filter-group reports-filter-group--employee">
          <label htmlFor="report-employee" className="reports-filter-label">
            Employee
          </label>
          <select
            id="report-employee"
            className="reports-filter-control"
            value={employeeFilter}
            onChange={(event) => setEmployeeFilter(event.target.value)}
          >
            <option value="All">All Employees</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name} ({employee.id})
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            className="btn btn--secondary reports-reset-btn"
            onClick={handleResetFilters}
          >
            <RotateCcw size={15} />
            <span>Clear</span>
          </button>
        )}
      </div>

      {hasInvalidDateRange && (
        <div className="reports-warning no-print" role="alert">
          End date cannot be earlier than start date. Please pick a valid date range.
        </div>
      )}

      {/* Dynamic Summary Cards */}
      {activeTab === 'attendance' && (
        <div className="reports-stats">
          <div className="report-stat-card">
            <span className="report-stat-card__label">Total Records</span>
            <span className="report-stat-card__value">{attendanceStats.total}</span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">Present</span>
            <span className="report-stat-card__value report-stat-card__value--green">
              {attendanceStats.present}
            </span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">Late</span>
            <span className="report-stat-card__value report-stat-card__value--amber">
              {attendanceStats.late}
            </span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">Absent</span>
            <span className="report-stat-card__value report-stat-card__value--red">
              {attendanceStats.absent}
            </span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">Attendance Rate</span>
            <span className="report-stat-card__value report-stat-card__value--blue">
              {attendanceStats.rate}%
            </span>
          </div>
        </div>
      )}

      {activeTab === 'leaves' && (
        <div className="reports-stats">
          <div className="report-stat-card">
            <span className="report-stat-card__label">Total Requests</span>
            <span className="report-stat-card__value">{leaveStats.total}</span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">Pending</span>
            <span className="report-stat-card__value report-stat-card__value--amber">
              {leaveStats.pending}
            </span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">Approved</span>
            <span className="report-stat-card__value report-stat-card__value--green">
              {leaveStats.approved}
            </span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">Rejected</span>
            <span className="report-stat-card__value report-stat-card__value--red">
              {leaveStats.rejected}
            </span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">Total Leave Days</span>
            <span className="report-stat-card__value report-stat-card__value--blue">
              {leaveStats.totalDays}
            </span>
          </div>
        </div>
      )}

      {activeTab === 'tasks' && (
        <div className="reports-stats">
          <div className="report-stat-card">
            <span className="report-stat-card__label">Total Tasks</span>
            <span className="report-stat-card__value">{taskStats.total}</span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">Pending</span>
            <span className="report-stat-card__value">{taskStats.pending}</span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">In Progress</span>
            <span className="report-stat-card__value report-stat-card__value--amber">
              {taskStats.inProgress}
            </span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">Completed</span>
            <span className="report-stat-card__value report-stat-card__value--green">
              {taskStats.completed}
            </span>
          </div>
          <div className="report-stat-card">
            <span className="report-stat-card__label">Completion Rate</span>
            <span className="report-stat-card__value report-stat-card__value--blue">
              {taskStats.completionRate}%
            </span>
          </div>
        </div>
      )}

      {/* Printable Report Table Card */}
      <div className="reports-card">
        <div className="reports-card__meta">
          <span className="reports-card__title">{activeTabInfo?.label}</span>
          <span className="reports-card__subtitle">
            {dateRangeLabel} · {selectedEmployeeLabel} · {activeRowCount}{' '}
            {activeRowCount === 1 ? 'record' : 'records'}
          </span>
        </div>

        {activeTab === 'attendance' && (
          <AttendanceReportTable
            records={filteredAttendance}
            employeeMap={employeeMap}
          />
        )}

        {activeTab === 'leaves' && (
          <LeaveReportTable leaves={filteredLeaves} employeeMap={employeeMap} />
        )}

        {activeTab === 'tasks' && (
          <TaskReportTable tasks={filteredTasks} employeeMap={employeeMap} />
        )}
      </div>
    </section>
  )
}

export default ReportsPage
