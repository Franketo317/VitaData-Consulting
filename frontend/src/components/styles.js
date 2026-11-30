export const inputClass =
  'w-full rounded-card border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 shadow-[inset_0_1px_0_rgba(14,33,27,0.02)] transition duration-200 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-canvas';

export const selectClass = `${inputClass} cursor-pointer pr-9`;

export const textareaClass = `${inputClass} min-h-[5.5rem] resize-y leading-relaxed`;

const VARIANTS = {
  primary:
    'bg-brand-700 text-white shadow-card hover:bg-brand-800 hover:shadow-lift active:translate-y-px',
  secondary:
    'border-[1.5px] border-line-strong bg-white text-ink hover:border-brand-300 hover:bg-brand-50',
  ghost: 'text-brand-800 hover:bg-brand-50',
  danger:
    'border-[1.5px] border-danger/30 bg-white text-danger hover:border-danger/50 hover:bg-danger-soft',
  light:
    'bg-white text-brand-800 shadow-lift hover:bg-brand-50 active:translate-y-px',
  'outline-light':
    'border-[1.5px] border-white/35 text-white hover:border-white/60 hover:bg-white/10',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
};

export function buttonClass({ variant = 'primary', size = 'md', className = '' } = {}) {
  return [
    'inline-flex items-center justify-center gap-2 rounded-card font-semibold transition duration-200 ease-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60',
    VARIANTS[variant] ?? VARIANTS.primary,
    SIZES[size] ?? SIZES.md,
    className,
  ]
    .filter(Boolean)
    .join(' ');
}
