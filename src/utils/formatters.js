/*
  formatters.js
  Small helper functions for displaying dates, initials, and next employee IDs.
*/

export function getInitials(name = '') {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

export function formatDate(dateString) {
  if (!dateString) return '—'
  const date = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateString

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function generateNextEmployeeId(employees = []) {
  let highestNumber = 1000

  employees.forEach((employee) => {
    const match = String(employee.id).match(/(\d+)$/)
    if (match) {
      const number = Number.parseInt(match[1], 10)
      if (number > highestNumber) {
        highestNumber = number
      }
    }
  })

  return `EMP-${highestNumber + 1}`
}
