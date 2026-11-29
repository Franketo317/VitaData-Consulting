import { useEffect, useState } from 'react'
import {
  Activity,
  CalendarClock,
  CalendarDays,
  HeartPulse,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Share2,
  ShieldAlert,
  Stethoscope,
  Users,
  X,
} from 'lucide-react'
import { useApp } from '../../store/useApp'
import { Avatar } from '../ui/Feedback'
import { formatDateLong, todayISO } from '../../lib/format'

const NAV_GROUPS = [
  {
    label: 'Operación',
    items: [
      { id: 'dashboard', label: 'Panel general', icon: LayoutDashboard },
      { id: 'citas', label: 'Citas', icon: CalendarDays },
      { id: 'triaje', label: 'Triaje', icon: Activity, live: true },
      { id: 'consultas', label: 'Consultas', icon: Stethoscope },
    ],
  },
  {
    label: 'Gestión',
    items: [
      { id: 'pacientes', label: 'Pacientes', icon: Users },
      { id: 'programacion', label: 'Programación', icon: CalendarClock },
      { id: 'referencias', label: 'Referencias', icon: Share2 },
      { id: 'infracciones', label: 'Infracciones', icon: ShieldAlert },
    ],
  },
]

const ROUTE_META = {
  dashboard: { title: 'Panel general', subtitle: 'Resumen operativo de la red' },
  citas: { title: 'Gestión de citas', subtitle: 'Agenda, reservas y estados' },
  triaje: { title: 'Triaje unificado', subtitle: 'Clasificación por prioridad clínica' },
  consultas: { title: 'Consultas médicas', subtitle: 'Atención, diagnósticos y recetas' },
  pacientes: { title: 'Pacientes', subtitle: 'Padrón e historia clínica' },
  programacion: { title: 'Programación médica', subtitle: 'Oferta de cupos y consultorios' },
  referencias: { title: 'Referencias médicas', subtitle: 'Traslados entre establecimientos' },
  infracciones: { title: 'Infracciones', subtitle: 'Penalizaciones y bloqueos' },
}

export function AppShell({ route, navigate, children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const meta = ROUTE_META[route] ?? ROUTE_META.dashboard

  useEffect(() => {
    setMobileOpen(false)
  }, [route])

  return (
    <div className="min-h-screen bg-canvas">
      <Sidebar route={route} navigate={navigate} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-[264px]">
        <Topbar
          meta={meta}
          onMenu={() => setMobileOpen(true)}
        />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          {children}
        </main>
        <footer className="mx-auto w-full max-w-[1440px] px-4 pb-6 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-1 border-t border-ink-100 pt-4 text-[11px] text-ink-400 sm:flex-row">
            <p>
              <span className="font-semibold text-ink-500">VitaData Consulting</span> · Sistema de citas, triaje y
              trazabilidad médica
            </p>
          </div>
        </footer>
      </div>
    </div>
  )
}

function Sidebar({ route, navigate, mobileOpen, onClose }) {
  const { resetDemo, loadingCatalogos } = useApp()
  const [resetting, setResetting] = useState(false)

  const handleReset = async () => {
    setResetting(true)
    try {
      await resetDemo()
    } finally {
      setResetting(false)
    }
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 animate-fade-in bg-ink-950/50 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col bg-ink-950 transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_at_top_left,rgba(26,164,140,0.28),transparent_65%)]"
          aria-hidden="true"
        />

        <div className="relative flex h-16 items-center justify-between px-5">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="focus-ring flex items-center gap-2.5 rounded-lg text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-lg shadow-brand-900/40 ring-1 ring-white/20">
              <HeartPulse className="h-[19px] w-[19px]" />
            </span>
            <span>
              <span className="block font-display text-[15px] leading-none font-extrabold tracking-tight text-white">
                VitaData
              </span>
              <span className="mt-1 block text-[9.5px] font-semibold tracking-[0.18em] text-brand-300/80 uppercase">
                Consulting
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="focus-ring rounded-lg p-1.5 text-ink-400 hover:bg-white/5 hover:text-white lg:hidden"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="relative flex-1 overflow-y-auto px-3 pt-3 pb-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="mb-1.5 px-3 text-[9.5px] font-bold tracking-[0.16em] text-ink-500 uppercase">
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = route === item.id
                  const Icon = item.icon
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => navigate(item.id)}
                        aria-current={active ? 'page' : undefined}
                        className={`focus-ring group relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                          active
                            ? 'bg-white/[0.08] text-white ring-1 ring-white/10 ring-inset'
                            : 'text-ink-300/90 hover:bg-white/[0.04] hover:text-white'
                        }`}
                      >
                        {active && (
                          <span className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-400" />
                        )}
                        <Icon
                          className={`h-[17px] w-[17px] transition ${
                            active ? 'text-brand-300' : 'text-ink-400 group-hover:text-ink-200'
                          }`}
                        />
                        <span className="flex-1 text-left">{item.label}</span>
                        {item.live && (
                          <span className="flex items-center gap-1 rounded-full bg-brand-400/10 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-brand-300 ring-1 ring-brand-400/20">
                            <span className="h-1 w-1 animate-pulse rounded-full bg-brand-400" />
                            LIVE
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="relative px-3 pb-3">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-400" />
              </span>
              <p className="text-[10.5px] leading-relaxed text-ink-400">
                Conectado a la base de datos
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              disabled={resetting || loadingCatalogos}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-[10.5px] font-semibold text-ink-200 transition hover:bg-white/10 disabled:opacity-50"
            >
              <RotateCcw className={`h-3 w-3 ${resetting ? 'animate-spin' : ''}`} />
              {resetting ? 'Restableciendo…' : 'Restablecer datos'}
            </button>
          </div>
        </div>

        <div className="relative border-t border-white/10 px-3 py-3">
          <div className="flex items-center gap-2.5 rounded-xl px-1 py-1">
            <Avatar nombres="Ana" apellidos="Castillo" size="sm" tone="brand" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-semibold text-white">Usuario</p>
              <p className="truncate text-[10px] text-ink-400">Administrador</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

function Topbar({ meta, onMenu }) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-ink-100 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="focus-ring -ml-1 rounded-lg p-2 text-ink-500 hover:bg-ink-100 hover:text-ink-800 lg:hidden"
          aria-label="Abrir menú"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-[15px] font-bold tracking-tight text-ink-900">
            {meta.title}
          </h1>
          <p className="hidden truncate text-[11px] text-ink-400 sm:block">{meta.subtitle}</p>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-ink-200 bg-white px-3 py-1.5 md:flex">
          <CalendarDays className="h-3.5 w-3.5 text-brand-600" />
          <span className="text-[11.5px] font-medium text-ink-600">{formatDateLong(todayISO())}</span>
        </div>

        <div className="h-6 w-px bg-ink-100" aria-hidden="true" />

        <div className="flex items-center gap-2">
          <Avatar nombres="Ana" apellidos="Castillo" size="sm" />
          <div className="hidden leading-tight lg:block">
            <p className="text-[12px] font-semibold text-ink-800">Usuario</p>
            <p className="text-[10px] text-ink-400">Administrador</p>
          </div>
        </div>
      </div>
    </header>
  )
}
