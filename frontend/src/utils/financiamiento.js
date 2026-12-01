// Entidades que financian y sus tasas anuales de referencia.
export const ENTIDADES = [
  { nombre: 'Concesionario', tasa: 12.5 },
  { nombre: 'Banco Popular', tasa: 10.95 },
  { nombre: 'Banco BHD', tasa: 11.25 },
  { nombre: 'Scotiabank', tasa: 11.5 },
]

export const PLAZOS = [36, 48, 60, 72]

// Cuota mensual de un préstamo (sistema francés): monto, tasa anual en %, meses.
export function cuotaMensual(monto, tasaAnual, meses) {
  if (monto <= 0) return 0
  const r = tasaAnual / 100 / 12
  if (r === 0) return monto / meses
  return (monto * r) / (1 - Math.pow(1 + r, -meses))
}
