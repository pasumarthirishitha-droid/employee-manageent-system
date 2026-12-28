/*
  leaveData.js
  Constants, starter leave records, and helper functions for Leave Management.
  Keeping these here leaves existing initialData.js untouched.
*/

export const LEAVES_STORAGE_KEY = 'ems_leaves'

export const LEAVE_TYPES = ['Casual Leave', 'Sick Leave', 'Earned Leave']

export const LEAVE_STATUSES = ['Pending', 'Approved', 'Rejected']

/**
 * Calculates total calendar leave days (inclusive of both start and end date).
 * Uses UTC dates so timezone or daylight saving shifts never change the count.
 */
export function calculateLeaveDays(startDate, endDate) {
  if (!startDate || !endDate) return 0

  const startParts = startDate.split('-').map(Number)
  const endParts = endDate.split('-').map(Number)
  if (startParts.length !== 3 || endParts.length !== 3) return 0

  const startUtc = Date.UTC(startParts[0], startParts[1] - 1, startParts[2])
  const endUtc = Date.UTC(endParts[0], endParts[1] - 1, endParts[2])

  if (Number.isNaN(startUtc) || Number.isNaN(endUtc) || endUtc < startUtc) {
    return 0
  }

  const msPerDay = 24 * 60 * 60 * 1000
  return Math.floor((endUtc - startUtc) / msPerDay) + 1
}

export function generateNextLeaveId(leaves = []) {
  let highestNumber = 3000

  leaves.forEach((leave) => {
    const match = String(leave.id).match(/(\d+)$/)
    if (match) {
      const number = Number.parseInt(match[1], 10)
      if (number > highestNumber) {
        highestNumber = number
      }
    }
  })

  return `LVE-${highestNumber + 1}`
}

export const SAMPLE_LEAVES = [
  {
    id: 'LVE-3001',
    employeeId: 'EMP-1003',
    leaveType: 'Casual Leave',
    startDate: '2026-12-28',
    endDate: '2026-12-29',
    days: 2,
    reason: 'Attending a family function out of town.',
    status: 'Approved',
    appliedDate: '2026-12-22',
  },
  {
    id: 'LVE-3002',
    employeeId: 'EMP-1005',
    leaveType: 'Sick Leave',
    startDate: '2026-12-27',
    endDate: '2026-12-27',
    days: 1,
    reason: 'Mild fever and doctor consultation.',
    status: 'Pending',
    appliedDate: '2026-12-26',
  },
  {
    id: 'LVE-3003',
    employeeId: 'EMP-1001',
    leaveType: 'Earned Leave',
    startDate: '2027-01-04',
    endDate: '2027-01-08',
    days: 5,
    reason: 'Planned annual winter vacation.',
    status: 'Pending',
    appliedDate: '2026-12-24',
  },
  {
    id: 'LVE-3004',
    employeeId: 'EMP-1004',
    leaveType: 'Casual Leave',
    startDate: '2026-12-18',
    endDate: '2026-12-18',
    days: 1,
    reason: 'Personal errand at home.',
    status: 'Rejected',
    appliedDate: '2026-12-16',
  },
  {
    id: 'LVE-3005',
    employeeId: 'EMP-1002',
    leaveType: 'Sick Leave',
    startDate: '2026-12-14',
    endDate: '2026-12-15',
    days: 2,
    reason: 'Dental appointment and recovery.',
    status: 'Approved',
    appliedDate: '2026-12-12',
  },
]
