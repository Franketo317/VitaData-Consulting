import { useState } from 'react'
import {
  CalendarClock,
  CalendarDays,
  Clock,
  MapPin,
  Plus,
  Stethoscope,
  Users,
} from 'lucide-react'
import { api } from '../data/mockApi'
import { useAsync } from '../lib/useAsync'
import { useApp } from '../store/useApp'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Select } from '../components/ui/Field'
import { Avatar, EmptyState, ErrorState, PageHeader, Progress, StatCard } from '../components/ui/Feedback'
import { Badge } from '../components/ui/Badge'
import { BookingModal } from '../components/BookingModal'
import {
  addDaysISO,
  dayNumber,
  formatDate,
  monthShort,
  percent,
  todayISO,
  weekdayShort,
} from '../lib/format'

const DIAS = Array.from({ length: 7 }, (_, index) => addDaysISO(index))

export function Programacion() {
  const { catalogos, revision } = useApp()
  const [fecha, setFecha] = useState(todayISO())
  const [especialidad, setEspecialidad] = useState('Todas')
  const [booking, setBooking] = useState(null)

  const { data, loading, error, refetch } = useAsync(
    () => api.getProgramaciones({ fecha, id_especialidad: especialidad }),
    [fecha, especialidad, revision],
  )

  const programaciones = data ?? []
  const totales = programaciones.reduce((sum, item) => sum + item.cupos_totales, 0)
  const ocupados = programaciones.reduce((sum, item) => sum + item.cupos_ocupados, 0)
  const disponibles = Math.max(totales - ocupados, 0)
  const ocupacion = percent(ocupados, totales)

  return (
    <>
      <PageHeader
        eyebrow="Oferta asistencial"
        title="Programación médica"
        description="Consulta los cupos por médico, turno y consultorio. Selecciona un bloque libre para iniciar una reserva."
        actions={
          <Button size="sm" icon={Plus} onClick={() => setBooking({ fecha })}>
            Nueva reserva
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Programaciones" value={programaciones.length} icon={CalendarClock} tone="brand" loading={loading} hint="Turnos activos en la fecha" />
        <StatCard label="Cupos totales" value={totales} icon={Users} tone="sky" loading={loading} hint="Bloques de atención ofertados" />
        <StatCard label="Cupos ocupados" value={ocupados} icon={Stethoscope} tone="amber" loading={loading} hint={`${ocupacion}% de ocupación`} />
        <StatCard label="Cupos disponibles" value={disponibles} icon={CalendarDays} tone="emerald" loading={loading} hint="Listos para reservar" />
      </div>

      <Card className="mt-4 overflow-hidden">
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

        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold tracking-wide text-ink-400 uppercase">Fecha:</span>
            <span className="text-[12.5px] font-semibold text-ink-800">{formatDate(fecha)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={especialidad}
              onChange={(event) => setEspecialidad(event.target.value)}
              className="w-full sm:w-[230px]"
              aria-label="Filtrar por especialidad"
            >
              <option value="Todas">Todas las especialidades</option>
              {(catalogos?.especialidades ?? []).map((item) => (
                <option key={item.id_especialidad} value={item.id_especialidad}>
                  {item.nombre_especialidad}
                </option>
              ))}
            </Select>
            <div className="flex items-center gap-2 rounded-xl border border-ink-100 bg-ink-50/60 px-3 py-2">
              <span className="text-[10.5px] font-medium text-ink-500">Ocupación global</span>
              <div className="w-24">
                <Progress value={ocupacion} tone={ocupacion >= 90 ? 'rose' : ocupacion >= 70 ? 'amber' : 'brand'} />
              </div>
              <span className="text-[11px] font-bold tabular-nums text-ink-700">{ocupacion}%</span>
            </div>
          </div>
        </div>
      </Card>

      {error ? (
        <div className="mt-4">
          <ErrorState error={error} onRetry={refetch} />
        </div>
      ) : loading ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card-base h-64 animate-pulse p-5">
              <div className="flex gap-3">
                <div className="h-10 w-10 rounded-full bg-ink-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/2 rounded-full bg-ink-100" />
                  <div className="h-2.5 w-1/3 rounded-full bg-ink-100" />
                </div>
              </div>
              <div className="mt-6 h-2 rounded-full bg-ink-100" />
              <div className="mt-6 grid grid-cols-6 gap-1.5">
                {Array.from({ length: 12 }).map((_, slot) => (
                  <div key={slot} className="h-6 rounded bg-ink-100" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : programaciones.length === 0 ? (
        <Card className="mt-4">
          <EmptyState
            icon={CalendarClock}
            title="Sin programación para esta fecha"
            description="No hay médicos programados con los filtros seleccionados. Prueba otra fecha o especialidad."
          />
        </Card>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {programaciones.map((item) => (
            <Card key={item.id_programacion} className="flex flex-col overflow-hidden">
              <div className="flex items-start gap-3 border-b border-ink-100 p-4">
                <Avatar nombres={item.medico.split(' ')[0]} apellidos={item.medico.split(' ').slice(-1)[0]} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold text-ink-900">{item.medico}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-ink-400">
                    <span className="font-semibold text-brand-700">{item.nombre_especialidad}</span>
                    <span className="text-ink-200">·</span>
                    <span>CMP {item.colegiatura_cmp}</span>
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-[10.5px] text-ink-400">
                    <MapPin className="h-3 w-3" />
                    Consultorio {item.numero_consultorio} · {item.piso_sector} · {item.nombre_establecimiento}
                  </p>
                </div>
                <Badge tone={item.turno === 'Mañana' ? 'sky' : 'violet'}>{item.turno}</Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-ink-100 bg-ink-50/40 px-4 py-2.5 text-[11px] text-ink-500">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-ink-300" />
                  {item.hora_inicio} – {item.hora_fin}
                </span>
                <span>Bloques de {item.duracion_bloque_min} min</span>
                <span className="ml-auto font-semibold text-ink-700">
                  {item.cupos_disponibles} libres de {item.cupos_totales}
                </span>
              </div>

              <div className="flex-1 p-4">
                <Progress
                  value={percent(item.cupos_ocupados, item.cupos_totales)}
                  tone={
                    percent(item.cupos_ocupados, item.cupos_totales) >= 90
                      ? 'rose'
                      : percent(item.cupos_ocupados, item.cupos_totales) >= 70
                        ? 'amber'
                        : 'brand'
                  }
                  className="mb-3"
                />
                <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-6">
                  {item.slots.map((slot) => (
                    <button
                      key={slot.hora}
                      type="button"
                      disabled={slot.ocupado}
                      onClick={() =>
                        setBooking({
                          fecha,
                          id_especialidad: item.id_especialidad,
                          id_programacion: item.id_programacion,
                          hora_cita: slot.hora,
                        })
                      }
                      title={slot.ocupado ? `Ocupado · cita #${slot.id_cita}` : 'Disponible · reservar'}
                      className={`focus-ring rounded-lg border px-1 py-1.5 text-[11px] font-semibold tabular-nums transition ${
                        slot.ocupado
                          ? 'cursor-not-allowed border-ink-100 bg-ink-100/70 text-ink-300 line-through'
                          : 'border-ink-200 bg-white text-ink-700 hover:border-brand-500 hover:bg-brand-50 hover:text-brand-800'
                      }`}
                    >
                      {slot.hora}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-ink-100 px-4 py-3">
                <span className="text-[10.5px] text-ink-400">
                  {item.cupos_ocupados} cupos ocupados · {item.cupos_disponibles} disponibles
                </span>
                <Button
                  variant="subtle"
                  size="xs"
                  icon={Plus}
                  disabled={item.cupos_disponibles === 0}
                  onClick={() =>
                    setBooking({
                      fecha,
                      id_especialidad: item.id_especialidad,
                      id_programacion: item.id_programacion,
                    })
                  }
                >
                  Reservar cupo
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <BookingModal
        open={Boolean(booking)}
        initial={booking ?? undefined}
        onClose={() => setBooking(null)}
        onCreated={(cita) => {
          setFecha(cita.fecha_programacion)
          refetch()
        }}
      />
    </>
  )
}
