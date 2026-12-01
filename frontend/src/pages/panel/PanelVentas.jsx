import { useEffect, useState } from 'react'
import { FileText, PackageCheck, Plus } from 'lucide-react'
import FormularioVenta from '../../components/panel/FormularioVenta'
import { listarVentas, marcarEntregada } from '../../services/ventasService'
import { abrirFactura } from '../../utils/factura'
import { pesosDirecto } from '../../utils/formato'

const colorEstado = {
  Registrada: 'bg-amber-500/15 text-amber-300',
  Entregada: 'bg-emerald-500/15 text-emerald-300',
}

const fechaLarga = (f) => f.split('-').reverse().join('/')

function Tarjeta({ titulo, valor }) {
  return (
    <div className="rounded-xl border border-borde bg-superficie p-4">
      <p className="text-xs text-suave">{titulo}</p>
      <p className="text-xl font-bold text-texto">{valor}</p>
    </div>
  )
}

export default function PanelVentas() {
  const [ventas, setVentas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [formulario, setFormulario] = useState(false)

  async function cargar() {
    try {
      setVentas(await listarVentas())
      setError('')
    } catch {
      setError('No se pudieron cargar las ventas.')
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  async function entregar(v) {
    try {
      await marcarEntregada(v.id)
      setAviso(`Entrega registrada: ${v.vehiculo}`)
      cargar()
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo actualizar la venta.')
    }
  }

  function guardado(mensaje) {
    setFormulario(false)
    setAviso(mensaje)
    cargar()
  }

  function verFactura(v) {
    if (!abrirFactura(v)) setError('El navegador bloqueó la ventana. Permite las ventanas emergentes e inténtalo de nuevo.')
  }

  const total = ventas.reduce((suma, v) => suma + v.precioRD, 0)
  const financiadas = ventas.filter((v) => v.financiamiento).length
  const porEntregar = ventas.filter((v) => v.estado === 'Registrada').length
  const ordenadas = [...ventas].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id)

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-texto">Ventas y financiamiento</h1>
          <p className="text-sm text-suave">Registro de ventas, formas de pago y entregas a domicilio</p>
        </div>
        <button
          onClick={() => setFormulario(true)}
          className="flex items-center gap-2 rounded-lg bg-marca px-4 py-2 text-sm font-medium text-white hover:bg-marca-oscuro"
        >
          <Plus size={16} /> Registrar venta
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tarjeta titulo="Ventas registradas" valor={ventas.length} />
        <Tarjeta titulo="Total vendido" valor={pesosDirecto(total)} />
        <Tarjeta titulo="Con financiamiento" valor={financiadas} />
        <Tarjeta titulo="Entregas pendientes" valor={porEntregar} />
      </div>

      {aviso && <p className="rounded-lg bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">{aviso}</p>}
      {error && <p className="text-red-400">{error}</p>}
      {cargando && <p className="text-suave">Cargando ventas...</p>}

      {!cargando && (
        <div className="overflow-x-auto rounded-xl border border-borde">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-superficie text-suave">
              <tr>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Vehículo</th>
                <th className="px-4 py-3 font-medium">Forma de pago</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Entrega</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ordenadas.map((v) => (
                <tr key={v.id} className="border-t border-borde align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-suave">{fechaLarga(v.fecha)}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-texto">{v.cliente}</p>
                    <p className="text-xs text-suave">{v.telefono}</p>
                  </td>
                  <td className="px-4 py-3 text-texto">{v.vehiculo}</td>
                  <td className="px-4 py-3">
                    <p className="text-texto">{v.financiamiento ? v.financiamiento.entidad : 'Contado'}</p>
                    {v.financiamiento && (
                      <p className="text-xs text-suave">
                        {v.financiamiento.plazo} meses · cuota {pesosDirecto(v.financiamiento.cuota)}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-texto">{pesosDirecto(v.precioRD)}</td>
                  <td className="px-4 py-3">
                    <p className="text-texto">{v.entrega}</p>
                    {v.fechaEntrega && <p className="text-xs text-suave">{fechaLarga(v.fechaEntrega)}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${colorEstado[v.estado]}`}>{v.estado}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {v.estado === 'Registrada' && (
                        <button
                          onClick={() => entregar(v)}
                          className="flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                        >
                          <PackageCheck size={14} /> Entregada
                        </button>
                      )}
                      <button
                        onClick={() => verFactura(v)}
                        className="flex items-center gap-1 rounded-md border border-borde px-3 py-1.5 text-xs text-texto hover:bg-borde"
                      >
                        <FileText size={14} /> Factura
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {ordenadas.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-suave">
                    Todavía no hay ventas registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {formulario && <FormularioVenta onCerrar={() => setFormulario(false)} onGuardado={guardado} />}
    </section>
  )
}