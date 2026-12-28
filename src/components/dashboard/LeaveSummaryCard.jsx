import './LeaveSummaryCard.css'

/*
  LeaveSummaryCard
  Shows Leave status distribution bars (Pending, Approved, Rejected)
  plus a compact breakdown by Leave Type (Casual, Sick, Earned).
*/
function LeaveSummaryCard({ statusCounts, typeBreakdown, totalRequests, totalDays }) {
  const statusRows = [
    { label: 'Pending', count: statusCounts.pending, barClass: 'leave-bar__fill--amber' },
    { label: 'Approved', count: statusCounts.approved, barClass: 'leave-bar__fill--green' },
    { label: 'Rejected', count: statusCounts.rejected, barClass: 'leave-bar__fill--red' },
  ]

  return (
    <div className="leave-summary">
      <div className="leave-summary__bars">
        {statusRows.map((row) => {
          const percent =
            totalRequests > 0 ? Math.round((row.count / totalRequests) * 100) : 0

          return (
            <div key={row.label} className="leave-bar-row">
              <div className="leave-bar-row__header">
                <span className="leave-bar-row__label">{row.label}</span>
                <span className="leave-bar-row__value">
                  {row.count} <span className="leave-bar-row__pct">({percent}%)</span>
                </span>
              </div>
              <div className="leave-bar__track">
                <div
                  className={`leave-bar__fill ${row.barClass}`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      <div className="leave-summary__divider" />

      <div className="leave-types-header">
        <span className="leave-types-header__title">By Leave Type</span>
        <span className="leave-types-header__meta">
          {totalDays} total {totalDays === 1 ? 'day' : 'days'}
        </span>
      </div>

      <div className="leave-types-grid">
        {typeBreakdown.map((item) => (
          <div key={item.type} className="leave-type-tile">
            <span className="leave-type-tile__name">{item.type}</span>
            <span className="leave-type-tile__count">{item.count}</span>
            <span className="leave-type-tile__days">
              {item.days} {item.days === 1 ? 'day' : 'days'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default LeaveSummaryCard
