import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import './DashboardLayout.css'

/*
  DashboardLayout
  Wraps every page with the shared Sidebar and Topbar.
  React Router renders the current page inside <Outlet />.
*/
function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="dashboard-layout">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Dark overlay shown behind the sidebar on mobile screens */}
      {isSidebarOpen && (
        <div
          className="dashboard-layout__overlay"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="dashboard-layout__main">
        <Topbar
          onMenuClick={() => setIsSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="dashboard-layout__content">
          {/* Each route page renders here and can read searchQuery via context if needed */}
          <Outlet context={{ searchQuery }} />
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
