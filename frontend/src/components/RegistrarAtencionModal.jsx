import { useEffect, useState } from 'react'
import { Check, ClipboardPlus, Plus, Stethoscope, Trash2 } from 'lucide-react'
import { api } from '../data/mockApi'
import { useAsync } from '../lib/useAsync'
import { useApp } from '../store/useApp'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { Field, Input, Select, Textarea } from './ui/Field'
import { Avatar, EmptyState } from './ui/Feedback'
import { PrioridadBadge, SeguroBadge } from './StatusPills'
import { formatTime } from '../lib/format'

const nuevoDiagnostico = () => ({
  codigo_cie: '',
  descripcion_cie: '',
  tipo_diagnostico: 'Presuntivo',
})

export function RegistrarAtencionModal({ open, onClose, onCreated }) {
  const { revision, toast, refresh } = useApp()
  const [idCita, setIdCita] = useState(null)
  const [plan, setPlan] = useState('')
  const [receta, setReceta] = useState('')
  const [diagnosticos, setDiagnosticos] = useState([nuevoDiagnostico()])
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState(null)
  const [saving, setSaving] = useState(false)

  const citas = useAsync(
    () => (open ? api.getCitasParaConsulta() : Promise.resolve([])),
    [open, revision],
  )

  useEffect(() => {
    if (!open) return
    setIdCita(null)
    setPlan('')
    setReceta('')
    setDiagnosticos([nuevoDiagnostico()])
    setErrors({})
    setApiError(null)
  }, [open])

  const cita = (citas.data ?? []).find((item) => item.id_cita === idCita)

  const updateDiagnostico = (index, key, value) => {
    setDiagnosticos((current) =>
      current.map((item, position) => (position === index ? { ...item, [key]: value } : item)),
    )
    setErrors((current) => ({ ...current, diagnosticos: undefined }))
  }

  const submit = async () => {
    const validation = {}
    if (!idCita) validation.id_cita = 'Selecciona un paciente en triaje.'
    if (!plan.trim()) validation.plan_tratamiento = 'El plan de tratamiento es obligatorio.'
    const completos = diagnosticos.filter((d) => d.codigo_cie.trim() && d.descripcion_cie.trim())
    if (!completos.length) validation.diagnosticos = 'Registra al menos un diagnóstico con código CIE.'
    setErrors(validation)
    if (Object.keys(validation).length) return

    setSaving(true)
    setApiError(null)
    try {
      const consulta = await api.createConsulta({
        id_cita: idCita,
        plan_tratamiento: plan,
        receta_medica: receta,
        diagnosticos: completos,
      })
      toast.success(
        'Consulta registrada',
        `${consulta.paciente} · ${consulta.diagnosticos.length} diagnóstico(s) · cita #${consulta.id_cita}`,
      )
      refresh()
      onCreated?.(consulta)
      onClose()
    } catch (error) {
      setApiError(error)
      toast.error('No se pudo registrar la consulta', error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      icon={ClipboardPlus}
      title="Registrar atención médica"
      subtitle="Cierra la atención de un paciente en triaje: plan, receta y diagnósticos CIE-10."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button size="sm" icon={Check} onClick={submit} loading={saving} disabled={!idCita}>
            Guardar consulta
          </Button>
        </>
      }
    >
      <div className="grid gap-0 lg:grid-cols-[300px_minmax(0,1fr)]">
        <aside className="border-b border-ink-100 bg-ink-50/40 lg:border-r lg:border-b-0">
          <div className="border-b border-ink-100 px-4 py-3">
            <p className="text-[10.5px] font-bold tracking-[0.1em] text-ink-500 uppercase">
              Pacientes en triaje
            </p>
            <p className="mt-0.5 text-[10.5px] text-ink-400">{(citas.data ?? []).length} pendientes de atención</p>
          </div>

          {citas.loading ? (
            <div className="space-y-2 p-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-xl bg-white" />
              ))}
            </div>
          ) : (citas.data ?? []).length === 0 ? (
            <EmptyState
              icon={Stethoscope}
              title="Sin pacientes en cola"
              description="Registra el triaje de una cita para habilitar la atención."
              compact
            />
          ) : (
            <ul className="max-h-[300px] space-y-1.5 overflow-y-auto p-2.5 lg:max-h-[520px]">
              {citas.data.map((item) => {
                const active = item.id_cita === idCita
                return (
                  <li key={item.id_cita}>
                    <button
                      type="button"
                      onClick={() => {
                        setIdCita(item.id_cita)
                        setErrors((current) => ({ ...current, id_cita: undefined }))
                      }}
                      className={`focus-ring flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                        active
                          ? 'border-brand-400 bg-white ring-2 ring-brand-500/10'
                          : 'border-transparent bg-white hover:border-ink-200'
                      }`}
                    >
                      <Avatar nombres={item.nombres} apellidos={item.apellidos} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12px] font-semibold text-ink-900">{item.paciente}</p>
                        <p className="truncate text-[10px] text-ink-400">
                          {item.nombre_especialidad} · {formatTime(item.hora_cita)}
                        </p>
                      </div>
                      <PrioridadBadge prioridad={item.nivel_prioridad} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </aside>

        <div className="min-w-0 p-5">
          {!idCita ? (
            <EmptyState
              icon={ClipboardPlus}
              title="Selecciona un paciente"
              description="Elige un paciente de la cola de triaje para registrar su consulta médica."
              compact
            />
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-100 bg-brand-50/50 p-3">
                <Avatar nombres={cita?.nombres} apellidos={cita?.apellidos} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink-900">{cita?.paciente}</p>
                  <p className="text-[11px] text-ink-500">
                    {cita?.tipo_documento} {cita?.numero_documento} · {cita?.edad} años · {cita?.codigo_nuhc}
                  </p>
                </div>
                <SeguroBadge tipo={cita?.tipo_seguro} />
                <PrioridadBadge prioridad={cita?.nivel_prioridad} />
              </div>

              <Field
                label="Plan de tratamiento"
                htmlFor="plan_tratamiento"
                required
                error={errors.plan_tratamiento}
              >
                <Textarea
                  id="plan_tratamiento"
                  rows={3}
                  value={plan}
                  onChange={(event) => {
                    setPlan(event.target.value)
                    setErrors((current) => ({ ...current, plan_tratamiento: undefined }))
                  }}
                  placeholder="Indicaciones, seguimiento y próxima cita…"
                  invalid={Boolean(errors.plan_tratamiento)}
                />
              </Field>

              <Field
                label="Receta médica"
                htmlFor="receta_medica"
                hint="Medicamento, dosis y duración. Puede quedar vacío."
              >
                <Textarea
                  id="receta_medica"
                  rows={2}
                  value={receta}
                  onChange={(event) => setReceta(event.target.value)}
                  placeholder="Ej. Losartán 50 mg — 1 tableta cada 12 horas por 30 días."
                />
              </Field>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <p className="text-[13px] font-medium text-ink-700">
                    Diagnósticos CIE-10 <span className="text-rose-500">*</span>
                  </p>
                  <Button
                    variant="ghost"
                    size="xs"
                    icon={Plus}
                    onClick={() => setDiagnosticos((current) => [...current, nuevoDiagnostico()])}
                  >
                    Añadir
                  </Button>
                </div>

                <div className="space-y-2">
                  {diagnosticos.map((diag, index) => (
                    <div key={index} className="grid gap-2 rounded-xl border border-ink-100 p-2.5 sm:grid-cols-[110px_minmax(0,1fr)_130px_32px]">
                      <Input
                        value={diag.codigo_cie}
                        onChange={(event) => updateDiagnostico(index, 'codigo_cie', event.target.value.toUpperCase())}
                        placeholder="CIE"
                        aria-label="Código CIE"
                        className="font-mono text-[12px]"
                      />
                      <Input
                        value={diag.descripcion_cie}
                        onChange={(event) => updateDiagnostico(index, 'descripcion_cie', event.target.value)}
                        placeholder="Descripción del diagnóstico"
                        aria-label="Descripción del diagnóstico"
                      />
                      <Select
                        value={diag.tipo_diagnostico}
                        onChange={(event) => updateDiagnostico(index, 'tipo_diagnostico', event.target.value)}
                        aria-label="Tipo de diagnóstico"
                        className="text-[12px]"
                      >
                        <option value="Presuntivo">Presuntivo</option>
                        <option value="Definitivo">Definitivo</option>
                      </Select>
                      <button
                        type="button"
                        onClick={() => setDiagnosticos((current) => current.filter((_, position) => position !== index))}
                        disabled={diagnosticos.length === 1}
                        className="focus-ring flex h-10 items-center justify-center rounded-lg text-ink-300 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                        aria-label="Eliminar diagnóstico"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                {errors.diagnosticos && (
                  <p className="mt-1.5 text-[11.5px] font-medium text-rose-600">{errors.diagnosticos}</p>
                )}
              </div>

              {apiError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-[12px] text-rose-700">
                  <p className="font-semibold">Validación {apiError.code}</p>
                  <p className="mt-0.5">{apiError.message}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
