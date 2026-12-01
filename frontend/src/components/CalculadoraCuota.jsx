import { useState } from 'react'
import { ENTIDADES, PLAZOS, cuotaMensual } from '../utils/financiamiento'
import { TASA_DOLAR, pesosDirecto } from '../utils/formato'

const PORCENTAJES = [10, 20, 30, 40]
const aDiezMil = (n) => Math.round(n / 10000) * 10000

function Fila({ etiqueta, valor, fuerte }) {
  return (
    <div className={`flex justify-between gap-4 border-b border-borde py-2 text-sm ${fuerte ? 'font-semibold' : ''}`}>
      <dt className={fuerte ? 'text-texto' : 'text-suave'}>{etiqueta}</dt>
      <dd className="text-right tabular-nums text-texto">{valor}</dd>
    </div>
  )
}

// "precio" llega en dólares; la calculadora trabaja toda en pesos dominicanos.
export default function CalculadoraCuota({ precio }) {
  const precioRD = Math.round(precio * TASA_DOLAR)

  const [entidad, setEntidad] = useState(0)
  const [plazo, setPlazo] = useState(60)
  const [inicial, setInicial] = useState(aDiezMil(precioRD * 0.2))

  const maxInicial = aDiezMil(precioRD * 0.4)
  const tasa = ENTIDADES[entidad].tasa
  const financiado = precioRD - inicial
  const cuota = cuotaMensual(financiado, tasa, plazo)
  const totalPagado = cuota * plazo
  const intereses = totalPagado - financiado
  const pctInicial = Math.round((inicial / precioRD) * 100)

  return (
    <div>
      <h2 className="mb-4 border-b-2 border-texto/80 pb-1 text-base font-semibold text-texto">
        Simula tu financiamiento
      </h2>

      <p className="text-sm text-suave">Cuota mensual estimada</p>
      <p className="mb-5 text-4xl font-semibold tabular-nums text-texto">
        {pesosDirecto(cuota)}
        <span className="ml-1 text-base font-normal text-suave">/ mes</span>
      </p>

      <p className="mb-2 text-sm text-suave">Plazo</p>
      <div className="mb-5 grid grid-cols-4 overflow-hidden rounded-md border border-borde">
        {PLAZOS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPlazo(p)}
            aria-pressed={plazo === p}
            className={`py-2 text-sm transition-colors ${
              plazo === p ? 'bg-texto font-semibold text-fondo' : 'text-texto hover:bg-borde'
            }`}
          >
            {p} meses
          </button>
        ))}
      </div>

      <label className="mb-2 block text-sm text-suave" htmlFor="entidad">
        Financiamiento con
      </label>
      <select
        id="entidad"
        className="mb-5 w-full rounded-md border border-borde bg-fondo px-3 py-2 text-sm text-texto"
        value={entidad}
        onChange={(e) => setEntidad(Number(e.target.value))}
      >
        {ENTIDADES.map((o, i) => (
          <option key={o.nombre} value={i}>
            {o.nombre} · {o.tasa}% anual
          </option>
        ))}
      </select>

      <div className="mb-2 flex items-baseline justify-between text-sm">
        <span className="text-suave">Inicial</span>
        <span className="tabular-nums text-texto">
          {pesosDirecto(inicial)} <span className="text-suave">({pctInicial}%)</span>
        </span>
      </div>
      <input
        type="range"
        min="0"
        max={maxInicial}
        step="10000"
        value={inicial}
        onChange={(e) => setInicial(Number(e.target.value))}
        aria-label="Monto de la inicial"
        className="mb-2 w-full accent-[#e6ecf5]"
      />
      <div className="mb-5 flex gap-2">
        {PORCENTAJES.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setInicial(aDiezMil(precioRD * (p / 100)))}
            className="rounded-md border border-borde px-3 py-1 text-xs text-suave hover:bg-borde hover:text-texto"
          >
            {p}%
          </button>
        ))}
      </div>

      <dl>
        <Fila etiqueta="Precio del vehículo" valor={pesosDirecto(precioRD)} />
        <Fila etiqueta="Inicial" valor={`− ${pesosDirecto(inicial)}`} />
        <Fila etiqueta="Monto a financiar" valor={pesosDirecto(financiado)} fuerte />
        <Fila etiqueta="Intereses en total" valor={pesosDirecto(intereses)} />
        <Fila etiqueta="Total a pagar (con inicial)" valor={pesosDirecto(totalPagado + inicial)} />
      </dl>

      <p className="mt-3 text-xs leading-relaxed text-suave">
        Cálculo de referencia en pesos dominicanos, con una tasa de RD${TASA_DOLAR} por US$1. Las tasas y
        condiciones finales las confirma la entidad.
      </p>
    </div>
  )
}