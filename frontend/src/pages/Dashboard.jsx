import { Activity, CalendarDays, CheckCircle2, Clock, Gauge, Plus, TriangleAlert, ArrowRight, Stethoscope, ShieldAlert, Info } from 'lucide-react'
import { api } from '../data/mockApi'
import { useAsync } from '../lib/useAsync'
import { useApp } from '../store/useApp'
import { Card, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { DataTable } from '../components/ui/DataTable'
import { Avatar, EmptyState, ErrorState, PageHeader, Progress, StatCard } from '../components/ui/Feedback'
import { EstadoCitaBadge, PrioridadBadge } from '../components/StatusPills'
import { formatDateLong, formatTime, todayISO } from '../lib/format'

const ESTADO_COLORS = {
  Reservada: 'bg-sky-400',
  Confirmada: 'bg-indigo-400',
  'En Triaje': 'bg-amber-400',
  Atendida: 'bg-emerald-500',
  Cancelada: 'bg-ink-300',
  Inasistencia: 'bg-rose-400',
}

function minutosEnEspera(fechaHora) {
  if (!fechaHora) return 0
  const [date, time] = String(fechaHora).split(' ')
  const start = new Date(`${date}T${time}`)
  return Math.max(0, Math.round((Date.now() - start.getTime()) / 60000))
}

export function Dashboard({ navigate }) {
  const { revision } = useApp()
  const { data, loading, error, refetch } = useAsync(() => api.getDashboard(), [revision])
  const kpis = data?.kpis

  if (error) {
    return (
      <>
        <PageHeader title="Panel general" description="No se pudo cargar la información operativa." />
        <ErrorState error={error} onRetry={refetch} />
      </>
    )
  }

  return (
    <>
      <PageHeader
        eyebrow="Red Lima Centro"
        title="Panel general"
        description={`Vista consolidada de la operación diaria · ${formatDateLong(todayISO())}`}
        actions={
          <>
            <Button variant="secondary" size="sm" icon={CalendarDays} onClick={() => navigate('citas')}>
              Ver agenda
            </Button>
            <Button size="sm" icon={Plus} onClick={() => navigate('citas')}>
              Nueva cita
            </Button>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Citas de hoy"
          value={kpis?.citas_hoy ?? 0}
          icon={CalendarDays}
          tone="brand"
          trend={kpis?.citas_delta}
          trendLabel={`${(kpis?.citas_delta ?? 0) >= 0 ? '+' : ''}${kpis?.citas_delta ?? 0} vs ayer`}
          hint={`${kpis?.confirmadas ?? 0} confirmadas · ${kpis?.reservadas ?? 0} reservadas`}
          loading={loading}
        />
        <StatCard
          label="En espera de triaje"
          value={kpis?.en_espera ?? 0}
          icon={Activity}
          tone="amber"
          hint="Cola priorizada P1 – P4"
          loading={loading}
        />
        <StatCard
          label="Atendidas hoy"
          value={kpis?.atendidas ?? 0}
          icon={CheckCircle2}
          tone="emerald"
          hint="Consultas cerradas con diagnóstico"
          loading={loading}
        />
        <StatCard
          label="Ocupación de cupos"
          value={`${kpis?.ocupacion_pct ?? 0}%`}
          icon={Gauge}
          tone="violet"
          hint={`${kpis?.cupos_ocupados ?? 0} de ${kpis?.cupos_totales ?? 0} cupos programados`}
          loading={loading}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <Card className="overflow-hidden">
            <CardHeader
              title="Cola de triaje priorizada"
              subtitle="Orden calculado por nivel de gravedad y hora de llegada"
              icon={Activity}
              action={
                <div className="flex items-center gap-2">
                  <Badge tone="emerald" dot pulse>
                    En vivo
                  </Badge>
                  <Button variant="ghost" size="xs" iconRight={ArrowRight} onClick={() => navigate('triaje')}>
                    Ver cola
                  </Button>
                </div>
              }
            />

            {loading ? (
              <div className="divide-y divide-ink-100">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="flex items-center gap-3 px-5 py-3.5">
                    <div className="h-9 w-9 animate-pulse rounded-full bg-ink-100" />
                    <div className="flex-1 space-y-2">
                      <div className="h-2.5 w-1/3 animate-pulse rounded-full bg-ink-100" />
                      <div className="h-2 w-1/4 animate-pulse rounded-full bg-ink-100" />
                    </div>
                    <div className="h-6 w-10 animate-pulse rounded-md bg-ink-100" />
                  </div>
                ))}
              </div>
            ) : data?.cola?.length ? (
              <ul className="divide-y divide-ink-100">
                {data.cola.slice(0, 5).map((item) => (
                  <li key={item.id_triaje}>
                    <button
                      type="button"
                      onClick={() => navigate('triaje')}
                      className="group flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-brand-50/40 sm:px-5"
                    >
                      <PrioridadBadge prioridad={item.nivel_prioridad} />
                      <Avatar nombres={item.nombres} apellidos={item.apellidos} size="sm" tone="slate" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold text-ink-900">{item.paciente}</p>
                        <p className="truncate text-[11.5px] text-ink-400">
                          {item.nombre_especialidad} · {item.medico}
                        </p>
                      </div>
                      <div className="hidden text-right sm:block">
                        <p className="text-[12px] font-semibold text-ink-700">{formatTime(item.hora_cita)}</p>
                        <p className="flex items-center justify-end gap-1 text-[10.5px] text-ink-400">
                          <Clock className="h-3 w-3" />
                          {minutosEnEspera(item.fecha_hora_triaje)} min
                        </p>
                      </div>
                      <span className="ml-1 flex h-7 items-center rounded-lg border border-ink-200 bg-white px-2.5 text-[11px] font-semibold text-ink-600 transition group-hover:border-brand-300 group-hover:text-brand-700">
                        Atender
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={Activity}
                title="Sin pacientes en cola"
                description="Los pacientes aparecerán aquí después de registrar su triaje."
                compact
              />
            )}
          </Card>

          <Card className="overflow-hidden">
            <CardHeader
              title="Próximas citas"
              subtitle="Reservas y confirmaciones pendientes para hoy"
              icon={CalendarDays}
              action={
                <Button variant="ghost" size="xs" iconRight={ArrowRight} onClick={() => navigate('citas')}>
                  Agenda completa
                </Button>
              }
            />
            <DataTable
              loading={loading}
              rows={data?.proximas ?? []}
              getRowId={(row) => row.id_cita}
              emptyTitle="No hay citas pendientes"
              emptyDescription="Todas las citas de hoy ya fueron atendidas o canceladas."
              columns={[
                {
                  key: 'hora_cita',
                  header: 'Hora',
                  render: (row) => (
                    <span className="font-semibold tabular-nums text-ink-900">{formatTime(row.hora_cita)}</span>
                  ),
                },
                {
                  key: 'paciente',
                  header: 'Paciente',
                  render: (row) => (
                    <div className="flex items-center gap-2.5">
                      <Avatar nombres={row.nombres} apellidos={row.apellidos} size="xs" />
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-semibold text-ink-800">{row.paciente}</p>
                        <p className="text-[10.5px] text-ink-400">{row.numero_documento}</p>
                      </div>
                    </div>
                  ),
                },
                {
                  key: 'nombre_especialidad',
                  header: 'Especialidad',
                  render: (row) => (
                    <div>
                      <p className="text-[12.5px] text-ink-700">{row.nombre_especialidad}</p>
                      <p className="text-[10.5px] text-ink-400">Consultorio {row.numero_consultorio}</p>
                    </div>
                  ),
                },
                { key: 'medico', header: 'Médico', className: 'hidden lg:table-cell' },
                {
                  key: 'estado_cita',
                  header: 'Estado',
                  render: (row) => <EstadoCitaBadge estado={row.estado_cita} />,
                },
              ]}
            />
          </Card>
        </div>

        <div className="space-y-4 xl:col-span-4">
          <Card className="overflow-hidden">
            <CardHeader title="Alertas operativas" icon={ShieldAlert} subtitle="Requieren revisión del equipo" />
            <ul className="divide-y divide-ink-100">
              {(data?.alertas ?? []).map((alerta) => {
                const Icon = alerta.tono === 'critico' ? TriangleAlert : alerta.tono === 'advertencia' ? ShieldAlert : Info
                const tone =
                  alerta.tono === 'critico'
                    ? 'bg-rose-50 text-rose-600'
                    : alerta.tono === 'advertencia'
                      ? 'bg-amber-50 text-amber-600'
                      : 'bg-sky-50 text-sky-600'
                return (
                  <li key={alerta.id}>
                    <button
                      type="button"
                      onClick={() => navigate(alerta.ruta.replace('#/', ''))}
                      className="flex w-full items-start gap-3 px-5 py-3.5 text-left transition hover:bg-ink-50/70"
                    >
                      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12.5px] font-semibold text-ink-800">{alerta.titulo}</span>
                        <span className="mt-0.5 block text-[11px] leading-relaxed text-ink-400">{alerta.detalle}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
              {!loading && !data?.alertas?.length && (
                <li className="px-5 py-8 text-center text-xs text-ink-400">Sin alertas activas.</li>
              )}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Ocupación por especialidad" icon={Stethoscope} subtitle="Cupos programados para hoy" />
            <div className="space-y-4 p-5">
              {loading
                ? Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="space-y-2">
                      <div className="h-2.5 w-1/2 animate-pulse rounded-full bg-ink-100" />
                      <div className="h-1.5 animate-pulse rounded-full bg-ink-100" />
                    </div>
                  ))
                : (data?.ocupacion ?? []).slice(0, 5).map((item) => (
                    <div key={item.especialidad}>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <p className="truncate text-[12px] font-medium text-ink-700">{item.especialidad}</p>
                        <p className="shrink-0 text-[11px] font-semibold tabular-nums text-ink-500">
                          {item.ocupados}/{item.total}
                          <span className="ml-1.5 text-ink-400">({item.pct}%)</span>
                        </p>
                      </div>
                      <Progress
                        value={item.pct}
                        tone={item.pct >= 90 ? 'rose' : item.pct >= 70 ? 'amber' : 'brand'}
                      />
                    </div>
                  ))}
              {!loading && !data?.ocupacion?.length && (
                <p className="py-4 text-center text-xs text-ink-400">Sin programación registrada para hoy.</p>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Estado de las citas" subtitle="Distribución del día" icon={Activity} />
            <div className="p-5">
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-ink-100">
                {Object.entries(data?.por_estado ?? {}).map(([estado, total]) => {
                  const pct = kpis?.citas_hoy ? (total / kpis.citas_hoy) * 100 : 0
                  return (
                    <div
                      key={estado}
                      className={`${ESTADO_COLORS[estado] ?? 'bg-ink-200'} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                      title={`${estado}: ${total}`}
                    />
                  )
                })}
              </div>
              <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
                {Object.entries(data?.por_estado ?? {}).map(([estado, total]) => (
                  <li key={estado} className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${ESTADO_COLORS[estado] ?? 'bg-ink-200'}`} />
                    <span className="flex-1 truncate text-[11.5px] text-ink-500">{estado}</span>
                    <span className="text-[11.5px] font-bold tabular-nums text-ink-800">{total}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
