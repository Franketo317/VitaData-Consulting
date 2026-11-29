import { Lock, ShieldCheck } from 'lucide-react'
import { PRIORIDADES } from '../lib/triage'
import { formatDate } from '../lib/format'

const ESTADOS = {
  Reservada: { tone: 'sky', dot: 'bg-sky-500' },
  Confirmada: { tone: 'indigo', dot: 'bg-indigo-500' },
  'En Triaje': { tone: 'amber', dot: 'bg-amber-500' },
  Atendida: { tone: 'emerald', dot: 'bg-emerald-500' },
  Cancelada: { tone: 'slate', dot: 'bg-ink-400' },
  Inasistencia: { tone: 'rose', dot: 'bg-rose-500' },
}

const ESTADO_TONES = {
  sky: 'bg-sky-50 text-sky-700 ring-sky-200',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  slate: 'bg-ink-50 text-ink-500 ring-ink-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
}

export function EstadoCitaBadge({ estado }) {
  const meta = ESTADOS[estado] ?? ESTADOS.Cancelada
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${ESTADO_TONES[meta.tone]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot} ${estado === 'En Triaje' ? 'animate-pulse' : ''}`} />
      {estado}
    </span>
  )
}

export function PrioridadBadge({ prioridad, nombre = false, className = '' }) {
  if (!prioridad) return <span className="text-xs text-ink-300">Sin triaje</span>
  const meta = PRIORIDADES[prioridad]
  if (!meta) return null
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-bold ${meta.bg} ${meta.text} ${meta.border} ${className}`}
      title={`${meta.label} · ${meta.nombre} — ${meta.espera}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
      {nombre && <span className="font-semibold opacity-80">{meta.nombre}</span>}
    </span>
  )
}

const SEGUROS = {
  SIS: 'bg-brand-50 text-brand-800 ring-brand-200',
  EsSalud: 'bg-sky-50 text-sky-700 ring-sky-200',
  Particular: 'bg-violet-50 text-violet-700 ring-violet-200',
  Ninguno: 'bg-ink-50 text-ink-500 ring-ink-200',
}

export function SeguroBadge({ tipo }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10.5px] font-bold tracking-wide ring-1 ring-inset ${SEGUROS[tipo] ?? SEGUROS.Ninguno}`}
    >
      {tipo}
    </span>
  )
}

const REFERENCIAS = {
  Solicitada: 'bg-amber-50 text-amber-800 ring-amber-200',
  Aceptada: 'bg-sky-50 text-sky-700 ring-sky-200',
  Rechazada: 'bg-rose-50 text-rose-700 ring-rose-200',
  Completada: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
}

export function ReferenciaBadge({ estado }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${REFERENCIAS[estado] ?? REFERENCIAS.Solicitada}`}
    >
      {estado}
    </span>
  )
}

const INFRACCIONES = {
  'Cancelación Tardía': 'bg-orange-50 text-orange-700 ring-orange-200',
  Inasistencia: 'bg-rose-50 text-rose-700 ring-rose-200',
}

export function InfraccionBadge({ tipo }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${INFRACCIONES[tipo] ?? INFRACCIONES.Inasistencia}`}
    >
      {tipo}
    </span>
  )
}

const HISTORIA = {
  Activa: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Archivada: 'bg-ink-50 text-ink-500 ring-ink-200',
  Transferida: 'bg-violet-50 text-violet-700 ring-violet-200',
}

export function EstadoHistoriaBadge({ estado }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ring-inset ${HISTORIA[estado] ?? HISTORIA.Archivada}`}
    >
      {estado}
    </span>
  )
}

export function BloqueoBadge({ bloqueado, hasta, compact = false }) {
  if (!bloqueado) {
    return (
      <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-emerald-700">
        <ShieldCheck className="h-3.5 w-3.5" />
        Habilitado
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200 ring-inset">
      <Lock className="h-3 w-3" />
      {compact ? 'Bloqueado' : `Bloqueado hasta ${formatDate(String(hasta).slice(0, 10))}`}
    </span>
  )
}
