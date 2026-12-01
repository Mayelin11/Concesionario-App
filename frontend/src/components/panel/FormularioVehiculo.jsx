import { useState } from 'react'
import { X } from 'lucide-react'
import Campo, { claseInput } from '../Campo'
import { actualizarVehiculo, crearVehiculo } from '../../services/inventarioService'

const TIPOS = ['SUV', 'Sedán', 'Pickup', '4x4', 'Hatchback', 'Deportivo']

const vacio = {
  name: '',
  brand: '',
  type: 'SUV',
  status: 'Disponible',
  year: new Date().getFullYear(),
  condition: 'Usado',
  price: '',
  location: 'Santo Domingo Este',
  mileage: '',
  fuel: 'Gasolina',
  transmission: 'Automática',
  badge: '',
  description: '',
  testDrive: true,
  image: '',
  // Ficha técnica y galería
  doors: 4,
  seats: 5,
  color: '',
  interiorColor: '',
  drivetrain: 'Tracción delantera',
  engine: '',
  power: '',
  features: '', // una característica por línea
  images: '', // una dirección de foto por línea
}

// Pasa un vehículo guardado al formato plano que usa el formulario.
function aFormulario(v) {
  const s = v.specs || {}
  return {
    ...vacio,
    ...v,
    image: v.image.startsWith('data:') ? '' : v.image,
    doors: s.doors || '',
    seats: s.seats || '',
    color: s.color || '',
    interiorColor: s.interiorColor || '',
    drivetrain: s.drivetrain || '',
    engine: s.engine || '',
    power: s.power || '',
    features: (s.features || []).join('\n'),
    images: (v.images || []).filter((u) => !u.startsWith('data:')).join('\n'),
  }
}

// Arma lo que se envía al servidor: los campos de la ficha van dentro de "specs".
function aPaquete(f) {
  const { doors, seats, color, interiorColor, drivetrain, engine, power, features, images, ...resto } = f
  return {
    ...resto,
    images,
    specs: { doors, seats, color, interiorColor, drivetrain, engine, power, features },
  }
}

// Ventana para agregar un vehículo (vehiculo = null) o editar uno existente.
export default function FormularioVehiculo({ vehiculo, onCerrar, onGuardado }) {
  const editando = Boolean(vehiculo)
  const [form, setForm] = useState(editando ? aFormulario(vehiculo) : vacio)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })

  async function enviar(e) {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      if (editando) await actualizarVehiculo(vehiculo.id, aPaquete(form))
      else await crearVehiculo(aPaquete(form))
      onGuardado(editando ? 'Vehículo actualizado' : 'Vehículo agregado')
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar el vehículo.')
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
          <h2 className="text-xl font-bold text-texto">
            {editando ? 'Editar vehículo' : 'Agregar vehículo'}
          </h2>
          <button type="button" onClick={onCerrar} aria-label="Cerrar" className="text-suave hover:text-white">
            <X />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Nombre del vehículo">
            <input className={claseInput} required value={form.name} onChange={cambiar('name')} />
          </Campo>
          <Campo etiqueta="Marca">
            <input className={claseInput} required value={form.brand} onChange={cambiar('brand')} />
          </Campo>
          <Campo etiqueta="Tipo">
            <select className={claseInput} value={form.type} onChange={cambiar('type')}>
              {TIPOS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Campo>
          <Campo etiqueta="Estado">
            <select className={claseInput} value={form.status} onChange={cambiar('status')}>
              <option>Disponible</option>
              <option>Reservado</option>
              <option>Vendido</option>
            </select>
          </Campo>
          <Campo etiqueta="Año">
            <input type="number" className={claseInput} required value={form.year} onChange={cambiar('year')} />
          </Campo>
          <Campo etiqueta="Condición">
            <select className={claseInput} value={form.condition} onChange={cambiar('condition')}>
              <option>Nuevo</option>
              <option>Usado</option>
            </select>
          </Campo>
          <Campo etiqueta="Precio (US$)">
            <input type="number" min="1" className={claseInput} required value={form.price} onChange={cambiar('price')} />
          </Campo>
          <Campo etiqueta="Kilometraje (ej. 34,800 km)">
            <input className={claseInput} value={form.mileage} onChange={cambiar('mileage')} />
          </Campo>
          <Campo etiqueta="Combustible">
            <select className={claseInput} value={form.fuel} onChange={cambiar('fuel')}>
              <option>Gasolina</option>
              <option>Diésel</option>
              <option>Híbrido</option>
              <option>Eléctrico</option>
            </select>
          </Campo>
          <Campo etiqueta="Transmisión">
            <select className={claseInput} value={form.transmission} onChange={cambiar('transmission')}>
              <option>Automática</option>
              <option>Manual</option>
            </select>
          </Campo>
          <Campo etiqueta="Ubicación">
            <input className={claseInput} value={form.location} onChange={cambiar('location')} />
          </Campo>
          <Campo etiqueta="Etiqueta (ej. Oferta, Nuevo)">
            <input className={claseInput} value={form.badge} onChange={cambiar('badge')} />
          </Campo>
        </div>

        <h3 className="pt-2 text-sm font-semibold text-texto">Ficha técnica</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Puertas">
            <input type="number" min="2" max="5" className={claseInput} value={form.doors} onChange={cambiar('doors')} />
          </Campo>
          <Campo etiqueta="Pasajeros">
            <input type="number" min="2" max="9" className={claseInput} value={form.seats} onChange={cambiar('seats')} />
          </Campo>
          <Campo etiqueta="Color exterior (pintura)">
            <input className={claseInput} value={form.color} onChange={cambiar('color')} />
          </Campo>
          <Campo etiqueta="Color interior">
            <input className={claseInput} value={form.interiorColor} onChange={cambiar('interiorColor')} />
          </Campo>
          <Campo etiqueta="Tracción">
            <select className={claseInput} value={form.drivetrain} onChange={cambiar('drivetrain')}>
              {!['Tracción delantera', 'Tracción trasera', 'Tracción integral (AWD)', '4x4 con caja reductora', ''].includes(form.drivetrain) && (
                <option>{form.drivetrain}</option>
              )}
              <option>Tracción delantera</option>
              <option>Tracción trasera</option>
              <option>Tracción integral (AWD)</option>
              <option>4x4 con caja reductora</option>
            </select>
          </Campo>
          <Campo etiqueta="Motor (ej. 2.5L, 4 cilindros)">
            <input className={claseInput} value={form.engine} onChange={cambiar('engine')} />
          </Campo>
          <Campo etiqueta="Potencia (ej. 203 hp)">
            <input className={claseInput} value={form.power} onChange={cambiar('power')} />
          </Campo>
        </div>
        <Campo etiqueta="Equipamiento (una característica por línea)">
          <textarea rows={4} className={claseInput} value={form.features} onChange={cambiar('features')} />
        </Campo>

        <Campo etiqueta="Descripción">
          <textarea rows={3} className={claseInput} value={form.description} onChange={cambiar('description')} />
        </Campo>
        <Campo etiqueta="Dirección (URL) de la foto. Si la dejas vacía se usa una imagen genérica">
          <input className={claseInput} placeholder="https://..." value={form.image} onChange={cambiar('image')} />
        </Campo>

        <Campo etiqueta="Más fotos para el carrusel (una dirección por línea: frente, interior, laterales...)">
          <textarea rows={4} className={claseInput} placeholder="https://..." value={form.images} onChange={cambiar('images')} />
        </Campo>

        <label className="flex items-center gap-2 text-sm text-suave">
          <input
            type="checkbox"
            checked={form.testDrive}
            onChange={(e) => setForm({ ...form, testDrive: e.target.checked })}
          />
          Permite prueba de conducción a domicilio
        </label>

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
            {enviando ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  )
}