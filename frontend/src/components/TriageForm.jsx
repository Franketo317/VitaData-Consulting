import { useState } from 'react'
import { Activity, CheckCircle2, Eraser, ShieldAlert } from 'lucide-react'
import { api } from '../data/mockApi'
import { useApp } from '../store/useApp'
import {
  PRIORIDADES,
  SIGNOS,
  evaluarTriaje,
  nivelTone,
  validarSignos,
} from '../lib/triage'
import { Button } from './ui/Button'
import { Field } from './ui/Field'
import { Avatar } from './ui/Feedback'
import { SeguroBadge } from './StatusPills'
import { formatTime } from '../lib/format'

const NIVEL_LABEL = { 1: 'P1', 2: 'P2', 3: 'P3', 4: 'P4' }

const EMPTY = Object.fromEntries(SIGNOS.map((signo) => [signo.key, '']))

export function TriageForm({ cita, onDone, onCancel }) {
  const { toast, refresh } = useApp()
  const [signos, setSignos] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState(null)
  const [saving, setSaving] = useState(false)

  const { niveles, prioridad } = evaluarTriaje(signos)
  const completo = SIGNOS.filter((signo) => signo.required).every(
    (signo) => signos[signo.key] !== '' && signos[signo.key] != null,
  )
  const meta = PRIORIDADES[prioridad]

  const update = (key, value) => {
    setSignos((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
    setApiError(null)
  }

  const submit = async () => {
    const validation = validarSignos(signos)
    setErrors(validation)
    if (Object.keys(validation).length) {
      toast.error('Revisa los signos vitales', Object.values(validation)[0])
      return
    }

    setSaving(true)
    setApiError(null)
    try {
      const result = await api.createTriaje({ id_cita: cita.id_cita, ...signos })
      toast.success(
        `Triaje registrado · ${result.triaje.nivel_prioridad}`,
        `${cita.paciente} ingresó a la cola con prioridad ${result.triaje.nivel_prioridad} (${PRIORIDADES[result.triaje.nivel_prioridad].nombre}).`,
      )
      refresh()
      onDone?.()
    } catch (error) {
      setApiError(error)
      toast.error('No se pudo registrar el triaje', error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 bg-ink-50/50 px-5 py-3.5">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar nombres={cita.nombres} apellidos={cita.apellidos} size="md" />
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-ink-900">{cita.paciente}</p>
            <p className="truncate text-[11px] text-ink-500">
              {cita.tipo_documento} {cita.numero_documento} · {cita.edad} años · {cita.nombre_especialidad}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <SeguroBadge tipo={cita.tipo_seguro} />
          <span className="rounded-lg border border-ink-200 bg-white px-2 py-1 text-[11px] font-semibold text-ink-600">
            {formatTime(cita.hora_cita)} · C{cita.numero_consultorio}
          </span>
          {onCancel && (
            <Button variant="ghost" size="xs" onClick={onCancel}>
              Cambiar
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-5 p-5 xl:grid-cols-[minmax(0,1fr)_240px]">
        <div>
          <div className="grid gap-3 sm:grid-cols-2">
            {SIGNOS.map((signo) => {
              const nivel = niveles[signo.key]
              return (
                <Field
                  key={signo.key}
                  label={
                    <span className="flex items-center justify-between gap-2">
                      <span>{signo.label}</span>
                      {signo.nivel && signos[signo.key] !== '' && (
                        <span
                          className={`rounded border px-1 py-px text-[9px] font-bold ${nivelTone(nivel)}`}
                          title={`Nivel calculado: ${NIVEL_LABEL[nivel]}`}
                        >
                          {NIVEL_LABEL[nivel]}
                        </span>
                      )}
                    </span>
                  }
                  htmlFor={`signo-${signo.key}`}
                  required={signo.required}
                  error={errors[signo.key]}
                >
                  <div className="relative">
                    <input
                      id={`signo-${signo.key}`}
                      type="number"
                      inputMode="decimal"
                      min={signo.min}
                      max={signo.max}
                      step={signo.step ?? 1}
                      value={signos[signo.key]}
                      onChange={(event) => update(signo.key, event.target.value)}
                      placeholder={signo.placeholder}
                      className={`input-base pr-16 tabular-nums ${
                        errors[signo.key] ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10' : ''
                      }`}
                    />
                    <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[10.5px] font-medium text-ink-400">
                      {signo.unit}
                    </span>
                  </div>
                </Field>
              )
            })}
          </div>

          {apiError && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[12px] text-rose-700">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{apiError.message}</p>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between gap-3">
            <Button
              variant="ghost"
              size="sm"
              icon={Eraser}
              onClick={() => {
                setSignos(EMPTY)
                setErrors({})
                setApiError(null)
              }}
            >
              Limpiar
            </Button>
            <Button size="sm" icon={CheckCircle2} onClick={submit} loading={saving}>
              Registrar triaje y enviar a cola
            </Button>
          </div>
        </div>

        <aside className="space-y-3">
          <div className={`rounded-2xl border p-4 ${meta.bg} ${meta.border}`}>
            <p className="text-[9.5px] font-bold tracking-[0.12em] text-ink-500 uppercase">Prioridad calculada</p>
            {completo ? (
              <>
                <div className="mt-2 flex items-end gap-2">
                  <span className={`font-display text-4xl leading-none font-extrabold ${meta.text}`}>{meta.label}</span>
                  <span className={`mb-0.5 text-[12px] font-bold ${meta.text}`}>{meta.nombre}</span>
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-ink-600">{meta.descripcion}</p>
                <div className="mt-3 rounded-lg bg-white/70 px-2.5 py-1.5 text-[10.5px] font-semibold text-ink-600">
                  Tiempo objetivo: {meta.espera}
                </div>
              </>
            ) : (
              <p className="mt-2 text-[11.5px] leading-relaxed text-ink-500">
                Completa los 6 signos obligatorios para calcular la prioridad.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-ink-100 bg-ink-50/50 p-3.5">
            <p className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-ink-500 uppercase">
              <Activity className="h-3.5 w-3.5 text-brand-600" />
              Cálculo automático
            </p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-ink-500">
              Se aplica <code className="rounded bg-white px-1 py-px text-[9.5px] text-brand-700">funcion_prioridad_triaje</code>:
              el peor signo vital define la prioridad final (P1–P4).
            </p>
          </div>

          <div className="rounded-2xl border border-ink-100 p-3.5">
            <p className="text-[10px] font-bold tracking-wide text-ink-500 uppercase">Rangos del CHECK</p>
            <ul className="mt-2 space-y-1 text-[10px] leading-relaxed text-ink-400">
              <li>PAS 40–250 · PAD 30–150 mmHg</li>
              <li>FC 20–240 lpm · T° 30–45 °C</li>
              <li>FR 1–60 rpm · SpO₂ 50–100 %</li>
              <li>Glucosa 10–1000 mg/dL (opcional)</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
