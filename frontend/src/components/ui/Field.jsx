import { AlertCircle } from 'lucide-react'

export function Field({ label, htmlFor, error, hint, required, className = '', children }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="label-base">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 flex items-center gap-1 text-[11.5px] font-medium text-rose-600">
          <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-[11.5px] text-ink-400">{hint}</p>
      )}
    </div>
  )
}

export function Input({ className = '', invalid = false, icon: Icon, ...props }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-400" />
      )}
      <input
        className={`input-base ${Icon ? 'pl-10' : ''} ${
          invalid ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10' : ''
        } ${className}`}
        aria-invalid={invalid || undefined}
        {...props}
      />
    </div>
  )
}

export function Select({ className = '', invalid = false, children, ...props }) {
  return (
    <select
      className={`input-base appearance-none bg-[url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%237495a4' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")] bg-[length:16px_16px] bg-[position:right_0.85rem_center] bg-no-repeat pr-10 ${
        invalid ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10' : ''
      } ${className}`}
      aria-invalid={invalid || undefined}
      {...props}
    >
      {children}
    </select>
  )
}

export function Textarea({ className = '', invalid = false, rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      className={`input-base resize-y leading-relaxed ${
        invalid ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-500/10' : ''
      } ${className}`}
      aria-invalid={invalid || undefined}
      {...props}
    />
  )
}

export function SearchInput({ value, onChange, placeholder = 'Buscar…', className = '' }) {
  return (
    <Input
      icon={SearchIcon}
      type="search"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className={className}
      aria-label={placeholder}
    />
  )
}

function SearchIcon(props) {
  return (
    <svg
      {...props}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}
