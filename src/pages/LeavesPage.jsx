import { useState, useEffect, useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  Plus,
  Search,
  X,
  CalendarOff,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { loadFromStorage } from '../utils/storage'
import { STORAGE_KEYS, initialEmployees } from '../data/initialData'
import {
  LEAVES_STORAGE_KEY,
  LEAVE_TYPES,
  LEAVE_STATUSES,
  SAMPLE_LEAVES,
} from '../data/leaveData'
import Toast from '../components/common/Toast'
import LeaveFormModal from '../components/leaves/LeaveFormModal'
import LeaveTable from '../components/leaves/LeaveTable'
import './LeavesPage.css'

/*
  LeavesPage
  Leave Management module connected read-only to existing employee data.
  Saves all leave records and admin decisions automatically in LocalStorage.
*/
function LeavesPage() {
  const outletContext = useOutletContext()
  const topbarSearch = outletContext?.searchQuery?.trim() || ''

  // Read existing employees without modifying the employee module's storage
  const [employees] = useState(() =>
    loadFromStorage(STORAGE_KEYS.employees, initialEmployees),
  )

  // Automatically read from and save leave records in LocalStorage
  const [leaves, setLeaves] = useLocalStorage(LEAVES_STORAGE_KEY, SAMPLE_LEAVES)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [typeFilter, setTypeFilter] = useState('All')
  const [employeeFilter, setEmployeeFilter] = useState('All')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  // Fast employee lookup by ID
  const employeeMap = useMemo(() => {
    return new Map(employees.map((employee) => [employee.id, employee]))
  }, [employees])

  // Auto-hide feedback message after 4 seconds
  useEffect(() => {
    if (!toastMessage) return
    const timer = setTimeout(() => setToastMessage(''), 4000)
    return () => clearTimeout(timer)
  }, [toastMessage])

  // Live Pending, Approved, and Rejected counts
  const leaveStats = useMemo(() => {
    return {
      total: leaves.length,
      pending: leaves.filter((leave) => leave.status === 'Pending').length,
      approved: leaves.filter((leave) => leave.status === 'Approved').length,
      rejected: leaves.filter((leave) => leave.status === 'Rejected').length,
    }
  }, [leaves])

  // Filter leaves by search text (local + topbar), status, leave type, and employee
  const filteredLeaves = useMemo(() => {
    const localQuery = searchTerm.trim().toLowerCase()
    const globalQuery = topbarSearch.toLowerCase()

    return leaves.filter((leave) => {
      const employee = employeeMap.get(leave.employeeId)
      const searchable = [
        leave.id,
        leave.employeeId,
        leave.leaveType,
        leave.reason,
        leave.status,
        employee?.name || '',
        employee?.department || '',
      ]
        .join(' ')
        .toLowerCase()

      const matchesLocal = !localQuery || searchable.includes(localQuery)
      const matchesGlobal = !globalQuery || searchable.includes(globalQuery)
      const matchesStatus =
        statusFilter === 'All' || leave.status === statusFilter
      const matchesType = typeFilter === 'All' || leave.leaveType === typeFilter
      const matchesEmployee =
        employeeFilter === 'All' || leave.employeeId === employeeFilter

      return (
        matchesLocal &&
        matchesGlobal &&
        matchesStatus &&
        matchesType &&
        matchesEmployee
      )
    })
  }, [
    leaves,
    employeeMap,
    searchTerm,
    topbarSearch,
    statusFilter,
    typeFilter,
    employeeFilter,
  ])

  const hasLocalFilters =
    searchTerm.trim() !== '' ||
    statusFilter !== 'All' ||
    typeFilter !== 'All' ||
    employeeFilter !== 'All'

  const hasActiveFilters = hasLocalFilters || topbarSearch !== ''

  function handleAddLeave(newLeave) {
    setLeaves((prev) => [newLeave, ...prev])
    const empName = employeeMap.get(newLeave.employeeId)?.name || newLeave.employeeId
    setToastMessage(
      `Submitted ${newLeave.days}-day ${newLeave.leaveType} request for ${empName}.`,
    )
    setIsFormOpen(false)
  }

  function handleUpdateStatus(leave, newStatus) {
    if (leave.status === newStatus) return

    setLeaves((prev) =>
      prev.map((item) =>
        item.id === leave.id ? { ...item, status: newStatus } : item,
      ),
    )

    const empName = employeeMap.get(leave.employeeId)?.name || leave.employeeId
    setToastMessage(
      `${newStatus} leave request ${leave.id} for ${empName}.`,
    )
  }

  function handleResetFilters() {
    setSearchTerm('')
    setStatusFilter('All')
    setTypeFilter('All')
    setEmployeeFilter('All')
  }

  return (
    <section className="leaves-page">
      {/* Page Header */}
      <div className="leaves-page__header">
        <div>
          <h1 className="leaves-page__title">Leaves</h1>
          <p className="leaves-page__subtitle">
            Review employee leave requests, calculate days, and approve or reject time off.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primary"
          onClick={() => setIsFormOpen(true)}
        >
          <Plus size={18} />
          <span>New Leave Request</span>
        </button>
      </div>

      {/* Success Toast Message */}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />

      {/* Summary Stat Cards */}
      <div className="leaves-stats">
        <div className="leave-stat-card">
          <div className="leave-stat-card__icon leave-stat-card__icon--blue" aria-hidden="true">
            <CalendarOff size={20} />
          </div>
          <div>
            <p className="leave-stat-card__label">Total Requests</p>
            <p className="leave-stat-card__value">{leaveStats.total}</p>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-card__icon leave-stat-card__icon--amber" aria-hidden="true">
            <Clock size={20} />
          </div>
          <div>
            <p className="leave-stat-card__label">Pending</p>
            <p className="leave-stat-card__value">{leaveStats.pending}</p>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-card__icon leave-stat-card__icon--green" aria-hidden="true">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="leave-stat-card__label">Approved</p>
            <p className="leave-stat-card__value">{leaveStats.approved}</p>
          </div>
        </div>

        <div className="leave-stat-card">
          <div className="leave-stat-card__icon leave-stat-card__icon--red" aria-hidden="true">
            <XCircle size={20} />
          </div>
          <div>
            <p className="leave-stat-card__label">Rejected</p>
            <p className="leave-stat-card__value">{leaveStats.rejected}</p>
          </div>
        </div>
      </div>

      {/* Main Card: Toolbar + Table */}
      <div className="leaves-card">
        <div className="leaves-toolbar">
          <div className="leaves-search">
            <Search size={17} className="leaves-search__icon" aria-hidden="true" />
            <label htmlFor="leave-search" className="sr-only">
              Search leave records
            </label>
            <input
              id="leave-search"
              type="text"
              className="leaves-search__input"
              placeholder="Search employee, ID, or reason..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="leaves-search__clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear leave search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="leaves-toolbar__filters">
            <label htmlFor="leave-status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="leave-status-filter"
              className="leaves-filter-select"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              {LEAVE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <label htmlFor="leave-type-filter" className="sr-only">
              Filter by leave type
            </label>
            <select
              id="leave-type-filter"
              className="leaves-filter-select"
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="All">All Leave Types</option>
              {LEAVE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>

            <label htmlFor="leave-employee-filter" className="sr-only">
              Filter by employee
            </label>
            <select
              id="leave-employee-filter"
              className="leaves-filter-select"
              value={employeeFilter}
              onChange={(event) => setEmployeeFilter(event.target.value)}
            >
              <option value="All">All Employees</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>

            {hasLocalFilters && (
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
          <div className="leaves-global-note">
            Also filtering by top search bar: <strong>&ldquo;{topbarSearch}&rdquo;</strong>
          </div>
        )}

        <LeaveTable
          leaves={filteredLeaves}
          employeeMap={employeeMap}
          hasActiveFilters={hasActiveFilters}
          onUpdateStatus={handleUpdateStatus}
          onResetFilters={handleResetFilters}
          onAddNew={() => setIsFormOpen(true)}
        />
      </div>

      {/* Add Leave Request Modal */}
      {isFormOpen && (
        <LeaveFormModal
          employees={employees}
          leaves={leaves}
          onSave={handleAddLeave}
          onClose={() => setIsFormOpen(false)}
        />
      )}
    </section>
  )
}

export default LeavesPage
