import { NavLink, Outlet } from 'react-router-dom'
import { BarChart3, CalendarClock, Car, Receipt } from 'lucide-react'
import { useAuthStore } from '../../store/useAuthStore'



// Secciones del panel interno. Cada paso nuevo agrega una línea aquí.
const secciones = [
  { to: '/panel/inventario', texto: 'Inventario', Icono: Car },
  { to: '/panel/ventas', texto: 'Ventas y financiamiento', Icono: Receipt },
  { to: '/panel/reportes', texto: 'Reportes', Icono: BarChart3 },
]

const claseLink = ({ isActive }) =>
  `flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-marca/20 text-marca-claro' : 'text-suave hover:bg-borde hover:text-texto'
  }`

export default function PanelLayout() {
  const usuario = useAuthStore((s) => s.usuario)

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row">
      <aside className="md:w-56 md:shrink-0">
        <div className="mb-3 rounded-lg border border-borde bg-superficie p-3">
          <p className="text-xs uppercase tracking-wide text-suave">Panel interno</p>
          <p className="truncate font-semibold text-texto">{usuario.nombre}</p>
          <p className="text-xs capitalize text-marca-claro">{usuario.rol}</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {secciones.map(({ to, texto, Icono }) => (
            <NavLink key={to} to={to} className={claseLink}>
              <Icono size={16} />
              {texto}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  )
}