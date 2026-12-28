/*
  taskData.js
  Constants, starter sample tasks, and ID helper for the Task Management module.
  Keeping these in their own file leaves existing initialData.js untouched.
*/

export const TASK_PRIORITIES = ['High', 'Medium', 'Low']

export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed']

export const SAMPLE_TASKS = [
  {
    id: 'TSK-2001',
    title: 'Update employee onboarding checklist',
    description: 'Review and modernize the welcome steps for new team members joining in January.',
    employeeId: 'EMP-1002',
    startDate: '2026-12-20',
    dueDate: '2026-12-28',
    priority: 'High',
    status: 'In Progress',
  },
  {
    id: 'TSK-2002',
    title: 'Refresh dashboard UI icons',
    description: 'Check icon alignment and spacing across mobile and tablet screen sizes.',
    employeeId: 'EMP-1004',
    startDate: '2026-12-22',
    dueDate: '2026-12-30',
    priority: 'Medium',
    status: 'Pending',
  },
  {
    id: 'TSK-2003',
    title: 'Prepare monthly expense summary',
    description: 'Compile office software subscriptions and travel reimbursements for finance review.',
    employeeId: 'EMP-1003',
    startDate: '2026-12-10',
    dueDate: '2026-12-18',
    priority: 'High',
    status: 'Completed',
  },
  {
    id: 'TSK-2004',
    title: 'Build responsive search bar component',
    description: 'Ensure keyboard focus styles and clear buttons work smoothly on desktop and mobile.',
    employeeId: 'EMP-1001',
    startDate: '2026-12-21',
    dueDate: '2026-12-26',
    priority: 'Low',
    status: 'In Progress',
  },
]

export function generateNextTaskId(tasks = []) {
  let highestNumber = 2000

  tasks.forEach((task) => {
    const match = String(task.id).match(/(\d+)$/)
    if (match) {
      const number = Number.parseInt(match[1], 10)
      if (number > highestNumber) {
        highestNumber = number
      }
    }
  })

  return `TSK-${highestNumber + 1}`
}
