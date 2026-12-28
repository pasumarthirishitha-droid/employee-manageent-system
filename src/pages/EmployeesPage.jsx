import { useState, useEffect, useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import { Plus, Search, Filter, X, Users, Building2, UserCheck } from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { STORAGE_KEYS, DEPARTMENTS, initialEmployees } from '../data/initialData'
import Toast from '../components/common/Toast'
import ConfirmDialog from '../components/common/ConfirmDialog'
import EmployeeFormModal from '../components/employees/EmployeeFormModal'
import EmployeeTable from '../components/employees/EmployeeTable'
import './EmployeesPage.css'

/*
  EmployeesPage
  Complete Employee Management module with Add, Edit, Delete, Search,
  Department Filter, Validation, Success Messages, and LocalStorage persistence.
*/
function EmployeesPage() {
  const outletContext = useOutletContext()
  const topbarSearch = outletContext?.searchQuery?.trim() || ''

  // Automatically reads from and saves to LocalStorage whenever employees change
  const [employees, setEmployees] = useLocalStorage(
    STORAGE_KEYS.employees,
    initialEmployees,
  )

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDepartment, setSelectedDepartment] = useState('All')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [employeeToEdit, setEmployeeToEdit] = useState(null)
  const [employeeToDelete, setEmployeeToDelete] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

  // Auto-hide the success message after 4 seconds
  useEffect(() => {
    if (!toastMessage) return
    const timer = setTimeout(() => setToastMessage(''), 4000)
    return () => clearTimeout(timer)
  }, [toastMessage])

  // Filter employees by local search (name or ID), topbar search, and department
  const filteredEmployees = useMemo(() => {
    const localQuery = searchTerm.trim().toLowerCase()
    const globalQuery = topbarSearch.toLowerCase()

    return employees.filter((employee) => {
      const matchesDepartment =
        selectedDepartment === 'All' || employee.department === selectedDepartment

      const matchesLocal =
        !localQuery ||
        employee.name.toLowerCase().includes(localQuery) ||
        employee.id.toLowerCase().includes(localQuery)

      const matchesGlobal =
        !globalQuery ||
        employee.name.toLowerCase().includes(globalQuery) ||
        employee.id.toLowerCase().includes(globalQuery) ||
        employee.department.toLowerCase().includes(globalQuery) ||
        employee.role.toLowerCase().includes(globalQuery)

      return matchesDepartment && matchesLocal && matchesGlobal
    })
  }, [employees, searchTerm, topbarSearch, selectedDepartment])

  const activeDepartmentCount = useMemo(() => {
    return new Set(employees.map((employee) => employee.department)).size
  }, [employees])

  const hasActiveFilters =
    searchTerm.trim() !== '' || selectedDepartment !== 'All' || topbarSearch !== ''

  function handleOpenAddModal() {
    setEmployeeToEdit(null)
    setIsFormOpen(true)
  }

  function handleOpenEditModal(employee) {
    setEmployeeToEdit(employee)
    setIsFormOpen(true)
  }

  function handleCloseFormModal() {
    setIsFormOpen(false)
    setEmployeeToEdit(null)
  }

  function handleSaveEmployee(employeeData, originalId) {
    if (originalId) {
      // Editing an existing employee
      setEmployees((prev) =>
        prev.map((emp) => (emp.id === originalId ? employeeData : emp)),
      )
      setToastMessage(`Updated details for ${employeeData.name}.`)
    } else {
      // Adding a new employee at the top of the list
      setEmployees((prev) => [employeeData, ...prev])
      setToastMessage(`${employeeData.name} (${employeeData.id}) added successfully.`)
    }

    handleCloseFormModal()
  }

  function handleConfirmDelete() {
    if (!employeeToDelete) return

    setEmployees((prev) => prev.filter((emp) => emp.id !== employeeToDelete.id))
    setToastMessage(`Removed ${employeeToDelete.name} from the directory.`)
    setEmployeeToDelete(null)
  }

  function handleResetFilters() {
    setSearchTerm('')
    setSelectedDepartment('All')
  }

  return (
    <section className="employees-page">
      {/* Page Header */}
      <div className="employees-page__header">
        <div>
          <h1 className="employees-page__title">Employees</h1>
          <p className="employees-page__subtitle">
            Manage employee profiles, departments, and contact information.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primary"
          onClick={handleOpenAddModal}
        >
          <Plus size={18} />
          <span>Add New Employee</span>
        </button>
      </div>

      {/* Success Toast Message */}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />

      {/* Quick Summary Cards */}
      <div className="employees-stats">
        <div className="stat-card">
          <div className="stat-card__icon" aria-hidden="true">
            <Users size={20} />
          </div>
          <div>
            <p className="stat-card__label">Total Employees</p>
            <p className="stat-card__value">{employees.length}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon" aria-hidden="true">
            <Building2 size={20} />
          </div>
          <div>
            <p className="stat-card__label">Active Departments</p>
            <p className="stat-card__value">{activeDepartmentCount}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon" aria-hidden="true">
            <UserCheck size={20} />
          </div>
          <div>
            <p className="stat-card__label">Showing Results</p>
            <p className="stat-card__value">{filteredEmployees.length}</p>
          </div>
        </div>
      </div>

      {/* Directory Card: Toolbar + Table */}
      <div className="employees-card">
        <div className="employees-toolbar">
          <div className="employees-search">
            <Search size={17} className="employees-search__icon" aria-hidden="true" />
            <label htmlFor="employee-search" className="sr-only">
              Search employees by name or ID
            </label>
            <input
              id="employee-search"
              type="text"
              className="employees-search__input"
              placeholder="Search by name or ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="employees-search__clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear employee search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="employees-toolbar__filters">
            <div className="employees-filter">
              <Filter size={16} className="employees-filter__icon" aria-hidden="true" />
              <label htmlFor="department-filter" className="sr-only">
                Filter employees by department
              </label>
              <select
                id="department-filter"
                className="employees-filter__select"
                value={selectedDepartment}
                onChange={(event) => setSelectedDepartment(event.target.value)}
              >
                <option value="All">All Departments</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {(searchTerm || selectedDepartment !== 'All') && (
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
          <div className="employees-global-note">
            Also filtering by top search bar: <strong>&ldquo;{topbarSearch}&rdquo;</strong>
          </div>
        )}

        <EmployeeTable
          employees={filteredEmployees}
          hasActiveFilters={hasActiveFilters}
          onEdit={handleOpenEditModal}
          onDelete={(employee) => setEmployeeToDelete(employee)}
          onResetFilters={handleResetFilters}
          onAddNew={handleOpenAddModal}
        />
      </div>

      {/* Add / Edit Modal (key resets form cleanly every time it opens) */}
      {isFormOpen && (
        <EmployeeFormModal
          key={employeeToEdit ? employeeToEdit.id : 'new'}
          employeeToEdit={employeeToEdit}
          employees={employees}
          onSave={handleSaveEmployee}
          onClose={handleCloseFormModal}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(employeeToDelete)}
        title="Delete Employee"
        message={
          employeeToDelete
            ? `Are you sure you want to delete ${employeeToDelete.name} (${employeeToDelete.id})? This will remove their record from LocalStorage.`
            : ''
        }
        confirmLabel="Delete Employee"
        onConfirm={handleConfirmDelete}
        onCancel={() => setEmployeeToDelete(null)}
      />
    </section>
  )
}

export default EmployeesPage
