import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import CalculadoraCuota from '../components/CalculadoraCuota'
import Galeria from '../components/Galeria'
import { getVehiculo } from '../services/vehiculosService'
import { dinero, pesos } from '../utils/formato'

// Una fila de la ficha técnica: etiqueta a la izquierda, valor a la derecha.
function Fila({ etiqueta, valor }) {
  return (
    <div className="flex justify-between gap-4 border-b border-borde py-2 text-sm">
      <dt className="text-suave">{etiqueta}</dt>
      <dd className="text-right text-texto">{valor || '—'}</dd>
    </div>
  )
}

function Bloque({ titulo, children }) {
  return (
    <div>
      <h2 className="mb-2 border-b-2 border-texto/80 pb-1 text-base font-semibold text-texto">{titulo}</h2>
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

        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          <Bloque titulo="Datos del vehículo">
            <dl>
              <Fila etiqueta="Año" valor={v.year} />
              <Fila etiqueta="Condición" valor={v.condition} />
              <Fila etiqueta="Kilometraje" valor={v.mileage} />
              <Fila etiqueta="Tipo" valor={v.type} />
              <Fila etiqueta="Puertas" valor={e.doors} />
              <Fila etiqueta="Pasajeros" valor={e.seats} />
              <Fila etiqueta="Pintura" valor={e.color} />
              <Fila etiqueta="Interior" valor={e.interiorColor} />
              <Fila etiqueta="Estado" valor={v.status} />
            </dl>
          </Bloque>

          <Bloque titulo="Motor y mecánica">
            <dl>
              <Fila etiqueta="Tracción" valor={e.drivetrain} />
              <Fila etiqueta="Motor" valor={e.engine} />
              <Fila etiqueta="Potencia" valor={e.power} />
              <Fila etiqueta="Transmisión" valor={v.transmission} />
              <Fila etiqueta="Combustible" valor={v.fuel} />
              <Fila etiqueta="Marca" valor={v.brand} />
            </dl>
          </Bloque>
        </div>

        {e.features?.length > 0 && (
          <Bloque titulo="Equipamiento">
            <ul className="columns-1 gap-10 pt-1 text-sm text-texto sm:columns-2">
              {e.features.map((f) => (
                <li key={f} className="break-inside-avoid border-b border-borde py-2">
                  {f}
                </li>
              ))}
            </ul>
          </Bloque>
        )}

        <Bloque titulo="Ubicación y entrega">
          <p className="pt-1 text-sm text-suave">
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