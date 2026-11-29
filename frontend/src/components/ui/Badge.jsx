const TONES = {
  slate: 'bg-ink-50 text-ink-600 ring-ink-200',
  brand: 'bg-brand-50 text-brand-800 ring-brand-200',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  orange: 'bg-orange-50 text-orange-700 ring-orange-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
}

const DOTS = {
  slate: 'bg-ink-400',
  brand: 'bg-brand-500',
  sky: 'bg-sky-500',
  indigo: 'bg-indigo-500',
  violet: 'bg-violet-500',
  amber: 'bg-amber-500',
  orange: 'bg-orange-500',
  rose: 'bg-rose-500',
  emerald: 'bg-emerald-500',
}

export function Badge({ tone = 'slate', dot = false, pulse = false, className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${TONES[tone] ?? TONES.slate} ${className}`}
    >
      {dot && (
        <span className={`h-1.5 w-1.5 rounded-full ${DOTS[tone] ?? DOTS.slate} ${pulse ? 'animate-pulse' : ''}`} />
      )}
      {children}
    </span>
  )
}
