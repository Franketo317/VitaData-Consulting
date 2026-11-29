import { useEffect, useState } from 'react'
import {
  CalendarDays,
  FileText,
  History,
  Lock,
  MapPin,
  Phone,
  Stethoscope,
  UserRound,
} from 'lucide-react'
import { api } from '../data/mockApi'
import { useAsync } from '../lib/useAsync'
import { useApp } from '../store/useApp'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { Avatar, KeyValue, LoadingBlock, Tabs } from './ui/Feedback'
import { EstadoCitaBadge, EstadoHistoriaBadge, InfraccionBadge, PrioridadBadge, SeguroBadge } from './StatusPills'
import { formatDate, formatDateTime, formatTime } from '../lib/format'

export function PacienteDetalle({ idPaciente, onClose, onAgendar }) {
  const { revision } = useApp()
  const [tab, setTab] = useState('resumen')
  const { data, loading, error } = useAsync(
    () => (idPaciente ? api.getPacienteDetalle(idPaciente) : Promise.resolve(null)),
    [idPaciente, revision],
  )

  useEffect(() => {
    if (idPaciente) setTab('resumen')
  }, [idPaciente])

  const paciente = data?.paciente

  return (
    <Modal
      open={Boolean(idPaciente)}
      onClose={onClose}
      size="lg"
      icon={UserRound}
      title={paciente?.paciente ?? 'Ficha del paciente'}
      subtitle={paciente ? `${paciente.tipo_documento} ${paciente.numero_documento} · ${paciente.codigo_nuhc}` : 'Cargando historia clínica…'}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cerrar
          </Button>
          <Button size="sm" icon={CalendarDays} onClick={() => onAgendar?.(paciente)}>
            Agendar cita
          </Button>
        </>
      }
    >
      {loading && <LoadingBlock label="Cargando historia clínica…" />}

      {!loading && error && (
        <div className="p-6 text-center text-sm text-rose-600">{error.message}</div>
      )}

      {!loading && paciente && (
        <div>
          <div className="flex flex-wrap items-center gap-4 border-b border-ink-100 bg-gradient-to-br from-brand-50/80 to-white px-5 py-4 sm:px-6">
            <Avatar nombres={paciente.nombres} apellidos={paciente.apellidos} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-[16px] font-bold tracking-tight text-ink-950">{paciente.paciente}</p>
              <p className="mt-0.5 text-[11.5px] text-ink-500">
                {paciente.edad} años · {paciente.tipo_seguro} · Historia {paciente.codigo_nuhc}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <SeguroBadge tipo={paciente.tipo_seguro} />
              <EstadoHistoriaBadge estado={paciente.estado_historia} />
              {paciente.esta_bloqueado ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200 ring-inset">
                  <Lock className="h-3 w-3" />
                  Bloqueado
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200 ring-inset">
                  Habilitado
                </span>
              )}
            </div>
          </div>

          {paciente.esta_bloqueado && (
            <div className="mx-5 mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[12px] text-rose-700 sm:mx-6">
              <p className="font-semibold">Bloqueo vigente hasta {formatDateTime(paciente.bloqueado_hasta)}</p>
              <p className="mt-0.5 leading-relaxed">
                No puede reservar por web ni call center. Solo se admiten reservas presenciales en ventanilla (RN-13).
              </p>
            </div>
          )}

          <div className="px-5 pt-4 sm:px-6">
            <Tabs
              active={tab}
              onChange={setTab}
              tabs={[
                { id: 'resumen', label: 'Resumen' },
                { id: 'citas', label: 'Citas', count: data.citas.length },
                { id: 'consultas', label: 'Consultas', count: data.consultas.length },
              ]}
            />
          </div>

          <div className="p-5 sm:p-6">
            {tab === 'resumen' && (
              <div className="space-y-5">
                <dl className="grid grid-cols-2 gap-4 rounded-xl border border-ink-100 p-4 sm:grid-cols-3">
                  <KeyValue label="Documento" value={`${paciente.tipo_documento} ${paciente.numero_documento}`} />
                  <KeyValue label="Fecha de nacimiento" value={formatDate(paciente.fecha_nacimiento)} />
                  <KeyValue label="Edad" value={`${paciente.edad} años`} />
                  <KeyValue label="Código NUHC" value={paciente.codigo_nuhc} />
                  <KeyValue label="Apertura de historia" value={formatDate(paciente.fecha_apertura)} />
                  <KeyValue label="Citas registradas" value={paciente.total_citas} />
                  <div className="col-span-2 sm:col-span-3">
                    <dt className="text-[10.5px] font-semibold tracking-[0.06em] text-ink-400 uppercase">Dirección</dt>
                    <dd className="mt-0.5 flex items-start gap-1.5 text-[13px] font-medium text-ink-800">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300" />
                      {paciente.direccion}
                    </dd>
                  </div>
                </dl>

                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-ink-500 uppercase">
                    <History className="h-3.5 w-3.5" />
                    Última cita
                  </p>
                  {paciente.ultima_cita ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink-100 bg-ink-50/40 px-3.5 py-3">
                      <div>
                        <p className="text-[12.5px] font-semibold text-ink-800">
                          {paciente.ultima_cita.nombre_especialidad} · {paciente.ultima_cita.medico}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-400">
                          {formatDate(paciente.ultima_cita.fecha_programacion)} ·{' '}
                          {formatTime(paciente.ultima_cita.hora_cita)}
                        </p>
                      </div>
                      <EstadoCitaBadge estado={paciente.ultima_cita.estado_cita} />
                    </div>
                  ) : (
                    <p className="rounded-xl border border-dashed border-ink-200 px-3.5 py-4 text-center text-[11.5px] text-ink-400">
                      El paciente aún no tiene citas registradas.
                    </p>
                  )}
                </div>

                {data.infracciones.length > 0 && (
                  <div>
                    <p className="mb-2 text-[11px] font-bold tracking-wide text-ink-500 uppercase">
                      Infracciones ({data.infracciones.length})
                    </p>
                    <ul className="space-y-2">
                      {data.infracciones.map((item) => (
                        <li
                          key={item.id_infraccion}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink-100 px-3.5 py-2.5"
                        >
                          <div className="flex items-center gap-2">
                            <InfraccionBadge tipo={item.tipo_infraccion} />
                            <span className="text-[11px] text-ink-400">{formatDateTime(item.fecha_infraccion)}</span>
                          </div>
                          <span className="text-[11px] font-medium text-ink-500">{item.dias_bloqueo} días de bloqueo</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {tab === 'citas' && (
              <div>
                {data.citas.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-ink-200 py-10 text-center text-xs text-ink-400">
                    Sin citas registradas.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {data.citas.map((cita) => (
                      <li
                        key={cita.id_cita}
                        className="flex flex-wrap items-center gap-3 rounded-xl border border-ink-100 p-3"
                      >
                        <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg bg-brand-50 text-brand-800">
                          <span className="font-display text-[13px] leading-none font-bold">
                            {Number(String(cita.fecha_programacion).slice(8, 10))}
                          </span>
                          <span className="mt-0.5 text-[8.5px] font-semibold uppercase">
                            {formatDate(cita.fecha_programacion).split(' ')[1]}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12.5px] font-semibold text-ink-800">
                            {cita.nombre_especialidad}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-ink-400">
                            {cita.medico} · {formatTime(cita.hora_cita)} · C{cita.numero_consultorio}
                          </p>
                        </div>
                        {cita.nivel_prioridad && <PrioridadBadge prioridad={cita.nivel_prioridad} />}
                        <EstadoCitaBadge estado={cita.estado_cita} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'consultas' && (
              <div>
                {data.consultas.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-ink-200 py-10 text-center text-xs text-ink-400">
                    Sin consultas médicas registradas.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {data.consultas.map((consulta) => (
                      <li key={consulta.id_consulta} className="rounded-xl border border-ink-100 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink-100 text-ink-500">
                              <FileText className="h-3.5 w-3.5" />
                            </span>
                            <div>
                              <p className="text-[12px] font-semibold text-ink-800">
                                {consulta.nombre_especialidad}
                              </p>
                              <p className="text-[10.5px] text-ink-400">
                                {formatDateTime(consulta.fecha_consulta)} · {consulta.medico}
                              </p>
                            </div>
                          </div>
                          <span className="text-[10.5px] font-medium text-ink-400">
                            Consulta #{consulta.id_consulta}
                          </span>
                        </div>

                        {consulta.diagnosticos.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {consulta.diagnosticos.map((diag) => (
                              <span
                                key={diag.id_diagnostico}
                                className="inline-flex items-center gap-1 rounded-md bg-ink-50 px-1.5 py-0.5 text-[10px] text-ink-600 ring-1 ring-ink-200 ring-inset"
                              >
                                <span className="font-bold text-brand-700">{diag.codigo_cie}</span>
                                {diag.descripcion_cie}
                              </span>
                            ))}
                          </div>
                        )}

                        {consulta.plan_tratamiento && (
                          <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-ink-500">
                            {consulta.plan_tratamiento}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 border-t border-ink-100 px-5 py-3 text-[10.5px] text-ink-400 sm:px-6">
            <Phone className="h-3 w-3" />
            Datos de contacto no registrados en el modelo actual
            <span className="mx-1 text-ink-200">·</span>
            <Stethoscope className="h-3 w-3" />
            {data.citas.length} citas · {data.consultas.length} consultas
          </div>
        </div>
      )}
    </Modal>
  )
}
