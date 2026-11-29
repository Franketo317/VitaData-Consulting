import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-brand-700 text-white shadow-sm shadow-brand-900/20 hover:bg-brand-800 active:bg-brand-900 focus-visible:ring-brand-500/30',
  secondary:
    'border border-ink-200 bg-white text-ink-700 shadow-[0_1px_1px_rgba(7,26,33,0.03)] hover:border-ink-300 hover:bg-ink-50 focus-visible:ring-ink-400/20',
  ghost:
    'text-ink-600 hover:bg-ink-100 hover:text-ink-900 focus-visible:ring-ink-400/20',
  subtle:
    'border border-brand-100 bg-brand-50 text-brand-800 hover:border-brand-200 hover:bg-brand-100 focus-visible:ring-brand-500/20',
  danger:
    'bg-rose-600 text-white shadow-sm shadow-rose-900/20 hover:bg-rose-700 active:bg-rose-800 focus-visible:ring-rose-500/30',
  dangerSoft:
    'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 focus-visible:ring-rose-500/20',
  dark:
    'bg-ink-900 text-white hover:bg-ink-950 focus-visible:ring-ink-700/30',
}

const SIZES = {
  xs: 'h-7 gap-1 rounded-lg px-2.5 text-[11px] font-semibold',
  sm: 'h-9 gap-1.5 rounded-xl px-3 text-[13px] font-medium',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm font-medium',
  lg: 'h-11 gap-2 rounded-xl px-5 text-sm font-semibold',
  icon: 'h-9 w-9 rounded-xl',
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  loading = false,
  className = '',
  children,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 focus-visible:ring-4 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className={size === 'xs' ? 'h-3.5 w-3.5' : 'h-4 w-4'} aria-hidden="true" />
      )}
      {children}
      {IconRight && <IconRight className="h-4 w-4" aria-hidden="true" />}
    </button>
  )
}
