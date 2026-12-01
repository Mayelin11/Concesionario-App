import { api } from './api'

export async function listarSolicitudes() {
  const { data } = await api.get('/pruebas-conduccion')
  return data
}

export async function cambiarEstadoSolicitud(id, estado) {
  const { data } = await api.patch(`/pruebas-conduccion/${id}`, { estado })
  return data
}