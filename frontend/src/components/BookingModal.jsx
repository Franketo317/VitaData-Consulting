import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  CalendarDays,
  Check,
  Clock,
  MapPin,
  Search,
  ShieldAlert,
  Stethoscope,
  UserRound,
} from 'lucide-react'
import { api } from '../data/mockApi'
import { useAsync } from '../lib/useAsync'
import { useApp } from '../store/useApp'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { Field, Input, Select } from './ui/Field'
import { Avatar } from './ui/Feedback'
import { SeguroBadge } from './StatusPills'
import { addDaysISO, formatDate, formatTime, todayISO } from '../lib/format'

const CANALES = ['Web', 'Ventanilla', 'Call Center']

export function BookingModal({ open, onClose, onCreated, initial }) {
  const { catalogos, toast, refresh, revision } = useApp()

  const [idPaciente, setIdPaciente] = useState('')
  const [pacienteQuery, setPacienteQuery] = useState('')
  const [pacienteOpen, setPacienteOpen] = useState(false)
  const [fecha, setFecha] = useState(todayISO())
  const [idEspecialidad, setIdEspecialidad] = useState('')
  const [idProgramacion, setIdProgramacion] = useState('')
  const [horaCita, setHoraCita] = useState('')
  const [canal, setCanal] = useState('Web')
  const [saving, setSaving] = useState(false)
  const [apiError, setApiError] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const pacienteBoxRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setIdPaciente(initial?.id_paciente ? String(initial.id_paciente) : '')
    setPacienteQuery('')
    setFecha(initial?.fecha ?? todayISO())
    setIdEspecialidad(initial?.id_especialidad ? String(initial.id_especialidad) : '')
    setIdProgramacion(initial?.id_programacion ? String(initial.id_programacion) : '')
    setHoraCita(initial?.hora_cita ?? '')
    setCanal('Web')
    setApiError(null)
    setFormErrors({})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!pacienteOpen) return undefined
    const onClick = (event) => {
      if (pacienteBoxRef.current && !pacienteBoxRef.current.contains(event.target)) {
        setPacienteOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [pacienteOpen])

  const programacionesQuery = useAsync(async () => {
    if (!open || !fecha || !idEspecialidad) return []
    return api.getProgramaciones({ fecha, id_especialidad: idEspecialidad })
  }, [open, fecha, idEspecialidad, revision])

  const programaciones = programacionesQuery.data ?? []
  const paciente = catalogos?.pacientes?.find((p) => p.id_paciente === Number(idPaciente))
  const programacion = programaciones.find((p) => p.id_programacion === Number(idProgramacion))
  const pacientesFiltrados = (catalogos?.pacientes ?? [])
    .filter((p) =>
      pacienteQuery.trim()
        ? `${p.paciente} ${p.numero_documento}`.toLowerCase().includes(pacienteQuery.toLowerCase())
        : true,
    )
    .slice(0, 6)

  const bloqueoIncompatible =
    paciente?.esta_bloqueado && ['Web', 'Call Center'].includes(canal)

  const resetCupo = () => {
    setIdProgramacion('')
    setHoraCita('')
    setApiError(null)
  }

  const seleccionarProgramacion = (value) => {
    setIdProgramacion(value)
    setApiError(null)
    const selected = programaciones.find((p) => p.id_programacion === Number(value))
    const libre = selected?.slots?.find((slot) => !slot.ocupado)
    setHoraCita(libre?.hora ?? '')
  }

  const submit = async () => {
    const errors = {}
    if (!idPaciente) errors.id_paciente = 'Selecciona un paciente.'
    if (!idProgramacion) errors.id_programacion = 'Selecciona una programación médica.'
    if (!horaCita) errors.hora_cita = 'Selecciona un bloque horario.'
    setFormErrors(errors)
    if (Object.keys(errors).length) return

    setSaving(true)
    setApiError(null)
    try {
      const cita = await api.createCita({
        id_paciente: Number(idPaciente),
        id_programacion: Number(idProgramacion),
        hora_cita: horaCita,
        canal_origen: canal,
      })
      toast.success(
        `Cita #${cita.id_cita} reservada`,
        `${cita.paciente} · ${formatDate(cita.fecha_programacion)} ${formatTime(cita.hora_cita)} · ${cita.nombre_especialidad}`,
      )
      refresh()
      onCreated?.(cita)
      onClose()
    } catch (error) {
      setApiError(error)
      toast.error('No se pudo reservar la cita', error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      icon={CalendarDays}
      title="Nueva reserva de cita"
      subtitle="Selecciona paciente, especialidad y bloque horario. Las reglas RN-06 a RN-09 y RN-13 se validan al confirmar."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button size="sm" icon={Check} onClick={submit} loading={saving}>
            Confirmar reserva
          </Button>
        </>
      }
    >
      <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_320px] lg:p-6">
        <div className="space-y-5">
          {/* 1. Paciente */}
          <section>
            <StepTitle number="1" title="Paciente" />
            <div className="relative" ref={pacienteBoxRef}>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  type="text"
                  value={pacienteQuery}
                  onChange={(event) => {
                    setPacienteQuery(event.target.value)
                    setPacienteOpen(true)
                  }}
                  onFocus={() => setPacienteOpen(true)}
                  placeholder="Buscar por nombre o número de documento…"
                  className={`input-base pl-10 ${formErrors.id_paciente ? 'border-rose-300' : ''}`}
                  aria-label="Buscar paciente"
                />
              </div>

              {pacienteOpen && (
                <div className="absolute z-20 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl border border-ink-200 bg-white p-1 shadow-pop animate-pop-in">
                  {pacientesFiltrados.map((item) => (
                    <button
                      key={item.id_paciente}
                      type="button"
                      onClick={() => {
                        setIdPaciente(String(item.id_paciente))
                        setPacienteOpen(false)
                        setPacienteQuery('')
                        setFormErrors((current) => ({ ...current, id_paciente: undefined }))
                        setApiError(null)
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-brand-50"
                    >
                      <Avatar nombres={item.nombres} apellidos={item.apellidos} size="xs" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] font-semibold text-ink-800">
                          {item.paciente}
                        </span>
                        <span className="block text-[10.5px] text-ink-400">
                          {item.tipo_documento} {item.numero_documento} · {item.edad} años
                        </span>
                      </span>
                      <SeguroBadge tipo={item.tipo_seguro} />
                    </button>
                  ))}
                  {!pacientesFiltrados.length && (
                    <p className="px-3 py-6 text-center text-xs text-ink-400">Sin coincidencias.</p>
                  )}
                </div>
              )}
            </div>

            {formErrors.id_paciente && (
              <p className="mt-1.5 text-[11.5px] font-medium text-rose-600">{formErrors.id_paciente}</p>
            )}

            {paciente && (
              <div className="mt-2.5 flex items-center gap-3 rounded-xl border border-brand-100 bg-brand-50/50 p-3">
                <Avatar nombres={paciente.nombres} apellidos={paciente.apellidos} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink-900">{paciente.paciente}</p>
                  <p className="text-[11px] text-ink-500">
                    {paciente.tipo_documento} {paciente.numero_documento} · {paciente.edad} años ·{' '}
                    {paciente.codigo_nuhc}
                  </p>
                </div>
                <SeguroBadge tipo={paciente.tipo_seguro} />
              </div>
            )}

            {bloqueoIncompatible && (
              <div className="mt-2 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="text-[11.5px] font-semibold text-amber-800">Paciente con bloqueo activo (RN-13)</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-amber-700">
                    No puede reservar por {canal}. Cambia el canal a <strong>Ventanilla</strong> para continuar.
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* 2. Cupo */}
          <section>
            <StepTitle number="2" title="Cupo médico" />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Fecha de atención" htmlFor="fecha-cita" required>
                <Input
                  id="fecha-cita"
                  type="date"
                  min={todayISO()}
                  max={addDaysISO(30)}
                  value={fecha}
                  onChange={(event) => {
                    setFecha(event.target.value)
                    resetCupo()
                  }}
                />
              </Field>
              <Field label="Especialidad" htmlFor="especialidad-cita" required>
                <Select
                  id="especialidad-cita"
                  value={idEspecialidad}
                  onChange={(event) => {
                    setIdEspecialidad(event.target.value)
                    resetCupo()
                  }}
                >
                  <option value="">Selecciona una especialidad</option>
                  {(catalogos?.especialidades ?? []).map((item) => (
                    <option key={item.id_especialidad} value={item.id_especialidad}>
                      {item.nombre_especialidad}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <Field
              label="Programación"
              htmlFor="programacion-cita"
              className="mt-3"
              required
              error={formErrors.id_programacion}
              hint={
                idEspecialidad && !programacionesQuery.loading
                  ? `${programaciones.length} programación(es) disponibles para la fecha`
                  : undefined
              }
            >
              <Select
                id="programacion-cita"
                value={idProgramacion}
                onChange={(event) => seleccionarProgramacion(event.target.value)}
                disabled={!idEspecialidad || programacionesQuery.loading}
                invalid={Boolean(formErrors.id_programacion)}
              >
                <option value="">
                  {!idEspecialidad
                    ? 'Primero elige una especialidad'
                    : programacionesQuery.loading
                      ? 'Cargando programaciones…'
                      : 'Selecciona médico y turno'}
                </option>
                {programaciones.map((item) => (
                  <option key={item.id_programacion} value={item.id_programacion}>
                    {item.medico} · {item.turno} · C{item.numero_consultorio} · {item.cupos_disponibles} cupos
                  </option>
                ))}
              </Select>
            </Field>

            {programacion && (
              <div className="mt-3 rounded-xl border border-ink-100 bg-ink-50/50 p-3">
                <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-500">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {formatTime(programacion.hora_inicio)} – {formatTime(programacion.hora_fin)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    Consultorio {programacion.numero_consultorio} · {programacion.nombre_establecimiento}
                  </span>
                  <span className="ml-auto font-semibold text-brand-700">
                    {programacion.cupos_disponibles} de {programacion.cupos_totales} cupos libres
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                  {programacion.slots.map((slot) => {
                    const selected = slot.hora === horaCita
                    return (
                      <button
                        key={slot.hora}
                        type="button"
                        disabled={slot.ocupado}
                        onClick={() => {
                          setHoraCita(slot.hora)
                          setFormErrors((current) => ({ ...current, hora_cita: undefined }))
                          setApiError(null)
                        }}
                        className={`focus-ring rounded-lg border px-1 py-1.5 text-[11.5px] font-semibold tabular-nums transition ${
                          selected
                            ? 'border-brand-600 bg-brand-700 text-white shadow-sm'
                            : slot.ocupado
                              ? 'cursor-not-allowed border-ink-100 bg-ink-100/60 text-ink-300 line-through'
                              : 'border-ink-200 bg-white text-ink-700 hover:border-brand-400 hover:text-brand-700'
                        }`}
                        title={slot.ocupado ? `Bloque ocupado${slot.id_cita ? ` · cita #${slot.id_cita}` : ''}` : 'Disponible'}
                      >
                        {slot.hora}
                      </button>
                    )
                  })}
                </div>
                {formErrors.hora_cita && (
                  <p className="mt-2 text-[11.5px] font-medium text-rose-600">{formErrors.hora_cita}</p>
                )}
              </div>
            )}
          </section>

          {/* 3. Canal */}
          <section>
            <StepTitle number="3" title="Canal de origen" />
            <div className="grid grid-cols-3 gap-2">
              {CANALES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCanal(item)}
                  className={`focus-ring rounded-xl border px-3 py-2.5 text-[12px] font-semibold transition ${
                    canal === item
                      ? 'border-brand-600 bg-brand-50 text-brand-800 ring-1 ring-brand-200'
                      : 'border-ink-200 bg-white text-ink-500 hover:border-ink-300'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          {apiError && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <div>
                <p className="text-[11.5px] font-bold tracking-wide text-rose-700 uppercase">
                  Validación {apiError.code}
                </p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-rose-700">{apiError.message}</p>
              </div>
            </div>
          )}
        </div>

        {/* Resumen */}
        <aside className="h-fit rounded-2xl border border-ink-100 bg-gradient-to-b from-ink-50/80 to-white p-4 lg:sticky lg:top-0">
          <p className="text-[10.5px] font-bold tracking-[0.12em] text-ink-400 uppercase">Resumen de la reserva</p>

          <div className="mt-3 space-y-3">
            <SummaryRow icon={UserRound} label="Paciente" value={paciente?.paciente ?? 'Sin seleccionar'} muted={!paciente} />
            <SummaryRow
              icon={Stethoscope}
              label="Especialidad"
              value={programacion?.nombre_especialidad ?? 'Sin seleccionar'}
              muted={!programacion}
            />
            <SummaryRow icon={Clock} label="Médico" value={programacion?.medico ?? '—'} muted={!programacion} />
            <SummaryRow
              icon={CalendarDays}
              label="Fecha y hora"
              value={
                horaCita
                  ? `${formatDate(fecha)} · ${horaCita}`
                  : formatDate(fecha)
              }
              muted={!horaCita}
            />
            <SummaryRow
              icon={MapPin}
              label="Consultorio"
              value={
                programacion
                  ? `${programacion.numero_consultorio} · ${programacion.nombre_establecimiento}`
                  : '—'
              }
              muted={!programacion}
            />
          </div>

          <div className="mt-4 rounded-xl border border-ink-100 bg-white p-3">
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wide text-ink-500 uppercase">
              <ShieldAlert className="h-3.5 w-3.5 text-brand-600" />
              Controles automáticos
            </p>
            <ul className="mt-2 space-y-1.5 text-[10.5px] leading-relaxed text-ink-500">
              <li className="flex gap-1.5"><span className="text-brand-500">•</span> Una cita activa por especialidad al mes (RN-06)</li>
              <li className="flex gap-1.5"><span className="text-brand-500">•</span> Sin solapamiento de horarios (RN-07)</li>
              <li className="flex gap-1.5"><span className="text-brand-500">•</span> Cupo y bloque exacto disponibles (RN-08/09)</li>
              <li className="flex gap-1.5"><span className="text-brand-500">•</span> Bloqueo vigente solo permite ventanilla (RN-13)</li>
            </ul>
          </div>

          {canal && (
            <p className="mt-3 text-center text-[10.5px] text-ink-400">
              Canal seleccionado: <span className="font-semibold text-ink-600">{canal}</span>
            </p>
          )}
        </aside>
      </div>
    </Modal>
  )
}

function StepTitle({ number, title }) {
  return (
    <div className="mb-2.5 flex items-center gap-2">
      <span className="flex h-5 w-5 items-center justify-center rounded-md bg-ink-900 text-[10px] font-bold text-white">
        {number}
      </span>
      <h3 className="text-[12.5px] font-bold tracking-tight text-ink-900">{title}</h3>
    </div>
  )
}

function SummaryRow({ icon: Icon, label, value, muted }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-300" />
      <div className="min-w-0">
        <p className="text-[9.5px] font-semibold tracking-wide text-ink-400 uppercase">{label}</p>
        <p className={`text-[11.5px] leading-snug font-medium ${muted ? 'text-ink-300' : 'text-ink-800'}`}>
          {value}
        </p>
      </div>
    </div>
  )
}
