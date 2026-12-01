import { useEffect, useState } from 'react'
import { Check, CircleCheck, X } from 'lucide-react'
import { cambiarEstadoSolicitud, listarSolicitudes } from '../../services/solicitudesService'

const ESTADOS = ['Todas', 'Pendiente', 'Confirmada', 'Realizada', 'Cancelada']

const colorEstado = {
  Pendiente: 'bg-amber-500/15 text-amber-300',
  Confirmada: 'bg-blue-500/15 text-blue-300',
  Realizada: 'bg-emerald-500/15 text-emerald-300',
  Cancelada: 'bg-red-500/15 text-red-300',
}

// "2026-12-02" -> "02/12/2026"
const fechaLarga = (f) => f.split('-').reverse().join('/')

export default function PanelSolicitudes() {
  const [solicitudes, setSolicitudes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [filtro, setFiltro] = useState('Todas')

  async function cargar() {
    try {
      setSolicitudes(await listarSolicitudes())
      setError('')
    } catch {
      setError('No se pudieron cargar las solicitudes.')
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  async function cambiar(s, estado) {
    if (estado === 'Cancelada' && !window.confirm(`¿Cancelar la prueba de ${s.nombre}?`)) return
    try {
      await cambiarEstadoSolicitud(s.id, estado)
      setAviso(`Solicitud de ${s.nombre}: ${estado.toLowerCase()}`)
      cargar()
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo actualizar la solicitud.')
    }
  }

  const pendientes = solicitudes.filter((s) => s.estado === 'Pendiente').length
  const visibles = solicitudes
    .filter((s) => filtro === 'Todas' || s.estado === filtro)
    .sort((a, b) => `${a.fecha} ${a.hora}`.localeCompare(`${b.fecha} ${b.hora}`))

  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-texto">Solicitudes de prueba de conducción</h1>
        <p className="text-sm text-suave">
          {solicitudes.length} solicitudes · {pendientes} pendientes de confirmar
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {ESTADOS.map((e) => (
          <button
            key={e}
            onClick={() => setFiltro(e)}
            className={`rounded-full border px-3 py-1 text-sm ${
              filtro === e
                ? 'border-marca bg-marca/20 text-marca-claro'
                : 'border-borde text-suave hover:bg-borde'
            }`}
          >
            {e}
          </button>
        ))}
      </div>

      {aviso && <p className="rounded-lg bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">{aviso}</p>}
      {error && <p className="text-red-400">{error}</p>}
      {cargando && <p className="text-suave">Cargando solicitudes...</p>}

      {!cargando && (
        <div className="overflow-x-auto rounded-xl border border-borde">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-superficie text-suave">
              <tr>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Vehículo</th>
                <th className="px-4 py-3 font-medium">Fecha y hora</th>
                <th className="px-4 py-3 font-medium">Lugar de la prueba</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((s) => (
                <tr key={s.id} className="border-t border-borde align-top">
                  <td className="px-4 py-3">
                    <p className="font-medium text-texto">{s.nombre}</p>
                    <p className="text-xs text-suave">{s.telefono}</p>
                  </td>
                  <td className="px-4 py-3 text-texto">{s.vehiculo}</td>
                  <td className="px-4 py-3">
                    <p className="text-texto">{fechaLarga(s.fecha)}</p>
                    <p className="text-xs text-suave">{s.hora}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-texto">{s.lugar}</p>
                    <p className="max-w-[16rem] text-xs text-suave">{s.direccion}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${colorEstado[s.estado]}`}>
                      {s.estado}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {s.estado === 'Pendiente' && (
                        <button
                          onClick={() => cambiar(s, 'Confirmada')}
                          className="flex items-center gap-1 rounded-md bg-marca px-3 py-1.5 text-xs font-medium text-white hover:bg-marca-oscuro"
                        >
                          <Check size={14} /> Confirmar
                        </button>
                      )}
                      {s.estado === 'Confirmada' && (
                        <button
                          onClick={() => cambiar(s, 'Realizada')}
                          className="flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                        >
                          <CircleCheck size={14} /> Realizada
                        </button>
                      )}
                      {(s.estado === 'Pendiente' || s.estado === 'Confirmada') && (
                        <button
                          onClick={() => cambiar(s, 'Cancelada')}
                          className="flex items-center gap-1 rounded-md border border-borde px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
                        >
                          <X size={14} /> Cancelar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-suave">
                    No hay solicitudes en este estado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}