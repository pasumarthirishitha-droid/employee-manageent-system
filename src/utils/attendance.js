/*
  attendance.js
  Small calculation helpers used by the Attendance module.
  Keeping the math here makes it easy to read and test.
*/

import { LATE_THRESHOLD_TIME } from '../data/attendanceData'

// Check-in later than 09:30 means the employee is Late.
export function getStatusFromCheckIn(checkIn, threshold = LATE_THRESHOLD_TIME) {
  if (!checkIn) return 'Present'
  return checkIn > threshold ? 'Late' : 'Present'
}

// Check-out must be later than check-in to be a valid work session.
export function isValidTimeRange(checkIn, checkOut) {
  if (!checkIn || !checkOut) return true
  return checkOut > checkIn
}

/*
  Daily attendance percentage:
  (Present + Late) / Total records * 100
  Both Present and Late count as "attended" because the employee came in.
  If nobody has been marked yet, the percentage is 0%.
*/
export function calculateAttendanceStats(records = []) {
  const present = records.filter((record) => record.status === 'Present').length
  const absent = records.filter((record) => record.status === 'Absent').length
  const late = records.filter((record) => record.status === 'Late').length
  const total = records.length
  const attended = present + late
  const percentage = total === 0 ? 0 : Math.round((attended / total) * 100)

  return { present, absent, late, total, attended, percentage }
}

// Display a stored HH:mm time, or a dash when no time was recorded.
export function displayTime(time) {
  return time || '—'
}

// Build default times when marking someone quickly with one click.
export function getQuickMarkDefaults(status) {
  if (status === 'Absent') {
    return { checkIn: '', checkOut: '' }
  }

  return {
    checkIn: status === 'Late' ? '09:45' : '09:00',
    checkOut: '18:00',
  }
}
