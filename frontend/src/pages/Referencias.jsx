import { useState } from 'react'
import {
  ArrowRight,
  Building2,
  Check,
  CheckCheck,
  Clock,
  Share2,
  X,
} from 'lucide-react'
import { api } from '../data/mockApi'
import { useAsync } from '../lib/useAsync'
import { useApp } from '../store/useApp'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { DataTable } from '../components/ui/DataTable'
import { Modal } from '../components/ui/Modal'
import { SearchInput } from '../components/ui/Field'
import { Avatar, ErrorState, KeyValue, PageHeader, StatCard, Tabs } from '../components/ui/Feedback'
import { Badge } from '../components/ui/Badge'
import { ReferenciaBadge } from '../components/StatusPills'
import { formatDate, formatDateTime, todayISO } from '../lib/format'

const ESTADOS = ['Solicitada', 'Aceptada', 'Rechazada', 'Completada']

export function Referencias() {
  const { toast, refresh, revision } = useApp()
  const [tab, setTab] = useState('Todas')
  const [query, setQuery] = useState('')
  const [detail, setDetail] = useState(null)
  const [workingId, setWorkingId] = useState(null)

  const { data, loading, error, refetch } = useAsync(() => api.getReferencias(), [revision])
  const referencias = data ?? []

  const filtradas = referencias
    .filter((ref) => (tab === 'Todas' ? true : ref.estado_referencia === tab))
    .filter((ref) =>
      query.trim()
        ? `${ref.paciente} ${ref.numero_documento} ${ref.establecimiento_destino} ${ref.nombre_especialidad}`
            .toLowerCase()
            .includes(query.toLowerCase())
        : true,
    )

  const counts = ESTADOS.reduce(
    (acc, estado) => ({ ...acc, [estado]: referencias.filter((ref) => ref.estado_referencia === estado).length }),
    {},
  )

  const cambiarEstado = async (referencia, estado) => {
    setWorkingId(referencia.id_referencia)
    try {
      await api.updateReferenciaEstado(referencia.id_referencia, estado)
      const mensajes = {
        Aceptada: 'Referencia aceptada por el establecimiento destino.',
        Rechazada: 'Referencia rechazada. El caso vuelve al establecimiento de origen.',
        Completada: 'Referencia completada y cerrada.',
      }
      toast.success(`Referencia #${referencia.id_referencia} · ${estado}`, mensajes[estado])
      refresh()
      refetch()
      setDetail(null)
    } catch (err) {
      toast.error('No se pudo actualizar la referencia', err.message)
    } finally {
      setWorkingId(null)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Continuidad asistencial"
        title="Referencias médicas"
        description="Gestiona las solicitudes de traslado entre establecimientos de la red y su trazabilidad."
        actions={
          <Badge tone="amber" dot>
            {counts.Solicitada} por gestionar
          </Badge>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Referencias totales" value={referencias.length} icon={Share2} tone="brand" loading={loading} />
        <StatCard label="Solicitadas" value={counts.Solicitada} icon={Clock} tone="amber" loading={loading} hint="Pendientes de aceptación" />
        <StatCard label="Aceptadas" value={counts.Aceptada} icon={Check} tone="sky" loading={loading} hint="En proceso de traslado" />
        <StatCard label="Completadas" value={counts.Completada} icon={CheckCheck} tone="emerald" loading={loading} hint="Atención cerrada en destino" />
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 lg:flex-row lg:items-center">
          <Tabs
            active={tab}
            onChange={setTab}
            tabs={[
              { id: 'Todas', label: 'Todas', count: referencias.length },
              ...ESTADOS.map((estado) => ({ id: estado, label: estado, count: counts[estado] })),
            ]}
          />
          <div className="lg:ml-auto lg:w-80">
            <SearchInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar paciente o establecimiento…"
            />
          </div>
        </div>

        {error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : (
          <DataTable
            loading={loading}
            rows={filtradas}
            getRowId={(row) => row.id_referencia}
            onRowClick={(row) => setDetail(row)}
            emptyTitle="Sin referencias"
            emptyDescription="No hay referencias que coincidan con el estado o la búsqueda."
            columns={[
              {
                key: 'paciente',
                header: 'Paciente',
                render: (row) => (
                  <div className="flex items-center gap-2.5">
                    <Avatar nombres={row.paciente.split(' ')[0]} apellidos={row.paciente.split(' ').slice(-1)[0]} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-ink-900">{row.paciente}</p>
                      <p className="mt-0.5 text-[10.5px] text-ink-400">
                        {row.numero_documento} · {row.edad} años
                      </p>
                    </div>
                  </div>
                ),
              },
              {
                key: 'ruta',
                header: 'Ruta de referencia',
                render: (row) => (
                  <div className="flex max-w-[330px] items-center gap-2">
                    <span className="min-w-0 flex-1 truncate text-[11px] text-ink-500" title={row.establecimiento_origen}>
                      {row.establecimiento_origen}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-brand-500" />
                    <span className="min-w-0 flex-1 truncate text-[11px] font-semibold text-ink-800" title={row.establecimiento_destino}>
                      {row.establecimiento_destino}
                    </span>
                  </div>
                ),
              },
              {
                key: 'nombre_especialidad',
                header: 'Especialidad',
                render: (row) => (
                  <div>
                    <p className="text-[12px] text-ink-700">{row.nombre_especialidad}</p>
                    <p className="text-[10.5px] text-ink-400">{row.medico}</p>
                  </div>
                ),
              },
              {
                key: 'fecha_emision',
                header: 'Emisión',
                render: (row) => (
                  <div>
                    <p className="text-[12px] font-medium text-ink-700">{formatDate(row.fecha_emision)}</p>
                    <p className="text-[10.5px] text-ink-400">{String(row.fecha_emision).slice(11, 16)}</p>
                  </div>
                ),
              },
              {
                key: 'estado_referencia',
                header: 'Estado',
                render: (row) => <ReferenciaBadge estado={row.estado_referencia} />,
              },
              {
                key: 'acciones',
                header: '',
                align: 'right',
                render: (row) => (
                  <div className="flex items-center justify-end gap-1" onClick={(event) => event.stopPropagation()}>
                    {row.estado_referencia === 'Solicitada' && (
                      <>
                        <IconAction
                          icon={Check}
                          title="Aceptar referencia"
                          onClick={() => cambiarEstado(row, 'Aceptada')}
                          disabled={workingId === row.id_referencia}
                        />
                        <IconAction
                          icon={X}
                          title="Rechazar referencia"
                          tone="danger"
                          onClick={() => cambiarEstado(row, 'Rechazada')}
                          disabled={workingId === row.id_referencia}
                        />
                      </>
                    )}
                    {row.estado_referencia === 'Aceptada' && (
                      <IconAction
                        icon={CheckCheck}
                        title="Marcar como completada"
                        onClick={() => cambiarEstado(row, 'Completada')}
                        disabled={workingId === row.id_referencia}
                      />
                    )}
                    {(row.estado_referencia === 'Rechazada' || row.estado_referencia === 'Completada') && (
                      <span className="text-[11px] text-ink-300">Cerrada</span>
                    )}
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>

      <ReferenciaDetalle
        referencia={detail}
        onClose={() => setDetail(null)}
        onCambiarEstado={cambiarEstado}
        workingId={workingId}
      />
    </>
  )
}

function IconAction({ icon: Icon, title, onClick, tone = 'default', disabled }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={`focus-ring flex h-7 w-7 items-center justify-center rounded-lg border transition disabled:opacity-40 ${
        tone === 'danger'
          ? 'border-rose-100 bg-rose-50 text-rose-600 hover:bg-rose-100'
          : 'border-ink-200 bg-white text-ink-500 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700'
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  )
}

function ReferenciaDetalle({ referencia, onClose, onCambiarEstado, workingId }) {
  if (!referencia) return null
  return (
    <Modal
      open={Boolean(referencia)}
      onClose={onClose}
      size="lg"
      icon={Share2}
      title={`Referencia #${referencia.id_referencia}`}
      subtitle={`Emitida el ${formatDateTime(referencia.fecha_emision)}`}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cerrar
          </Button>
          {referencia.estado_referencia === 'Solicitada' && (
            <>
              <Button
                variant="dangerSoft"
                size="sm"
                icon={X}
                loading={workingId === referencia.id_referencia}
                onClick={() => onCambiarEstado(referencia, 'Rechazada')}
              >
                Rechazar
              </Button>
              <Button
                size="sm"
                icon={Check}
                loading={workingId === referencia.id_referencia}
                onClick={() => onCambiarEstado(referencia, 'Aceptada')}
              >
                Aceptar
              </Button>
            </>
          )}
          {referencia.estado_referencia === 'Aceptada' && (
            <Button
              size="sm"
              icon={CheckCheck}
              loading={workingId === referencia.id_referencia}
              onClick={() => onCambiarEstado(referencia, 'Completada')}
            >
              Marcar completada
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-100 bg-ink-50/50 p-4">
          <div className="flex items-center gap-3">
            <Avatar nombres={referencia.paciente.split(' ')[0]} apellidos={referencia.paciente.split(' ').slice(-1)[0]} size="lg" />
            <div>
              <p className="text-[14px] font-semibold text-ink-900">{referencia.paciente}</p>
              <p className="text-[11.5px] text-ink-500">
                {referencia.numero_documento} · {referencia.edad} años · {referencia.nombre_especialidad}
              </p>
            </div>
          </div>
          <ReferenciaBadge estado={referencia.estado_referencia} />
        </div>

        <div className="rounded-xl border border-ink-100 p-4">
          <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
            <div>
              <p className="text-[9.5px] font-bold tracking-wide text-ink-400 uppercase">Establecimiento origen</p>
              <p className="mt-1 flex items-start gap-1.5 text-[12px] font-medium text-ink-800">
                <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300" />
                {referencia.establecimiento_origen}
              </p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center justify-self-start rounded-full bg-brand-50 text-brand-600 sm:justify-self-center">
              <ArrowRight className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[9.5px] font-bold tracking-wide text-ink-400 uppercase">Establecimiento destino</p>
              <p className="mt-1 flex items-start gap-1.5 text-[12px] font-medium text-ink-800">
                <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-500" />
                {referencia.establecimiento_destino}
              </p>
              {referencia.nivel_destino && (
                <p className="mt-0.5 text-[10.5px] text-ink-400">Nivel de atención {referencia.nivel_destino}</p>
              )}
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 rounded-xl border border-ink-100 p-4 sm:grid-cols-3">
          <KeyValue label="Médico solicitante" value={referencia.medico} />
          <KeyValue label="Especialidad" value={referencia.nombre_especialidad} />
          <KeyValue label="Estado" value={<ReferenciaBadge estado={referencia.estado_referencia} />} />
        </dl>

        <div className="rounded-xl border border-ink-100 p-4">
          <p className="mb-1.5 text-[10.5px] font-bold tracking-wide text-ink-500 uppercase">Justificación clínica</p>
          <p className="text-[12px] leading-relaxed text-ink-700">{referencia.justificacion_clinica}</p>
        </div>

        {referencia.diagnosticos?.length > 0 && (
          <div className="rounded-xl border border-ink-100 p-4">
            <p className="mb-2 text-[10.5px] font-bold tracking-wide text-ink-500 uppercase">Diagnósticos asociados</p>
            <ul className="space-y-1.5">
              {referencia.diagnosticos.map((diag) => (
                <li key={diag.id_diagnostico} className="flex flex-wrap items-center gap-2 text-[12px]">
                  <span className="rounded bg-brand-50 px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-brand-800">
                    {diag.codigo_cie}
                  </span>
                  <span className="text-ink-700">{diag.descripcion_cie}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="text-[10.5px] text-ink-400">
          Fecha de referencia: {formatDate(referencia.fecha_emision)} · hoy es {formatDate(todayISO())}
        </p>
      </div>
    </Modal>
  )
}
