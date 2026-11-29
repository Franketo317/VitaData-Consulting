import { useEffect, useState } from 'react'
import { AlertCircle, Check, UserPlus } from 'lucide-react'
import { api } from '../data/mockApi'
import { useApp } from '../store/useApp'
import { Modal } from './ui/Modal'
import { Button } from './ui/Button'
import { Field, Input, Select, Textarea } from './ui/Field'
import { parseDate, todayISO } from '../lib/format'

const INITIAL = {
  tipo_documento: 'DNI',
  numero_documento: '',
  nombres: '',
  apellidos: '',
  tipo_seguro: 'SIS',
  direccion: '',
  fecha_nacimiento: '',
}

function validar(values) {
  const errors = {}
  if (!values.numero_documento.trim()) errors.numero_documento = 'Ingresa el número de documento.'
  else if (values.tipo_documento === 'DNI' && !/^\d{8}$/.test(values.numero_documento.trim())) {
    errors.numero_documento = 'El DNI debe tener exactamente 8 dígitos.'
  }
  if (!values.nombres.trim()) errors.nombres = 'Ingresa los nombres.'
  if (!values.apellidos.trim()) errors.apellidos = 'Ingresa los apellidos.'
  if (!values.direccion.trim()) errors.direccion = 'Ingresa la dirección.'
  if (!values.fecha_nacimiento) errors.fecha_nacimiento = 'Selecciona la fecha de nacimiento.'
  else if (parseDate(values.fecha_nacimiento) > new Date()) {
    errors.fecha_nacimiento = 'La fecha no puede ser futura.'
  }
  return errors
}

export function NewPacienteModal({ open, onClose, onCreated }) {
  const { toast, refresh, reloadCatalogos } = useApp()
  const [values, setValues] = useState(INITIAL)
  const [errors, setErrors] = useState({})
  const [apiError, setApiError] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setValues(INITIAL)
    setErrors({})
    setApiError(null)
  }, [open])

  const update = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
    setApiError(null)
  }

  const submit = async () => {
    const validation = validar(values)
    setErrors(validation)
    if (Object.keys(validation).length) return

    setSaving(true)
    setApiError(null)
    try {
      const paciente = await api.createPaciente(values)
      toast.success('Paciente registrado', `${paciente.paciente} · Historia ${paciente.codigo_nuhc}`)
      await reloadCatalogos()
      refresh()
      onCreated?.(paciente)
      onClose()
    } catch (error) {
      setApiError(error)
      if (error.field) setErrors((current) => ({ ...current, [error.field]: error.message }))
      toast.error('No se pudo registrar el paciente', error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      icon={UserPlus}
      title="Registrar nuevo paciente"
      subtitle="El sistema generará automáticamente el código NUHC y su historia clínica (RN-01 a RN-03)."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button size="sm" icon={Check} onClick={submit} loading={saving}>
            Registrar paciente
          </Button>
        </>
      }
    >
      <div className="space-y-4 p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-[140px_minmax(0,1fr)]">
          <Field label="Tipo de documento" htmlFor="tipo_documento" required>
            <Select
              id="tipo_documento"
              value={values.tipo_documento}
              onChange={(event) => update('tipo_documento', event.target.value)}
            >
              <option value="DNI">DNI</option>
              <option value="CE">Carné de extranjería</option>
              <option value="PASAPORTE">Pasaporte</option>
            </Select>
          </Field>
          <Field label="Número de documento" htmlFor="numero_documento" required error={errors.numero_documento}>
            <Input
              id="numero_documento"
              value={values.numero_documento}
              onChange={(event) => update('numero_documento', event.target.value)}
              placeholder={values.tipo_documento === 'DNI' ? '8 dígitos' : 'Número de documento'}
              invalid={Boolean(errors.numero_documento)}
              maxLength={15}
              inputMode={values.tipo_documento === 'DNI' ? 'numeric' : 'text'}
            />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nombres" htmlFor="nombres" required error={errors.nombres}>
            <Input
              id="nombres"
              value={values.nombres}
              onChange={(event) => update('nombres', event.target.value)}
              placeholder="Ej. María Fernanda"
              invalid={Boolean(errors.nombres)}
            />
          </Field>
          <Field label="Apellidos" htmlFor="apellidos" required error={errors.apellidos}>
            <Input
              id="apellidos"
              value={values.apellidos}
              onChange={(event) => update('apellidos', event.target.value)}
              placeholder="Ej. López García"
              invalid={Boolean(errors.apellidos)}
            />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Fecha de nacimiento" htmlFor="fecha_nacimiento" required error={errors.fecha_nacimiento}>
            <Input
              id="fecha_nacimiento"
              type="date"
              max={todayISO()}
              value={values.fecha_nacimiento}
              onChange={(event) => update('fecha_nacimiento', event.target.value)}
              invalid={Boolean(errors.fecha_nacimiento)}
            />
          </Field>
          <Field label="Tipo de seguro" htmlFor="tipo_seguro" required>
            <Select
              id="tipo_seguro"
              value={values.tipo_seguro}
              onChange={(event) => update('tipo_seguro', event.target.value)}
            >
              <option value="SIS">SIS</option>
              <option value="EsSalud">EsSalud</option>
              <option value="Particular">Particular</option>
              <option value="Ninguno">Ninguno</option>
            </Select>
          </Field>
        </div>

        <Field label="Dirección" htmlFor="direccion" required error={errors.direccion}>
          <Textarea
            id="direccion"
            rows={2}
            value={values.direccion}
            onChange={(event) => update('direccion', event.target.value)}
            placeholder="Av. / Jr. / Calle, número, distrito"
            invalid={Boolean(errors.direccion)}
          />
        </Field>

        {apiError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-[12px] text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">Validación {apiError.code}</p>
              <p className="mt-0.5">{apiError.message}</p>
            </div>
          </div>
        )}

        <div className="rounded-xl border border-ink-100 bg-ink-50/60 p-3 text-[11px] leading-relaxed text-ink-500">
          Al guardar se crea el registro en <code className="rounded bg-white px-1 text-[10px] text-brand-700">paciente</code> y
          la historia clínica con código <code className="rounded bg-white px-1 text-[10px] text-brand-700">HC-AAAAMMDD-000NN</code>.
        </div>
      </div>
    </Modal>
  )
}
