import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Users,
  UserCheck,
  UserX,
  CalendarClock,
  ArrowRight,
  RefreshCw,
  Calendar,
} from 'lucide-react'
import { loadFromStorage } from '../utils/storage'
import { STORAGE_KEYS, initialEmployees } from '../data/initialData'
import {
  SAMPLE_ATTENDANCE,
  getTodayDate,
  buildAttendanceId,
} from '../data/attendanceData'
import {
  LEAVES_STORAGE_KEY,
  LEAVE_TYPES,
  SAMPLE_LEAVES,
  calculateLeaveDays,
} from '../data/leaveData'
import { formatDate, getInitials } from '../utils/formatters'
import AttendanceDonutChart from '../components/dashboard/AttendanceDonutChart'
import LeaveSummaryCard from '../components/dashboard/LeaveSummaryCard'
import DepartmentBarChart from '../components/dashboard/DepartmentBarChart'
import './DashboardPage.css'

function readDashboardSnapshot() {
  return {
    employees: loadFromStorage(STORAGE_KEYS.employees, initialEmployees),
    attendance: loadFromStorage(STORAGE_KEYS.attendance, SAMPLE_ATTENDANCE),
    leaves: loadFromStorage(LEAVES_STORAGE_KEY, SAMPLE_LEAVES),
  }
}

function getLeaveStatusClass(status) {
  if (status === 'Approved') return 'recent-status--approved'
  if (status === 'Rejected') return 'recent-status--rejected'
  return 'recent-status--pending'
}

/*
  DashboardPage
  Live executive overview pulling real-time data from Employees,
  Attendance, and Leaves stored in LocalStorage (read-only).
*/
function DashboardPage() {
  const [today] = useState(() => getTodayDate())
  const [snapshot, setSnapshot] = useState(() => readDashboardSnapshot())

  // Keep dashboard synced when LocalStorage changes in another tab or window focus returns
  useEffect(() => {
    function syncDashboardData() {
      setSnapshot(readDashboardSnapshot())
    }

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') {
        syncDashboardData()
      }
    }

    window.addEventListener('storage', syncDashboardData)
    window.addEventListener('focus', syncDashboardData)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('storage', syncDashboardData)
      window.removeEventListener('focus', syncDashboardData)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [])

  const { employees, attendance, leaves } = snapshot

  const employeeMap = useMemo(() => {
    return new Map(employees.map((employee) => [employee.id, employee]))
  }, [employees])

  // Today's Attendance Summary
  const attendanceSummary = useMemo(() => {
    const todayMap = new Map(
      attendance
        .filter((record) => record.date === today)
        .map((record) => [buildAttendanceId(record.date, record.employeeId), record]),
    )

    let present = 0
    let late = 0
    let absent = 0

    employees.forEach((employee) => {
      const record = todayMap.get(buildAttendanceId(today, employee.id))
      if (record?.status === 'Present') present += 1
      else if (record?.status === 'Late') late += 1
      else if (record?.status === 'Absent') absent += 1
    })

    const total = employees.length
    const attended = present + late
    const notMarked = Math.max(0, total - present - late - absent)
    const rate = total > 0 ? Math.round((attended / total) * 100) : 0

    return { present, late, absent, notMarked, attended, total, rate }
  }, [employees, attendance, today])

  // Leave Summary (status counts + leave type breakdown)
  const leaveSummary = useMemo(() => {
    let pending = 0
    let approved = 0
    let rejected = 0
    let totalDays = 0

    const typeMap = new Map(
      LEAVE_TYPES.map((type) => [type, { type, count: 0, days: 0 }]),
    )

    leaves.forEach((leave) => {
      if (leave.status === 'Pending') pending += 1
      else if (leave.status === 'Approved') approved += 1
      else if (leave.status === 'Rejected') rejected += 1

      const days =
        leave.days || calculateLeaveDays(leave.startDate, leave.endDate)
      totalDays += days

      const bucket = typeMap.get(leave.leaveType)
      if (bucket) {
        bucket.count += 1
        bucket.days += days
      }
    })

    return {
      statusCounts: { pending, approved, rejected },
      typeBreakdown: Array.from(typeMap.values()),
      totalRequests: leaves.length,
      totalDays,
    }
  }, [leaves])

  // Employees grouped by department for the bar chart
  const departmentData = useMemo(() => {
    const counts = new Map()
    employees.forEach((employee) => {
      const dept = employee.department || 'Unassigned'
      counts.set(dept, (counts.get(dept) || 0) + 1)
    })

    return Array.from(counts.entries())
      .map(([department, count]) => ({ department, count }))
      .sort((a, b) => b.count - a.count)
  }, [employees])

  // Latest 4 leave requests sorted by appliedDate descending
  const recentLeaves = useMemo(() => {
    return [...leaves]
      .sort((a, b) => (b.appliedDate || '').localeCompare(a.appliedDate || ''))
      .slice(0, 4)
  }, [leaves])

  return (
    <section className="dashboard-overview">
      {/* Page Header */}
      <div className="overview-header">
        <div>
          <h1 className="overview-header__title">Dashboard Overview</h1>
          <p className="overview-header__subtitle">
            Live summary of employees, daily attendance, and leave requests.
          </p>
        </div>

        <div className="overview-header__actions">
          <span className="overview-date-pill">
            <Calendar size={15} aria-hidden="true" />
            <span>{formatDate(today)}</span>
          </span>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => setSnapshot(readDashboardSnapshot())}
          >
            <RefreshCw size={15} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Top KPI Stat Cards */}
      <div className="overview-kpis">
        <Link to="/employees" className="kpi-card">
          <div className="kpi-card__top">
            <div className="kpi-card__icon kpi-card__icon--blue" aria-hidden="true">
              <Users size={22} />
            </div>
            <ArrowRight size={17} className="kpi-card__arrow" aria-hidden="true" />
          </div>
          <p className="kpi-card__label">Total Employees</p>
          <p className="kpi-card__value">{employees.length}</p>
          <p className="kpi-card__meta">
            Across {departmentData.length}{' '}
            {departmentData.length === 1 ? 'department' : 'departments'}
          </p>
        </Link>

        <Link to="/attendance" className="kpi-card">
          <div className="kpi-card__top">
            <div className="kpi-card__icon kpi-card__icon--green" aria-hidden="true">
              <UserCheck size={22} />
            </div>
            <ArrowRight size={17} className="kpi-card__arrow" aria-hidden="true" />
          </div>
          <p className="kpi-card__label">Present Employees</p>
          <p className="kpi-card__value">{attendanceSummary.attended}</p>
          <p className="kpi-card__meta">
            {attendanceSummary.present} on time · {attendanceSummary.late} late today
          </p>
        </Link>

        <Link to="/attendance" className="kpi-card">
          <div className="kpi-card__top">
            <div className="kpi-card__icon kpi-card__icon--red" aria-hidden="true">
              <UserX size={22} />
            </div>
            <ArrowRight size={17} className="kpi-card__arrow" aria-hidden="true" />
          </div>
          <p className="kpi-card__label">Absent Employees</p>
          <p className="kpi-card__value">{attendanceSummary.absent}</p>
          <p className="kpi-card__meta">
            {attendanceSummary.notMarked > 0
              ? `${attendanceSummary.notMarked} not marked yet`
              : 'All employees marked today'}
          </p>
        </Link>

        <Link to="/leaves" className="kpi-card">
          <div className="kpi-card__top">
            <div className="kpi-card__icon kpi-card__icon--amber" aria-hidden="true">
              <CalendarClock size={22} />
            </div>
            <ArrowRight size={17} className="kpi-card__arrow" aria-hidden="true" />
          </div>
          <p className="kpi-card__label">Pending Leave Requests</p>
          <p className="kpi-card__value">{leaveSummary.statusCounts.pending}</p>
          <p className="kpi-card__meta">
            {leaveSummary.statusCounts.approved} approved ·{' '}
            {leaveSummary.totalRequests} total
          </p>
        </Link>
      </div>

      {/* Middle Row: Attendance & Leave Summary Charts */}
      <div className="overview-grid">
        <div className="overview-panel">
          <div className="overview-panel__header">
            <div>
              <h2 className="overview-panel__title">Attendance Summary</h2>
              <p className="overview-panel__subtitle">
                Daily breakdown for {formatDate(today)}
              </p>
            </div>
            <Link to="/attendance" className="overview-panel__link">
              View sheet <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <AttendanceDonutChart
            present={attendanceSummary.present}
            late={attendanceSummary.late}
            absent={attendanceSummary.absent}
            notMarked={attendanceSummary.notMarked}
            total={attendanceSummary.total}
            rate={attendanceSummary.rate}
          />
        </div>

        <div className="overview-panel">
          <div className="overview-panel__header">
            <div>
              <h2 className="overview-panel__title">Leave Summary</h2>
              <p className="overview-panel__subtitle">
                Status counts &amp; leave type breakdown
              </p>
            </div>
            <Link to="/leaves" className="overview-panel__link">
              Manage leaves <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <LeaveSummaryCard
            statusCounts={leaveSummary.statusCounts}
            typeBreakdown={leaveSummary.typeBreakdown}
            totalRequests={leaveSummary.totalRequests}
            totalDays={leaveSummary.totalDays}
          />
        </div>
      </div>

      {/* Bottom Row: Department Chart & Recent Leave Requests */}
      <div className="overview-grid">
        <div className="overview-panel">
          <div className="overview-panel__header">
            <div>
              <h2 className="overview-panel__title">Employees by Department</h2>
              <p className="overview-panel__subtitle">
                Current team distribution
              </p>
            </div>
            <Link to="/employees" className="overview-panel__link">
              Directory <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <DepartmentBarChart departmentData={departmentData} />
        </div>

        <div className="overview-panel">
          <div className="overview-panel__header">
            <div>
              <h2 className="overview-panel__title">Recent Leave Requests</h2>
              <p className="overview-panel__subtitle">
                Latest submitted time-off records
              </p>
            </div>
            <Link to="/leaves" className="overview-panel__link">
              View all <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {recentLeaves.length === 0 ? (
            <div className="recent-empty">No leave requests recorded yet.</div>
          ) : (
            <ul className="recent-list">
              {recentLeaves.map((leave) => {
                const employee = employeeMap.get(leave.employeeId)
                const name = employee?.name || 'Former Employee'
                const days =
                  leave.days || calculateLeaveDays(leave.startDate, leave.endDate)

                return (
                  <li key={leave.id} className="recent-item">
                    <div className="recent-item__left">
                      <div className="recent-item__avatar" aria-hidden="true">
                        {getInitials(name)}
                      </div>
                      <div className="recent-item__info">
                        <span className="recent-item__name">{name}</span>
                        <span className="recent-item__meta">
                          {leave.leaveType} · {formatDate(leave.startDate)} ({days}{' '}
                          {days === 1 ? 'day' : 'days'})
                        </span>
                      </div>
                    </div>

                    <span
                      className={`recent-status ${getLeaveStatusClass(leave.status)}`}
                    >
                      {leave.status}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

export default DashboardPage
