/*
  initialData.js
  Starter sample data will live here when we build each module.
  Keeping keys in one object prevents typos when reading/saving LocalStorage.
*/

export const STORAGE_KEYS = {
  employees: 'ems_employees',
  tasks: 'ems_tasks',
  attendance: 'ems_attendance',
}

export const DEPARTMENTS = [
  'Engineering',
  'Human Resources',
  'Marketing',
  'Finance',
  'Design',
  'Operations',
]

export const initialEmployees = [
  {
    id: 'EMP-1001',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@workdesk.com',
    phone: '+91 98765 43210',
    department: 'Engineering',
    role: 'Frontend Developer',
    joiningDate: '2024-03-12',
  },
  {
    id: 'EMP-1002',
    name: 'Priya Patel',
    email: 'priya.patel@workdesk.com',
    phone: '+91 98234 56781',
    department: 'Human Resources',
    role: 'HR Executive',
    joiningDate: '2023-08-05',
  },
  {
    id: 'EMP-1003',
    name: 'Rohan Verma',
    email: 'rohan.verma@workdesk.com',
    phone: '+91 97123 45678',
    department: 'Finance',
    role: 'Accountant',
    joiningDate: '2023-11-20',
  },
  {
    id: 'EMP-1004',
    name: 'Sneha Nair',
    email: 'sneha.nair@workdesk.com',
    phone: '+91 96543 21098',
    department: 'Design',
    role: 'UI/UX Designer',
    joiningDate: '2025-01-15',
  },
  {
    id: 'EMP-1005',
    name: 'Kabir Mehta',
    email: 'kabir.mehta@workdesk.com',
    phone: '+91 99876 54321',
    department: 'Marketing',
    role: 'Growth Specialist',
    joiningDate: '2024-06-03',
  },
]

export const initialTasks = []
export const initialAttendance = []
