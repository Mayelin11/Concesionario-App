import { useState } from 'react'
import Campo, { claseInput } from './Campo'
import { TASA_DOLAR, pesosDirecto } from '../utils/formato'

const opciones = [
  { nombre: 'Concesionario', tasa: 12.5 },
  { nombre: 'Banco Popular', tasa: 10.95 },
  { nombre: 'Banco BHD', tasa: 11.25 },
  { nombre: 'Scotiabank', tasa: 11.5 },
]
const plazos = [36, 48, 60, 72]

function cuotaMensual(monto, tasaAnual, meses) {
  if (monto <= 0) return 0
  const r = tasaAnual / 100 / 12
  if (r === 0) return monto / meses
  return (monto * r) / (1 - Math.pow(1 + r, -meses))
}

// "precio" llega en dólares; la calculadora trabaja toda en pesos dominicanos.
export default function CalculadoraCuota({ precio }) {
  const precioRD = Math.round(precio * TASA_DOLAR)

  const [entidad, setEntidad] = useState(0)
  const [plazo, setPlazo] = useState(60)
  const [inicial, setInicial] = useState(Math.round((precioRD * 0.2) / 10000) * 10000)

  const maxInicial = Math.round((precioRD * 0.4) / 10000) * 10000
  const tasa = opciones[entidad].tasa
  const financiado = precioRD - inicial
  const cuota = cuotaMensual(financiado, tasa, plazo)

  return (
    <div className="space-y-4 rounded-xl border border-borde bg-superficie p-5">
      <h2 className="text-xl font-semibold text-texto">Calcula tu cuota</h2>

      <div className="rounded-lg bg-fondo p-3 text-sm">
        <p className="text-suave">Precio del vehículo en pesos</p>
        <p className="text-lg font-semibold text-texto">{pesosDirecto(precioRD)}</p>
      </div>

      <Campo etiqueta="Financiamiento con">
        <select
          className={claseInput}
          value={entidad}
          onChange={(e) => setEntidad(Number(e.target.value))}
        >
          {opciones.map((o, i) => (
            <option key={o.nombre} value={i}>
              {o.nombre} ({o.tasa}% anual)
            </option>
          ))}
        </select>
      </Campo>

      <Campo etiqueta="Plazo">
        <select
          className={claseInput}
          value={plazo}
          onChange={(e) => setPlazo(Number(e.target.value))}
        >
          {plazos.map((p) => (
            <option key={p} value={p}>{p} meses</option>
          ))}
        </select>
      </Campo>

      <Campo etiqueta={`Inicial: ${pesosDirecto(inicial)}`}>
        <input
          type="range"
          min="0"
          max={maxInicial}
          step="10000"
          value={inicial}
          onChange={(e) => setInicial(Number(e.target.value))}
          className="w-full"
        />
      </Campo>

      <div className="space-y-1 rounded-lg bg-fondo p-4 text-center">
        <p className="text-sm text-suave">Cuota mensual estimada</p>
        <p className="text-3xl font-bold text-marca-claro">{pesosDirecto(cuota)}</p>
        <p className="text-xs text-suave">Monto a financiar: {pesosDirecto(financiado)}</p>
      </div>

      <p className="text-xs text-suave">
        Cálculo de referencia en pesos dominicanos (RD$), con una tasa de RD${TASA_DOLAR} por US$1.
        Las tasas y condiciones finales las confirma la entidad.
      </p>
    </div>
  )
}