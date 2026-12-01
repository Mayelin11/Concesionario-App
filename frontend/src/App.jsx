import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import RutaProtegida from './components/RutaProtegida.jsx'
import Inicio from './pages/Inicio.jsx'
import Vehiculos from './pages/Vehiculos.jsx'
import DetalleVehiculo from './pages/DetalleVehiculo.jsx'
import PruebaConduccion from './pages/PruebaConduccion.jsx'
import Registro from './pages/Registro.jsx'
import Login from './pages/Login.jsx'
import PanelLayout from './components/panel/PanelLayout.jsx'
import PanelInventario from './pages/panel/PanelInventario.jsx'
import PanelSolicitudes from './pages/panel/PanelSolicitudes.jsx'
import PanelVentas from './pages/panel/PanelVentas.jsx'
import NoEncontrada from './pages/NoEncontrada.jsx'
import PanelReportes from './pages/panel/PanelReportes.jsx'


export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="vehiculos" element={<Vehiculos />} />
        <Route path="vehiculos/:id" element={<DetalleVehiculo />} />
        <Route path="prueba-de-conduccion" element={<PruebaConduccion />} />
        <Route path="registro" element={<Registro />} />
        <Route path="login" element={<Login />} />

        {/* Solo personal: administrador o vendedor */}
        <Route element={<RutaProtegida roles={['administrador', 'vendedor']} />}>
          <Route path="panel" element={<PanelLayout />}>
            <Route index element={<Navigate to="inventario" replace />} />
            <Route path="inventario" element={<PanelInventario />} />
            <Route path="solicitudes" element={<PanelSolicitudes />} />
            <Route path="ventas" element={<PanelVentas />} />
            <Route path="reportes" element={<PanelReportes />} />
          </Route>
        </Route>

        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  )
}