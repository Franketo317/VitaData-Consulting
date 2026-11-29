const MESES = [
  'ene', 'feb', 'mar', 'abr', 'may', 'jun',
  'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
]

const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']
const DIAS_LARGO = [
  'domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado',
]

export const pad2 = (n) => String(n).padStart(2, '0')

/** Parsea 'YYYY-MM-DD' como fecha local (evita el desfase UTC). */
export function parseDate(value) {
  if (!value) return null
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function toISODate(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function todayISO() {
  return toISODate(new Date())
}

export function addDaysISO(days, base = new Date()) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

export function formatDate(value, { short = false, weekday = false } = {}) {
  const d = parseDate(value)
  if (!d) return '—'
  const base = `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`
  if (short) return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`
  return weekday ? `${DIAS[d.getDay()]} ${base}` : base
}

export function formatDateLong(value) {
  const d = parseDate(value)
  if (!d) return '—'
  return `${DIAS_LARGO[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`
}

/** Acepta 'YYYY-MM-DD HH:mm:ss' o ISO con T. */
export function formatDateTime(value) {
  if (!value) return '—'
  const [datePart, timePart = ''] = String(value).replace('T', ' ').split(' ')
  const time = timePart.slice(0, 5)
  return `${formatDate(datePart)}${time ? ` · ${time}` : ''}`
}

export function formatTime(value) {
  if (!value) return '—'
  return String(value).slice(0, 5)
}

export function timeToMinutes(value) {
  const [h, m] = formatTime(value).split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export function minutesToTime(minutes) {
  return `${pad2(Math.floor(minutes / 60) % 24)}:${pad2(minutes % 60)}`
}

export function calcEdad(fechaNacimiento) {
  const birth = parseDate(fechaNacimiento)
  if (!birth) return null
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const beforeBirthday =
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  if (beforeBirthday) age -= 1
  return age
}

export function initials(nombres = '', apellidos = '') {
  return `${nombres.charAt(0)}${apellidos.charAt(0)}`.toUpperCase()
}

export function fullName(person) {
  if (!person) return '—'
  return `${person.nombres ?? ''} ${person.apellidos ?? ''}`.trim()
}

export function dayLabel(value) {
  const iso = String(value).slice(0, 10)
  if (iso === todayISO()) return 'Hoy'
  if (iso === addDaysISO(1)) return 'Mañana'
  if (iso === addDaysISO(-1)) return 'Ayer'
  const d = parseDate(iso)
  return `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]}`
}

export function weekdayShort(value) {
  const d = parseDate(value)
  return d ? DIAS[d.getDay()] : '—'
}

export function dayNumber(value) {
  const d = parseDate(value)
  return d ? d.getDate() : '—'
}

export function monthShort(value) {
  const d = parseDate(value)
  return d ? MESES[d.getMonth()] : '—'
}

export function percent(part, total) {
  if (!total) return 0
  return Math.round((part / total) * 100)
}

export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`
}

export function initialsFromDocumento(doc = '') {
  return doc.slice(-3)
}
