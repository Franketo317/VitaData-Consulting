import { useState } from 'react'
import {
  CalendarDays,
  ClipboardPlus,
  FileText,
  Pill,
  Share2,
  Stethoscope,
} from 'lucide-react'
import { api } from '../data/mockApi'
import { useAsync } from '../lib/useAsync'
import { useDebounced } from '../lib/useDebounced'
import { useApp } from '../store/useApp'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { DataTable } from '../components/ui/DataTable'
import { Modal } from '../components/ui/Modal'
import { SearchInput } from '../components/ui/Field'
import { Avatar, ErrorState, KeyValue, PageHeader, StatCard } from '../components/ui/Feedback'
import { Badge } from '../components/ui/Badge'
import { ReferenciaBadge, SeguroBadge } from '../components/StatusPills'
import { RegistrarAtencionModal } from '../components/RegistrarAtencionModal'
import { formatDate, formatDateTime, formatTime, todayISO } from '../lib/format'

export function Consultas() {
  const { revision } = useApp()
  const [query, setQuery] = useState('')
  const busqueda = useDebounced(query)
  const [registrarOpen, setRegistrarOpen] = useState(false)
  const [detail, setDetail] = useState(null)

  const { data, loading, error, refetch } = useAsync(
    () => api.getConsultas({ q: busqueda }),
    [busqueda, revision],
  )

  const consultas = data ?? []
  const hoy = consultas.filter((c) => String(c.fecha_consulta).startsWith(todayISO())).length
  const conReferencia = consultas.filter((c) => c.referencia).length
  const totalDiagnosticos = consultas.reduce((sum, c) => sum + c.diagnosticos.length, 0)

  return (
    <>
      <PageHeader
        eyebrow="Atención ambulatoria"
        title="Consultas médicas"
        description="Registra el cierre de la atención, los diagnósticos CIE-10 y las recetas emitidas."
        actions={
          <Button size="sm" icon={ClipboardPlus} onClick={() => setRegistrarOpen(true)}>
            Registrar atención
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Consultas registradas" value={consultas.length} icon={Stethoscope} tone="brand" loading={loading} />
        <StatCard label="Atendidas hoy" value={hoy} icon={CalendarDays} tone="sky" loading={loading} />
        <StatCard label="Diagnósticos CIE-10" value={totalDiagnosticos} icon={FileText} tone="violet" loading={loading} />
        <StatCard label="Con referencia" value={conReferencia} icon={Share2} tone="amber" loading={loading} hint="Traslados a otro establecimiento" />
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center">
          <div className="sm:w-96">
            <SearchInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por paciente, médico o especialidad…"
            />
          </div>
          <span className="ml-auto text-[11.5px] text-ink-400">
            <span className="font-semibold text-ink-700">{consultas.length}</span> consultas
          </span>
        </div>

        {error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : (
          <DataTable
            loading={loading}
            rows={consultas}
            getRowId={(row) => row.id_consulta}
            onRowClick={(row) => setDetail(row)}
            emptyTitle="Sin consultas registradas"
            emptyDescription="Cierra la atención de un paciente en triaje para crear la primera consulta."
            emptyAction={
              <Button size="sm" icon={ClipboardPlus} onClick={() => setRegistrarOpen(true)}>
                Registrar atención
              </Button>
            }
            columns={[
              {
                key: 'fecha_consulta',
                header: 'Fecha',
                render: (row) => (
                  <div>
                    <p className="text-[12.5px] font-semibold text-ink-800">{formatDate(row.fecha_consulta)}</p>
                    <p className="text-[10.5px] text-ink-400">{formatTime(row.fecha_consulta)}</p>
                  </div>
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
                      <p className="mt-0.5 text-[10.5px] text-ink-400">
                        {row.tipo_documento} {row.numero_documento} · {row.edad} años
                      </p>
                    </div>
                  </div>
                ),
              },
              {
                key: 'nombre_especialidad',
                header: 'Especialidad / Médico',
                render: (row) => (
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-medium text-ink-800">{row.nombre_especialidad}</p>
                    <p className="mt-0.5 truncate text-[10.5px] text-ink-400">{row.medico}</p>
                  </div>
                ),
              },
              {
                key: 'diagnostico',
                header: 'Diagnóstico principal',
                render: (row) =>
                  row.diagnosticos.length ? (
                    <div className="max-w-[280px]">
                      <span className="inline-flex items-center gap-1 rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-brand-800 ring-1 ring-brand-100 ring-inset">
                        {row.diagnosticos[0].codigo_cie}
                      </span>
                      <p className="mt-1 truncate text-[11px] text-ink-500">{row.diagnosticos[0].descripcion_cie}</p>
                    </div>
                  ) : (
                    <span className="text-[11.5px] text-ink-300">Sin diagnóstico</span>
                  ),
              },
              {
                key: 'referencia',
                header: 'Referencia',
                render: (row) =>
                  row.referencia ? (
                    <ReferenciaBadge estado={row.referencia.estado_referencia} />
                  ) : (
                    <span className="text-[11.5px] text-ink-300">—</span>
                  ),
              },
              {
                key: 'acciones',
                header: '',
                align: 'right',
                render: () => (
                  <span className="text-[11px] font-semibold text-brand-700 group-hover:underline">Ver detalle</span>
                ),
              },
            ]}
          />
        )}
      </Card>

      <RegistrarAtencionModal
        open={registrarOpen}
        onClose={() => setRegistrarOpen(false)}
        onCreated={() => refetch()}
      />

      <ConsultaDetalle consulta={detail} onClose={() => setDetail(null)} />
    </>
  )
}

function ConsultaDetalle({ consulta, onClose }) {
  if (!consulta) return null
  return (
    <Modal
      open={Boolean(consulta)}
      onClose={onClose}
      size="lg"
      icon={FileText}
      title={`Consulta #${consulta.id_consulta}`}
      subtitle={`${formatDateTime(consulta.fecha_consulta)} · ${consulta.nombre_especialidad}`}
      footer={
        <Button variant="secondary" size="sm" onClick={onClose}>
          Cerrar
        </Button>
      }
    >
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-100 bg-ink-50/50 p-4">
          <div className="flex items-center gap-3">
            <Avatar nombres={consulta.paciente.split(' ')[0]} apellidos={consulta.paciente.split(' ').slice(-1)[0]} size="lg" />
            <div>
              <p className="text-[14px] font-semibold text-ink-900">{consulta.paciente}</p>
              <p className="text-[11.5px] text-ink-500">
                {consulta.tipo_documento} {consulta.numero_documento} · {consulta.edad} años · {consulta.codigo_nuhc}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <SeguroBadge tipo={consulta.tipo_seguro} />
            <Badge tone="brand">Cita #{consulta.id_cita}</Badge>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 rounded-xl border border-ink-100 p-4 sm:grid-cols-3">
          <KeyValue label="Médico tratante" value={consulta.medico} />
          <KeyValue label="Especialidad" value={consulta.nombre_especialidad} />
          <KeyValue label="Consultorio" value={consulta.numero_consultorio} />
          <KeyValue label="Establecimiento" value={consulta.nombre_establecimiento} />
          <KeyValue label="Fecha de consulta" value={formatDateTime(consulta.fecha_consulta)} />
          <KeyValue label="Historia clínica" value={consulta.codigo_nuhc} />
        </dl>

        <div className="rounded-xl border border-ink-100 p-4">
          <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold tracking-wide text-ink-500 uppercase">
            <Stethoscope className="h-3.5 w-3.5" />
            Diagnósticos
          </p>
          {consulta.diagnosticos.length ? (
            <ul className="space-y-2">
              {consulta.diagnosticos.map((diag) => (
                <li key={diag.id_diagnostico} className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-brand-800 ring-1 ring-brand-100 ring-inset">
                    {diag.codigo_cie}
                  </span>
                  <span className="flex-1 text-[12px] text-ink-700">{diag.descripcion_cie}</span>
                  <Badge tone={diag.tipo_diagnostico === 'Definitivo' ? 'emerald' : 'amber'}>
                    {diag.tipo_diagnostico}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[11.5px] text-ink-400">Sin diagnósticos registrados.</p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-ink-100 p-4">
            <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold tracking-wide text-ink-500 uppercase">
              <FileText className="h-3.5 w-3.5" />
              Plan de tratamiento
            </p>
            <p className="text-[12px] leading-relaxed whitespace-pre-line text-ink-700">
              {consulta.plan_tratamiento ?? 'No registrado'}
            </p>
          </div>
          <div className="rounded-xl border border-ink-100 p-4">
            <p className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold tracking-wide text-ink-500 uppercase">
              <Pill className="h-3.5 w-3.5" />
              Receta médica
            </p>
            <p className="text-[12px] leading-relaxed whitespace-pre-line text-ink-700">
              {consulta.receta_medica ?? 'No se emitió receta.'}
            </p>
          </div>
        </div>

        {consulta.referencia && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wide text-amber-800 uppercase">
                <Share2 className="h-3.5 w-3.5" />
                Referencia médica #{consulta.referencia.id_referencia}
              </p>
              <ReferenciaBadge estado={consulta.referencia.estado_referencia} />
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-amber-900">{consulta.referencia.justificacion_clinica}</p>
            <p className="mt-1.5 text-[10.5px] text-amber-700">
              Emitida el {formatDateTime(consulta.referencia.fecha_emision)}
            </p>
          </div>
        )}
      </div>
    </Modal>
  )
}
