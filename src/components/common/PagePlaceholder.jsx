import { useOutletContext } from 'react-router-dom'
import './PagePlaceholder.css'

/*
  PagePlaceholder
  A reusable starter component used by all six pages until we build each module.
  Using one shared component avoids copying the same HTML and CSS six times.
*/
function PagePlaceholder({ title, description, icon: Icon, plannedFeatures = [] }) {
  const outletContext = useOutletContext()
  const searchQuery = outletContext?.searchQuery?.trim() || ''

  return (
    <section className="page-placeholder">
      <div className="page-placeholder__header">
        <div className="page-placeholder__title-group">
          <div className="page-placeholder__icon" aria-hidden="true">
            <Icon size={24} />
          </div>
          <div>
            <h1 className="page-placeholder__title">{title}</h1>
            <p className="page-placeholder__subtitle">{description}</p>
          </div>
        </div>

        <span className="page-placeholder__badge">Placeholder Page</span>
      </div>

      {searchQuery && (
        <div className="page-placeholder__search-note">
          Current header search: <strong>&ldquo;{searchQuery}&rdquo;</strong>
        </div>
      )}

      <div className="page-placeholder__card">
        <h2 className="page-placeholder__card-title">Planned for this page</h2>
        <ul className="page-placeholder__list">
          {plannedFeatures.map((feature) => (
            <li key={feature} className="page-placeholder__list-item">
              <span className="page-placeholder__dot" aria-hidden="true" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default PagePlaceholder
