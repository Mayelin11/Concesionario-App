// Convierte 32500 en "US$ 32,500"
export const dinero = (valor) => `US$ ${Math.round(valor).toLocaleString('en-US')}`

// Tasa de referencia: pesos dominicanos por cada dólar. Cámbiala cuando quieras actualizarla.
export const TASA_DOLAR = 60.34

// Convierte un monto en dólares a pesos dominicanos. Ejemplo: 32500 -> "RD$ 1,961,050"
export const pesos = (usd) => `RD$ ${Math.round(usd * TASA_DOLAR).toLocaleString('en-US')}`

// Da formato a un monto que ya está en pesos. Ejemplo: 39000 -> "RD$ 39,000"
export const pesosDirecto = (valor) => `RD$ ${Math.round(valor).toLocaleString('en-US')}`

// Fecha de mañana en formato AAAA-MM-DD (la prueba no se agenda para hoy)
export const manana = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return d.toISOString().slice(0, 10)
}