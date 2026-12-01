import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

// Carrusel de fotos: flechas, miniaturas, teclado y deslizar con el dedo.
export default function Galeria({ imagenes, nombre }) {
  const fotos = imagenes && imagenes.length ? imagenes : []
  const [actual, setActual] = useState(0)
  const [rotas, setRotas] = useState([])
  const [inicioToque, setInicioToque] = useState(null)

  // Si cambia de vehículo, vuelve a la primera foto.
  useEffect(() => {
    setActual(0)
    setRotas([])
  }, [imagenes])

  const total = fotos.length
  const ir = (n) => setActual((n + total) % total)

  function alPresionar(e) {
    if (e.key === 'ArrowLeft') ir(actual - 1)
    if (e.key === 'ArrowRight') ir(actual + 1)
  }

  function alSoltar(e) {
    if (inicioToque === null) return
    const dif = e.changedTouches[0].clientX - inicioToque
    if (Math.abs(dif) > 40) ir(actual + (dif < 0 ? 1 : -1))
    setInicioToque(null)
  }

  if (total === 0) return null

  return (
    <div className="space-y-3" tabIndex={0} onKeyDown={alPresionar} aria-label={`Fotos de ${nombre}`}>
      <div
        className="relative overflow-hidden rounded-xl border border-borde bg-superficie"
        onTouchStart={(e) => setInicioToque(e.touches[0].clientX)}
        onTouchEnd={alSoltar}
      >
        {rotas.includes(actual) ? (
          <div className="flex aspect-[16/10] items-center justify-center text-suave">
            No se pudo cargar esta foto
          </div>
        ) : (
          <img
            src={fotos[actual]}
            alt={`${nombre}, foto ${actual + 1} de ${total}`}
            className="aspect-[16/10] w-full object-cover"
            onError={() => setRotas((r) => [...r, actual])}
          />
        )}

        {total > 1 && (
          <>
            <button
              onClick={() => ir(actual - 1)}
              aria-label="Foto anterior"
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
            >
              <ChevronLeft />
            </button>
            <button
              onClick={() => ir(actual + 1)}
              aria-label="Foto siguiente"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
            >
              <ChevronRight />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
              {actual + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {fotos.map((f, i) => (
            <button
              key={f + i}
              onClick={() => setActual(i)}
              aria-label={`Ver foto ${i + 1}`}
              className={`h-14 w-20 shrink-0 overflow-hidden rounded-md border-2 ${
                i === actual ? 'border-marca' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={f} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}