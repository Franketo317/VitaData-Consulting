import { useMemo } from 'react'
import {
  Ban,
  CalendarX,
  Info,
  Lock,
  ShieldAlert,
  UserX,
} from 'lucide-react'
import { api } from '../data/mockApi'
import { useAsync } from '../lib/useAsync'
import { useApp } from '../store/useApp'
import { Card, CardHeader } from '../components/ui/Card'
import { DataTable } from '../components/ui/DataTable'
import { Avatar, ErrorState, PageHeader, StatCard } from '../components/ui/Feedback'
import { InfraccionBadge, SeguroBadge } from '../components/StatusPills'
import { formatDate, formatDateTime, formatTime } from '../lib/format'

export function Infracciones() {
  const { revision } = useApp()
  const { data, loading, error, refetch } = useAsync(() => api.getInfracciones(), [revision])
  const infracciones = useMemo(() => data ?? [], [data])

  const bloqueados = useMemo(() => {
    const map = new Map()
    for (const item of infracciones) {
      if (!item.esta_bloqueado) continue
      const actual = map.get(item.numero_documento)
      map.set(item.numero_documento, {
        ...item,
        total_infracciones: (actual?.total_infracciones ?? 0) + 1,
        ultima_infraccion:
          !actual || item.fecha_infraccion > actual.ultima_infraccion ? item.fecha_infraccion : actual.ultima_infraccion,
      })
    }
    return [...map.values()].sort((a, b) => b.ultima_infraccion.localeCompare(a.ultima_infraccion))
  }, [infracciones])

  const tardias = infracciones.filter((i) => i.tipo_infraccion === 'Cancelación Tardía').length
  const inasistencias = infracciones.filter((i) => i.tipo_infraccion === 'Inasistencia').length

  return (
    <>
      <PageHeader
        eyebrow="Control de reservas"
        title="Infracciones y bloqueos"
        description="Trazabilidad de cancelaciones tardías e inasistencias, y pacientes restringidos para reservas no presenciales."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Infracciones registradas" value={infracciones.length} icon={ShieldAlert} tone="brand" loading={loading} />
        <StatCard label="Cancelaciones tardías" value={tardias} icon={Ban} tone="orange" loading={loading} hint="Menos de 24 h de anticipación" />
        <StatCard label="Inasistencias" value={inasistencias} icon={UserX} tone="rose" loading={loading} hint="Cita no atendida sin aviso" />
        <StatCard label="Pacientes bloqueados" value={bloqueados.length} icon={Lock} tone="amber" loading={loading} hint="Bloqueo de 15 días (RN-13)" />
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-[11.5px] leading-relaxed text-sky-800">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>Reglas aplicadas:</strong> cancelar con menos de 24 horas genera infracción y bloqueo de 15 días
          (RN-11); la inasistencia se registra automáticamente al cierre de la agenda (RN-12). Un paciente bloqueado
          solo puede reservar en ventanilla (RN-13).
        </p>
      </div>

      <Card className="mt-4 overflow-hidden">
        <CardHeader
          title="Pacientes con bloqueo activo"
          subtitle="No pueden reservar por web ni call center"
          icon={Lock}
          action={<span className="text-[11px] font-semibold text-ink-500">{bloqueados.length} casos</span>}
        />
        {loading ? (
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-24 animate-pulse rounded-xl bg-ink-100" />
            ))}
          </div>
        ) : bloqueados.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-ink-400">No hay pacientes con bloqueo activo.</p>
        ) : (
          <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
            {bloqueados.map((item) => (
              <div key={item.numero_documento} className="rounded-xl border border-rose-100 bg-rose-50/40 p-3.5">
                <div className="flex items-center gap-2.5">
                  <Avatar nombres={item.paciente.split(' ')[0]} apellidos={item.paciente.split(' ').slice(-1)[0]} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-semibold text-ink-900">{item.paciente}</p>
                    <p className="text-[10.5px] text-ink-500">
                      {item.tipo_documento} {item.numero_documento}
                    </p>
                  </div>
                  <SeguroBadge tipo={item.tipo_seguro} />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-white/80 px-2.5 py-1.5">
                  <span className="flex items-center gap-1 text-[10.5px] font-medium text-rose-700">
                    <Lock className="h-3 w-3" />
                    Hasta {formatDate(String(item.bloqueado_hasta).slice(0, 10))}
                  </span>
                  <span className="text-[10px] text-ink-400">{item.total_infracciones} infracción(es)</span>
                </div>
                <p className="mt-1.5 text-[10px] text-ink-400">
                  Última: {item.tipo_infraccion} · {formatDateTime(item.ultima_infraccion)}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="mt-4 overflow-hidden">
        <CardHeader
          title="Registro de infracciones"
          subtitle="Historial completo con la cita que originó la penalización"
          icon={CalendarX}
          action={<span className="text-[11px] font-semibold text-ink-500">{infracciones.length} registros</span>}
        />
        {error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : (
          <DataTable
            loading={loading}
            rows={infracciones}
            getRowId={(row) => row.id_infraccion}
            emptyTitle="Sin infracciones"
            emptyDescription="No se han registrado cancelaciones tardías ni inasistencias."
            columns={[
              {
                key: 'id_infraccion',
                header: 'ID',
                width: '64px',
                render: (row) => (
                  <span className="font-mono text-[11px] text-ink-400">#{row.id_infraccion}</span>
                ),
              },
              {
                key: 'paciente',
                header: 'Paciente',
                render: (row) => (
                  <div className="flex items-center gap-2.5">
                    <Avatar nombres={row.paciente.split(' ')[0]} apellidos={row.paciente.split(' ').slice(-1)[0]} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-ink-900">{row.paciente}</p>
                      <p className="text-[10.5px] text-ink-400">
                        {row.tipo_documento} {row.numero_documento}
                      </p>
                    </div>
                  </div>
                ),
              },
              {
                key: 'tipo_infraccion',
                header: 'Tipo',
                render: (row) => <InfraccionBadge tipo={row.tipo_infraccion} />,
              },
              {
                key: 'cita',
                header: 'Cita afectada',
                render: (row) => (
                  <div>
                    <p className="text-[12px] text-ink-700">
                      {row.fecha_cita ? formatDate(row.fecha_cita) : '—'}
                      {row.hora_cita ? ` · ${formatTime(row.hora_cita)}` : ''}
                    </p>
                    <p className="text-[10.5px] text-ink-400">{row.nombre_especialidad}</p>
                  </div>
                ),
              },
              {
                key: 'fecha_infraccion',
                header: 'Registrada',
                render: (row) => (
                  <span className="text-[11.5px] text-ink-600">{formatDateTime(row.fecha_infraccion)}</span>
                ),
              },
              {
                key: 'dias_bloqueo',
                header: 'Bloqueo',
                align: 'right',
                render: (row) => (
                  <span className="inline-flex items-center gap-1 rounded-md bg-ink-50 px-2 py-0.5 text-[11px] font-semibold text-ink-600 ring-1 ring-ink-200 ring-inset">
                    {row.dias_bloqueo} días
                  </span>
                ),
              },
            ]}
          />
        )}
      </Card>
    </>
  )
}
