import { useState } from 'react'
import {
  Ban,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  FilterX,
  MapPin,
  Plus,
  Stethoscope,
  UserRound,
} from 'lucide-react'
import { api } from '../data/mockApi'
import { useAsync } from '../lib/useAsync'
import { useDebounced } from '../lib/useDebounced'
import { useApp } from '../store/useApp'
import { PageHeader, Avatar, ErrorState, KeyValue } from '../components/ui/Feedback'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { DataTable } from '../components/ui/DataTable'
import { Modal } from '../components/ui/Modal'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { SearchInput, Select } from '../components/ui/Field'
import { BookingModal } from '../components/BookingModal'
import {
  EstadoCitaBadge,
  PrioridadBadge,
  SeguroBadge,
} from '../components/StatusPills'
import {
  addDaysISO,
  dayNumber,
  formatDate,
  formatDateLong,
  formatDateTime,
  formatTime,
  monthShort,
  todayISO,
  weekdayShort,
} from '../lib/format'

const DIAS = Array.from({ length: 7 }, (_, index) => addDaysISO(index))

export function Citas({ navigate }) {
  const { catalogos, toast, refresh, revision } = useApp()
  const [fecha, setFecha] = useState(todayISO())
  const [estado, setEstado] = useState('Todos')
  const [especialidad, setEspecialidad] = useState('Todas')
  const [query, setQuery] = useState('')
  const busqueda = useDebounced(query)
  const [bookingOpen, setBookingOpen] = useState(false)
  const [detail, setDetail] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelPenalizada, setCancelPenalizada] = useState(false)
  const [workingId, setWorkingId] = useState(null)

  const { data, loading, error, refetch } = useAsync(
    () => api.getCitas({ fecha, estado, id_especialidad: especialidad, q: busqueda }),
    [fecha, estado, especialidad, busqueda, revision],
  )

  const citas = data ?? []
  const enEspera = citas.filter((c) => c.estado_cita === 'En Triaje').length

  const minutosHastaCita = (cita) => {
    if (!cita?.fecha_programacion) return null
    const target = new Date(`${cita.fecha_programacion}T${cita.hora_cita}`)
    return (target.getTime() - Date.now()) / 60000
  }

  const abrirCancelacion = (cita) => {
    setCancelPenalizada(minutosHastaCita(cita) < 1440)
    setCancelTarget(cita)
  }

  const cambiarEstado = async (cita, nuevoEstado) => {
    setWorkingId(cita.id_cita)
    try {
      const result = await api.updateCitaEstado(cita.id_cita, nuevoEstado)
      if (nuevoEstado === 'Confirmada') {
        toast.success(`Cita #${cita.id_cita} confirmada`, `${cita.paciente} · ${formatTime(cita.hora_cita)}`)
      } else if (nuevoEstado === 'Cancelada') {
        if (result.penalizacion) {
          toast.warning(
            `Cita #${cita.id_cita} cancelada con penalización`,
            'Cancelación con menos de 24 h: se registró la infracción y el bloqueo de 15 días (RN-11).',
          )
        } else {
          toast.success(`Cita #${cita.id_cita} cancelada`, 'El cupo quedó liberado sin penalización (RN-10).')
        }
      } else {
        toast.success(`Cita #${cita.id_cita} actualizada`, `Nuevo estado: ${nuevoEstado}`)
      }
      refresh()
      refetch()
      setDetail(null)
      setCancelTarget(null)
    } catch (err) {
      toast.error('No se pudo actualizar la cita', err.message)
    } finally {
      setWorkingId(null)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Agenda asistencial"
        title="Gestión de citas"
        description="Reserva, confirma y cancela citas respetando las reglas de antiduplicidad, solapamiento y disponibilidad de cupos."
        actions={
          <Button size="sm" icon={Plus} onClick={() => setBookingOpen(true)}>
            Nueva cita
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-ink-100 p-3">
          {DIAS.map((dia) => {
            const active = dia === fecha
            return (
              <button
                key={dia}
                type="button"
                onClick={() => setFecha(dia)}
                className={`focus-ring flex min-w-[72px] flex-col items-center rounded-xl border px-2 py-2 transition ${
                  active
                    ? 'border-brand-600 bg-brand-700 text-white shadow-sm shadow-brand-900/20'
                    : 'border-ink-100 bg-white text-ink-500 hover:border-ink-200 hover:bg-ink-50'
                }`}
              >
                <span className={`text-[9.5px] font-bold tracking-[0.08em] uppercase ${active ? 'text-brand-100' : 'text-ink-400'}`}>
                  {dia === todayISO() ? 'Hoy' : weekdayShort(dia)}
                </span>
                <span className="mt-0.5 font-display text-[17px] leading-none font-extrabold">{dayNumber(dia)}</span>
                <span className={`mt-0.5 text-[9px] uppercase ${active ? 'text-brand-200' : 'text-ink-400'}`}>
                  {monthShort(dia)}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
          <div className="lg:w-80">
            <SearchInput
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar paciente, médico o documento…"
            />
          </div>
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <Select
              value={estado}
              onChange={(event) => setEstado(event.target.value)}
              className="w-full sm:w-[180px]"
              aria-label="Filtrar por estado"
            >
              <option value="Todos">Todos los estados</option>
              {['Reservada', 'Confirmada', 'En Triaje', 'Atendida', 'Cancelada', 'Inasistencia'].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <Select
              value={especialidad}
              onChange={(event) => setEspecialidad(event.target.value)}
              className="w-full sm:w-[220px]"
              aria-label="Filtrar por especialidad"
            >
              <option value="Todas">Todas las especialidades</option>
              {(catalogos?.especialidades ?? []).map((item) => (
                <option key={item.id_especialidad} value={item.id_especialidad}>
                  {item.nombre_especialidad}
                </option>
              ))}
            </Select>
            {(query || estado !== 'Todos' || especialidad !== 'Todas') && (
              <Button
                variant="ghost"
                size="sm"
                icon={FilterX}
                onClick={() => {
                  setQuery('')
                  setEstado('Todos')
                  setEspecialidad('Todas')
                }}
              >
                Limpiar
              </Button>
            )}
            <div className="ml-auto flex items-center gap-2 text-[11.5px] text-ink-400">
              <span className="font-semibold text-ink-700">{citas.length}</span> citas
              {enEspera > 0 && (
                <>
                  <span className="text-ink-200">|</span>
                  <span className="font-semibold text-amber-700">{enEspera}</span> en espera
                </>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card className="mt-4 overflow-hidden">
        {error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : (
          <DataTable
            loading={loading}
            rows={citas}
            getRowId={(row) => row.id_cita}
            onRowClick={(row) => setDetail(row)}
            emptyTitle="No hay citas para esta fecha"
            emptyDescription="Cambia la fecha o los filtros, o registra una nueva reserva."
            emptyAction={
              <Button size="sm" icon={Plus} onClick={() => setBookingOpen(true)}>
                Nueva cita
              </Button>
            }
            columns={[
              {
                key: 'hora_cita',
                header: 'Hora',
                width: '96px',
                render: (row) => (
                  <div>
                    <p className="font-display text-[13.5px] font-bold tabular-nums text-ink-900">
                      {formatTime(row.hora_cita)}
                    </p>
                    <p className="text-[10px] text-ink-400">{row.turno}</p>
                  </div>
                ),
              },
              {
                key: 'paciente',
                header: 'Paciente',
                render: (row) => (
                  <div className="flex items-center gap-2.5">
                    <Avatar nombres={row.nombres} apellidos={row.apellidos} size="sm" />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate text-[12.5px] font-semibold text-ink-900">
                        {row.paciente}
                        {row.esta_bloqueado && (
                          <span className="rounded bg-rose-50 px-1 py-px text-[9px] font-bold text-rose-600">BLOQ.</span>
                        )}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-ink-400">
                        {row.tipo_documento} {row.numero_documento}
                        <SeguroBadge tipo={row.tipo_seguro} />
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
                key: 'numero_consultorio',
                header: 'Consultorio',
                render: (row) => (
                  <div className="flex items-center gap-1.5 text-[11.5px] text-ink-500">
                    <MapPin className="h-3.5 w-3.5 text-ink-300" />
                    <span className="font-semibold text-ink-700">{row.numero_consultorio}</span>
                  </div>
                ),
              },
              {
                key: 'canal_origen',
                header: 'Canal',
                render: (row) => <span className="text-[11.5px] text-ink-500">{row.canal_origen}</span>,
              },
              {
                key: 'estado_cita',
                header: 'Estado',
                render: (row) => (
                  <div className="flex flex-col items-start gap-1">
                    <EstadoCitaBadge estado={row.estado_cita} />
                    {row.nivel_prioridad && <PrioridadBadge prioridad={row.nivel_prioridad} />}
                  </div>
                ),
              },
              {
                key: 'acciones',
                header: '',
                align: 'right',
                render: (row) => (
                  <div
                    className="flex items-center justify-end gap-1"
                    onClick={(event) => event.stopPropagation()}
                  >
                    {row.estado_cita === 'Reservada' && (
                      <IconAction
                        icon={CheckCircle2}
                        title="Confirmar cita"
                        onClick={() => cambiarEstado(row, 'Confirmada')}
                        disabled={workingId === row.id_cita}
                      />
                    )}
                    {['Reservada', 'Confirmada'].includes(row.estado_cita) && (
                      <IconAction
                        icon={Ban}
                        title="Cancelar cita"
                        tone="danger"
                        onClick={() => abrirCancelacion(row)}
                        disabled={workingId === row.id_cita}
                      />
                    )}
                    {row.estado_cita === 'En Triaje' && (
                      <IconAction
                        icon={Stethoscope}
                        title="Atender en consulta"
                        onClick={() => navigate('consultas')}
                      />
                    )}
                    <ChevronRight className="h-4 w-4 text-ink-300" />
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        onCreated={(cita) => {
          setFecha(cita.fecha_programacion)
          refetch()
        }}
      />

      <CitaDetalle
        cita={detail}
        onClose={() => setDetail(null)}
        onConfirm={(cita) => cambiarEstado(cita, 'Confirmada')}
        onCancel={(cita) => {
          setDetail(null)
          abrirCancelacion(cita)
        }}
        onAtender={() => {
          setDetail(null)
          navigate('consultas')
        }}
        working={workingId === detail?.id_cita}
      />

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => cambiarEstado(cancelTarget, 'Cancelada')}
        title="Cancelar cita médica"
        icon={Ban}
        confirmLabel="Sí, cancelar cita"
        loading={workingId === cancelTarget?.id_cita}
        description={
          cancelTarget ? (
            <div className="space-y-3">
              <p>
                Vas a cancelar la cita <strong>#{cancelTarget.id_cita}</strong> de{' '}
                <strong>{cancelTarget.paciente}</strong> para el{' '}
                <strong>{formatDate(cancelTarget.fecha_programacion)}</strong> a las{' '}
                <strong>{formatTime(cancelTarget.hora_cita)}</strong>.
              </p>
              {cancelPenalizada ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[12px] text-amber-800">
                  <p className="font-semibold">Cancelación tardía (RN-11)</p>
                  <p className="mt-1 leading-relaxed">
                    Faltan menos de 24 horas para la cita. Se registrará una infracción y el paciente quedará
                    bloqueado por 15 días para reservas web y call center.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[12px] text-emerald-800">
                  <p className="font-semibold">Cancelación sin penalización (RN-10)</p>
                  <p className="mt-1 leading-relaxed">
                    Faltan 24 horas o más. El cupo quedará liberado para otro paciente.
                  </p>
                </div>
              )}
            </div>
          ) : null
        }
      />
    </>
  )
}

function IconAction({ icon: Icon, title, onClick, tone = 'default', disabled = false }) {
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

function CitaDetalle({ cita, onClose, onConfirm, onCancel, onAtender, working }) {
  if (!cita) return null
  return (
    <Modal
      open={Boolean(cita)}
      onClose={onClose}
      size="lg"
      icon={CalendarDays}
      title={`Cita #${cita.id_cita}`}
      subtitle={`${formatDateLong(cita.fecha_programacion)} · ${formatTime(cita.hora_cita)}`}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cerrar
          </Button>
          {cita.estado_cita === 'Reservada' && (
            <Button size="sm" icon={CheckCircle2} onClick={() => onConfirm(cita)} loading={working}>
              Confirmar
            </Button>
          )}
          {cita.estado_cita === 'En Triaje' && (
            <Button size="sm" icon={Stethoscope} onClick={onAtender}>
              Registrar atención
            </Button>
          )}
          {['Reservada', 'Confirmada'].includes(cita.estado_cita) && (
            <Button variant="dangerSoft" size="sm" icon={Ban} onClick={() => onCancel(cita)}>
              Cancelar cita
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-100 bg-ink-50/50 p-4">
          <div className="flex items-center gap-3">
            <Avatar nombres={cita.nombres} apellidos={cita.apellidos} size="lg" />
            <div>
              <p className="text-[14px] font-semibold text-ink-900">{cita.paciente}</p>
              <p className="text-[11.5px] text-ink-500">
                {cita.tipo_documento} {cita.numero_documento} · {cita.edad} años · {cita.codigo_nuhc}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <SeguroBadge tipo={cita.tipo_seguro} />
            <EstadoCitaBadge estado={cita.estado_cita} />
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 rounded-xl border border-ink-100 p-4 sm:grid-cols-3">
          <KeyValue label="Especialidad" value={cita.nombre_especialidad} />
          <KeyValue label="Médico" value={cita.medico} />
          <KeyValue label="Colegiatura" value={`CMP ${cita.colegiatura_cmp}`} />
          <KeyValue label="Consultorio" value={`${cita.numero_consultorio} · ${cita.piso_sector}`} />
          <KeyValue label="Establecimiento" value={cita.nombre_establecimiento} />
          <KeyValue label="Canal de origen" value={cita.canal_origen} />
          <KeyValue label="Turno" value={`${cita.turno} (${formatTime(cita.hora_inicio)}–${formatTime(cita.hora_fin)})`} />
          <KeyValue label="Reservada el" value={formatDateTime(cita.fecha_reserva)} />
          <KeyValue label="Prioridad de triaje" value={cita.nivel_prioridad ? <PrioridadBadge prioridad={cita.nivel_prioridad} /> : 'Sin triaje'} />
        </dl>

        {cita.esta_bloqueado && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[12px] text-rose-700">
            <UserRound className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              El paciente mantiene un bloqueo activo hasta{' '}
              <strong>{formatDateTime(cita.bloqueado_hasta)}</strong>. Las reservas web y call center están
              restringidas (RN-13).
            </p>
          </div>
        )}

        <div className="flex items-center gap-2 text-[11.5px] text-ink-400">
          <Clock className="h-3.5 w-3.5" />
          Bloque de {cita.duracion_bloque_min} minutos · {cita.turno}
        </div>
      </div>
    </Modal>
  )
}
