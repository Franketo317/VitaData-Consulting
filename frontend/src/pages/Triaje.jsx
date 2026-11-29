import { useState } from 'react'
import { Activity, ChevronRight, Clock, RefreshCw, Stethoscope, Users } from 'lucide-react'
import { api } from '../data/mockApi'
import { useAsync } from '../lib/useAsync'
import { useApp } from '../store/useApp'
import { Card, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Avatar, EmptyState, ErrorState, PageHeader, StatCard } from '../components/ui/Feedback'
import { PrioridadBadge } from '../components/StatusPills'
import { TriageForm } from '../components/TriageForm'
import { PRIORIDADES, PRIORIDAD_ORDER } from '../lib/triage'
import { formatTime, todayISO } from '../lib/format'

const PRIORITY_BORDER = {
  P1: 'border-l-rose-400',
  P2: 'border-l-orange-400',
  P3: 'border-l-amber-400',
  P4: 'border-l-emerald-400',
}

function minutosEnEspera(fechaHora) {
  if (!fechaHora) return 0
  const [date, time] = String(fechaHora).split(' ')
  const start = new Date(`${date}T${time}`)
  return Math.max(0, Math.round((Date.now() - start.getTime()) / 60000))
}

export function Triaje({ navigate }) {
  const { revision } = useApp()
  const [selected, setSelected] = useState(null)

  const pendientes = useAsync(() => api.getPendientesTriaje({ fecha: todayISO() }), [revision])
  const cola = useAsync(() => api.getColaTriaje(), [revision])

  const colaData = cola.data ?? []
  const pendientesData = pendientes.data ?? []
  const p1 = colaData.filter((item) => item.nivel_prioridad === 'P1').length

  const refrescar = () => {
    pendientes.refetch()
    cola.refetch()
  }

  return (
    <>
      <PageHeader
        eyebrow="Clasificación clínica"
        title="Triaje unificado"
        description="Registra los signos vitales del paciente. La prioridad P1–P4 se calcula automáticamente con la función SQL de triaje."
        actions={
          <Button variant="secondary" size="sm" icon={RefreshCw} onClick={refrescar}>
            Actualizar
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard
          label="Pendientes de triaje"
          value={pendientesData.length}
          icon={Users}
          tone="sky"
          hint="Citas reservadas o confirmadas de hoy"
          loading={pendientes.loading}
        />
        <StatCard
          label="En cola de atención"
          value={colaData.length}
          icon={Activity}
          tone="amber"
          hint="Pacientes clasificados esperando consulta"
          loading={cola.loading}
        />
        <StatCard
          label="Prioridad P1"
          value={p1}
          icon={Stethoscope}
          tone="rose"
          hint="Atención inmediata · riesgo vital"
          loading={cola.loading}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <Card className="overflow-hidden xl:col-span-7">
          <CardHeader
            title={selected ? 'Signos vitales' : 'Pacientes pendientes'}
            subtitle={
              selected
                ? 'Completa los 6 signos obligatorios para clasificar al paciente'
                : `${pendientesData.length} citas de hoy sin registro de triaje`
            }
            icon={Activity}
            action={
              selected ? (
                <Button variant="ghost" size="xs" onClick={() => setSelected(null)}>
                  Ver pendientes
                </Button>
              ) : (
                <Badge tone="amber" dot>
                  {pendientesData.length} en espera
                </Badge>
              )
            }
          />

          {pendientes.error ? (
            <ErrorState error={pendientes.error} onRetry={pendientes.refetch} />
          ) : selected ? (
            <TriageForm
              key={selected.id_cita}
              cita={selected}
              onCancel={() => setSelected(null)}
              onDone={() => {
                setSelected(null)
                refrescar()
              }}
            />
          ) : pendientes.loading ? (
            <div className="divide-y divide-ink-100">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3 px-5 py-4">
                  <div className="h-9 w-9 animate-pulse rounded-full bg-ink-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-2.5 w-1/3 animate-pulse rounded-full bg-ink-100" />
                    <div className="h-2 w-1/4 animate-pulse rounded-full bg-ink-100" />
                  </div>
                  <div className="h-7 w-20 animate-pulse rounded-lg bg-ink-100" />
                </div>
              ))}
            </div>
          ) : pendientesData.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="Todos los pacientes están clasificados"
              description="No quedan citas de hoy pendientes de triaje. Revisa la cola de atención."
              compact
            />
          ) : (
            <ul className="divide-y divide-ink-100">
              {pendientesData.map((cita) => (
                <li key={cita.id_cita}>
                  <button
                    type="button"
                    onClick={() => setSelected(cita)}
                    className="group flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-brand-50/40 sm:px-5"
                  >
                    <span className="flex h-10 w-11 shrink-0 flex-col items-center justify-center rounded-lg border border-ink-200 bg-white">
                      <span className="font-display text-[12px] font-bold tabular-nums text-ink-900">
                        {formatTime(cita.hora_cita)}
                      </span>
                      <span className="text-[8.5px] font-semibold tracking-wide text-ink-400 uppercase">
                        {cita.turno}
                      </span>
                    </span>
                    <Avatar nombres={cita.nombres} apellidos={cita.apellidos} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold text-ink-900">{cita.paciente}</p>
                      <p className="truncate text-[11px] text-ink-400">
                        {cita.nombre_especialidad} · {cita.medico} · C{cita.numero_consultorio}
                      </p>
                    </div>
                    <span className="flex items-center gap-1 rounded-lg border border-ink-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-600 transition group-hover:border-brand-300 group-hover:text-brand-700">
                      Triaje
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-4 xl:col-span-5">
          <Card className="overflow-hidden">
            <CardHeader
              title="Cola de atención"
              subtitle="Ordenada por prioridad, luego por orden de llegada"
              icon={Activity}
              action={<Badge tone="emerald" dot pulse>{colaData.length} activos</Badge>}
            />

            {cola.error ? (
              <ErrorState error={cola.error} onRetry={cola.refetch} />
            ) : cola.loading ? (
              <div className="space-y-3 p-5">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-14 animate-pulse rounded-xl bg-ink-100" />
                ))}
              </div>
            ) : colaData.length === 0 ? (
              <EmptyState
                icon={Stethoscope}
                title="Cola vacía"
                description="Los pacientes aparecerán aquí tras registrar su triaje."
                compact
              />
            ) : (
              <ul className="divide-y divide-ink-100">
                {colaData.map((item) => (
                  <li
                    key={item.id_triaje}
                    className={`border-l-2 ${PRIORITY_BORDER[item.nivel_prioridad] ?? 'border-l-ink-200'}`}
                  >
                    <div className="flex items-center gap-2.5 py-3 pr-3 pl-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink-100 text-[10px] font-bold text-ink-600">
                        {item.orden_cola}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-[12.5px] font-semibold text-ink-900">{item.paciente}</p>
                          <PrioridadBadge prioridad={item.nivel_prioridad} />
                        </div>
                        <p className="mt-0.5 truncate text-[10.5px] text-ink-400">
                          {item.nombre_especialidad} · C{item.numero_consultorio}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="flex items-center justify-end gap-1 text-[10.5px] font-medium text-ink-500">
                          <Clock className="h-3 w-3" />
                          {minutosEnEspera(item.fecha_hora_triaje)} min
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate('consultas')}
                          className="mt-1 text-[10.5px] font-semibold text-brand-700 hover:underline"
                        >
                          Atender →
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <CardHeader title="Escala de prioridad" subtitle="Manchester / ESI adaptada" icon={Stethoscope} />
            <ul className="divide-y divide-ink-100">
              {PRIORIDAD_ORDER.map((key) => {
                const meta = PRIORIDADES[key]
                return (
                  <li key={key} className="flex items-center gap-3 px-5 py-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
                    <span className={`w-7 text-[11.5px] font-bold ${meta.text}`}>{meta.label}</span>
                    <span className="flex-1 text-[11.5px] font-medium text-ink-700">{meta.nombre}</span>
                    <span className="text-[10.5px] text-ink-400">{meta.espera}</span>
                  </li>
                )
              })}
            </ul>
          </Card>
        </div>
      </div>
    </>
  )
}
