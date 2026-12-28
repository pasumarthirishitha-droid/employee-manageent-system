import {
  LayoutDashboard,
  Users,
  CheckSquare,
  CalendarCheck,
  CalendarOff,
  BarChart3,
} from 'lucide-react'

/*
  navItems.js
  One single list for all sidebar menu items.
  Keeping it here means the Sidebar and Topbar always stay in sync.
*/
export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Employees', path: '/employees', icon: Users },
  { label: 'Tasks', path: '/tasks', icon: CheckSquare },
  { label: 'Attendance', path: '/attendance', icon: CalendarCheck },
  { label: 'Leaves', path: '/leaves', icon: CalendarOff },
  { label: 'Reports', path: '/reports', icon: BarChart3 },
]
