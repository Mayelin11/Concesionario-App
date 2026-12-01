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
  const totalGeneral = totalPagado + inicial
  const pctInicial = Math.round((inicial / precioRD) * 100)

  // Reparto del dinero total: inicial, capital financiado e intereses.
  const partes = [
    { nombre: 'Inicial', valor: inicial, color: 'bg-emerald-400' },
    { nombre: 'Capital', valor: financiado, color: 'bg-marca' },
    { nombre: 'Intereses', valor: intereses, color: 'bg-amber-400' },
  ]

  return (
    <div className="overflow-hidden rounded-2xl border border-borde bg-superficie">
      <div className="bg-marca-oscuro px-5 py-5 text-white">
        <p className="text-sm font-medium text-white/80">Simula tu financiamiento</p>
        <p className="mt-3 text-sm text-white/80">Cuota mensual estimada</p>
        <p className="text-4xl font-bold tabular-nums">
          {pesosDirecto(cuota)}
          <span className="ml-1 text-base font-normal text-white/80">/ mes</span>
        </p>
        <p className="mt-1 text-sm text-white/80">
          {plazo} meses · {ENTIDADES[entidad].nombre} al {tasa}% anual
        </p>
      </div>

      <div className="p-5">
        <p className="mb-2 text-sm text-suave">Plazo</p>
        <div className="mb-5 grid grid-cols-4 gap-2">
          {PLAZOS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlazo(p)}
              aria-pressed={plazo === p}
              className={`rounded-lg border py-2 text-sm transition-colors ${
                plazo === p
                  ? 'border-marca bg-marca font-semibold text-white'
                  : 'border-borde text-texto hover:border-marca-claro'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <label className="mb-2 block text-sm text-suave" htmlFor="entidad">
          Financiamiento con
        </label>
        <select
          id="entidad"
          className="mb-5 w-full rounded-lg border border-borde bg-fondo px-3 py-2.5 text-sm text-texto"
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
          <span className="font-medium tabular-nums text-texto">
            {pesosDirecto(inicial)} <span className="font-normal text-suave">({pctInicial}%)</span>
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
          className="mb-2 w-full accent-[#3b82f6]"
        />
        <div className="mb-6 flex gap-2">
          {PORCENTAJES.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setInicial(aDiezMil(precioRD * (p / 100)))}
              className="rounded-full border border-borde px-3 py-1 text-xs text-suave hover:border-marca-claro hover:text-texto"
            >
              {p}%
            </button>
          ))}
        </div>

        <p className="mb-2 text-sm text-suave">¿A dónde va tu dinero?</p>
        <div className="mb-2 flex h-3 overflow-hidden rounded-full bg-borde">
          {partes.map((x) => (
            <div key={x.nombre} className={x.color} style={{ width: `${(x.valor / totalGeneral) * 100}%` }} />
          ))}
        </div>
        <div className="mb-5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-suave">
          {partes.map((x) => (
            <span key={x.nombre} className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${x.color}`} />
              {x.nombre} {Math.round((x.valor / totalGeneral) * 100)}%
            </span>
          ))}
        </div>

        <dl>
          <Fila etiqueta="Monto a financiar" valor={pesosDirecto(financiado)} fuerte />
          <Fila etiqueta="Intereses en total" valor={pesosDirecto(intereses)} />
          <Fila etiqueta="Total a pagar (con inicial)" valor={pesosDirecto(totalGeneral)} />
        </dl>

        <p className="mt-3 text-xs leading-relaxed text-suave">
          Cálculo de referencia en pesos dominicanos, con una tasa de RD${TASA_DOLAR} por US$1. Las tasas y
          condiciones finales las confirma la entidad.
        </p>
      </div>
    </div>
  )
}