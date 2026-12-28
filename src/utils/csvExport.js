/*
  csvExport.js
  Small helper utility for exporting report tables as clean CSV files
  that open properly in Excel, Google Sheets, and any spreadsheet tool.
*/

export function escapeCsvValue(value) {
  const stringValue = value === null || value === undefined ? '' : String(value)
  if (/[",\n\r]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`
  }
  return stringValue
}

export function buildCsvContent(headers, rows) {
  const headerLine = headers.map(escapeCsvValue).join(',')
  const dataLines = rows.map((row) => row.map(escapeCsvValue).join(','))
  return [headerLine, ...dataLines].join('\r\n')
}

export function downloadCsvFile(filename, headers, rows) {
  const csvText = buildCsvContent(headers, rows)
  // Add UTF-8 BOM so Excel displays special characters cleanly
  const blob = new Blob([`\uFEFF${csvText}`], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
