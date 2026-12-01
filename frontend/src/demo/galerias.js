// Fotos del carrusel de cada vehículo. La lista sale de src/demo/fotos.js, que crea
// el script organizarFotos.cjs. La clave es el id del vehículo.
import fotos from './fotos'

const galerias = {
  1: fotos.rav4 ?? [], // Toyota RAV4 XLE
  2: fotos.glc ?? [], // Mercedes-Benz GLC 300
  3: fotos.tucson ?? [], // Hyundai Tucson Limited
  4: fotos.wrangler ?? [], // Jeep Wrangler Sport
  11: fotos.civic ?? [], // Honda Civic EX
  12: fotos.f150 ?? [], // Ford F-150 XLT
  13: fotos.sportage ?? [], // Kia Sportage EX
  14: fotos.corolla ?? [], // Toyota Corolla SE
}

export default galerias