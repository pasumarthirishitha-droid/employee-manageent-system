import './DepartmentBarChart.css'

/*
  DepartmentBarChart
  Vertical column bar chart showing employee headcount across departments.
  Built with plain HTML & CSS so it stays fast, responsive, and easy to read.
*/
function DepartmentBarChart({ departmentData }) {
  if (departmentData.length === 0) {
    return (
      <div className="dept-chart-empty">
        No employee data available yet. Add employees to see department counts.
      </div>
    )
  }

  const maxCount = Math.max(...departmentData.map((item) => item.count), 1)

  return (
    <div className="dept-chart" role="img" aria-label="Employees by department bar chart">
      <div className="dept-chart__bars">
        {departmentData.map((item) => {
          const heightPercent = Math.round((item.count / maxCount) * 100)
          const shortName = item.department.replace('Human Resources', 'HR')

          return (
            <div key={item.department} className="dept-bar-col">
              <span className="dept-bar-col__value">{item.count}</span>
              <div className="dept-bar-col__track">
                <div
                  className="dept-bar-col__fill"
                  style={{ height: `${Math.max(heightPercent, 8)}%` }}
                  title={`${item.department}: ${item.count}`}
                />
              </div>
              <span className="dept-bar-col__label" title={item.department}>
                {shortName}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default DepartmentBarChart
