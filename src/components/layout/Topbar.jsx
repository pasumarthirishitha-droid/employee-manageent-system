import { useState, useRef, useEffect } from 'react'
import { Menu, Search, Bell, X } from 'lucide-react'
import './Topbar.css'

const SAMPLE_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Welcome to WorkDesk',
    time: 'Just now',
  },
  {
    id: 2,
    title: 'Layout & navigation are ready',
    time: 'Today',
  },
]

/*
  Topbar
  Sticky header containing the mobile menu button, search bar,
  notification icon dropdown, and admin profile.
*/
function Topbar({ onMenuClick, searchQuery, onSearchChange }) {
  const [showNotifications, setShowNotifications] = useState(false)
  const notificationRef = useRef(null)

  // Close the notification menu when the user clicks outside of it.
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="topbar">
      {/* Left Side: Mobile Menu Button + Search Bar */}
      <div className="topbar__left">
        <button
          type="button"
          className="topbar__menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={21} />
        </button>

        <div className="topbar__search">
          <Search size={18} className="topbar__search-icon" aria-hidden="true" />
          <label htmlFor="header-search" className="sr-only">
            Search employees, tasks, or reports
          </label>
          <input
            id="header-search"
            type="text"
            className="topbar__search-input"
            placeholder="Search employees, tasks, or reports..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="topbar__clear-btn"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Right Side: Notifications + Admin Profile */}
      <div className="topbar__right">
        <div className="topbar__notification-wrapper" ref={notificationRef}>
          <button
            type="button"
            className="topbar__icon-btn"
            onClick={() => setShowNotifications((prev) => !prev)}
            aria-label="Notifications"
            aria-expanded={showNotifications}
          >
            <Bell size={19} />
            <span className="topbar__badge-dot" aria-hidden="true" />
          </button>

          {showNotifications && (
            <div className="topbar__dropdown" role="menu">
              <div className="topbar__dropdown-header">
                <span>Notifications</span>
                <span className="topbar__dropdown-count">
                  {SAMPLE_NOTIFICATIONS.length} new
                </span>
              </div>
              <ul className="topbar__dropdown-list">
                {SAMPLE_NOTIFICATIONS.map((item) => (
                  <li key={item.id} className="topbar__dropdown-item">
                    <p className="topbar__dropdown-title">{item.title}</p>
                    <span className="topbar__dropdown-time">{item.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="topbar__divider" aria-hidden="true" />

        <div className="topbar__profile">
          <div className="topbar__avatar" aria-hidden="true">
            AD
          </div>
          <div className="topbar__profile-info">
            <span className="topbar__profile-name">Admin User</span>
            <span className="topbar__profile-role">HR Manager</span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Topbar
