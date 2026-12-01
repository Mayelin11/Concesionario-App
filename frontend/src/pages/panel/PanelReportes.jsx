import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { getVehiculos } from '../../services/vehiculosService'
import { listarSolicitudes } from '../../services/solicitudesService'
import { listarVentas } from '../../services/ventasService'
import { descargarCSV } from '../../utils/csv'
import { TASA_DOLAR, pesosDirecto } from '../../utils/formato'

const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']

// Dato suelto: una línea gruesa arriba, el número grande y una nota pequeña.
function Tarjeta({ titulo, valor, nota }) {
  return (
    <div className="border-t-2 border-texto/80 pt-2">
      <p className="text-xs text-suave">{titulo}</p>
      <p className="text-2xl font-semibold tabular-nums text-texto">{valor}</p>
      {nota && <p className="text-xs text-suave">{nota}</p>}
    </div>
  )
}

// Barras horizontales delgadas, sin caja alrededor: cada dato trae etiqueta, valor y texto.
function Barras({ titulo, datos }) {
  const max = Math.max(1, ...datos.map((d) => d.valor))
  return (
    <div>
      <h2 className="mb-3 border-b border-borde pb-1 text-base font-semibold text-texto">{titulo}</h2>
      {datos.length === 0 && <p className="text-sm text-suave">Sin datos todavía.</p>}
      <div className="space-y-3">
        {datos.map((d) => (
          <div key={d.etiqueta}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-texto">{d.etiqueta}</span>
              <span className="tabular-nums text-suave">{d.texto}</span>
            </div>
            <div className="h-1.5 bg-borde">
              <div className="h-1.5 bg-texto/80" style={{ width: `${(d.valor / max) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function contar(lista, clave, orden) {
  const mapa = {}
  lista.forEach((x) => {
    mapa[x[clave]] = (mapa[x[clave]] || 0) + 1
  })
  return orden.map((e) => ({ etiqueta: e, valor: mapa[e] || 0, texto: String(mapa[e] || 0) }))
}

export default function PanelReportes() {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([getVehiculos(), listarSolicitudes(), listarVentas()])
      .then(([vehiculos, solicitudes, ventas]) => setDatos({ vehiculos, solicitudes, ventas }))
      .catch(() => setError('No se pudieron cargar los reportes.'))
  }, [])

  if (error) return <p className="text-red-400">{error}</p>
  if (!datos) return <p className="text-suave">Cargando reportes...</p>

  const { vehiculos, solicitudes, ventas } = datos
  const enVenta = vehiculos.filter((v) => v.status !== 'Vendido')
  const valorInventario = enVenta.reduce((s, v) => s + Math.round(v.price * TASA_DOLAR), 0)
  const totalVendido = ventas.reduce((s, v) => s + v.precioRD, 0)
  const financiadas = ventas.filter((v) => v.financiamiento).length
  const domicilio = ventas.filter((v) => v.entrega === 'Entrega a domicilio').length
  const pctFin = ventas.length ? Math.round((financiadas / ventas.length) * 100) : 0
  const pctDom = ventas.length ? Math.round((domicilio / ventas.length) * 100) : 0

  const porEstadoVeh = contar(vehiculos, 'status', ['Disponible', 'Reservado', 'Vendido'])
  const porEstadoSol = contar(solicitudes, 'estado', ['Pendiente', 'Confirmada', 'Realizada', 'Cancelada'])

  const pagos = {}
  ventas.forEach((v) => {
    const k = v.financiamiento ? v.financiamiento.entidad : 'Contado'
    pagos[k] = (pagos[k] || 0) + 1
  })
  const porPago = Object.entries(pagos)
    .sort((a, b) => b[1] - a[1])
    .map(([etiqueta, valor]) => ({ etiqueta, valor, texto: `${valor} ${valor === 1 ? 'venta' : 'ventas'}` }))

  const meses = {}
  ventas.forEach((v) => {
    const k = v.fecha.slice(0, 7)
    meses[k] = (meses[k] || 0) + v.precioRD
  })
  const porMes = Object.keys(meses)
    .sort()
    .map((k) => ({
      etiqueta: `${MESES[Number(k.slice(5, 7)) - 1]} ${k.slice(0, 4)}`,
      valor: meses[k],
      texto: pesosDirecto(meses[k]),
    }))

  function exportar() {
    descargarCSV(
      'ventas-autoplaza.csv',
      ['Fecha', 'Cliente', 'Teléfono', 'Vehículo', 'Forma de pago', 'Plazo (meses)', 'Cuota mensual RD$', 'Total RD$', 'Entrega', 'Estado', 'Vendedor'],
      ventas.map((v) => [
        v.fecha, v.cliente, v.telefono, v.vehiculo,
        v.financiamiento ? `Financiamiento ${v.financiamiento.entidad}` : 'Contado',
        v.financiamiento ? v.financiamiento.plazo : '',
        v.financiamiento ? v.financiamiento.cuota : '',
        v.precioRD, v.entrega, v.estado, v.vendedor,
      ])
    )
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-texto">Reportes</h1>
          <p className="text-sm text-suave">Resumen del inventario, las pruebas de conducción y las ventas</p>
        </div>
        <button
          onClick={exportar}
          disabled={ventas.length === 0}
          className="flex items-center gap-2 rounded-md border border-borde px-4 py-2 text-sm text-texto hover:bg-borde disabled:opacity-50"
        >
          <Download size={16} /> Descargar ventas (CSV)
        </button>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
        <Tarjeta titulo="Vehículos en venta" valor={enVenta.length} nota={`${vehiculos.length} en el catálogo`} />
        <Tarjeta titulo="Valor del inventario" valor={pesosDirecto(valorInventario)} />
        <Tarjeta titulo="Total vendido" valor={pesosDirecto(totalVendido)} nota={`${ventas.length} ventas`} />
        <Tarjeta titulo="Pruebas solicitadas" valor={solicitudes.length} />
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-5">
        <Tarjeta titulo="Ventas con financiamiento" valor={`${pctFin}%`} nota={`${financiadas} de ${ventas.length}`} />
        <Tarjeta titulo="Ventas con entrega a domicilio" valor={`${pctDom}%`} nota={`${domicilio} de ${ventas.length}`} />
      </div>

      <div className="grid gap-x-10 gap-y-8 pt-2 lg:grid-cols-2">
        <Barras titulo="Inventario por estado" datos={porEstadoVeh} />
        <Barras titulo="Pruebas de conducción por estado" datos={porEstadoSol} />
        <Barras titulo="Ventas por forma de pago" datos={porPago} />
        <Barras titulo="Ventas por mes (RD$)" datos={porMes} />
      </div>
    </section>
  )
}