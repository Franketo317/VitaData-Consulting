/**
 * Espejo exacto de `funcion_prioridad_triaje` (SQL, sección 5).
 * "El peor signo domina": la prioridad final es el mínimo de los niveles.
 * P1 = más grave … P4 = menos grave.
 */

export const PRIORIDADES = {
  P1: {
    label: 'P1',
    nombre: 'Resucitación',
    espera: 'Atención inmediata',
    descripcion: 'Riesgo vital inmediato',
    dot: 'bg-rose-500',
    text: 'text-rose-700',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    ring: 'ring-rose-500/20',
    solid: 'bg-rose-500',
    bar: 'bg-rose-500',
  },
  P2: {
    label: 'P2',
    nombre: 'Emergencia',
    espera: '≤ 10 minutos',
    descripcion: 'Compromiso potencial de funciones vitales',
    dot: 'bg-orange-500',
    text: 'text-orange-700',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    ring: 'ring-orange-500/20',
    solid: 'bg-orange-500',
    bar: 'bg-orange-500',
  },
  P3: {
    label: 'P3',
    nombre: 'Urgencia',
    espera: '≤ 30 minutos',
    descripcion: 'Requiere atención oportuna',
    dot: 'bg-amber-400',
    text: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    ring: 'ring-amber-500/20',
    solid: 'bg-amber-400',
    bar: 'bg-amber-400',
  },
  P4: {
    label: 'P4',
    nombre: 'No urgente',
    espera: '≤ 120 minutos',
    descripcion: 'Puede esperar sin riesgo',
    dot: 'bg-emerald-500',
    text: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    ring: 'ring-emerald-500/20',
    solid: 'bg-emerald-500',
    bar: 'bg-emerald-500',
  },
}

export const PRIORIDAD_ORDER = ['P1', 'P2', 'P3', 'P4']

/** Rangos del CHECK `chk_triaje_signos_vitales` + campos requeridos. */
export const SIGNOS = [
  {
    key: 'presion_sistolica',
    label: 'Presión sistólica',
    short: 'PAS',
    unit: 'mmHg',
    min: 40,
    max: 250,
    placeholder: '120',
    required: true,
    nivel: nivelSistolica,
  },
  {
    key: 'presion_diastolica',
    label: 'Presión diastólica',
    short: 'PAD',
    unit: 'mmHg',
    min: 30,
    max: 150,
    placeholder: '80',
    required: true,
    nivel: () => null,
  },
  {
    key: 'frecuencia_cardiaca',
    label: 'Frecuencia cardíaca',
    short: 'FC',
    unit: 'lpm',
    min: 20,
    max: 240,
    placeholder: '78',
    required: true,
    nivel: nivelFrecuenciaCardiaca,
  },
  {
    key: 'temperatura',
    label: 'Temperatura',
    short: 'T°',
    unit: '°C',
    min: 30,
    max: 45,
    step: 0.1,
    placeholder: '36.5',
    required: true,
    nivel: nivelTemperatura,
  },
  {
    key: 'frecuencia_respiratoria',
    label: 'Frecuencia respiratoria',
    short: 'FR',
    unit: 'rpm',
    min: 1,
    max: 60,
    placeholder: '18',
    required: true,
    nivel: nivelFrecuenciaRespiratoria,
  },
  {
    key: 'saturacion_oxigeno',
    label: 'Saturación de oxígeno',
    short: 'SpO₂',
    unit: '%',
    min: 50,
    max: 100,
    placeholder: '97',
    required: true,
    nivel: nivelSaturacion,
  },
  {
    key: 'nivel_glucosa',
    label: 'Glucosa capilar',
    short: 'Glucosa',
    unit: 'mg/dL',
    min: 10,
    max: 1000,
    placeholder: 'Opcional',
    required: false,
    nivel: nivelGlucosa,
  },
]

export function nivelSistolica(v) {
  if (v == null || v === '') return 4
  if (v < 80 || v > 200) return 1
  if (v < 90 || v > 170) return 2
  if (v < 100 || v >= 140) return 3
  return 4
}

export function nivelFrecuenciaCardiaca(v) {
  if (v == null || v === '') return 4
  if (v < 40 || v > 130) return 1
  if (v < 50 || v > 110) return 2
  if (v < 60 || v > 100) return 3
  return 4
}

export function nivelTemperatura(v) {
  if (v == null || v === '') return 4
  if (v > 40.0 || v < 35.0) return 1
  if (v > 39.0 || v < 36.0) return 2
  if (v >= 38.0) return 3
  return 4
}

export function nivelFrecuenciaRespiratoria(v) {
  if (v == null || v === '') return 4
  if (v < 8 || v > 30) return 1
  if (v >= 25 || v < 12) return 2
  if (v >= 21) return 3
  return 4
}

export function nivelSaturacion(v) {
  if (v == null || v === '') return 4
  if (v < 90) return 1
  if (v < 93) return 2
  if (v < 95) return 3
  return 4
}

export function nivelGlucosa(v) {
  if (v == null || v === '') return 4
  if (v < 50 || v > 400) return 1
  if (v < 60 || v >= 300) return 2
  if (v < 70 || v >= 250) return 3
  return 4
}

/**
 * @param {Record<string, number|string|null>} signos
 * @returns {{ prioridad: 'P1'|'P2'|'P3'|'P4', niveles: Record<string, number|null> }}
 */
export function evaluarTriaje(signos = {}) {
  const niveles = {}
  let peor = 4

  for (const signo of SIGNOS) {
    const raw = signos[signo.key]
    const value = raw === '' || raw == null ? null : Number(raw)
    const nivel = signo.nivel ? signo.nivel(value) : null
    niveles[signo.key] = nivel
    if (nivel != null) peor = Math.min(peor, nivel)
  }

  return { prioridad: `P${peor}`, niveles }
}

/** Valida contra los CHECK del esquema (no sustituye la validación del backend). */
export function validarSignos(signos = {}) {
  const errors = {}

  for (const signo of SIGNOS) {
    const raw = signos[signo.key]
    if (raw === '' || raw == null) {
      if (signo.required) errors[signo.key] = 'Campo obligatorio'
      continue
    }
    const value = Number(raw)
    if (Number.isNaN(value)) {
      errors[signo.key] = 'Ingresa un número válido'
    } else if (value < signo.min || value > signo.max) {
      errors[signo.key] = `Rango permitido: ${signo.min}–${signo.max}`
    }
  }

  if (signos.presion_sistolica && signos.presion_diastolica) {
    if (Number(signos.presion_sistolica) <= Number(signos.presion_diastolica)) {
      errors.presion_diastolica = 'La diastólica debe ser menor que la sistólica'
    }
  }

  return errors
}

export function nivelTone(nivel) {
  if (nivel === 1) return 'text-rose-600 bg-rose-50 border-rose-200'
  if (nivel === 2) return 'text-orange-600 bg-orange-50 border-orange-200'
  if (nivel === 3) return 'text-amber-700 bg-amber-50 border-amber-200'
  return 'text-emerald-600 bg-emerald-50 border-emerald-200'
}
