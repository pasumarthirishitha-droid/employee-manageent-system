import { useState, useEffect, useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  UserCheck,
  UserX,
  Clock3,
  Percent,
  Search,
  X,
  CheckCheck,
  Calendar,
} from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { loadFromStorage } from '../utils/storage'
import { STORAGE_KEYS, initialEmployees } from '../data/initialData'
import {
  SAMPLE_ATTENDANCE,
  getTodayDate,
  buildAttendanceId,
} from '../data/attendanceData'
import { formatDate } from '../utils/formatters'
import Toast from '../components/common/Toast'
import AttendanceTable from '../components/attendance/AttendanceTable'
import AttendanceEditModal from '../components/attendance/AttendanceEditModal'
import './AttendancePage.css'

/*
  AttendancePage
  Connected to existing employee data (read-only) and saves all attendance
  records automatically in LocalStorage.
*/
function AttendancePage() {
  const outletContext = useOutletContext()
  const topbarSearch = outletContext?.searchQuery?.trim() || ''

  // Read existing employees without modifying the employee module's storage
  const [employees] = useState(() =>
    loadFromStorage(STORAGE_KEYS.employees, initialEmployees),
  )

  // Automatically read from and save attendance records in LocalStorage
  const [attendanceRecords, setAttendanceRecords] = useLocalStorage(
    STORAGE_KEYS.attendance,
    SAMPLE_ATTENDANCE,
  )

  const [today] = useState(() => getTodayDate())
  const [viewMode, setViewMode] = useState('daily') // 'daily' | 'history'
  const [selectedDate, setSelectedDate] = useState(today)
  const [historyDateFilter, setHistoryDateFilter] = useState('')
  const [employeeFilter, setEmployeeFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [editingTarget, setEditingTarget] = useState(null) // { employee, date, record }
  const [toastMessage, setToastMessage] = useState('')

  // Auto-hide success message after 4 seconds
  useEffect(() => {
    if (!toastMessage) return
    const timer = setTimeout(() => setToastMessage(''), 4000)
    return () => clearTimeout(timer)
  }, [toastMessage])

  const employeeMap = useMemo(() => {
    return new Map(employees.map((employee) => [employee.id, employee]))
  }, [employees])

  // Fast lookup for attendance by "YYYY-MM-DD__EMP-1001"
  const recordMap = useMemo(() => {
    return new Map(
      attendanceRecords.map((record) => [
        buildAttendanceId(record.date, record.employeeId),
        record,
      ]),
    )
  }, [attendanceRecords])

  // Daily summary counts and percentage for the selected date
  const dailySummary = useMemo(() => {
    let present = 0
    let late = 0
    let absent = 0

    employees.forEach((employee) => {
      const record = recordMap.get(buildAttendanceId(selectedDate, employee.id))
      if (record?.status === 'Present') present += 1
      else if (record?.status === 'Late') late += 1
      else if (record?.status === 'Absent') absent += 1
    })

    const totalEmployees = employees.length
    const attended = present + late
    const percentage =
      totalEmployees > 0 ? Math.round((attended / totalEmployees) * 100) : 0

    return {
      present,
      late,
      absent,
      attended,
      totalEmployees,
      notMarked: Math.max(0, totalEmployees - present - late - absent),
      percentage,
    }
  }, [employees, recordMap, selectedDate])

  // Build filtered rows for Daily Sheet or History view
  const displayedRows = useMemo(() => {
    const localQuery = searchTerm.trim().toLowerCase()
    const globalQuery = topbarSearch.toLowerCase()

    const matchesSearchAndEmployee = (employee) => {
      const matchesEmployee =
        employeeFilter === 'All' || employee.id === employeeFilter

      const searchable = `${employee.name} ${employee.id} ${employee.department}`.toLowerCase()
      const matchesLocal = !localQuery || searchable.includes(localQuery)
      const matchesGlobal = !globalQuery || searchable.includes(globalQuery)

      return matchesEmployee && matchesLocal && matchesGlobal
    }

    if (viewMode === 'daily') {
      return employees
        .filter(matchesSearchAndEmployee)
        .map((employee) => ({
          employee,
          date: selectedDate,
          record: recordMap.get(buildAttendanceId(selectedDate, employee.id)) || null,
        }))
    }

    // History view: newest dates first
    return [...attendanceRecords]
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((record) => {
        const employee = employeeMap.get(record.employeeId) || {
          id: record.employeeId,
          name: 'Former Employee',
          department: 'Removed',
        }
        return { employee, date: record.date, record }
      })
      .filter((row) => {
        const matchesDate = !historyDateFilter || row.date === historyDateFilter
        return matchesDate && matchesSearchAndEmployee(row.employee)
      })
  }, [
    viewMode,
    employees,
    employeeMap,
    attendanceRecords,
    recordMap,
    selectedDate,
    historyDateFilter,
    employeeFilter,
    searchTerm,
    topbarSearch,
  ])

  const hasActiveFilters =
    employeeFilter !== 'All' ||
    searchTerm.trim() !== '' ||
    topbarSearch !== '' ||
    (viewMode === 'history' && historyDateFilter !== '')

  function upsertAttendanceRecord(newRecord) {
    const recordId = buildAttendanceId(newRecord.date, newRecord.employeeId)

    setAttendanceRecords((prev) => {
      const exists = prev.some(
        (item) => buildAttendanceId(item.date, item.employeeId) === recordId,
      )

      if (exists) {
        return prev.map((item) =>
          buildAttendanceId(item.date, item.employeeId) === recordId
            ? { ...newRecord, id: recordId }
            : item,
        )
      }

      return [{ ...newRecord, id: recordId }, ...prev]
    })
  }

  function handleQuickMark(employee, date, status) {
    const existing = recordMap.get(buildAttendanceId(date, employee.id))

    const updatedRecord = {
      id: buildAttendanceId(date, employee.id),
      date,
      employeeId: employee.id,
      status,
      checkIn: status === 'Absent' ? '' : existing?.checkIn || '09:00',
      checkOut: status === 'Absent' ? '' : existing?.checkOut || '',
      note: existing?.note || '',
    }

    upsertAttendanceRecord(updatedRecord)
    setToastMessage(
      `Marked ${employee.name} as ${status} for ${formatDate(date)}.`,
    )
  }

  function handleMarkAllPresent() {
    if (employees.length === 0) return

    setAttendanceRecords((prev) => {
      const updatedMap = new Map(
        prev.map((item) => [buildAttendanceId(item.date, item.employeeId), item]),
      )

      employees.forEach((employee) => {
        const id = buildAttendanceId(selectedDate, employee.id)
        const existing = updatedMap.get(id)
        if (!existing) {
          updatedMap.set(id, {
            id,
            date: selectedDate,
            employeeId: employee.id,
            status: 'Present',
            checkIn: '09:00',
            checkOut: '',
            note: '',
          })
        }
      })

      return Array.from(updatedMap.values())
    })

    setToastMessage(
      `Marked unmarked employees as Present for ${formatDate(selectedDate)}.`,
    )
  }

  function handleSaveEditedRecord(updatedRecord) {
    upsertAttendanceRecord(updatedRecord)
    const empName =
      employeeMap.get(updatedRecord.employeeId)?.name || updatedRecord.employeeId
    setToastMessage(
      `Saved ${updatedRecord.status} attendance for ${empName} (${formatDate(
        updatedRecord.date,
      )}).`,
    )
    setEditingTarget(null)
  }

  function handleResetFilters() {
    setEmployeeFilter('All')
    setSearchTerm('')
    if (viewMode === 'history') {
      setHistoryDateFilter('')
    }
  }

  return (
    <section className="attendance-page">
      {/* Page Header */}
      <div className="attendance-page__header">
        <div>
          <h1 className="attendance-page__title">Attendance</h1>
          <p className="attendance-page__subtitle">
            Track daily check-ins, mark employee attendance, and review history.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primary"
          onClick={handleMarkAllPresent}
          disabled={employees.length === 0 || dailySummary.notMarked === 0}
        >
          <CheckCheck size={18} />
          <span>Mark Unmarked Present</span>
        </button>
      </div>

      {/* Success Toast Message */}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />

      {/* Daily Summary Cards */}
      <div className="attendance-stats">
        <div className="att-stat-card">
          <div className="att-stat-card__icon att-stat-card__icon--green" aria-hidden="true">
            <UserCheck size={20} />
          </div>
          <div>
            <p className="att-stat-card__label">Present</p>
            <p className="att-stat-card__value">{dailySummary.present}</p>
          </div>
        </div>

        <div className="att-stat-card">
          <div className="att-stat-card__icon att-stat-card__icon--red" aria-hidden="true">
            <UserX size={20} />
          </div>
          <div>
            <p className="att-stat-card__label">Absent</p>
            <p className="att-stat-card__value">{dailySummary.absent}</p>
          </div>
        </div>

        <div className="att-stat-card">
          <div className="att-stat-card__icon att-stat-card__icon--amber" aria-hidden="true">
            <Clock3 size={20} />
          </div>
          <div>
            <p className="att-stat-card__label">Late</p>
            <p className="att-stat-card__value">{dailySummary.late}</p>
          </div>
        </div>

        <div className="att-stat-card att-stat-card--rate">
          <div className="att-stat-card__top">
            <div className="att-stat-card__icon att-stat-card__icon--blue" aria-hidden="true">
              <Percent size={20} />
            </div>
            <div>
              <p className="att-stat-card__label">
                Attendance ({formatDate(selectedDate)})
              </p>
              <p className="att-stat-card__value">{dailySummary.percentage}%</p>
            </div>
          </div>
          <div
            className="att-progress"
            role="progressbar"
            aria-valuenow={dailySummary.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily attendance percentage"
          >
            <div
              className="att-progress__fill"
              style={{ width: `${dailySummary.percentage}%` }}
            />
          </div>
          <p className="att-stat-card__meta">
            {dailySummary.attended} of {dailySummary.totalEmployees} attended
            (Present + Late)
            {dailySummary.notMarked > 0
              ? ` · ${dailySummary.notMarked} unmarked`
              : ''}
          </p>
        </div>
      </div>

      {/* Main Attendance Card */}
      <div className="attendance-card">
        {/* View Tabs */}
        <div className="attendance-tabs" role="tablist" aria-label="Attendance views">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'daily'}
            className={`attendance-tab ${viewMode === 'daily' ? 'is-active' : ''}`}
            onClick={() => setViewMode('daily')}
          >
            Daily Sheet
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'history'}
            className={`attendance-tab ${viewMode === 'history' ? 'is-active' : ''}`}
            onClick={() => setViewMode('history')}
          >
            All Records ({attendanceRecords.length})
          </button>
        </div>

        {/* Filters Toolbar */}
        <div className="attendance-toolbar">
          <div className="attendance-search">
            <Search size={17} className="attendance-search__icon" aria-hidden="true" />
            <label htmlFor="attendance-search" className="sr-only">
              Search employees by name or ID
            </label>
            <input
              id="attendance-search"
              type="text"
              className="attendance-search__input"
              placeholder="Search name or employee ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="attendance-search__clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="attendance-toolbar__filters">
            <div className="attendance-date-filter">
              <Calendar size={16} className="attendance-date-filter__icon" aria-hidden="true" />
              <label htmlFor="attendance-date" className="sr-only">
                Filter by date
              </label>
              <input
                id="attendance-date"
                type="date"
                className="attendance-date-input"
                value={viewMode === 'daily' ? selectedDate : historyDateFilter}
                onChange={(event) => {
                  if (viewMode === 'daily') {
                    setSelectedDate(event.target.value || today)
                  } else {
                    setHistoryDateFilter(event.target.value)
                  }
                }}
              />
            </div>

            {viewMode === 'daily' && selectedDate !== today && (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setSelectedDate(today)}
              >
                Today
              </button>
            )}

            <label htmlFor="attendance-employee-filter" className="sr-only">
              Filter by employee
            </label>
            <select
              id="attendance-employee-filter"
              className="attendance-filter-select"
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

            {(employeeFilter !== 'All' ||
              searchTerm ||
              (viewMode === 'history' && historyDateFilter)) && (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={handleResetFilters}
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {topbarSearch && (
          <div className="attendance-global-note">
            Also filtering by top search bar:{' '}
            <strong>&ldquo;{topbarSearch}&rdquo;</strong>
          </div>
        )}

        <AttendanceTable
          mode={viewMode}
          rows={displayedRows}
          hasActiveFilters={hasActiveFilters}
          onQuickMark={handleQuickMark}
          onEdit={(employee, date, record) =>
            setEditingTarget({ employee, date, record })
          }
          onResetFilters={handleResetFilters}
        />
      </div>

      {/* Edit / Mark Attendance Modal */}
      {editingTarget && (
        <AttendanceEditModal
          key={`${editingTarget.date}__${editingTarget.employee.id}`}
          employee={editingTarget.employee}
          date={editingTarget.date}
          existingRecord={editingTarget.record}
          onSave={handleSaveEditedRecord}
          onClose={() => setEditingTarget(null)}
        />
      )}
    </section>
  )
}

export default AttendancePage
