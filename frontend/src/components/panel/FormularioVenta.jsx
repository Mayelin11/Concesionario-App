import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import Campo, { claseInput } from '../Campo'
import { getVehiculos } from '../../services/vehiculosService'
import { registrarVenta } from '../../services/ventasService'
import { ENTIDADES, PLAZOS, cuotaMensual } from '../../utils/financiamiento'
import { TASA_DOLAR, dinero, manana, pesosDirecto } from '../../utils/formato'

const inicial = {
  vehiculoId: '',
  nombre: '',
  telefono: '',
  correo: '',
  formaPago: 'Financiamiento',
  entidad: 'Concesionario',
  plazo: 60,
  inicial: 0,
  entrega: 'Entrega a domicilio',
  direccionEntrega: '',
  fechaEntrega: manana(),
}

// Ventana para registrar una venta nueva.
export default function FormularioVenta({ onCerrar, onGuardado }) {
  const [vehiculos, setVehiculos] = useState([])
  const [form, setForm] = useState(inicial)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    getVehiculos().then((lista) => setVehiculos(lista.filter((v) => v.status !== 'Vendido')))
  }, [])

  const vehiculo = vehiculos.find((v) => v.id === Number(form.vehiculoId))
  const precioRD = vehiculo ? Math.round(vehiculo.price * TASA_DOLAR) : 0
  const financia = form.formaPago === 'Financiamiento'
  const entidad = ENTIDADES.find((e) => e.nombre === form.entidad)
  const financiado = Math.max(precioRD - Number(form.inicial || 0), 0)
  const cuota = financia && vehiculo ? cuotaMensual(financiado, entidad.tasa, Number(form.plazo)) : 0

  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  // Al elegir el vehículo, propone una inicial del 20% (redondeada a 10,000 pesos).
  function elegirVehiculo(e) {
    const v = vehiculos.find((x) => x.id === Number(e.target.value))
    const sugerida = v ? Math.round((v.price * TASA_DOLAR * 0.2) / 10000) * 10000 : 0
    setForm({ ...form, vehiculoId: e.target.value, inicial: sugerida })
  }

  async function enviar(e) {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      await registrarVenta({
        ...form,
        vehiculoId: Number(form.vehiculoId),
        plazo: Number(form.plazo),
        inicial: Number(form.inicial || 0),
      })
      onGuardado('Venta registrada. El vehículo quedó como Vendido.')
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo registrar la venta.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4">
      <form
        onSubmit={enviar}
        className="my-8 w-full max-w-2xl space-y-4 rounded-xl border border-borde bg-superficie p-6"
      >
        <div className="flex items-start justify-between">
          <h2 className="text-xl font-bold text-texto">Registrar venta</h2>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="text-suave hover:text-white">
            <X />
          </button>
        </div>

        <Campo etiqueta="Vehículo">
          <select className={claseInput} required value={form.vehiculoId} onChange={elegirVehiculo}>
            <option value="">Selecciona un vehículo</option>
            {vehiculos.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} · {dinero(v.price)} · {v.status}
              </option>
            ))}
          </select>
        </Campo>

        <h3 className="pt-1 text-sm font-semibold text-texto">Datos del cliente</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Nombre completo">
            <input className={claseInput} required value={form.nombre} onChange={cambiar('nombre')} />
          </Campo>
          <Campo etiqueta="Teléfono">
            <input className={claseInput} required placeholder="809-555-1234" value={form.telefono} onChange={cambiar('telefono')} />
          </Campo>
          <Campo etiqueta="Correo (opcional)">
            <input type="email" className={claseInput} value={form.correo} onChange={cambiar('correo')} />
          </Campo>
        </div>

        <h3 className="pt-1 text-sm font-semibold text-texto">Forma de pago</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Pago">
            <select className={claseInput} value={form.formaPago} onChange={cambiar('formaPago')}>
              <option>Financiamiento</option>
              <option>Contado</option>
            </select>
          </Campo>
          {financia && (
            <>
              <Campo etiqueta="Financiamiento con">
                <select className={claseInput} value={form.entidad} onChange={cambiar('entidad')}>
                  {ENTIDADES.map((e) => (
                    <option key={e.nombre} value={e.nombre}>{e.nombre} ({e.tasa}% anual)</option>
                  ))}
                </select>
              </Campo>
              <Campo etiqueta="Plazo">
                <select className={claseInput} value={form.plazo} onChange={cambiar('plazo')}>
                  {PLAZOS.map((p) => <option key={p} value={p}>{p} meses</option>)}
                </select>
              </Campo>
              <Campo etiqueta="Inicial (RD$)">
                <input type="number" min="0" step="1000" className={claseInput} value={form.inicial} onChange={cambiar('inicial')} />
              </Campo>
            </>
          )}
        </div>

        {vehiculo && (
          <div className="grid gap-2 rounded-lg bg-fondo p-4 text-sm sm:grid-cols-3">
            <p className="text-suave">Precio en pesos<br /><strong className="text-texto">{pesosDirecto(precioRD)}</strong></p>
            {financia && (
              <>
                <p className="text-suave">A financiar<br /><strong className="text-texto">{pesosDirecto(financiado)}</strong></p>
                <p className="text-suave">Cuota mensual<br /><strong className="text-marca-claro">{pesosDirecto(cuota)}</strong></p>
              </>
            )}
          </div>
        )}

        <h3 className="pt-1 text-sm font-semibold text-texto">Entrega</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Tipo de entrega">
            <select className={claseInput} value={form.entrega} onChange={cambiar('entrega')}>
              <option>Entrega a domicilio</option>
              <option>Retiro en el concesionario</option>
            </select>
          </Campo>
          {form.entrega === 'Entrega a domicilio' && (
            <>
              <Campo etiqueta="Fecha de entrega">
                <input type="date" min={manana()} className={claseInput} value={form.fechaEntrega} onChange={cambiar('fechaEntrega')} />
              </Campo>
              <div className="sm:col-span-2">
                <Campo etiqueta="Dirección de entrega">
                  <input className={claseInput} placeholder="Calle, sector, ciudad" value={form.direccionEntrega} onChange={cambiar('direccionEntrega')} />
                </Campo>
              </div>
            </>
          )}
        </div>

        {error && <p className="text-red-400">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onCerrar} className="rounded-lg border border-borde px-4 py-2 text-sm text-texto hover:bg-borde">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={enviando}
            className="rounded-lg bg-marca px-5 py-2 text-sm font-medium text-white hover:bg-marca-oscuro disabled:opacity-50"
          >
            {enviando ? 'Registrando...' : 'Registrar venta'}
          </button>
        </div>
      </form>
    </div>
  )
}