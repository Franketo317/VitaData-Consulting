import {
  CircleCheck,
  CircleExclamationPoint,
  Info,
  X,
} from 'lucide-react';
import { buttonClass } from './styles';

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}) {
  return (
    <button type={type} className={buttonClass({ variant, size, className })} {...props}>
      {children}
    </button>
  );
}

export function Card({ className = '', children, ...props }) {
  return (
    <section
      className={`rounded-card border border-line bg-surface shadow-card ${className}`}
      {...props}
    >
      {children}
    </section>
  );
}

export function CardHeader({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div
      className={`flex flex-wrap items-start justify-between gap-4 border-b border-line/80 px-5 py-4 sm:px-6 ${className}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        {Icon ? (
          <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-brand-50 text-brand-700">
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
        ) : null}
        <div className="min-w-0">
          <h3 className="text-[0.95rem] font-semibold leading-snug text-ink">{title}</h3>
          {description ? (
            <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Field({ label, htmlFor, hint, children, className = '' }) {
  return (
    <div className={className}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-ink-soft"
      >
        {label}
      </label>
      {children}
      {hint ? (
        <p className="mt-1.5 text-[0.7rem] leading-relaxed text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

const BADGES = {
  neutral: 'border-line bg-canvas text-ink-soft',
  success: 'border-brand-200 bg-brand-50 text-brand-800',
  warning: 'border-warning/25 bg-warning-soft text-warning',
  danger: 'border-danger/25 bg-danger-soft text-danger',
  info: 'border-info/20 bg-info-soft text-info',
};

export function Badge({ variant = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.68rem] font-semibold ${
        BADGES[variant] ?? BADGES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}

const PRIORITY_BADGES = {
  P1: 'border-[#8f1c13] bg-[#b42318] text-white',
  P2: 'border-[#8f3a06] bg-[#a94a12] text-white',
  P3: 'border-[#c69b22] bg-[#e0b23a] text-[#3d2c00]',
  P4: 'border-brand-200 bg-brand-100 text-brand-800',
};

export function PriorityBadge({ prioridad = 'P4', className = '' }) {
  const clave = String(prioridad ?? 'P4').toUpperCase();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[0.7rem] font-bold tracking-wide ${
        PRIORITY_BADGES[clave] ?? PRIORITY_BADGES.P4
      } ${className}`}
    >
      {clave}
    </span>
  );
}

export function SectionHeading({ eyebrow, title, description, align = 'left', className = '' }) {
  return (
    <div
      className={`${
        align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'
      } ${className}`}
    >
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <h2 className="mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold leading-[1.12] tracking-tight text-ink">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-base leading-relaxed text-ink-soft">{description}</p>
      ) : null}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-12 text-center ${className}`}>
      {Icon ? (
        <span className="grid size-12 place-items-center rounded-panel bg-brand-50 text-brand-600">
          <Icon className="size-6" aria-hidden="true" />
        </span>
      ) : null}
      <p className="mt-4 text-sm font-semibold text-ink">{title}</p>
      {description ? (
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`relative block overflow-hidden rounded-md bg-line/60 ${className}`}
    >
      <span className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/80 to-transparent" />
    </span>
  );
}

export function TableSkeleton({ rows = 4, cols = 5 }) {
  return Array.from({ length: rows }).map((_, row) => (
    <tr key={row} className="border-t border-line/70">
      {Array.from({ length: cols }).map((__, col) => (
        <td key={col} className="px-4 py-3.5">
          <Skeleton className={`h-3 ${col === 0 ? 'w-10' : 'w-full max-w-[9rem]'}`} />
        </td>
      ))}
    </tr>
  ));
}

const NOTE_TONES = {
  brand: 'border-brand-200 bg-brand-50 text-brand-900',
  info: 'border-info/20 bg-info-soft text-info',
  warning: 'border-warning/25 bg-warning-soft text-warning',
};

export function InfoNote({ icon: Icon = Info, tone = 'brand', className = '', children }) {
  return (
    <div
      className={`flex items-start gap-3 rounded-card border px-4 py-3 text-xs leading-relaxed ${
        NOTE_TONES[tone] ?? NOTE_TONES.brand
      } ${className}`}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function Toast({ alerta, onClose }) {
  if (!alerta) return null;

  const esError = Boolean(alerta.esError);
  const Icon = esError ? CircleExclamationPoint : CircleCheck;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[500] w-[min(24rem,calc(100vw-2.5rem))] animate-toast-in"
    >
      <div className="flex items-start gap-3 rounded-panel border border-line bg-white p-4 shadow-lift">
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-full ${
            esError ? 'bg-danger-soft text-danger' : 'bg-brand-50 text-brand-700'
          }`}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p
            className={`text-[0.68rem] font-semibold uppercase tracking-[0.1em] ${
              esError ? 'text-danger' : 'text-brand-700'
            }`}
          >
            {esError ? 'No se pudo completar' : 'Operación exitosa'}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-ink-soft">{alerta.mensaje}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="grid size-7 shrink-0 place-items-center rounded-md text-muted transition hover:bg-canvas hover:text-ink"
          aria-label="Cerrar notificación"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
