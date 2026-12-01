import { api } from './api'

export async function crearVehiculo(datos) {
  const { data } = await api.post('/vehiculos', datos)
  return data
}

export async function actualizarVehiculo(id, datos) {
  const { data } = await api.put(`/vehiculos/${id}`, datos)
  return data
}

export async function eliminarVehiculo(id) {
  const { data } = await api.delete(`/vehiculos/${id}`)
  return data
}