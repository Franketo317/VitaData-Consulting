import {
  Clock,
  HeartPulse,
  RefreshCw,
  Siren,
} from 'lucide-react';
import {
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  InfoNote,
  PriorityBadge,
  TableSkeleton,
} from '../ui';
import { inputClass, textareaClass } from '../styles';
import { prioridadInfo } from '../../lib/prioridad';

const PANEL_TONES = {
  critical: 'border-[#e3b4b0] bg-[#fef3f2] text-[#7a1a12]',
  urgent: 'border-[#ecc7a8] bg-[#fff6ed] text-[#7a3306]',
  priority: 'border-[#ecd9a3] bg-[#fffaeb] text-[#6b5200]',
  routine: 'border-brand-200 bg-brand-50 text-brand-900',
};

const VITAL_FIELDS = [
  { key: 'presionSistolica', label: 'PA sistólica', id: 'at-pas', unit: 'mmHg' },
  { key: 'presionDiastolica', label: 'PA diastólica', id: 'at-pad', unit: 'mmHg' },
  { key: 'frecCardiaca', label: 'FC', id: 'at-fc', unit: 'lpm' },
  { key: 'frecRespiratoria', label: 'FR', id: 'at-fr', unit: 'rpm' },
  { key: 'temperatura', label: 'Temperatura', id: 'at-temp', unit: '°C', step: '0.1' },
  { key: 'saturacionO2', label: 'SpO₂', id: 'at-spo2', unit: '%' },
  { key: 'glucosa', label: 'Glucosa', id: 'at-glu', unit: 'mg/dL' },
];

export default function TriageModule({
  colaTriaje,
  cargando,
  onRefresh,
  atencion,
  setAtencion,
  onAtencion,
  enviando,
  prioridad,
}) {
  const info = prioridadInfo(prioridad);

  const setNumero = (campo) => (event) => {
    setAtencion({
      ...atencion,
      [campo]: event.target.value === '' ? '' : Number(event.target.value),
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="xl:col-span-6">
        <Card>
          <CardHeader
            icon={Clock}
            title="Cola repriorizada"
            description="Manchester / ESI · orden dinámico por gravedad."
            action={
              <Button variant="secondary" size="sm" onClick={onRefresh}>
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Refrescar
              </Button>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[30rem] text-left text-sm">
              <caption className="sr-only">
                Cola de atención priorizada por triaje
              </caption>
              <thead className="bg-brand-50/60 text-[0.65rem] uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Prioridad</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Cita</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Paciente</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Especialidad</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Hora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/70">
                {cargando ? (
                  <TableSkeleton rows={5} cols={5} />
                ) : colaTriaje.length > 0 ? (
                  colaTriaje.map((item, index) => {
                    const prioridadFila = String(item.prioridad || 'P4').toUpperCase();
                    const cita = item.citaID ?? item.id_cita ?? item.cita_id ?? '—';
                    return (
                      <tr
                        key={`${cita}-${index}`}
                        className="transition hover:bg-brand-50/40"
                      >
                        <td className="px-4 py-3">
                          <PriorityBadge prioridad={prioridadFila} />
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-700">
                          {cita}
                        </td>
                        <td className="px-4 py-3 font-medium text-ink">
                          {item.paciente ?? item.nombre_paciente ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-ink-soft">
                          {item.especialidad ?? item.nombre_especialidad ?? '—'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-muted">
                          {item.horaCita ?? item.horacita ?? item.hora_cita ?? '—'}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5}>
                      <EmptyState
                        icon={Clock}
                        title="La cola está vacía"
                        description="Cuando se registren triajes, las citas aparecerán ordenadas por prioridad clínica."
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div className="xl:col-span-6">
        <Card>
          <CardHeader
            icon={Siren}
            title="Registro de triaje y atención"
            description="Regla RN-14 · prioridad calculada en tiempo real."
            action={
              <div className="flex items-center gap-2">
                <span className="hidden text-[0.65rem] font-medium text-muted sm:inline">
                  En vivo
                </span>
                <PriorityBadge prioridad={prioridad} />
              </div>
            }
          />
          <form onSubmit={onAtencion} className="space-y-5 p-5 sm:p-6">
            <Field label="ID de cita" htmlFor="at-cita">
              <input
                id="at-cita"
                type="number"
                min="1"
                required
                placeholder="Ej. 24"
                value={atencion.citaID}
                onChange={(event) =>
                  setAtencion({ ...atencion, citaID: event.target.value })
                }
                className={inputClass}
              />
            </Field>

            <fieldset>
              <legend className="mb-2.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-muted">
                Signos vitales
              </legend>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {VITAL_FIELDS.map((field) => (
                  <Field key={field.key} label={field.label} htmlFor={field.id}>
                    <div className="relative">
                      <input
                        id={field.id}
                        type="number"
                        step={field.step ?? '1'}
                        required
                        value={atencion[field.key]}
                        onChange={setNumero(field.key)}
                        className={`${inputClass} pr-12`}
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-[0.55rem] font-medium text-muted">
                        {field.unit}
                      </span>
                    </div>
                  </Field>
                ))}
              </div>
            </fieldset>

            <div
              className={`rounded-card border px-4 py-3 ${
                PANEL_TONES[info.tone] ?? PANEL_TONES.routine
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-xs font-semibold">
                  <HeartPulse className="size-4" aria-hidden="true" />
                  Prioridad calculada
                </p>
                <span className="text-[0.68rem] font-semibold">
                  {info.label} · {info.wait}
                </span>
              </div>
              <p className="mt-1.5 text-[0.7rem] leading-relaxed opacity-90">
                {info.description}
              </p>
            </div>

            <Field label="Motivo de consulta" htmlFor="at-motivo">
              <textarea
                id="at-motivo"
                required
                rows={2}
                placeholder="Describe el motivo de la consulta"
                value={atencion.motivoConsulta}
                onChange={(event) =>
                  setAtencion({ ...atencion, motivoConsulta: event.target.value })
                }
                className={textareaClass}
              />
            </Field>

            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="CIE-10" htmlFor="at-cie">
                <input
                  id="at-cie"
                  type="text"
                  required
                  placeholder="Ej. I10"
                  value={atencion.codigoCie}
                  onChange={(event) =>
                    setAtencion({ ...atencion, codigoCie: event.target.value })
                  }
                  className={inputClass}
                />
              </Field>
              <Field
                label="Diagnóstico clínico"
                htmlFor="at-diag"
                className="sm:col-span-2"
              >
                <input
                  id="at-diag"
                  type="text"
                  required
                  placeholder="Descripción del diagnóstico"
                  value={atencion.descDiagnostico}
                  onChange={(event) =>
                    setAtencion({ ...atencion, descDiagnostico: event.target.value })
                  }
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Plan de tratamiento y receta" htmlFor="at-receta">
              <textarea
                id="at-receta"
                required
                rows={2}
                placeholder="Indicaciones, medicamentos y seguimiento"
                value={atencion.receta}
                onChange={(event) =>
                  setAtencion({ ...atencion, receta: event.target.value })
                }
                className={textareaClass}
              />
            </Field>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-card border border-line bg-canvas px-3.5 py-3 text-xs font-medium text-ink-soft">
              <input
                type="checkbox"
                checked={atencion.requiereReferencia}
                onChange={(event) =>
                  setAtencion({
                    ...atencion,
                    requiereReferencia: event.target.checked,
                  })
                }
                className="mt-0.5 size-4 rounded border-line-strong accent-brand-700"
              />
              Generar solicitud de referencia a mayor nivel resolutivo
            </label>

            {atencion.requiereReferencia ? (
              <div className="grid gap-3 rounded-card border border-brand-200 bg-brand-50 p-4 sm:grid-cols-3">
                <Field label="ID establecimiento destino" htmlFor="at-estab">
                  <input
                    id="at-estab"
                    type="number"
                    min="1"
                    placeholder="Ej. 2"
                    value={atencion.estabDestinoID}
                    onChange={(event) =>
                      setAtencion({
                        ...atencion,
                        estabDestinoID: event.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </Field>
                <Field
                  label="Motivo de la referencia"
                  htmlFor="at-motivo-ref"
                  className="sm:col-span-2"
                >
                  <input
                    id="at-motivo-ref"
                    type="text"
                    placeholder="Motivo clínico de la referencia"
                    value={atencion.motivoReferencia}
                    onChange={(event) =>
                      setAtencion({
                        ...atencion,
                        motivoReferencia: event.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </Field>
              </div>
            ) : null}

            <InfoNote>
              El diagnóstico, la receta y la referencia quedarán vinculados al NUHC
              del paciente en una sola transacción.
            </InfoNote>

            <Button
              type="submit"
              className="w-full"
              disabled={enviando === 'atencion'}
            >
              {enviando === 'atencion' ? (
                <>
                  <span className="size-1.5 animate-pulse rounded-full bg-current" aria-hidden="true" />
                  Registrando atención…
                </>
              ) : (
                'Guardar triaje y finalizar atención'
              )}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
