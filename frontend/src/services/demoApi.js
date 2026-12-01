import { AxiosError } from 'axios'
import vehiculosJson from '../demo/vehiculos.json'
import vehiculosExtra from '../demo/vehiculosExtra.json'
import galerias from '../demo/galerias'
import especificaciones from '../demo/especificaciones'
import { ENTIDADES, PLAZOS, cuotaMensual } from '../utils/financiamiento'
import { TASA_DOLAR } from '../utils/formato'

// Modo demostración: simula el backend con datos del navegador (sin servidor).
// Las cuentas y solicitudes creadas se guardan en localStorage de quien visita la página.

const CLAVE = 'autoplaza_demo'

const HORAS = ['9:00 AM', '10:30 AM', '12:00 PM', '2:00 PM', '3:30 PM', '5:00 PM']
const LUGARES = ['Mi casa', 'Mi trabajo', 'Otro punto acordado']

const ESTADOS = ['Disponible', 'Reservado', 'Vendido']
const CONDICIONES = ['Nuevo', 'Usado']
const PERSONAL = ['administrador', 'vendedor']

// Las imágenes locales del backend se sirven ahora desde /public/imagenes del frontend.
const vehiculosIniciales = () =>
  [...vehiculosJson, ...vehiculosExtra].map((v) => ({
    ...v,
    image: v.image.replace('http://localhost:4000', ''),
  }))

// Imagen que se usa cuando un vehículo nuevo no trae foto.
const IMAGEN_VACIA =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220"><rect width="400" height="220" fill="#111a2e"/><text x="200" y="118" fill="#94a3b8" font-family="sans-serif" font-size="18" text-anchor="middle">Sin foto</text></svg>'
  )

// Completa un vehículo con su ficha técnica y sus fotos. Los vehículos creados desde el panel
// traen sus propios "specs" e "images"; los de ejemplo los toman de los archivos de /demo.
function conDetalles(v) {
  const extras = (galerias[v.id] || []).filter((u) => u !== v.image)
  return {
    ...v,
    specs: v.specs ?? especificaciones[v.id] ?? {},
    images: v.images ? (v.images.length ? v.images : [v.image]) : [v.image, ...extras],
  }
}

const datosIniciales = () => ({
  usuarios: [
    { id: 1, nombre: 'Administrador', correo: 'admin@autoplaza.do', password: 'Cambiar123!', rol: 'administrador' },
    { id: 2, nombre: 'Vendedor de prueba', correo: 'vendedor@autoplaza.do', password: 'Cambiar123!', rol: 'vendedor' },
  ],
  vehiculos: vehiculosIniciales(),
  extrasAgregados: true,
  solicitudes: [],
})

let memoria = null

function leer() {
  if (memoria) return memoria
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE))
    if (guardado?.usuarios) memoria = guardado
  } catch {
    // sin datos guardados
  }
  if (!memoria) memoria = datosIniciales()
  // Datos guardados por una versión anterior: completar lo que falte.
  if (!memoria.vehiculos) memoria.vehiculos = vehiculosIniciales()
  // Vehículos de ejemplo nuevos (id 11 en adelante): se agregan una sola vez.
  if (!memoria.extrasAgregados) {
    for (const v of vehiculosIniciales()) {
      if (v.id >= 11 && !memoria.vehiculos.some((x) => x.id === v.id)) memoria.vehiculos.push(v)
    }
    memoria.extrasAgregados = true
  }
  return memoria
}

function guardar() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(memoria))
  } catch {
    // si no se puede guardar, los datos duran hasta recargar
  }
}

const usuarioPublico = (u) => ({ id: u.id, nombre: u.nombre, correo: u.correo, rol: u.rol })
const error = (status, mensaje) => ({ status, data: { error: mensaje } })

function hoy() {
  const d = new Date()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}

// Usuario dueño del token que viene en la cabecera Authorization.
function usuarioDe(cabeceras) {
  const token = String(cabeceras?.Authorization || '').replace('Bearer ', '')
  return leer().usuarios.find((u) => `demo-${u.id}` === token) || null
}

// Devuelve un mensaje de error si los datos del vehículo no son válidos.
function validarVehiculo(b) {
  if (String(b.name || '').trim().length < 3) return 'El nombre es muy corto'
  if (String(b.brand || '').trim().length < 2) return 'Escribe la marca'
  const anio = Number(b.year)
  if (!Number.isInteger(anio) || anio < 1990 || anio > new Date().getFullYear() + 1)
    return 'El año no es válido'
  if (!(Number(b.price) > 0)) return 'El precio debe ser mayor que 0'
  if (!ESTADOS.includes(b.status)) return 'Estado no válido'
  if (!CONDICIONES.includes(b.condition)) return 'Condición no válida'
  return null
}

function armarVehiculo(b, id) {
  const texto = (x) => String(x ?? '').trim()
  return {
    id,
    name: texto(b.name),
    brand: texto(b.brand),
    type: texto(b.type) || 'SUV',
    status: b.status,
    year: Number(b.year),
    condition: b.condition,
    price: Number(b.price),
    location: texto(b.location),
    mileage: texto(b.mileage),
    fuel: texto(b.fuel) || 'Gasolina',
    transmission: texto(b.transmission) || 'Automática',
    image: texto(b.image) || IMAGEN_VACIA,
    badge: texto(b.badge),
    description: texto(b.description),
    testDrive: Boolean(b.testDrive),
    specs: armarSpecs(b.specs),
    images: lista(b.images),
  }
}

// Convierte un texto con una línea por elemento (o una lista) en una lista limpia.
function lista(x) {
  const items = Array.isArray(x) ? x : String(x ?? '').split('\n')
  return items.map((s) => String(s).trim()).filter(Boolean)
}

function armarSpecs(s = {}) {
  const texto = (x) => String(x ?? '').trim()
  return {
    doors: s.doors ? Number(s.doors) : '',
    seats: s.seats ? Number(s.seats) : '',
    color: texto(s.color),
    interiorColor: texto(s.interiorColor),
    drivetrain: texto(s.drivetrain),
    engine: texto(s.engine),
    power: texto(s.power),
    features: lista(s.features),
  }
}



function solicitudesDeEjemplo(vehiculos) {
  const fecha = (dias) => {
    const d = new Date()
    d.setDate(d.getDate() + dias)
    const mes = String(d.getMonth() + 1).padStart(2, '0')
    const dia = String(d.getDate()).padStart(2, '0')
    return `${d.getFullYear()}-${mes}-${dia}`
  }
  const nombreDe = (id) => vehiculos.find((v) => v.id === id)?.name || 'Vehículo'
  return [
    { id: 901, vehiculoId: 1, vehiculo: nombreDe(1), fecha: fecha(1), hora: '10:30 AM', lugar: 'Mi casa', direccion: 'Calle Duarte #45, Los Mameyes, Santo Domingo Este', nombre: 'Carlos Méndez', telefono: '809-555-0142', estado: 'Pendiente' },
    { id: 902, vehiculoId: 3, vehiculo: nombreDe(3), fecha: fecha(2), hora: '2:00 PM', lugar: 'Mi trabajo', direccion: 'Av. Venezuela #120, Ensanche Ozama', nombre: 'Laura Peña', telefono: '829-555-0188', estado: 'Confirmada' },
    { id: 903, vehiculoId: 11, vehiculo: nombreDe(11), fecha: fecha(3), hora: '9:00 AM', lugar: 'Otro punto acordado', direccion: 'Parque Mirador del Este, entrada principal', nombre: 'José Ramírez', telefono: '849-555-0110', estado: 'Pendiente' },
    { id: 904, vehiculoId: 12, vehiculo: nombreDe(12), fecha: fecha(-1), hora: '3:30 PM', lugar: 'Mi casa', direccion: 'Calle 5 #12, Urb. Italia, San Isidro', nombre: 'Ana Castillo', telefono: '809-555-0173', estado: 'Realizada' },
  ]
}

// Ventas de ejemplo (vehículos que ya salieron del inventario), con fechas relativas a hoy.
function ventasDeEjemplo() {
  const fecha = (dias) => {
    const d = new Date()
    d.setDate(d.getDate() + dias)
    const mes = String(d.getMonth() + 1).padStart(2, '0')
    const dia = String(d.getDate()).padStart(2, '0')
    return `${d.getFullYear()}-${mes}-${dia}`
  }
  const financiar = (precioUSD, entidad, plazo) => {
    const precioRD = Math.round(precioUSD * TASA_DOLAR)
    const inicial = Math.round((precioRD * 0.2) / 10000) * 10000
    const e = ENTIDADES.find((x) => x.nombre === entidad)
    return {
      entidad,
      tasa: e.tasa,
      plazo,
      inicial,
      financiado: precioRD - inicial,
      cuota: Math.round(cuotaMensual(precioRD - inicial, e.tasa, plazo)),
    }
  }
  const base = (id, dias, vehiculo, precioUSD, cliente, telefono, extra) => ({
    id, fecha: fecha(dias), vehiculoId: null, vehiculo, correo: '', precioUSD, tasaCambio: TASA_DOLAR,
    precioRD: Math.round(precioUSD * TASA_DOLAR), cliente, telefono, vendedor: 'Vendedor de prueba', ...extra,
  })
  return [
    base(801, -12, 'Hyundai Elantra 2020', 19800, 'María Fernández', '809-555-0121', {
      formaPago: 'Financiamiento', financiamiento: financiar(19800, 'Banco Popular', 60),
      entrega: 'Entrega a domicilio', direccionEntrega: 'Calle Las Palmas #8, Ensanche Ozama', fechaEntrega: fecha(-9), estado: 'Entregada',
    }),
    base(802, -6, 'Kia Rio 2021', 17500, 'Pedro Santana', '829-555-0166', {
      formaPago: 'Contado', financiamiento: null,
      entrega: 'Retiro en el concesionario', direccionEntrega: '', fechaEntrega: '', estado: 'Entregada',
    }),
    base(803, -2, 'Nissan Kicks 2022', 21900, 'Rosa Jiménez', '849-555-0190', {
      formaPago: 'Financiamiento', financiamiento: financiar(21900, 'Concesionario', 48),
      entrega: 'Entrega a domicilio', direccionEntrega: 'Av. Charles de Gaulle #52, Santo Domingo Este', fechaEntrega: fecha(1), estado: 'Registrada',
    }),
  ]
}

function manejar(metodo, ruta, body, cabeceras) {
  const datos = leer()
  const vehiculos = datos.vehiculos

  if (metodo === 'get' && ruta === '/vehiculos') {
    return { status: 200, data: vehiculos.map(conDetalles) }
  }

  if (metodo === 'get' && /^\/vehiculos\/\d+$/.test(ruta)) {
    const v = vehiculos.find((x) => x.id === Number(ruta.split('/')[2]))
    return v ? { status: 200, data: conDetalles(v) } : error(404, 'Vehículo no encontrado')
  }

  // ---------- Inventario (solo personal) ----------
  if (metodo === 'post' && ruta === '/vehiculos') {
    const u = usuarioDe(cabeceras)
    if (!u) return error(401, 'Debes iniciar sesión')
    if (!PERSONAL.includes(u.rol)) return error(403, 'No tienes permiso para esta acción')
    const problema = validarVehiculo(body)
    if (problema) return error(400, problema)

    const id = vehiculos.length ? Math.max(...vehiculos.map((x) => x.id)) + 1 : 1
    const nuevo = armarVehiculo(body, id)
    vehiculos.push(nuevo)
    guardar()
    return { status: 201, data: conDetalles(nuevo) }
  }

  if (metodo === 'put' && /^\/vehiculos\/\d+$/.test(ruta)) {
    const u = usuarioDe(cabeceras)
    if (!u) return error(401, 'Debes iniciar sesión')
    if (!PERSONAL.includes(u.rol)) return error(403, 'No tienes permiso para esta acción')
    const pos = vehiculos.findIndex((x) => x.id === Number(ruta.split('/')[2]))
    if (pos === -1) return error(404, 'Vehículo no encontrado')
    const problema = validarVehiculo(body)
    if (problema) return error(400, problema)

    vehiculos[pos] = armarVehiculo(body, vehiculos[pos].id)
    guardar()
    return { status: 200, data: conDetalles(vehiculos[pos]) }
  }

  if (metodo === 'delete' && /^\/vehiculos\/\d+$/.test(ruta)) {
    const u = usuarioDe(cabeceras)
    if (!u) return error(401, 'Debes iniciar sesión')
    if (u.rol !== 'administrador') return error(403, 'Solo el administrador puede eliminar vehículos')
    const pos = vehiculos.findIndex((x) => x.id === Number(ruta.split('/')[2]))
    if (pos === -1) return error(404, 'Vehículo no encontrado')

    vehiculos.splice(pos, 1)
    guardar()
    return { status: 200, data: { mensaje: 'Vehículo eliminado' } }
  }

  if (metodo === 'post' && ruta === '/pruebas-conduccion') {
    const v = vehiculos.find((x) => x.id === body.vehiculoId)
    if (!v) return error(404, 'Ese vehículo no existe')
    if (!(typeof body.fecha === 'string' && body.fecha > hoy()))
      return error(400, 'Selecciona una fecha válida posterior a hoy')
    if (!HORAS.includes(body.hora)) return error(400, 'Hora no válida')
    if (!LUGARES.includes(body.lugar)) return error(400, 'Lugar no válido')
    if (String(body.direccion || '').trim().length < 5) return error(400, 'La dirección es muy corta')
    if (String(body.nombre || '').trim().length < 3) return error(400, 'El nombre es muy corto')
    if (!/^[0-9+\-\s()]{7,20}$/.test(String(body.telefono || '').trim())) return error(400, 'Teléfono no válido')
    if (!v.testDrive || v.status !== 'Disponible')
      return error(409, 'Este vehículo no está disponible para prueba a domicilio')

    const solicitud = {
      id: datos.solicitudes.length + 1,
      vehiculoId: v.id,
      vehiculo: v.name,
      fecha: body.fecha,
      hora: body.hora,
      lugar: body.lugar,
      direccion: String(body.direccion).trim(),
      nombre: String(body.nombre).trim(),
      telefono: String(body.telefono).trim(),
      estado: 'Pendiente',
    }
    datos.solicitudes.push(solicitud)
    guardar()
    return { status: 201, data: { mensaje: 'Solicitud registrada correctamente', ...solicitud } }
  }

  if (metodo === 'post' && ruta === '/auth/registro') {
    const nombre = String(body.nombre || '').trim()
    const correo = String(body.correo || '').trim().toLowerCase()
    if (nombre.length < 3) return error(400, 'El nombre es muy corto')
    if (!/^\S+@\S+\.\S+$/.test(correo)) return error(400, 'Correo no válido')
    if (String(body.password || '').length < 8)
      return error(400, 'La contraseña debe tener al menos 8 caracteres')
    if (body.aceptaDatos !== true)
      return error(400, 'Debes aceptar el tratamiento de tus datos personales')
    if (datos.usuarios.some((u) => u.correo === correo))
      return error(409, 'Ya existe una cuenta con ese correo')

    const usuario = {
      id: Math.max(...datos.usuarios.map((u) => u.id)) + 1,
      nombre,
      correo,
      password: body.password,
      rol: 'cliente',
    }
    datos.usuarios.push(usuario)
    guardar()
    return { status: 201, data: { token: `demo-${usuario.id}`, usuario: usuarioPublico(usuario) } }
  }

  if (metodo === 'post' && ruta === '/auth/login') {
    const correo = String(body.correo || '').trim().toLowerCase()
    const usuario = datos.usuarios.find((u) => u.correo === correo && u.password === body.password)
    if (!usuario) return error(401, 'Correo o contraseña incorrectos')
    return { status: 200, data: { token: `demo-${usuario.id}`, usuario: usuarioPublico(usuario) } }
  }

  if (metodo === 'get' && ruta === '/auth/yo') {
    const usuario = usuarioDe(cabeceras)
    return usuario ? { status: 200, data: usuarioPublico(usuario) } : error(401, 'Debes iniciar sesión')
  }

    // ---------- Solicitudes de prueba de conducción (solo personal) ----------
  if (metodo === 'get' && ruta === '/pruebas-conduccion') {
    const u = usuarioDe(cabeceras)
    if (!u) return error(401, 'Debes iniciar sesión')
    if (!PERSONAL.includes(u.rol)) return error(403, 'No tienes permiso para esta acción')

    // La primera vez se agregan solicitudes de ejemplo para que el panel no se vea vacío.
    if (!datos.solicitudesEjemplo) {
      datos.solicitudes.push(...solicitudesDeEjemplo(vehiculos))
      datos.solicitudesEjemplo = true
      guardar()
    }
    return { status: 200, data: datos.solicitudes }
  }

  if (metodo === 'patch' && /^\/pruebas-conduccion\/\d+$/.test(ruta)) {
    const u = usuarioDe(cabeceras)
    if (!u) return error(401, 'Debes iniciar sesión')
    if (!PERSONAL.includes(u.rol)) return error(403, 'No tienes permiso para esta acción')
    const s = datos.solicitudes.find((x) => x.id === Number(ruta.split('/')[2]))
    if (!s) return error(404, 'Solicitud no encontrada')

    const permitidos = {
      Pendiente: ['Confirmada', 'Cancelada'],
      Confirmada: ['Realizada', 'Cancelada'],
    }
    if (!(permitidos[s.estado] || []).includes(body.estado))
      return error(409, `No se puede pasar de ${s.estado} a ${body.estado}`)

    s.estado = body.estado
    guardar()
    return { status: 200, data: s }
  }
    // ---------- Ventas y financiamiento (solo personal) ----------
  if (metodo === 'get' && ruta === '/ventas') {
    const u = usuarioDe(cabeceras)
    if (!u) return error(401, 'Debes iniciar sesión')
    if (!PERSONAL.includes(u.rol)) return error(403, 'No tienes permiso para esta acción')
    datos.ventas = datos.ventas || []

    // La primera vez se agregan ventas de ejemplo para que el panel no se vea vacío.
    if (!datos.ventasEjemplo) {
      datos.ventas.push(...ventasDeEjemplo())
      datos.ventasEjemplo = true
      guardar()
    }
    return { status: 200, data: datos.ventas }
  }

  if (metodo === 'post' && ruta === '/ventas') {
    const u = usuarioDe(cabeceras)
    if (!u) return error(401, 'Debes iniciar sesión')
    if (!PERSONAL.includes(u.rol)) return error(403, 'No tienes permiso para esta acción')
    datos.ventas = datos.ventas || []

    const v = vehiculos.find((x) => x.id === body.vehiculoId)
    if (!v) return error(404, 'Selecciona un vehículo')
    if (v.status === 'Vendido') return error(409, 'Ese vehículo ya fue vendido')
    if (String(body.nombre || '').trim().length < 3) return error(400, 'El nombre del cliente es muy corto')
    if (!/^[0-9+\-\s()]{7,20}$/.test(String(body.telefono || '').trim())) return error(400, 'Teléfono no válido')
    const correo = String(body.correo || '').trim()
    if (correo && !/^\S+@\S+\.\S+$/.test(correo)) return error(400, 'Correo no válido')
    if (!['Contado', 'Financiamiento'].includes(body.formaPago)) return error(400, 'Forma de pago no válida')
    if (!['Entrega a domicilio', 'Retiro en el concesionario'].includes(body.entrega))
      return error(400, 'Tipo de entrega no válido')

    const precioRD = Math.round(v.price * TASA_DOLAR)
    let financiamiento = null
    if (body.formaPago === 'Financiamiento') {
      const e = ENTIDADES.find((x) => x.nombre === body.entidad)
      if (!e) return error(400, 'Selecciona la entidad que financia')
      if (!PLAZOS.includes(Number(body.plazo))) return error(400, 'Plazo no válido')
      const inicial = Number(body.inicial) || 0
      if (inicial < 0 || inicial > precioRD * 0.9)
        return error(400, 'La inicial no puede ser mayor al 90% del precio')
      const financiado = precioRD - inicial
      financiamiento = {
        entidad: e.nombre,
        tasa: e.tasa,
        plazo: Number(body.plazo),
        inicial,
        financiado,
        cuota: Math.round(cuotaMensual(financiado, e.tasa, Number(body.plazo))),
      }
    }

    const domicilio = body.entrega === 'Entrega a domicilio'
    if (domicilio) {
      if (String(body.direccionEntrega || '').trim().length < 5) return error(400, 'Escribe la dirección de entrega')
      if (!(typeof body.fechaEntrega === 'string' && body.fechaEntrega >= hoy()))
        return error(400, 'Selecciona una fecha de entrega válida')
    }

    const venta = {
      id: Math.max(0, ...datos.ventas.map((x) => x.id)) + 1,
      fecha: hoy(),
      vehiculoId: v.id,
      vehiculo: v.name,
      cliente: String(body.nombre).trim(),
      telefono: String(body.telefono).trim(),
      correo,
      precioUSD: v.price,
      tasaCambio: TASA_DOLAR,
      precioRD,
      formaPago: body.formaPago,
      financiamiento,
      entrega: body.entrega,
      direccionEntrega: domicilio ? String(body.direccionEntrega).trim() : '',
      fechaEntrega: domicilio ? body.fechaEntrega : '',
      vendedor: u.nombre,
      estado: 'Registrada',
    }
    datos.ventas.push(venta)
    v.status = 'Vendido'
    guardar()
    return { status: 201, data: venta }
  }

  if (metodo === 'patch' && /^\/ventas\/\d+$/.test(ruta)) {
    const u = usuarioDe(cabeceras)
    if (!u) return error(401, 'Debes iniciar sesión')
    if (!PERSONAL.includes(u.rol)) return error(403, 'No tienes permiso para esta acción')
    const venta = (datos.ventas || []).find((x) => x.id === Number(ruta.split('/')[2]))
    if (!venta) return error(404, 'Venta no encontrada')
    if (venta.estado !== 'Registrada' || body.estado !== 'Entregada')
      return error(409, 'Solo se puede marcar como entregada una venta registrada')

    venta.estado = 'Entregada'
    guardar()
    return { status: 200, data: venta }
  }

  return error(404, 'Ruta no encontrada')
}

export function adaptadorDemo(config) {
  return new Promise((resolve, reject) => {
    let body = config.data
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body)
      } catch {
        body = {}
      }
    }
    const ruta = (config.url || '').split('?')[0]
    const { status, data } = manejar((config.method || 'get').toLowerCase(), ruta, body || {}, config.headers)
    const respuesta = { data, status, statusText: String(status), headers: {}, config, request: {} }

    // Pequeña espera para que se vea el estado "Cargando..." como con un servidor real.
    setTimeout(() => {
      if (status < 400) resolve(respuesta)
      else reject(new AxiosError(data.error, AxiosError.ERR_BAD_REQUEST, config, {}, respuesta))
    }, 250)
  })
}