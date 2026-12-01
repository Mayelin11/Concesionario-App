import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import FormularioVehiculo from '../../components/panel/FormularioVehiculo'
import { getVehiculos } from '../../services/vehiculosService'
import { eliminarVehiculo } from '../../services/inventarioService'
import { useAuthStore } from '../../store/useAuthStore'
import { dinero } from '../../utils/formato'

const colorEstado = {
  Disponible: 'bg-emerald-500/15 text-emerald-300',
  Reservado: 'bg-amber-500/15 text-amber-300',
  Vendido: 'bg-slate-500/20 text-slate-300',
}

export default function PanelInventario() {
  const usuario = useAuthStore((s) => s.usuario)
  const esAdmin = usuario.rol === 'administrador'

  const [vehiculos, setVehiculos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [estado, setEstado] = useState('Todos')
  const [formulario, setFormulario] = useState(null) // null = cerrado, {} = nuevo, vehículo = editar

  async function cargar() {
    try {
      setVehiculos(await getVehiculos())
      setError('')
    } catch {
      setError('No se pudo cargar el inventario.')
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  async function eliminar(v) {
    if (!window.confirm(`¿Eliminar "${v.name}" del inventario?`)) return
    try {
      await eliminarVehiculo(v.id)
      setAviso('Vehículo eliminado')
      cargar()
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo eliminar el vehículo.')
    }
  }

  function guardado(mensaje) {
    setFormulario(null)
    setAviso(mensaje)
    cargar()
  }

  const texto = busqueda.trim().toLowerCase()
  const visibles = vehiculos.filter(
    (v) =>
      (estado === 'Todos' || v.status === estado) &&
      (!texto || `${v.name} ${v.brand}`.toLowerCase().includes(texto))
  )

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-texto">Inventario de vehículos</h1>
          <p className="text-sm text-suave">{vehiculos.length} vehículos registrados</p>
        </div>
        <button
          onClick={() => setFormulario({})}
          className="flex items-center gap-2 rounded-lg bg-marca px-4 py-2 text-sm font-medium text-white hover:bg-marca-oscuro"
        >
          <Plus size={16} /> Agregar vehículo
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <input
          className="w-full max-w-xs rounded-lg border border-borde bg-fondo px-3 py-2 text-sm text-texto outline-none focus:border-marca"
          placeholder="Buscar por nombre o marca"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <select
          className="rounded-lg border border-borde bg-fondo px-3 py-2 text-sm text-texto outline-none focus:border-marca"
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
        >
          <option>Todos</option>
          <option>Disponible</option>
          <option>Reservado</option>
          <option>Vendido</option>
        </select>
      </div>

      {aviso && <p className="rounded-lg bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">{aviso}</p>}
      {error && <p className="text-red-400">{error}</p>}
      {cargando && <p className="text-suave">Cargando inventario...</p>}

      {!cargando && (
        <div className="overflow-x-auto rounded-xl border border-borde">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-superficie text-suave">
              <tr>
                <th className="px-4 py-3 font-medium">Vehículo</th>
                <th className="px-4 py-3 font-medium">Año</th>
                <th className="px-4 py-3 font-medium">Precio</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((v) => (
                <tr key={v.id} className="border-t border-borde">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={v.image} alt="" className="h-10 w-14 rounded object-cover" />
                      <div>
                        <p className="font-medium text-texto">{v.name}</p>
                        <p className="text-xs text-suave">{v.brand} · {v.condition}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-suave">{v.year}</td>
                  <td className="px-4 py-3 text-texto">{dinero(v.price)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs ${colorEstado[v.status]}`}>
                      {v.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setFormulario(v)}
                        aria-label={`Editar ${v.name}`}
                        className="rounded-md border border-borde p-2 text-suave hover:bg-borde hover:text-white"
                      >
                        <Pencil size={14} />
                      </button>
                      {esAdmin && (
                        <button
                          onClick={() => eliminar(v)}
                          aria-label={`Eliminar ${v.name}`}
                          className="rounded-md border border-borde p-2 text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-suave">
                    No hay vehículos que coincidan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {!esAdmin && (
        <p className="text-xs text-suave">Solo el administrador puede eliminar vehículos.</p>
      )}

      {formulario && (
        <FormularioVehiculo
          vehiculo={formulario.id ? formulario : null}
          onCerrar={() => setFormulario(null)}
          onGuardado={guardado}
        />
      )}
    </section>
  )
}
