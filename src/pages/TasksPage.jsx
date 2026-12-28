import { useState, useEffect, useMemo } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  Plus,
  Search,
  X,
  CheckSquare,
  Clock,
  LoaderCircle,
  CheckCircle2,
} from 'lucide-react'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { loadFromStorage } from '../utils/storage'
import { STORAGE_KEYS, initialEmployees } from '../data/initialData'
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  SAMPLE_TASKS,
} from '../data/taskData'
import Toast from '../components/common/Toast'
import ConfirmDialog from '../components/common/ConfirmDialog'
import TaskFormModal from '../components/tasks/TaskFormModal'
import TaskList from '../components/tasks/TaskList'
import './TasksPage.css'

/*
  TasksPage
  Complete Task Management module connected to the existing employee list.
  Reads employees safely from LocalStorage and saves all task updates automatically.
*/
function TasksPage() {
  const outletContext = useOutletContext()
  const topbarSearch = outletContext?.searchQuery?.trim() || ''

  // Read-only access to the existing employee directory
  const [employees] = useState(() =>
    loadFromStorage(STORAGE_KEYS.employees, initialEmployees),
  )

  // Automatically read and save tasks in LocalStorage
  const [tasks, setTasks] = useLocalStorage(STORAGE_KEYS.tasks, SAMPLE_TASKS)

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [employeeFilter, setEmployeeFilter] = useState('All')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [taskToEdit, setTaskToEdit] = useState(null)
  const [taskToDelete, setTaskToDelete] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

  // Quick lookup map so finding an employee by ID is instant
  const employeeMap = useMemo(() => {
    return new Map(employees.map((employee) => [employee.id, employee]))
  }, [employees])

  // Auto-hide success message after 4 seconds
  useEffect(() => {
    if (!toastMessage) return
    const timer = setTimeout(() => setToastMessage(''), 4000)
    return () => clearTimeout(timer)
  }, [toastMessage])

  // Live summary counts for the top stat cards
  const taskStats = useMemo(() => {
    return {
      total: tasks.length,
      pending: tasks.filter((task) => task.status === 'Pending').length,
      inProgress: tasks.filter((task) => task.status === 'In Progress').length,
      completed: tasks.filter((task) => task.status === 'Completed').length,
    }
  }, [tasks])

  // Apply search text (local + topbar) and all dropdown filters
  const filteredTasks = useMemo(() => {
    const localQuery = searchTerm.trim().toLowerCase()
    const globalQuery = topbarSearch.toLowerCase()

    return tasks.filter((task) => {
      const employee = employeeMap.get(task.employeeId)
      const searchableText = [
        task.id,
        task.title,
        task.description,
        task.employeeId,
        employee?.name || '',
        employee?.department || '',
      ]
        .join(' ')
        .toLowerCase()

      const matchesLocal = !localQuery || searchableText.includes(localQuery)
      const matchesGlobal = !globalQuery || searchableText.includes(globalQuery)
      const matchesStatus =
        statusFilter === 'All' || task.status === statusFilter
      const matchesPriority =
        priorityFilter === 'All' || task.priority === priorityFilter
      const matchesEmployee =
        employeeFilter === 'All' || task.employeeId === employeeFilter

      return (
        matchesLocal &&
        matchesGlobal &&
        matchesStatus &&
        matchesPriority &&
        matchesEmployee
      )
    })
  }, [
    tasks,
    employeeMap,
    searchTerm,
    topbarSearch,
    statusFilter,
    priorityFilter,
    employeeFilter,
  ])

  const hasLocalFilters =
    searchTerm.trim() !== '' ||
    statusFilter !== 'All' ||
    priorityFilter !== 'All' ||
    employeeFilter !== 'All'

  const hasActiveFilters = hasLocalFilters || topbarSearch !== ''

  function handleOpenCreateModal() {
    setTaskToEdit(null)
    setIsFormOpen(true)
  }

  function handleOpenEditModal(task) {
    setTaskToEdit(task)
    setIsFormOpen(true)
  }

  function handleCloseFormModal() {
    setIsFormOpen(false)
    setTaskToEdit(null)
  }

  function handleSaveTask(taskData, isEditing) {
    if (isEditing) {
      setTasks((prev) =>
        prev.map((task) => (task.id === taskData.id ? taskData : task)),
      )
      setToastMessage(`Updated task "${taskData.title}".`)
    } else {
      setTasks((prev) => [taskData, ...prev])
      setToastMessage(`Created task "${taskData.title}" (${taskData.id}).`)
    }

    handleCloseFormModal()
  }

  function handleQuickStatusChange(taskId, newStatus) {
    const targetTask = tasks.find((task) => task.id === taskId)
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task,
      ),
    )

    if (targetTask) {
      setToastMessage(`Marked "${targetTask.title}" as ${newStatus}.`)
    }
  }

  function handleConfirmDelete() {
    if (!taskToDelete) return

    setTasks((prev) => prev.filter((task) => task.id !== taskToDelete.id))
    setToastMessage(`Deleted task "${taskToDelete.title}".`)
    setTaskToDelete(null)
  }

  function handleResetFilters() {
    setSearchTerm('')
    setStatusFilter('All')
    setPriorityFilter('All')
    setEmployeeFilter('All')
  }

  return (
    <section className="tasks-page">
      {/* Page Header */}
      <div className="tasks-page__header">
        <div>
          <h1 className="tasks-page__title">Tasks</h1>
          <p className="tasks-page__subtitle">
            Assign work to employees, manage priorities, and track progress.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primary"
          onClick={handleOpenCreateModal}
        >
          <Plus size={18} />
          <span>Create New Task</span>
        </button>
      </div>

      {/* Success Toast Message */}
      <Toast message={toastMessage} onClose={() => setToastMessage('')} />

      {/* Summary Cards */}
      <div className="tasks-stats">
        <div className="task-stat-card">
          <div className="task-stat-card__icon task-stat-card__icon--blue" aria-hidden="true">
            <CheckSquare size={20} />
          </div>
          <div>
            <p className="task-stat-card__label">Total Tasks</p>
            <p className="task-stat-card__value">{taskStats.total}</p>
          </div>
        </div>

        <div className="task-stat-card">
          <div className="task-stat-card__icon task-stat-card__icon--slate" aria-hidden="true">
            <Clock size={20} />
          </div>
          <div>
            <p className="task-stat-card__label">Pending</p>
            <p className="task-stat-card__value">{taskStats.pending}</p>
          </div>
        </div>

        <div className="task-stat-card">
          <div className="task-stat-card__icon task-stat-card__icon--amber" aria-hidden="true">
            <LoaderCircle size={20} />
          </div>
          <div>
            <p className="task-stat-card__label">In Progress</p>
            <p className="task-stat-card__value">{taskStats.inProgress}</p>
          </div>
        </div>

        <div className="task-stat-card">
          <div className="task-stat-card__icon task-stat-card__icon--green" aria-hidden="true">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="task-stat-card__label">Completed</p>
            <p className="task-stat-card__value">{taskStats.completed}</p>
          </div>
        </div>
      </div>

      {/* Tasks Card: Toolbar + Table */}
      <div className="tasks-card">
        <div className="tasks-toolbar">
          <div className="tasks-search">
            <Search size={17} className="tasks-search__icon" aria-hidden="true" />
            <label htmlFor="task-search" className="sr-only">
              Search tasks by title, description, or employee
            </label>
            <input
              id="task-search"
              type="text"
              className="tasks-search__input"
              placeholder="Search task title, ID, or employee..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                className="tasks-search__clear"
                onClick={() => setSearchTerm('')}
                aria-label="Clear task search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="tasks-toolbar__filters">
            <label htmlFor="task-status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="task-status-filter"
              className="tasks-filter-select"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <label htmlFor="task-priority-filter" className="sr-only">
              Filter by priority
            </label>
            <select
              id="task-priority-filter"
              className="tasks-filter-select"
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
            >
              <option value="All">All Priorities</option>
              {TASK_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>

            <label htmlFor="task-employee-filter" className="sr-only">
              Filter by assigned employee
            </label>
            <select
              id="task-employee-filter"
              className="tasks-filter-select"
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
          <div className="tasks-global-note">
            Also filtering by top search bar: <strong>&ldquo;{topbarSearch}&rdquo;</strong>
          </div>
        )}

        <TaskList
          tasks={filteredTasks}
          employeeMap={employeeMap}
          hasActiveFilters={hasActiveFilters}
          onStatusChange={handleQuickStatusChange}
          onEdit={handleOpenEditModal}
          onDelete={(task) => setTaskToDelete(task)}
          onResetFilters={handleResetFilters}
          onCreateNew={handleOpenCreateModal}
        />
      </div>

      {/* Create / Edit Task Modal */}
      {isFormOpen && (
        <TaskFormModal
          key={taskToEdit ? taskToEdit.id : 'new'}
          taskToEdit={taskToEdit}
          tasks={tasks}
          employees={employees}
          onSave={handleSaveTask}
          onClose={handleCloseFormModal}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={
          taskToDelete
            ? `Are you sure you want to delete "${taskToDelete.title}" (${taskToDelete.id})? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
      />
    </section>
  )
}

export default TasksPage
