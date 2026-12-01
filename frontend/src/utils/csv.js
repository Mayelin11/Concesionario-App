// Descarga una tabla como archivo CSV (se abre bien en Excel, con tildes).
export function descargarCSV(nombre, encabezados, filas) {
  const celda = (x) => `"${String(x ?? '').replace(/"/g, '""')}"`
  const texto = [encabezados, ...filas].map((f) => f.map(celda).join(',')).join('\r\n')
  const blob = new Blob(['\ufeff' + texto], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  a.click()
  URL.revokeObjectURL(url)
}