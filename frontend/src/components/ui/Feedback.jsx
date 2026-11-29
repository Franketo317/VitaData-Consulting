import { ArrowDownRight, ArrowUpRight, Loader2, Minus, TriangleAlert } from 'lucide-react'
import { initials } from '../../lib/format'

/* ------------------------------- PageHeader ------------------------------- */

export function PageHeader({ eyebrow, title, description, actions, children }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-[10.5px] font-bold tracking-[0.14em] text-brand-700 uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-[22px] leading-tight font-extrabold tracking-tight text-ink-950 sm:text-[26px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-ink-500">{description}</p>
        )}
        {children}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/* -------------------------------- StatCard -------------------------------- */

const STAT_TONES = {
  brand: 'bg-brand-50 text-brand-700 ring-brand-100',
  sky: 'bg-sky-50 text-sky-600 ring-sky-100',
  amber: 'bg-amber-50 text-amber-600 ring-amber-100',
  rose: 'bg-rose-50 text-rose-600 ring-rose-100',
  violet: 'bg-violet-50 text-violet-600 ring-violet-100',
  emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  slate: 'bg-ink-100 text-ink-600 ring-ink-200',
}

export function StatCard({ label, value, icon: Icon, tone = 'brand', hint, trend, trendLabel, loading = false, className = '' }) {
  const TrendIcon = trend > 0 ? ArrowUpRight : trend < 0 ? ArrowDownRight : Minus
  return (
    <div className={`card-base relative overflow-hidden p-4 sm:p-5 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11.5px] font-semibold tracking-wide text-ink-500 uppercase">{label}</p>
        {Icon && (
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ${STAT_TONES[tone]}`}
          >
            <Icon className="h-[17px] w-[17px]" aria-hidden="true" />
          </span>
        )}
      </div>

      {loading ? (
        <div className="mt-3 h-8 w-20 animate-pulse rounded-lg bg-ink-100" />
      ) : (
        <div className="mt-2 flex items-end gap-2.5">
          <span className="font-display text-[27px] leading-none font-extrabold tracking-tight text-ink-950">
            {value}
          </span>
          {typeof trend === 'number' && (
            <span
              className={`mb-0.5 inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10.5px] font-bold ${
                trend > 0
                  ? 'bg-emerald-50 text-emerald-700'
                  : trend < 0
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-ink-50 text-ink-500'
              }`}
            >
              <TrendIcon className="h-3 w-3" />
              {trendLabel ?? `${Math.abs(trend)}%`}
            </span>
          )}
        </div>
      )}
      {hint && !loading && <p className="mt-1.5 text-[11.5px] text-ink-400">{hint}</p>}
    </div>
  )
}

/* -------------------------------- Progress -------------------------------- */

export function Progress({ value = 0, tone = 'brand', className = '', trackClassName = '' }) {
  const tones = {
    brand: 'bg-brand-500',
    rose: 'bg-rose-500',
    amber: 'bg-amber-400',
    emerald: 'bg-emerald-500',
    sky: 'bg-sky-500',
    orange: 'bg-orange-500',
    ink: 'bg-ink-400',
  }
  return (
    <div className={`h-1.5 w-full overflow-hidden rounded-full bg-ink-100 ${trackClassName} ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ${tones[tone] ?? tones.brand}`}
        style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
      />
    </div>
  )
}

/* --------------------------------- Avatar --------------------------------- */

const AVATAR_SIZES = {
  xs: 'h-7 w-7 text-[10px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-10 w-10 text-[13px]',
  lg: 'h-12 w-12 text-sm',
}

export function Avatar({ nombres = '', apellidos = '', size = 'sm', tone = 'brand', className = '' }) {
  const tones = {
    brand: 'bg-brand-100 text-brand-800 ring-brand-200',
    sky: 'bg-sky-100 text-sky-700 ring-sky-200',
    violet: 'bg-violet-100 text-violet-700 ring-violet-200',
    amber: 'bg-amber-100 text-amber-800 ring-amber-200',
    slate: 'bg-ink-100 text-ink-700 ring-ink-200',
  }
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ring-1 ring-inset ${AVATAR_SIZES[size]} ${tones[tone]} ${className}`}
    >
      {initials(nombres, apellidos)}
    </span>
  )
}

/* ---------------------------------- Tabs ---------------------------------- */

export function Tabs({ tabs, active, onChange, className = '' }) {
  return (
    <div className={`flex items-center gap-1 overflow-x-auto rounded-xl bg-ink-100/70 p-1 ${className}`}>
      {tabs.map((tab) => {
        const isActive = tab.id === active
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`focus-ring flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-semibold whitespace-nowrap transition ${
              isActive
                ? 'bg-white text-ink-900 shadow-sm'
                : 'text-ink-500 hover:text-ink-800'
            }`}
          >
            {tab.label}
            {typeof tab.count === 'number' && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'bg-ink-200/70 text-ink-500'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/* -------------------------------- EmptyState ------------------------------- */

export function EmptyState({ icon: Icon, title, description, action, compact = false }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 text-center ${compact ? 'py-10' : 'py-16'}`}>
      {Icon && (
        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-50 text-ink-300 ring-1 ring-ink-100 ring-inset">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      )}
      <h3 className="text-sm font-semibold text-ink-800">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink-400">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/* --------------------------------- Spinner -------------------------------- */

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`animate-spin text-brand-600 ${className}`} aria-label="Cargando" />
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 ring-1 ring-rose-100 ring-inset">
        <TriangleAlert className="h-6 w-6" />
      </span>
      <div>
        <h3 className="text-sm font-semibold text-ink-900">No se pudo cargar la información</h3>
        <p className="mt-1 max-w-sm text-xs text-ink-400">
          {error?.message ?? 'Ocurrió un error inesperado al consultar los datos.'}
        </p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="focus-ring rounded-xl border border-ink-200 bg-white px-3 py-1.5 text-[12px] font-medium text-ink-700 transition hover:bg-ink-50"
        >
          Reintentar
        </button>
      )}
    </div>
  )
}

export function LoadingBlock({ label = 'Cargando información…', className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-16 ${className}`}>
      <Spinner className="h-6 w-6" />
      <p className="text-xs font-medium text-ink-400">{label}</p>
    </div>
  )
}

/* ------------------------------ SectionTitle ------------------------------- */

export function SectionTitle({ title, description, action }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-sm font-bold tracking-tight text-ink-900">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-ink-400">{description}</p>}
      </div>
      {action}
    </div>
  )
}

/* -------------------------------- KV row ---------------------------------- */

export function KeyValue({ label, value, className = '' }) {
  return (
    <div className={className}>
      <dt className="text-[10.5px] font-semibold tracking-[0.06em] text-ink-400 uppercase">{label}</dt>
      <dd className="mt-0.5 text-[13px] font-medium text-ink-800">{value ?? '—'}</dd>
    </div>
  )
}
