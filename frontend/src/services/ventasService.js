import { api } from './api'

export async function listarVentas() {
  const { data } = await api.get('/ventas')
  return data
}

export async function registrarVenta(venta) {
  const { data } = await api.post('/ventas', venta)
  return data
}

export async function marcarEntregada(id) {
  const { data } = await api.patch(`/ventas/${id}`, { estado: 'Entregada' })
  return data
}

