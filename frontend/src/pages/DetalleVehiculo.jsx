import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import CalculadoraCuota from '../components/CalculadoraCuota'
import Galeria from '../components/Galeria'
import { getVehiculo } from '../services/vehiculosService'
import { dinero, pesos } from '../utils/formato'

// Una tarjeta con un dato; si no hay valor muestra una raya.
function Dato({ etiqueta, valor }) {
  return (
    <div className="rounded-lg border border-borde bg-superficie p-3">
      <dt className="text-xs text-suave">{etiqueta}</dt>
      <dd className="text-sm text-texto">{valor || '—'}</dd>
    </div>
  )
}

function Bloque({ titulo, children }) {
  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-texto">{titulo}</h2>
      {children}
    </div>
  )
}

export default function DetalleVehiculo() {
  const { id } = useParams()
  const [v, setV] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setV(null)
    setError('')
    getVehiculo(id)
      .then(setV)
      .catch((e) =>
        setError(
          e.response?.status === 404
            ? 'Ese vehículo no existe.'
            : 'No se pudo cargar el vehículo.'
        )
      )
  }, [id])

  if (error)
    return (
      <section className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-red-400">{error}</p>
        <Link to="/vehiculos" className="text-marca-claro hover:underline">
          Volver al catálogo
        </Link>
      </section>
    )
  if (!v)
    return <p className="mx-auto max-w-6xl px-4 py-10 text-suave">Cargando...</p>

  const e = v.specs || {}
  const es4x4 = /4x4|awd|integral/i.test(e.drivetrain || '')

  return (
    <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
      <div className="min-w-0 space-y-8">
        <Galeria imagenes={v.images?.length ? v.images : [v.image]} nombre={v.name} />

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-bold text-texto">{v.name}</h1>
            {es4x4 && (
              <span className="rounded-full bg-marca/20 px-3 py-0.5 text-sm font-semibold text-marca-claro">
                {/4x4/i.test(e.drivetrain) ? '4x4' : 'AWD'}
              </span>
            )}
          </div>
          <p className="text-2xl font-bold text-marca-claro">{dinero(v.price)}</p>
          <p className="text-sm text-suave">Equivale a {pesos(v.price)} (tasa de referencia)</p>
          <p className="pt-2 text-suave">{v.description}</p>
        </div>

        <Bloque titulo="Datos principales">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Dato etiqueta="Año" valor={v.year} />
            <Dato etiqueta="Condición" valor={v.condition} />
            <Dato etiqueta="Kilometraje" valor={v.mileage} />
            <Dato etiqueta="Tipo de vehículo" valor={v.type} />
            <Dato etiqueta="Puertas" valor={e.doors} />
            <Dato etiqueta="Pasajeros" valor={e.seats} />
            <Dato etiqueta="Color exterior (pintura)" valor={e.color} />
            <Dato etiqueta="Color interior" valor={e.interiorColor} />
            <Dato etiqueta="Estado" valor={v.status} />
          </dl>
        </Bloque>

        <Bloque titulo="Motor y mecánica">
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Dato etiqueta="Tracción" valor={e.drivetrain} />
            <Dato etiqueta="Motor" valor={e.engine} />
            <Dato etiqueta="Potencia" valor={e.power} />
            <Dato etiqueta="Transmisión" valor={v.transmission} />
            <Dato etiqueta="Combustible" valor={v.fuel} />
            <Dato etiqueta="Marca" valor={v.brand} />
          </dl>
        </Bloque>

        {e.features?.length > 0 && (
          <Bloque titulo="Equipamiento">
            <ul className="grid gap-2 sm:grid-cols-2">
              {e.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-texto">
                  <Check size={16} className="mt-0.5 shrink-0 text-marca-claro" />
                  {f}
                </li>
              ))}
            </ul>
          </Bloque>
        )}

        <Bloque titulo="Ubicación y entrega">
          <p className="text-sm text-suave">
            Disponible en {v.location}.{' '}
            {v.condition === 'Nuevo'
              ? 'Los vehículos nuevos se entregan en la casa del cliente.'
              : 'Puedes pedir una prueba de conducción en el lugar que acordemos.'}
          </p>
        </Bloque>

        {v.testDrive && v.status === 'Disponible' && (
          <Link
            to={`/prueba-de-conduccion?vehiculo=${v.id}`}
            className="inline-block rounded-lg bg-marca px-5 py-3 font-medium text-white hover:bg-marca-oscuro"
          >
            Solicitar prueba de conducción en mi casa
          </Link>
        )}
      </div>

      <div className="lg:sticky lg:top-24">
        <CalculadoraCuota precio={v.price} />
      </div>
    </section>
  )
}