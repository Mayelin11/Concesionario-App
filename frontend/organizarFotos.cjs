// Ordena las fotos de public/imagenes: les pone nombres limpios (civic-1.jpg, civic-2.jpg...)
// y crea src/demo/fotos.js con la lista de fotos de cada vehículo.
const fs = require('fs')
const path = require('path')

const carpeta = path.join(__dirname, 'public', 'imagenes')
const salida = path.join(__dirname, 'src', 'demo', 'fotos.js')

// Nombre que usaste al guardar -> clave del vehículo
const vehiculos = {
  civic: 'civic',
  corolla: 'corolla',
  f150: 'f150',
  glc: 'glc',
  rav4: 'rav4',
  rav: 'rav4',
  sportage: 'sportage',
  tucson: 'tucson',
  tucsón: 'tucson',
  wrangler: 'wrangler',
}

const nombres = Object.keys(vehiculos).sort((a, b) => b.length - a.length).join('|')
// Ejemplos que entiende: "civic1.jpg", "civic 2.jpg", "glc 3.jpeg", "rav42.jpg", "sportage 3 .jpg"
const patron = new RegExp(`^(${nombres})\\s*(\\d+)\\s*\\.(jpg|jpeg|png|webp)$`, 'i')

const fotos = {}
const avisos = []

for (const archivo of fs.readdirSync(carpeta)) {
  const m = archivo.match(patron)
  if (!m) continue

  const clave = vehiculos[m[1].toLowerCase()]
  const numero = Number(m[2])
  let extension = m[3].toLowerCase()
  if (extension === 'jpeg') extension = 'jpg'

  const nuevo = `${clave}-${numero}.${extension}`
  if (archivo !== nuevo) {
    if (fs.existsSync(path.join(carpeta, nuevo))) {
      avisos.push(`Repetida: "${archivo}" choca con ${nuevo}. Revísala.`)
      continue
    }
    fs.renameSync(path.join(carpeta, archivo), path.join(carpeta, nuevo))
    console.log(`"${archivo}"  ->  ${nuevo}`)
  }
  fotos[clave] = fotos[clave] || []
  fotos[clave].push({ numero, ruta: `/imagenes/${nuevo}` })
}

const resultado = {}
console.log('\nResumen:')
for (const clave of Object.keys(fotos).sort()) {
  const lista = fotos[clave].sort((a, b) => a.numero - b.numero)
  resultado[clave] = lista.map((f) => f.ruta)
  console.log(`  ${clave}: ${lista.length} fotos (números ${lista.map((f) => f.numero).join(', ')})`)
}
for (const a of avisos) console.log('AVISO:', a)

fs.mkdirSync(path.dirname(salida), { recursive: true })
fs.writeFileSync(
  salida,
  `// Archivo creado por organizarFotos.js. No lo edites a mano.\nconst fotos = ${JSON.stringify(resultado, null, 2)}\n\nexport default fotos\n`
)
console.log('\nListo: se creó src/demo/fotos.js')
