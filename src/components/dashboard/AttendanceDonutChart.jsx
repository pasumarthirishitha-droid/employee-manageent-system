import './AttendanceDonutChart.css'

const RADIUS = 54
const STROKE_WIDTH = 14
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/*
  AttendanceDonutChart
  Lightweight SVG ring chart showing today's attendance breakdown.
  Updates automatically whenever attendance counts change.
*/
function AttendanceDonutChart({ present, late, absent, notMarked, total, rate }) {
  const segments = [
    { label: 'Present', count: present, color: '#16a34a', bgClass: 'donut-dot--green' },
    { label: 'Late', count: late, color: '#d97706', bgClass: 'donut-dot--amber' },
    { label: 'Absent', count: absent, color: '#dc2626', bgClass: 'donut-dot--red' },
    { label: 'Unmarked', count: notMarked, color: '#cbd5e1', bgClass: 'donut-dot--slate' },
  ]

  // Build cumulative stroke offsets for each slice of the donut ring
  const renderedSegments = segments.reduce((acc, segment) => {
    const previousTotal =
      acc.length > 0 ? acc[acc.length - 1].nextOffset : 0
    const length = total > 0 ? (segment.count / total) * CIRCUMFERENCE : 0

    acc.push({
      ...segment,
      length,
      offset: previousTotal,
      nextOffset: previousTotal + length,
    })
    return acc
  }, [])

  return (
    <div className="donut-chart">
      <div className="donut-chart__graphic">
        <svg
          viewBox="0 0 140 140"
          className="donut-chart__svg"
          role="img"
          aria-label={`Today's attendance rate is ${rate} percent`}
        >
          {/* Base background track */}
          <circle
            cx="70"
            cy="70"
            r={RADIUS}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={STROKE_WIDTH}
          />

          {/* Data segments */}
          {total > 0 &&
            renderedSegments
              .filter((segment) => segment.count > 0)
              .map((segment) => (
                <circle
                  key={segment.label}
                  cx="70"
                  cy="70"
                  r={RADIUS}
                  fill="none"
                  stroke={segment.color}
                  strokeWidth={STROKE_WIDTH}
                  strokeDasharray={`${segment.length} ${CIRCUMFERENCE}`}
                  strokeDashoffset={-segment.offset}
                  className="donut-chart__segment"
                />
              ))}
        </svg>

        <div className="donut-chart__center">
          <span className="donut-chart__rate">{rate}%</span>
          <span className="donut-chart__caption">Attended</span>
        </div>
      </div>

      <ul className="donut-chart__legend">
        {segments.map((segment) => {
          const percent = total > 0 ? Math.round((segment.count / total) * 100) : 0
          return (
            <li key={segment.label} className="donut-legend-item">
              <div className="donut-legend-item__left">
                <span className={`donut-dot ${segment.bgClass}`} aria-hidden="true" />
                <span className="donut-legend-item__label">{segment.label}</span>
              </div>
              <div className="donut-legend-item__right">
                <span className="donut-legend-item__count">{segment.count}</span>
                <span className="donut-legend-item__pct">{percent}%</span>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default AttendanceDonutChart
