import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  CircleX,
  RefreshCw,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  TableSkeleton,
} from '../ui';
import { inputClass, selectClass } from '../styles';

function estadoVariant(estado) {
  const value = String(estado).toUpperCase();
  if (value.includes('DISPONIBLE')) return 'success';
  if (value.includes('CANCEL')) return 'danger';
  return 'neutral';
}

export default function BookingModule({
  disponibilidad,
  cargando,
  onRefresh,
  reserva,
  setReserva,
  cancelacion,
  setCancelacion,
  onReservar,
  onEstadoCita,
  enviando,
}) {
  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="space-y-6 xl:col-span-4">
        <Card>
          <CardHeader
            icon={CalendarCheck2}
            title="Reservar cupo"
            description="Reglas RN-06 / RN-07"
          />
          <form onSubmit={onReservar} className="space-y-4 p-5 sm:p-6">
            <Field label="ID del paciente" htmlFor="res-paciente">
              <input
                id="res-paciente"
                type="number"
                min="1"
                required
                placeholder="Ej. 1"
                value={reserva.pacienteID}
                onChange={(event) =>
                  setReserva({ ...reserva, pacienteID: event.target.value })
                }
                className={inputClass}
              />
            </Field>

            <Field
              label="ID de programación médica"
              htmlFor="res-programacion"
              hint="Puedes tomar el ID de la tabla de disponibilidad."
            >
              <input
                id="res-programacion"
                type="number"
                min="1"
                required
                placeholder="Ej. 10"
                value={reserva.programacionID}
                onChange={(event) =>
                  setReserva({ ...reserva, programacionID: event.target.value })
                }
                className={inputClass}
              />
            </Field>

            <Field label="Canal de reserva" htmlFor="res-canal">
              <select
                id="res-canal"
                value={reserva.canalReserva}
                onChange={(event) =>
                  setReserva({ ...reserva, canalReserva: event.target.value })
                }
                className={selectClass}
              >
                <option value="WEB">Portal web</option>
                <option value="APP">Aplicativo móvil</option>
                <option value="VENTANILLA">Ventanilla presencial</option>
              </select>
            </Field>

            <Button
              type="submit"
              className="w-full"
              disabled={enviando === 'reserva'}
            >
              {enviando === 'reserva' ? (
                <>
                  <span className="size-1.5 animate-pulse rounded-full bg-current" aria-hidden="true" />
                  Reservando…
                </>
              ) : (
                <>
                  Confirmar reserva
                  <ArrowRight className="size-4" aria-hidden="true" />
                </>
              )}
            </Button>
          </form>
        </Card>

        <Card>
          <CardHeader
            icon={CircleX}
            title="Cancelación e inasistencia"
            description="Regla RN-11 · evalúa sanción"
          />
          <form onSubmit={onEstadoCita} className="space-y-4 p-5 sm:p-6">
            <div className="grid grid-cols-2 gap-3">
              <Field label="ID de cita" htmlFor="can-cita">
                <input
                  id="can-cita"
                  type="number"
                  min="1"
                  required
                  placeholder="Ej. 24"
                  value={cancelacion.citaID}
                  onChange={(event) =>
                    setCancelacion({ ...cancelacion, citaID: event.target.value })
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Nuevo estado" htmlFor="can-estado">
                <select
                  id="can-estado"
                  value={cancelacion.nuevoEstado}
                  onChange={(event) =>
                    setCancelacion({
                      ...cancelacion,
                      nuevoEstado: event.target.value,
                    })
                  }
                  className={selectClass}
                >
                  <option value="CANCELADA">Cancelar</option>
                  <option value="NO_ASISTIO">Inasistencia</option>
                </select>
              </Field>
            </div>

            <p className="rounded-card bg-canvas px-3 py-2.5 text-[0.7rem] leading-relaxed text-muted">
              La cancelación repetida o la inasistencia pueden generar una sanción
              según la política de la red.
            </p>

            <Button
              type="submit"
              variant="danger"
              className="w-full"
              disabled={enviando === 'estado'}
            >
              {enviando === 'estado' ? (
                <>
                  <span className="size-1.5 animate-pulse rounded-full bg-current" aria-hidden="true" />
                  Aplicando…
                </>
              ) : (
                'Aplicar estado'
              )}
            </Button>
          </form>
        </Card>
      </div>

      <div className="xl:col-span-8">
        <Card>
          <CardHeader
            icon={CalendarDays}
            title="Disponibilidad de cupos en red"
            description="Agenda sincronizada entre establecimientos."
            action={
              <Button variant="secondary" size="sm" onClick={onRefresh}>
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Actualizar
              </Button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-left text-sm">
              <caption className="sr-only">
                Disponibilidad de cupos por programación médica
              </caption>
              <thead className="bg-brand-50/60 text-[0.65rem] uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">ID prog.</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Establecimiento</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Especialidad</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Médico</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Fecha / hora</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {cargando ? (
                  <TableSkeleton rows={5} cols={6} />
                ) : disponibilidad.length > 0 ? (
                  disponibilidad.map((item, index) => {
                    const id =
                      item.programacionID ??
                      item.id_programacion ??
                      item.programacionid ??
                      item.programacion_id;
                    const estado = item.estado ?? 'DISPONIBLE';
                    return (
                      <tr
                        key={id ?? index}
                        className="transition hover:bg-brand-50/40"
                      >
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-700">
                          {id ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-ink-soft">
                          {item.establecimiento ?? item.nombre_establecimiento ?? '—'}
                        </td>
                        <td className="px-4 py-3 font-medium text-ink">
                          {item.especialidad ?? item.nombre_especialidad ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-ink-soft">
                          {item.medico ?? item.nombre_medico ?? '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted">
                          {item.fecha ?? item.fecha_programacion ?? ''}{' '}
                          {item.horaInicio ??
                            item.horainicio ??
                            item.hora_inicio ??
                            ''}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={estadoVariant(estado)}>{estado}</Badge>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={6}>
                      <EmptyState
                        icon={CalendarDays}
                        title="Sin cupos para mostrar"
                        description="Actualiza la disponibilidad o verifica que el backend esté conectado a la base de datos."
                        action={
                          <Button variant="secondary" size="sm" onClick={onRefresh}>
                            <RefreshCw className="size-3.5" aria-hidden="true" />
                            Reintentar
                          </Button>
                        }
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
