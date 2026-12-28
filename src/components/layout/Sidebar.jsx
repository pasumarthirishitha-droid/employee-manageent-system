import { NavLink } from 'react-router-dom'
import { Building2, X } from 'lucide-react'
import { NAV_ITEMS } from './navItems'
import './Sidebar.css'

/*
  Sidebar
  Left navigation panel showing the company logo, app name, and menu links.
  On mobile screens, it slides in and out using the isOpen prop.
*/
function Sidebar({ isOpen, onClose }) {
  return (
    <aside
      className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}
      aria-label="Main navigation"
    >
      {/* Company Logo & App Name */}
      <div className="sidebar__brand">
        <div className="sidebar__logo" aria-hidden="true">
          <Building2 size={22} strokeWidth={2.2} />
        </div>
        <div className="sidebar__brand-text">
          <span className="sidebar__app-name">WorkDesk</span>
          <span className="sidebar__app-subtitle">EMS Dashboard</span>
        </div>

        {/* Close button shown only on mobile screens */}
        <button
          type="button"
          className="sidebar__close-btn"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="sidebar__nav">
        <p className="sidebar__section-label">Main Menu</p>
        <ul className="sidebar__list">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <li key={path}>
              <NavLink
                to={path}
                end={path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
                }
              >
                <Icon size={19} className="sidebar__link-icon" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Subtle Footer Note */}
      <div className="sidebar__footer">
        <div className="sidebar__status-dot" aria-hidden="true" />
        <div>
          <p className="sidebar__footer-title">Local Mode</p>
          <p className="sidebar__footer-text">Saved in browser storage</p>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
