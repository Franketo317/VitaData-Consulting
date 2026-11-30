export const PRIORIDADES = {
  P1: {
    label: 'Emergencia',
    wait: 'Atención inmediata',
    tone: 'critical',
    description: 'Signos vitales en rango crítico. La atención no puede esperar.',
  },
  P2: {
    label: 'Urgente',
    wait: '≤ 10 min',
    tone: 'urgent',
    description: 'Alteración importante en los signos vitales. Requiere evaluación rápida.',
  },
  P3: {
    label: 'Prioritario',
    wait: '≤ 30 min',
    tone: 'priority',
    description: 'Signos vitales fuera del rango esperado, sin riesgo inmediato.',
  },
  P4: {
    label: 'Programado',
    wait: '≤ 120 min',
    tone: 'routine',
    description: 'Signos vitales estables. La atención sigue el orden de llegada.',
  },
};

export function prioridadInfo(prioridad) {
  const clave = String(prioridad ?? 'P4').toUpperCase();
  return PRIORIDADES[clave] ?? PRIORIDADES.P4;
}

// Regla RN-14: cálculo de prioridad clínica con los signos vitales registrados.
export function calcularPrioridad({
  frecCardiaca: fc,
  presionSistolica: pas,
  temperatura: temp,
  saturacionO2: spo2,
  glucosa: glu,
}) {
  if (
    fc < 40 || fc > 130 ||
    pas < 80 || pas > 200 ||
    temp > 40 || temp < 35 ||
    spo2 < 90 ||
    glu < 50 || glu > 400
  ) {
    return 'P1';
  }

  if (
    (fc >= 40 && fc <= 49) || (fc >= 111 && fc <= 130) ||
    (pas >= 80 && pas <= 89) || (pas >= 171 && pas <= 200) ||
    (spo2 >= 90 && spo2 <= 92)
  ) {
    return 'P2';
  }

  if (
    (fc >= 50 && fc <= 59) || (fc >= 101 && fc <= 110) ||
    (pas >= 90 && pas <= 99) || (pas >= 140 && pas <= 170) ||
    (spo2 >= 93 && spo2 <= 94)
  ) {
    return 'P3';
  }

  return 'P4';
}
