import { CheckCircle2, Info, TriangleAlert, X, XCircle } from 'lucide-react'
import { useApp } from '../../store/useApp'

const TOAST_STYLES = {
  success: {
    icon: CheckCircle2,
    iconClass: 'text-emerald-600',
    ring: 'ring-emerald-100',
    bar: 'bg-emerald-500',
  },
  error: {
    icon: XCircle,
    iconClass: 'text-rose-600',
    ring: 'ring-rose-100',
    bar: 'bg-rose-500',
  },
  warning: {
    icon: TriangleAlert,
    iconClass: 'text-amber-600',
    ring: 'ring-amber-100',
    bar: 'bg-amber-400',
  },
  info: {
    icon: Info,
    iconClass: 'text-sky-600',
    ring: 'ring-sky-100',
    bar: 'bg-sky-500',
  },
}

export function ToastViewport() {
  const { toasts, dismissToast } = useApp()

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[60] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.tipo] ?? TOAST_STYLES.info
        const Icon = style.icon
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-xl bg-white p-3.5 pl-4 shadow-pop ring-1 ${style.ring} animate-toast-in sm:w-[380px]`}
          >
            <span className={`absolute left-0 h-full w-1 ${style.bar}`} aria-hidden="true" />
            <Icon className={`mt-0.5 h-[18px] w-[18px] shrink-0 ${style.iconClass}`} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-ink-900">{toast.mensaje}</p>
              {toast.detalle && (
                <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-500">{toast.detalle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="focus-ring -mt-0.5 -mr-0.5 rounded-md p-1 text-ink-300 transition hover:bg-ink-50 hover:text-ink-600"
              aria-label="Cerrar notificación"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
