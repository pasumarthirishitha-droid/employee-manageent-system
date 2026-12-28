/*
  attendanceData.js
  Constants, starter sample attendance records, and helper functions.
  Keeping these in their own file leaves existing initialData.js untouched.
*/

export const ATTENDANCE_STATUSES = ['Present', 'Late', 'Absent']

// Check-ins after 09:30 AM are treated as Late when using quick check-in.
export const LATE_AFTER_TIME = '09:30'

export function getTodayDate() {
  return new Date().toISOString().split('T')[0]
}

export function getRelativeDate(daysOffset) {
  const date = new Date()
  date.setDate(date.getDate() + daysOffset)
  return date.toISOString().split('T')[0]
}

export function buildAttendanceId(date, employeeId) {
  return `${date}__${employeeId}`
}

export function formatTime12Hour(timeValue) {
  if (!timeValue) return '—'
  const [hoursText, minutes] = timeValue.split(':')
  const hours = Number.parseInt(hoursText, 10)
  if (Number.isNaN(hours)) return timeValue

  const suffix = hours >= 12 ? 'PM' : 'AM'
  const displayHour = hours % 12 || 12
  return `${String(displayHour).padStart(2, '0')}:${minutes} ${suffix}`
}

export function calculateDuration(checkIn, checkOut) {
  if (!checkIn || !checkOut) return '—'

  const [inHours, inMinutes] = checkIn.split(':').map(Number)
  const [outHours, outMinutes] = checkOut.split(':').map(Number)
  const totalMinutes = outHours * 60 + outMinutes - (inHours * 60 + inMinutes)

  if (Number.isNaN(totalMinutes) || totalMinutes <= 0) return '—'

  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${hours}h ${String(minutes).padStart(2, '0')}m`
}

export function isCheckInLate(checkInTime) {
  if (!checkInTime) return false
  return checkInTime > LATE_AFTER_TIME
}

const today = getTodayDate()
const yesterday = getRelativeDate(-1)

export const SAMPLE_ATTENDANCE = [
  {
    id: buildAttendanceId(today, 'EMP-1001'),
    date: today,
    employeeId: 'EMP-1001',
    status: 'Present',
    checkIn: '09:05',
    checkOut: '17:45',
    note: 'On time',
  },
  {
    id: buildAttendanceId(today, 'EMP-1002'),
    date: today,
    employeeId: 'EMP-1002',
    status: 'Late',
    checkIn: '09:50',
    checkOut: '18:10',
    note: 'Traffic delay',
  },
  {
    id: buildAttendanceId(today, 'EMP-1003'),
    date: today,
    employeeId: 'EMP-1003',
    status: 'Absent',
    checkIn: '',
    checkOut: '',
    note: 'Personal leave',
  },
  {
    id: buildAttendanceId(today, 'EMP-1004'),
    date: today,
    employeeId: 'EMP-1004',
    status: 'Present',
    checkIn: '08:55',
    checkOut: '17:30',
    note: '',
  },
  {
    id: buildAttendanceId(yesterday, 'EMP-1001'),
    date: yesterday,
    employeeId: 'EMP-1001',
    status: 'Present',
    checkIn: '09:00',
    checkOut: '17:30',
    note: '',
  },
  {
    id: buildAttendanceId(yesterday, 'EMP-1002'),
    date: yesterday,
    employeeId: 'EMP-1002',
    status: 'Present',
    checkIn: '09:12',
    checkOut: '17:50',
    note: '',
  },
  {
    id: buildAttendanceId(yesterday, 'EMP-1003'),
    date: yesterday,
    employeeId: 'EMP-1003',
    status: 'Present',
    checkIn: '09:18',
    checkOut: '18:00',
    note: '',
  },
  {
    id: buildAttendanceId(yesterday, 'EMP-1004'),
    date: yesterday,
    employeeId: 'EMP-1004',
    status: 'Late',
    checkIn: '09:42',
    checkOut: '18:15',
    note: 'Delayed train',
  },
  {
    id: buildAttendanceId(yesterday, 'EMP-1005'),
    date: yesterday,
    employeeId: 'EMP-1005',
    status: 'Absent',
    checkIn: '',
    checkOut: '',
    note: 'Sick day',
  },
]
