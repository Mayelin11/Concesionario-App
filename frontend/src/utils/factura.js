import { dinero, pesosDirecto } from './formato'

// Evita que un texto escrito por el usuario se interprete como código HTML.
const esc = (t) =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const fechaLarga = (f) => (f ? f.split('-').reverse().join('/') : '—')

// Abre la factura en una ventana nueva lista para imprimir o guardar como PDF.
export function abrirFactura(v) {
  const fin = v.financiamiento
  const filas = [
    ['Vehículo', esc(v.vehiculo)],
    ['Precio en dólares', dinero(v.precioUSD)],
    ['Tasa de cambio', `RD$ ${v.tasaCambio} por US$1`],
    ['Precio en pesos', pesosDirecto(v.precioRD)],
    ['Forma de pago', fin ? `Financiamiento con ${esc(fin.entidad)}` : 'Contado'],
  ]
  if (fin) {
    filas.push(
      ['Inicial', pesosDirecto(fin.inicial)],
      ['Monto financiado', pesosDirecto(fin.financiado)],
      ['Plazo y tasa', `${fin.plazo} meses al ${fin.tasa}% anual`],
      ['Cuota mensual', pesosDirecto(fin.cuota)]
    )
  }
  filas.push(
    ['Entrega', esc(v.entrega)],
    ...(v.direccionEntrega ? [['Dirección de entrega', esc(v.direccionEntrega)]] : []),
    ...(v.fechaEntrega ? [['Fecha de entrega', fechaLarga(v.fechaEntrega)]] : [])
  )

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8">
<title>Factura ${String(v.id).padStart(5, '0')} - AutoPlaza</title>
<style>
  body{font-family:Arial,sans-serif;color:#111;max-width:720px;margin:32px auto;padding:0 20px}
  h1{margin:0;font-size:28px} .marca{color:#2563eb}
  .cab{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #2563eb;padding-bottom:12px}
  table{width:100%;border-collapse:collapse;margin-top:20px} td{padding:9px 6px;border-bottom:1px solid #ddd;vertical-align:top}
  td:first-child{color:#555;width:38%}
  .total{margin-top:18px;text-align:right;font-size:20px;font-weight:bold}
  .pie{margin-top:36px;font-size:12px;color:#666;border-top:1px solid #ddd;padding-top:10px}
  button{margin-top:20px;padding:10px 18px;font-size:15px;cursor:pointer}
  @media print{button{display:none}}
</style></head><body>
<div class="cab">
  <div><h1>Auto<span class="marca">Plaza</span></h1><div>Concesionario · Santo Domingo Este, República Dominicana</div></div>
  <div style="text-align:right"><strong>Factura No. ${String(v.id).padStart(5, '0')}</strong><br>Fecha: ${fechaLarga(v.fecha)}</div>
</div>
<p><strong>Cliente:</strong> ${esc(v.cliente)}<br><strong>Teléfono:</strong> ${esc(v.telefono)}${v.correo ? `<br><strong>Correo:</strong> ${esc(v.correo)}` : ''}<br><strong>Vendedor:</strong> ${esc(v.vendedor)}</p>
<table>${filas.map(([k, val]) => `<tr><td>${k}</td><td>${val}</td></tr>`).join('')}</table>
<div class="total">Total: ${pesosDirecto(v.precioRD)}</div>
<div class="pie">Documento de demostración del prototipo AutoPlaza. No tiene validez fiscal.</div>
<button onclick="window.print()">Imprimir o guardar como PDF</button>
</body></html>`

  const ventana = window.open('', '_blank')
  if (!ventana) return false
  ventana.document.write(html)
  ventana.document.close()
  return true
}